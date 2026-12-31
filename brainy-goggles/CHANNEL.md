# Brainy Goggles: channel rules (read in full; wins over the faceless-shorts skill where they differ)

Read `shared/NARRATION.md` too. Style, engine and steps stay those of the skill's `brainy-goggles` style (its STYLE.md).

- **Voice:** ElevenLabs "Mike Mills – Engaging Social Media", `x2Mp3WLNhBEjiIBi4a4f`.
- **Length:** 18-24 seconds (about 50-68 spoken words), from the user on 31 Dec 2026 (see "Rewatch fixes"). Was 22-32 s.
  Exception since 17 Dec 2026 (Spit: 57 s, 88.4 % stayed): the series "It Just Stopped" may run 50-58 seconds (about 150-165 words), evening run only. Everything else keeps 18-24 s.
  The series runs at most every other evening (see "Viral fixes" B).
- **Story (CCL):** open on a concrete everyday science puzzle → an escalating demonstration the viewer can follow → the cause →
  proof or a consequence → back to the opening image or idea for the payoff. Show what changes at each step.
- **Visuals:** always the traced `gog()` rig, pastel rooms, facial acting, one-word Montserrat captions.
- **Timing:** one script line = one cut. Sentences are spoken whole; cuts sit on the real clause boundaries in the recording.
  Use `Wd(word, line)` for reveals and gestures. Pauses are performed, then kept in the timing.
- **Performance reference (the spoon episode):** opens with real curiosity, smiles on the upside-down joke, lets the change back
  to upright breathe, pauses before "The distance," reads the ray explanation clearly, lands the soup joke dry.
- **Topic ledger:** `brainy-goggles/topics.json` (status planned | review | published | rejected) plus `_published.md`.
- **References:** `brainy-goggles/references/` (spoon script + voice take for curiosity-to-reveal pacing; ice script for the visual payoff and callback). Learn from them, never reuse their topics.

**Go-viral rules:** follow them in `shared/NARRATION.md` for every Short (feel, do, send, answer, follow up on winners).

## Rewatch fixes (from the user, 31 Dec 2026; these win over everything else in this file, "Viral fixes" included)
Why: in the 42 Shorts with final numbers, the three that broke out (Spit 28.1k, Knuckles 27.7k, Voice 13.4k) had 95-105 % average viewed
(people watched to the end and went round again); the other 39 sit around 75 % and stop at 1,000-2,600 views. Engaged % (the first-second
number) does not separate them: 54 % for the three, 56 % for the rest (correlation with views 0.02; average % viewed: 0.35).
So the job of every Short is now: make people watch to the end AND want to see it again. Do R1-R5 in every run, morning and evening.

### R1. Main goal: average % viewed 90 %+
It is the number every run aims at and reports first (PERFORMANCE.md section 2). Engaged % stays the second number.

### R2. One rewatch reason per Short (write it before the voice)
Pick ONE and write it in script.json: `"rewatch": {"type": "...", "how": "one sentence: why someone goes back to second 0"}`.
- **try-twice:** the viewer does it, then the Short makes them do it again and it changes (Knuckles: "now try it twice").
- **hidden detail:** frame 0 or the first 3 s hold something that only makes sense after the reveal (a clue in plain sight, a prop that was
  already doing it). Never say "watch again"; the reveal itself should make them want to.
- **ear or eye payoff:** a sound or picture worth seeing or hearing again (Voice: the two hellos).
- **seamless loop:** the last line stops mid-thought and line 1 finishes it, so the join is hard to notice.
  Every Short still has the spoken loop of "Viral fixes" D; the seamless loop counts as the reason only when the join really is hard to spot.
Check before the voice: if you cannot say in one sentence why someone would watch the first 3 seconds again, rewrite.

### R3. Shorter: 18-24 seconds (about 50-68 spoken words)
Cut the explanation first, never the payoff or the rewatch reason. One cause line, at most two. No closing-question beat on its own:
fold the question into the loop line. The two 23-second Shorts so far (Lips, Nose takes turns) both reached 90 %+ viewed.

### R4. Break the template
- **Titles:** never "Try It" in the title. Do not use the same title pattern as either of the last 2 Shorts (patterns: "Why ...?",
  "Can you ...?", a plain statement, "Your X just ...", "What if ...?", a number). Write it in script.json `"title_pattern"`. Keep the search phrase (F).
- **Look:** a different first-scene type, setting and main prop from the last 2 Shorts (read their script.json and shots.js).
- **Format:** at least 1 in 3 Shorts is not a "why" explainer: myth vs fact, "what would happen if", a one-number fact, or a challenge.
  Log `"format"` in script.json and topics.json.

### R5. Topic choice
The viral check (A) stays as a filter (5 or more of 7). Between topics that pass, take the one with the strongest rewatch reason (R2).

## Viral fixes (from the user, 18 Dec 2026; these win over everything else in this file and over the order of TOPIC-QUEUE.md)
Why: most Shorts stop at 1,000-1,700 views because they fail YouTube's first small test audience; the two that broke out (Spit, Voice)
made people feel something about themselves in the first second and kept them waiting for something the whole way. Research notes and
sources: `performance/RESEARCH-2026-12-18.md`. Do all of A-G in every run, morning and evening.

### A. Viral check: before you mark a topic [x]
Take the first fitting `[ ]` topic as TOPIC-QUEUE.md says, then score it. Take it only if it scores 5 or more out of 7.
1. **Demand (0-2).** YouTube Data API through Zapier (`youtube_make_api_get_request`, GET, fail_on_errors "false"):
   `https://www.googleapis.com/youtube/v3/search` with part=id, q=<the plain question a viewer would type>, type=video, videoDuration=short,
   order=viewCount, publishedAfter=<18 months ago>, maxResults=8, relevanceLanguage=en; then `videos` with part=snippet,statistics for those ids.
   Try two wordings. Count only results clearly about the same thing (judge by the title). 2 = two or more such Shorts with 1M+ views;
   1 = one with 1M+, or two with 100k+; 0 = less. Read titles and view counts ONLY: never watch, transcribe or copy another creator's script, order or pictures.
2. **Felt on you within 3 s (0-2).** 2 = it happens to YOUR body or day and we can show it on a real object by 3 s (Spit: a cracker turns to dust).
   1 = relatable but shown only by explaining. 0 = about the world, animals, space.
3. **"That's me" or "try it now" (0-1).** A gross-funny moment, or something the viewer can test while watching.
4. **Search phrase (0-1).** There is a plain phrase people type ("why does my stomach growl"). It goes in the title (see F).
5. **Our own angle (0-1).** Our reveal is not simply the same reveal as the 1M+ Shorts found in step 1.
If it scores under 5: change it to `[-] (date) skipped by viral check: score n/7, <reason>` and check the next fitting topic (queue items
4-6 may run in the evening when the series rests, see B). If nothing in the queue scores 5+, research 3 new topics with the "Topic rule" and check them.
If still nothing reaches 5, take the highest score and say so in the report. Write the result in script.json:
`"viral_check": {"score": n, "demand": [["title", views], ...], "parts": {...}, "phrase": "..."}`.
Be honest about it: the check raises the odds, it does not predict. Spit's topic had low demand (best similar Short 52k) and still got 28k;
Burps had strong demand (similar Shorts 3-4M) and got about 2,000.

### B. Series spacing (YouTube's "inauthentic content" rule)
YouTube does not pay channels with too much "content that looks like it's made with a template", including "characters put in the same situation
over and over with the same outcome". So "It Just Stopped" runs **at most every other evening** and never twice in a row. Every new one changes
its shape too: a different first-scene type, setting and kind of payoff from the last two. On the other evenings take the best viral-check topic from the Queue.

### C. Hook chain (target: 75% "stayed to watch")
Before the voice, add `"hook_chain"` to script.json: one row per line, `[estimated second, line index, "what the viewer is waiting for now"]`
(about 2.8 spoken words a second). No stretch longer than 3 seconds may have nothing pending. An explanation line must open a new question or
ride on a picture or joke: not "A tiny muscle in your throat should open", but "You have a bouncer in your throat. And he just locked the door."
After the import, check it again with the real word times. Targets: YouTube Studio "Stayed to watch" 75%+ (the user sends it; Spit 88%, Voice 79%),
and engaged views / views 60%+ in the API.

### D. Spoken loop
The video loops, so the last spoken line must lead straight into line 1. Read "last line + line 1" aloud as one: it must make sense
(e.g. "...and that is exactly how it starts." -> "Your burps just quit."). The comment question comes just before that last line, or is the last line
when it flows into line 1. The last frame still matches frame 0, with no outro longer than 0.25 s.

### E. Safe zone (the YouTube app covers parts of the frame)
The app puts its buttons on the right and the title and channel name at the bottom. No official pixel numbers exist, so use this cautious box:
**x 100-880, y 220-1500.** Faces, key props, labels, numbers and captions stay inside it; backgrounds and decoration may fill the whole frame.
prep_project.py now keeps captions inside it. QA: `bash brainy-goggles/tools/safe_zone.sh <project>/renders/<name>.mp4 <project>/review/safe.jpg`,
then look at the sheet: nothing that matters may sit under the red bands.

### F. Search phrase
The title keeps the curiosity hook AND includes the plain phrase from A.4, under 60 characters with " #shorts" (e.g. "You Can't Burp Anymore. Now What? #shorts",
"Why You Jerk Awake Falling Asleep #shorts"). The description's first sentence asks that question in plain words. Say the phrase in the voice
in the first 10 seconds only if it sounds natural.

### G. Pace
Two Shorts a day, at the two scheduled times, never more from these runs (cutting to one a day is the user's call; unchanged on 31 Dec). If the channel already had 3 or more Shorts in the last 24 hours
(the user's own reels count), say so in the report.

## Step 0, every run: check old Shorts first (from the user, 16 Dec 2026)
BEFORE choosing the topic, read `brainy-goggles/performance/PERFORMANCE.md` in full and do it: check how the older Shorts did, learn from it,
and use it in today's Short. Its "First second" and "Current test" sections win over the rules below for the opening (first 2 seconds), over
"Use the First line written in the topic queue" in shared/NARRATION.md too. Add its short report to the run's normal message.
If the check fails, say so and make the Short anyway. This is for Brainy Goggles only.

## Retention rules (from the channel's own YouTube data, 15 Dec 2026; these win over everything above)
What the first 10 Shorts showed: about half the viewers leave at once, most of the rest leave at 4-5 s when the setup starts, and more
leave when a diagram explanation starts. Those who stay watch to the end. So:
1. **Surprise first.** Line 1 states or shows the surprising RESULT, not the plain question. The result is already happening in frame 0.
   Not "Why does metal feel colder?" but "This pan feels freezing. So why is it melting ice faster than wood?"
2. **No fade from black, no empty lead-in.** Run `python3 brainy-goggles/tools/prep_project.py <project>` right after new_video.sh. Use
   `"lead": 0.1, "outro": 0.25`. Frame 0 must work as a thumbnail: big subject, face reacting, at most 3 words on screen, clear without sound.
3. **Second surprise by 4-5 s.** Never a setup line there ("grab a...", "to see why...", "let's...", "here's the trick").
4. **Explain the cause in under 8 s** in total, on the real object while it keeps moving. No cutaway diagrams, molecules or bar charts unless
   the object itself is on screen.
5. **Frame close.** In the first 8 s the hero's head or the key prop fills at least a third of the frame width. No wide shots with empty walls.
   New picture every 1-2 s for the first 8 s, then every 1.5-2.5 s.
6. **Loop.** The last line leads back into the first, with no dead air. Often end on a short question people can answer in a comment.
7. **Topics:** things from the viewer's own daily life; see "Topic rule".
CCL still applies, compressed: result -> twist -> cause -> proof -> callback.

Check before rendering: read line 1 and look at frames 0.0, 1.0, 4.5 and 8.0 s at full size. If any could be cut, or does not add something new,
rewrite it. Log `"retention_test": true` in the topics.json entry.
**Test and goals:** now in `performance/PERFORMANCE.md` (engaged views / views: goal 60%, was about 52%; average percentage viewed: goal 80%).

## Topic rule (from the user, 15 Dec 2026; wins over any habit of picking trending news)
The viewer must think "that happens to me". Use `brainy-goggles/TOPIC-QUEUE.md` first, from the top. For a new topic, all four must be YES:
1. Has it happened to most people recently (body, home, food, sleep, phone, weather)?
2. Can you understand it in 1 second with the sound off?
3. Is the real reason different from what most people guess?
4. Would someone send it to a friend and say "this is you"?
No space news, rare animals or far-away records. Research on the web (science sites, universities, hospitals, journals), not by browsing
YouTube Shorts. An existing reel may inspire; never copy its script, idea order or visuals.

## Must look hand-made, not templated
YouTube does not pay for videos that look made from one template. Every Short needs its own setting, opening picture, example and way of
showing the cause. The host, colors and captions may stay the same; the story and shots may not.

## Simple words (from the user)
Follow "Simple English" in `shared/NARRATION.md`. If a line needs a science word to work, show the thing and use the everyday word instead.
