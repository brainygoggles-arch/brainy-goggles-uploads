# Brainy Goggles uploads
Temporary hand-off for daily Shorts: each video is pushed here, uploaded to YouTube, then deleted.

- Own uploader (GitHub Actions + the channels' own Google API project): `tools/yt_upload.py`,
  `.github/workflows/youtube-upload.yml`, queue in `outbox/` and `ticks-and-tycoons/outbox/`. Setup: `UPLOADER-SETUP.md`.
- Zapier is the older route and the fallback.
