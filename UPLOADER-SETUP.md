# Own YouTube uploader: one-time setup (about 20 minutes)

Uploads go from this repo straight to YouTube through **your own** Google API project, run by GitHub Actions
(`.github/workflows/youtube-upload.yml` + `tools/yt_upload.py`). No Zapier, and your PC can be off.
Do these steps once, signed in as **brainygoggles@gmail.com**. Never paste the client secret or the refresh tokens
into a chat, an issue, a commit or any file: they go only into GitHub's secret settings (step 4).

## 1. Google Cloud project
1. Open https://console.cloud.google.com and create a project, e.g. **Brainy Goggles uploader**.
2. **APIs & Services → Library**: search **YouTube Data API v3** → **Enable**.

## 2. Sign-in app (OAuth consent screen)
1. **APIs & Services → OAuth consent screen** (may be called **Google Auth Platform**) → **Get started**.
2. App name **Brainy Goggles uploader**, support email brainygoggles@gmail.com, audience **External**,
   developer contact brainygoggles@gmail.com → create.
3. **Audience** → **Publish app** → confirm, so the status reads **In production**.
   (In "Testing" the sign-in stops working after 7 days.) You do NOT need Google verification for your own use;
   you'll just see an "unverified app" warning when you sign in.

## 3. Client ID
1. **APIs & Services → Credentials → Create credentials → OAuth client ID**.
2. Application type **Web application**, name **uploader**.
3. **Authorized redirect URIs → Add URI**: `https://developers.google.com/oauthplayground`
4. **Create**. Keep the **Client ID** and **Client secret** on screen for steps 4 and 5.

## 4. Get one refresh token per channel (in the browser, nothing to install)
1. Open https://developers.google.com/oauthplayground
2. Gear icon (top right) → tick **Use your own OAuth credentials** → paste the Client ID and Client secret → close.
3. Left box **Input your own scopes**, paste exactly:
   `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly`
   → **Authorize APIs**.
4. Sign in as brainygoggles@gmail.com. When asked which channel/account, pick **Brainy Goggles**.
   On "Google hasn't verified this app": **Advanced → Go to Brainy Goggles uploader (unsafe)** → **Continue/Allow**.
5. Back in the Playground: **Exchange authorization code for tokens**. Copy the **Refresh token** →
   this is `YT_REFRESH_TOKEN_BRAINY`.
6. Repeat 3-5 and pick **Ticks & Tycoons** this time → that refresh token is `YT_REFRESH_TOKEN_TICKS`.
   (If it doesn't ask which channel, open the gear icon, untick/tick nothing, just click **Authorize APIs** again in a
   private browser window.)

## 5. Put the 4 secrets in GitHub
https://github.com/brainygoggles-arch/brainy-goggles-uploads/settings/secrets/actions → **New repository secret**, four times:

| Name | Value |
|---|---|
| `YT_CLIENT_ID` | the Client ID |
| `YT_CLIENT_SECRET` | the Client secret |
| `YT_REFRESH_TOKEN_BRAINY` | refresh token from the Brainy Goggles sign-in |
| `YT_REFRESH_TOKEN_TICKS` | refresh token from the Ticks & Tycoons sign-in |

Secrets stay hidden even though the repo is public.

## 6. Tell Claude "done"
Claude then runs a **private** test upload on each channel to confirm the sign-in, the channel check and that
public uploads are allowed, deletes the test videos' files from the repo, and switches the four scheduled runs from
Zapier to this uploader (Zapier stays as a fallback for the first days).

## How it works (for reference)
- A run commits the checked MP4 plus a job file `outbox/<name>.json` (Ticks & Tycoons: `ticks-and-tycoons/outbox/`).
- The push starts the **YouTube upload** workflow. For each new job it checks the MP4's md5, signs in as that
  channel, refuses to upload if the signed-in channel id isn't the expected one
  (Brainy Goggles `UC4iFDeiypdMq5BTmrPxeUng`, Ticks & Tycoons `UCILnVTiH3EMnmCpPAQz4V5g`), uploads, then writes
  `<name>.result.json` (`status`, `id`, `url`, or `step` + `error`) and deletes the MP4.
- Retry a failed job: Actions → **YouTube upload** → **Run workflow** → tick *Retry jobs whose last attempt failed*.
