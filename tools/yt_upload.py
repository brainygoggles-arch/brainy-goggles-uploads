#!/usr/bin/env python3
"""Upload queued Shorts to YouTube with the channels' own Google API project (runs in GitHub Actions).

A job is a JSON file in outbox/ (Brainy Goggles) or ticks-and-tycoons/outbox/ (Ticks & Tycoons):
{
  "channel": "brainy-goggles" | "ticks-and-tycoons",
  "video": "videos/Some-Title.mp4",            # path in this repo
  "md5": "<md5 of the checked MP4>",
  "title": "... #shorts", "description": "...", "tags": ["..."],
  "category_id": "27", "privacy_status": "public" | "unlisted" | "private",
  "made_for_kids": false, "notify_subscribers": true, "embeddable": true,
  "default_language": "en", "default_audio_language": "en", "license": "youtube"
}
A job {"channel": "...", "check_only": true} only signs in and checks the channel id: nothing is uploaded; the result
says {"status": "checked"}.
For each job without a result, this script checks the file's md5, signs in as that channel, checks the signed-in
channel id, uploads, then writes <job>.result.json next to the job:
  {"status": "uploaded", "id", "url", "privacy_status", "upload_status", "channel_id", "uploaded_at"}
  {"status": "failed", "step", "error", "failed_at"}
On success the MP4 is deleted from the repo (the workflow commits the change).

Secrets (GitHub > Settings > Secrets and variables > Actions):
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN_BRAINY, YT_REFRESH_TOKEN_TICKS
"""
import glob, hashlib, json, os, sys, time
from datetime import datetime, timezone

import requests

CHANNELS = {
    "brainy-goggles": {"token_env": "YT_REFRESH_TOKEN_BRAINY", "channel_id": "UC4iFDeiypdMq5BTmrPxeUng",
                       "title": "Brainy Goggles", "outbox": "outbox"},
    "ticks-and-tycoons": {"token_env": "YT_REFRESH_TOKEN_TICKS", "channel_id": "UCILnVTiH3EMnmCpPAQz4V5g",
                          "title": "Ticks & Tycoons", "outbox": "ticks-and-tycoons/outbox"},
}
API = "https://www.googleapis.com/youtube/v3"
UPLOAD = "https://www.googleapis.com/upload/youtube/v3/videos"


class Fail(Exception):
    def __init__(self, step, msg):
        super().__init__(msg)
        self.step = step


class Checked(Exception):
    """a check_only job finished: signed in as the right channel"""


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def md5(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def access_token(refresh_token):
    cid, secret = os.environ.get("YT_CLIENT_ID", ""), os.environ.get("YT_CLIENT_SECRET", "")
    if not (cid and secret and refresh_token):
        raise Fail("sign-in", "missing secret(s): YT_CLIENT_ID / YT_CLIENT_SECRET / refresh token for this channel")
    r = requests.post("https://oauth2.googleapis.com/token", timeout=60, data={
        "client_id": cid, "client_secret": secret, "refresh_token": refresh_token, "grant_type": "refresh_token"})
    if r.status_code != 200:
        raise Fail("sign-in", f"token refresh failed: HTTP {r.status_code} {r.text[:300]}")
    return r.json()["access_token"]


def check_channel(tok, want_id, want_title):
    r = requests.get(f"{API}/channels", params={"part": "id,snippet", "mine": "true"},
                     headers={"Authorization": f"Bearer {tok}"}, timeout=60)
    if r.status_code != 200:
        raise Fail("channel-check", f"HTTP {r.status_code} {r.text[:300]}")
    items = r.json().get("items", [])
    got = [(i["id"], i["snippet"]["title"]) for i in items]
    if [g[0] for g in got] != [want_id]:
        raise Fail("channel-check", f"signed in as {got}, expected {want_id} ({want_title}); not uploading")


def upload(tok, job, path):
    body = {
        "snippet": {"title": job["title"], "description": job.get("description", ""), "tags": job.get("tags", []),
                    "categoryId": str(job.get("category_id", "27")),
                    "defaultLanguage": job.get("default_language", "en"),
                    "defaultAudioLanguage": job.get("default_audio_language", "en")},
        "status": {"privacyStatus": job.get("privacy_status", "private"),
                   "selfDeclaredMadeForKids": bool(job.get("made_for_kids", False)),
                   "embeddable": bool(job.get("embeddable", True)),
                   "license": job.get("license", "youtube"), "publicStatsViewable": True},
    }
    size = os.path.getsize(path)
    r = requests.post(UPLOAD, timeout=120, params={
        "uploadType": "resumable", "part": "snippet,status",
        "notifySubscribers": "true" if job.get("notify_subscribers", True) else "false"},
        headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8",
                 "X-Upload-Content-Length": str(size), "X-Upload-Content-Type": "video/mp4"},
        data=json.dumps(body))
    if r.status_code != 200 or "Location" not in r.headers:
        raise Fail("upload-start", f"HTTP {r.status_code} {r.text[:500]}")
    loc = r.headers["Location"]
    last = None
    for attempt in range(4):
        try:
            with open(path, "rb") as f:
                r = requests.put(loc, data=f, timeout=900, headers={
                    "Authorization": f"Bearer {tok}", "Content-Type": "video/mp4", "Content-Length": str(size)})
            if r.status_code in (200, 201):
                return r.json()
            last = f"HTTP {r.status_code} {r.text[:500]}"
            if r.status_code < 500:
                break
        except requests.RequestException as e:
            last = str(e)
        time.sleep(10 * (attempt + 1))
    raise Fail("upload", last or "upload failed")


def verify(tok, vid):
    for _ in range(6):
        r = requests.get(f"{API}/videos", params={"part": "status,snippet", "id": vid},
                         headers={"Authorization": f"Bearer {tok}"}, timeout=60)
        items = r.json().get("items", []) if r.status_code == 200 else []
        if items:
            return items[0]
        time.sleep(10)
    raise Fail("verify", f"video {vid} not found after upload")


def process(job_path, retry_failed):
    res_path = job_path[:-5] + ".result.json"
    if os.path.exists(res_path):
        prev = json.load(open(res_path))
        if prev.get("status") in ("uploaded", "checked") or not retry_failed:
            return None
    job = json.load(open(job_path))
    print(f"== {job_path}: {job.get('title')}")
    try:
        ch = CHANNELS.get(job.get("channel"))
        if not ch:
            raise Fail("job", f"unknown channel {job.get('channel')!r}")
        if not os.path.normpath(job_path).startswith(os.path.normpath(ch["outbox"]) + os.sep):
            raise Fail("job", f"a {job['channel']} job must sit in {ch['outbox']}/")
        if job.get("check_only") is True:            # sign-in test: no file, no upload
            check_channel(access_token(os.environ.get(ch["token_env"], "")), ch["channel_id"], ch["title"])
            raise Checked()
        for k in ("video", "md5", "title"):
            if not job.get(k):
                raise Fail("job", f"missing field {k!r}")
        path = job["video"]
        if not os.path.isfile(path):
            raise Fail("file", f"video not found in repo: {path}")
        got = md5(path)
        if got != job["md5"]:
            raise Fail("file", f"md5 mismatch: file {got}, job {job['md5']}")
        tok = access_token(os.environ.get(ch["token_env"], ""))
        check_channel(tok, ch["channel_id"], ch["title"])
        out = upload(tok, job, path)
        vid = out["id"]
        v = verify(tok, vid)
        result = {"status": "uploaded", "id": vid, "url": f"https://www.youtube.com/shorts/{vid}",
                  "title": v["snippet"]["title"], "privacy_status": v["status"].get("privacyStatus"),
                  "upload_status": v["status"].get("uploadStatus"), "channel_id": ch["channel_id"],
                  "md5": got, "uploaded_at": now()}
        os.remove(path)
        print(f"   uploaded {result['url']} ({result['privacy_status']})")
    except Checked:
        result = {"status": "checked", "channel_id": ch["channel_id"], "title": ch["title"], "checked_at": now()}
        print(f"   sign-in OK for {ch['title']} (nothing uploaded)")
    except Fail as e:
        result = {"status": "failed", "step": e.step, "error": str(e), "failed_at": now()}
        print(f"   FAILED at {e.step}: {e}")
    except Exception as e:  # never leave a job without an answer
        result = {"status": "failed", "step": "unexpected", "error": repr(e)[:500], "failed_at": now()}
        print(f"   FAILED: {e!r}")
    with open(res_path, "w") as f:
        json.dump(result, f, indent=2)
        f.write("\n")
    return result


def main():
    retry_failed = os.environ.get("RETRY_FAILED", "false").lower() == "true"
    jobs = sorted(p for c in CHANNELS.values() for p in glob.glob(f"{c['outbox']}/*.json")
                  if not p.endswith(".result.json"))
    results = [r for r in (process(p, retry_failed) for p in jobs) if r]
    print(f"{len(results)} job(s) processed, {sum(r['status'] == 'failed' for r in results)} failed")
    return 1 if any(r["status"] == "failed" for r in results) else 0


if __name__ == "__main__":
    sys.exit(main())
