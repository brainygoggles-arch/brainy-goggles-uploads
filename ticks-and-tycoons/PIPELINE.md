# Ticks & Tycoons: how a daily Short is made (read this in full before every run)

You are making ONE YouTube Short for **Ticks & Tycoons** (@tickstycoons): trading concepts explained simply, plus the
stories of how companies rose and fell. Everything runs in a cloud workspace; the user's PC is not needed.
Read `STYLE.md` (art direction) and `REPO/shared/NARRATION.md` (voice, timing, ledger rules) in full too. Quality beats schedule: if anything is not right, do not publish.

Paths below: `REPO` = the clone of brainygoggles-arch/brainy-goggles-uploads, `TT` = `REPO/ticks-and-tycoons`,
`WORK` = your working folder (e.g. `/home/claude/tt-run`), `ENG` = `WORK/engine`.
Never change files outside `TT` (the rest of the repo belongs to the Brainy Goggles channel).

---

## 0. Setup (about 2 minutes)
```bash
SKILL=<folder of the faceless-shorts skill>          # load the skill with the Skill tool; use its folder
bash TT/engine/tools/setup.sh "$SKILL" WORK          # copies the engine, voice + capture + mixer, Rhubarb
```
A "Whisper model download FAILED" note is fine: word timing falls back to even spread inside each voice line.

## 1. Pick the topic (no repeats, real learning value)
1. Read `TT/data/topics.json` **every entry** and `TT/_published.md`.
2. **Take the next lesson from `TT/TOPIC-QUEUE.md`** (approved by the user; teach the basics in order). Company stories are paused.
3. Only if the queue is empty: search the web for a basic question beginners ask, one idea only. It must make sense to someone who has never
   bought a stock. Start from an everyday thing (pizza shop, concert tickets, auction), then go to the chart.
4. **Duplicate check:** compare the *learning objective* and the *example*, not the title. Reject the topic if a
   viewer of an earlier Short would learn nothing new. A related topic is fine only with a genuinely different
   objective; write the reason in `why_distinct`.
5. Add the entry to topics.json now with `status: "planned"` (fields listed in the file).

## 2. Research (every fact sourced)
- At least 2 reliable sources: exchange/regulator education pages, company filings or annual reports, established
  references (Investopedia for definitions, Murphy / Edwards & Magee for technical analysis), reputable news outlets.
- Never invent prices, dates, percentages, statistics, quotes or "X% of traders" claims. If you can't source it, cut it.
- Stories: verify every date and number. Real price data appears only as a few sourced points (`lineChart`),
  never as invented candles. Lessons: use **hypothetical** charts (the engine labels them automatically).

## 3. Script (`ENG/script.json`)
Reference scripts and voice takes: `TT/references/` (bid-ask spread, liquidity sweep); learn from them, never reuse their topics.
Copy `TT/templates/script.json` and `TT/templates/VOICE-DIRECTION.md` (save both in `TT/episodes/<slug>/`). Voice: ElevenLabs
"Mike Mills – eLearning & Training" (`FGr8QGkaG37Ub1YI8tEG`), read like a clear, engaged instructor. Music `desk`, `fadeIn: false`. **30–40 seconds = about 75–105 words** across 8–12 short lines. Each line can set a `key`
(the term highlighted in amber in the subtitles; must be a phrase that appears in that line).

**Go-viral rules:** follow them in `shared/NARRATION.md` for every Short (feel, do, send, answer, follow up on winners).

**Opening (most viewers swipe here):** line 1 is a question a real beginner has, in everyday words, and the everyday object is already on screen
and moving in frame 0. No fade from black, no greeting, no trading term in line 1. Something new by 4-5 s.

**Who is talking:** a friendly cartoon teacher who explains how things work. Never present it as a real person, trader, advisor or expert, and never
give advice. YouTube's monetization policy blocks AI personas that pose as human experts giving financial advice.

**Every Short must be clearly different:** new example, new setting, new opening picture and a new way to show the idea. YouTube does not pay for videos that look
made from one template.

**Lesson structure (CCL):** start with something specific the viewer can SEE and ask why it happened → define the term in
simple words → animate the example → answer the opening question → end on an observation they can apply, or ask what they
would look for or do next. Keep the question tied to the chart. Give the opening question space, and reset before a replay.

**Liquidity topics:** define liquidity first, in the same Short, if it fits naturally. A big institution may be described as a
*possible* counterparty when it helps. Plain language only: no "SMC" jargon in script or captions. A wick shows a price move. It
cannot show who placed orders, who took the other side, or whether anyone hunted stops on purpose.
Approved reference (tt-x0013): a candle dips below two recent lows and closes back above → define liquidity → hypothetical sell
orders trigger below the lows, and a large buyer could take the other side → name the sweep only after the reclaim is seen →
replay the same setup with price continuing lower → close: "Did price come back above, or did it keep going?"

Story shape (adapt it, don't force it):
1. **Hook (0–3 s):** start mid-action, the first frame already moving. Pick ONE hook type from the library below and
   don't use the same type as the previous 2 published Shorts (check `hook` in topics.json).
2. **Topic (≤ 4 s):** name the concept or company.
3. **Explain + demonstrate:** simple words, one idea per line, the visuals act out each sentence.
4. **Honest limits:** what this does NOT mean / what's uncertain.
5. **Takeaway:** one sentence to remember, ideally echoing the hook so the loop feels natural.

Hook library:
- *Puzzle on the chart:* "Where did this trend break?" (on-screen question, the answer is the video).
- *Myth to bust:* "Green candles mean buyers won. Not always."
- *Verified shocking number:* "This stock fell 96% in two years." (source on screen)
- *Cold-open moment:* start at the crash/peak, then "Let's rewind."
- *What would you do?:* a chart moment, "Buy, sell, or wait?", then explain why the question is wrong.
- *Before/after:* the same chart with and without one concept applied.

Rules that are never broken:
- Education only. **No** buy/sell calls, entries, price targets, "this stock will…", guaranteed profits, leverage hype,
  fake urgency, or personal advice. Explain uncertainty where it matters.
- Original wording. Don't copy any creator's script or catchphrases.
- Simple English for a US audience: follow "Simple English" in `shared/NARRATION.md`. Explain each trading term in plain words the first time it appears.
- Title: short, curious, accurate, **under 60 characters, ends with " #shorts"**.

## 4. Voice, timing, lip-sync
```bash
cd ENG
# 1) make the ElevenLabs take as REPO/shared/NARRATION.md section 2 says, then import it as the timing master:
../scripts/py REPO/shared/tools/import_narration.py . --audio <take> --times <take>.words.txt --words ../scripts/words.py
#    fallback voice only if that file's ready check fails:  ../scripts/py ../scripts/voice.py . && ../scripts/py ../scripts/words.py .
../scripts/py tools/lipsync.py . WORK/tools/rhubarb/rhubarb   # data/mouth.json + data/level.json (presenter)
```
If the narration is under 28 s, add one useful sentence (never filler); over 42 s, cut.

After a replacement take, run this whole step again, then `check`, `cues`, mix and QC.

## 5. Scene plan, then `ENG/src/shots.js`
Write a short plan first: for every line, the visual, what moves, the camera, and the transition.
**The visuals must be designed for this concept.** Before writing, read `visual_method` of the last 5 entries in
topics.json and don't reuse the same opening composition, camera move or main device.

Write `ENG/src/shots.js` (replace the file). Start from `ENG/examples/market-structure/shots.js` (lesson with candles)
or `ENG/examples/scene-helpers-demo.shots.js` (all helpers), but build fresh scenes for the new topic.
`buildShots()` returns `{ shots, cues, bubble }`.

Engine API (all times in seconds on the narration clock):
- Timing: `L(i)` line start, `Le(i)` line end, `Wd('word', i)` start of a word in line i, `T.dur` total.
- Shots: `{ id, at, draw(lt, d, t), trans: 'cut'|'fade'|'wipe', note, noSubs, noBubble }`. Default is a hard cut.
  Use `fade` only into the takeaway; `wipe` at most once.
- Price path: `buildCandles({ start, seed, legs: [{ to, n, wick?, counter? }, { o, h, l, c }] })` returns `{ candles, pivots }`.
  Design each swing on purpose so the chart shows exactly what the narration says.
- Chart: `ch = makeChart(candles, BOX)`; `ch.fit(i0, i1, pad, {lo, hi, right})` gives a camera view; `ch.mix(a, b, k)` blends views
  (use `E.cam(seg(t, t0, t1))` for camera moves). `ch.draw({ view, reveal, focus, volume })`: `reveal` is fractional,
  so the last candle forms along its real path.
- Annotations: `ch.level(price, k, {label, from, labelAt})`, `ch.zone(lo, hi, a, b, k, {label})`, `ch.trend(i0, p0, i1, p1, k, {ext})`,
  `ch.swing(i, price, 'HH', k, {above, color})`, `ch.note(i, price, 'text', k, {dx, dy})`.
- Scene helpers (`./core/scene.js`): `BOX`, `BOX_TALL`, `BUB`, `BUB_CENTER`, `header(kicker, title, k)`, `hookHeadline(l1, l2)`,
  `dimPanel(a)`, `stamp(text, t0, t)` (max once per video), `possibleFuture(ch, pts, k, color, label, sub)`,
  `bigNumber(lt, value, caption, source)`, `timeline(t, items)`, `lineChart(k, pts, {unit, source})`,
  `takeaway(t, lead, l1, l2, tLead, t1, t2)`, `compareBars(t, t0, left, right)`.
- Drawing (`./core/lib.js`): `text`, `chip`, `penStroke`, `penCircle`, `rise`, `seg`, `E.*` easing, palette `C.*`, fonts `FONT.*`.
- Presenter bubble: `bubble` keyframes `[{ t, ...BUB, enter: true }, { t, ...BUB, look: 'chart', side: -1, dur: 0.3 }, { t, ...BUB_CENTER, dur: 0.9 }]`.
  He enters **after** the hook (the hook belongs to the visual), glances at the chart while it's being read, and may
  step forward for the takeaway. Keep him out of the hook frame.
- Sound cues: `cues.push({ t, type, gain })` with types `pop`, `tock`, `slide` (+`dur`), `thud`, `slam`, `zip`. Keep them few and soft.

## 6. Quality control (never skip; never publish an unchecked video)
```bash
node tools/capture.mjs check                         # must print CHECK OK; read the shot + caption list
node tools/capture.mjs sheet review/all.jpg 0.5 10   # then LOOK at every frame (Read the image)
node tools/capture.mjs frames review/k "t1,t2,..."   # full-size key frames: hook frame 0, each new scene, the stamp, the end
```
Check every frame for:
- text collisions
- anything under the presenter circle or the subtitles
- labels landing late (they should appear just before their word)
- a chart that doesn't match what's said
- green/red used for anything except price direction
- missing "Hypothetical example" tag on hypothetical charts
- unreadable text
- empty dead frames
- the same move repeated 3+ times
- generic "AI slideshow" feel
- candle moves, stop markers, labels and captions off the accepted narration
- every item in the Narration QC list (`REPO/shared/NARRATION.md` section 4)

Fix, re-check, repeat. Then score each item and record the result in the topic's `qc` field:
topic distinct · clear objective · accurate · original script · chart examples correct · visuals explain the idea ·
narration clear · subtitles readable · technically valid · licensed assets only · no advice/hype · not repetitive.

**Status:** `APPROVED` (publish) · `REQUIRES REVISION` (fix, then re-check) · `REJECTED` (stop, don't publish, report why).

## 7. Render
```bash
node tools/capture.mjs cues && ../scripts/py tools/mix.py . && node tools/capture.mjs video renders/final.mp4
```
Check the file: duration 28–42 s, 1080×1920, under 25 MB (else `ffmpeg -crf 23` re-encode). Extract 3 stills from the final MP4 and look at them.

## 8. Hand-off (GitHub, works with the PC off)
**Route: follow `REPO/shared/PUBLISH.md`: GitHub uploads first.** The raw link check below is only needed for the Zapier backup.

File name = title without " #shorts", characters `\ / : * ? " < > |` removed, spaces → "-", plus ".mp4".
Commit it to `TT/videos/<name>` on `main`, push with `-c push.negotiate=true` (user.name "Ticks & Tycoons bot",
user.email "brainygoggles@gmail.com"). Check that `https://raw.githubusercontent.com/brainygoggles-arch/brainy-goggles-uploads/main/ticks-and-tycoons/videos/<name>`
answers with the full content-length. VIDEO = that URL.

## 9. Publish: the Zapier BACKUP (only when `REPO/shared/PUBLISH.md` says so; Ticks & Tycoons only)
1. **Safety check first:** `youtube_find_channel` (read) with `connection_id: 02676ee2-a3bc-8860-9b7e-66df9b9b0cfd` and no params
   must return channel id **UCILnVTiH3EMnmCpPAQz4V5g** ("Ticks & Tycoons"). If not, STOP: never upload to another channel.
2. Upload with `execute_zapier_write_action`, selected_api `YouTubeV4CLIAPI`, action `upload_video`, tool_name
   `youtube_upload_video`, **connection_id `02676ee2-a3bc-8860-9b7e-66df9b9b0cfd` (always pass it; the default is Brainy Goggles)**:
   - video = VIDEO
   - title = the title unchanged
   - description = 1–2 sentences on what the viewer learns, then the line "Educational content, not financial advice.", then 3–5 hashtags incl. #shorts
   - tags = 5 relevant (no #)
   - category_id "27" (Education)
   - privacy_status "public"
   - made_for_kids false
   - notify_subscribers true
   - embeddable true
   - default_language "en"
   - default_audio_language "en"
   - license "youtube"
3. Link: `https://www.youtube.com/shorts/<id>`. Then delete the video from `TT/videos/` (git rm, commit, push).

## 10. Log
- topics.json entry: `status "published"`, title, url, qc.
- Append to `TT/_published.md`: `- YYYY-MM-DD | id | topic | title | link | QC status`.
- Commit + push.

## 11. Report
SendUserMessage: title, YouTube link, pillar (lesson/story), what you fixed during QA. If any step failed: which step, why,
and that nothing was published (status in topics.json stays "planned" or "rejected" with the reason).
