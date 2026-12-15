# Publishing: GitHub first, Zapier only as the backup (both channels)

| channel | job folder | video folder |
|---|---|---|
| Brainy Goggles | `outbox/` | `videos/` |
| Ticks & Tycoons | `ticks-and-tycoons/outbox/` | `ticks-and-tycoons/videos/` |

1. At publish time, commit and push TWO files together: the checked MP4 in the video folder, and `<slug>.json` in the job folder:
   `{"channel": "brainy-goggles" or "ticks-and-tycoons", "video": "<path in this repo>", "md5": "<md5 of the checked MP4>",
   "title": "...", "description": "...", "tags": [5], "category_id": "27", "privacy_status": "public", "made_for_kids": false,
   "notify_subscribers": true, "embeddable": true, "default_language": "en", "default_audio_language": "en", "license": "youtube"}`
   Never push the job before the video has passed QC: the push itself publishes.
2. `git pull` every 15 s for up to 15 minutes until `<slug>.result.json` appears. It usually takes about a minute.
3. `"status": "uploaded"`: done. Use its `url`. The workflow already deleted the MP4. Do not upload again.
4. `"status": "failed"`:
   - step `job`, `file`, `sign-in`, `channel-check` or `upload-start`: nothing reached YouTube. Use the Zapier steps in your task.
   - any other step: it may have uploaded. Look at the channel's newest uploads first (Zapier YouTube read). If the title is there, use that
     link. Only if it is clearly absent, use Zapier.
5. No result after 15 minutes: delete the job file and push, wait 2 minutes, pull, then check for a result and check the channel's newest
   uploads as above. If you still cannot tell, STOP and report. Never risk a duplicate.
6. After a Zapier upload, `git rm` the MP4 and push. Say in the report which route published it.
