# Narration: shared rules for Brainy Goggles and Ticks & Tycoons

Each channel keeps its own style, engine, visuals and steps. This file covers the voice and what is timed to it.

| channel | ElevenLabs voice | voice_id | read |
|---|---|---|---|
| Brainy Goggles | Mike Mills – Engaging Social Media | `x2Mp3WLNhBEjiIBi4a4f` | curious, playful, dry on the punchline |
| Ticks & Tycoons | Mike Mills – eLearning & Training | `FGr8QGkaG37Ub1YI8tEG` | clear, engaged instructor |

**Scope: ElevenLabs makes the narration audio (and reports its own word times) and nothing else.** Captions, lip sync, visuals, music,
effects, mixing, rendering and QC stay in our pipeline. Never use a channel's voice on the other channel.
Keys stay in the Claude connector: never in this repo, a script or a chat.

## 1. Script
- US audience, simple spoken English (see "Simple English" below). Open on a specific visual question, a surprising result or a discrepancy; keep
  the viewer oriented as evidence builds; answer the opening question; end on a payoff, callback or useful question.
- Save two things in the channel's `episodes/<slug>/` folder in this repo: `script.json` (only words that are said) and
  `VOICE-DIRECTION.md` (the performance take). Copy the channel's `templates/`.
- Direct with punctuation, varied sentence lengths, sparing CAPITALS and deliberate pauses: curiosity, reveal, reset, dry
  punchline. Tags such as `[curious]` or `[pause]` work only on `eleven_v4` / `eleven_v3`, and live only in VOICE-DIRECTION.md.
  Captions contain only words the narrator says.

### Simple English (from the user, 15 Dec 2026; both channels)
- Use words a 10-year-old knows. Short sentences: about 10 words or less, one idea each.
- Talk to "you" and "your". Say it the way you would tell a friend.
- No science, finance or textbook words when an everyday word works: "tiny blood tubes get tight", not "blood vessels constrict".
  If a lesson is ABOUT a term (Ticks & Tycoons: "stop loss"), say the term once and explain it at once in plain words.
- Simple must still be true. Never drop a "may", "often" or "one idea is" that the facts need.
- Before generating the voice, read every line and mark any word a 10-year-old may not know, and any sentence over about 12 words. Rewrite them.

### Go-viral rules (from the user, 15 Dec 2026; the same for BOTH channels, every Short)
Our Shorts teach a fact and people swipe on: 12 Brainy Goggles Shorts had 0 comments. The one that made people FEEL something (the old bird) got about
four times the likes per view. So every script must have all of these:
1. **Feel.** Pick ONE feeling before writing: "wow", "aww", "ha, that's me" or "wait, what?". Write it in VOICE-DIRECTION.md. Line 1 and the
   face on screen must already give it. Talk about the viewer's own life, or someone they love, not about "people" or "scientists".
2. **Do.** Give the viewer one tiny thing to do while watching: a test, a guess, a bet ("I bet you yawn before this video ends").
   It must be safe, take 3 seconds and really work. If nothing fits, use a guess with the answer later in the Short.
3. **Send.** One line people would send to a friend: short, true, about "you", and clear even with no context.
4. **Answer.** End on a question people can answer in a few words ("Which one are you?"). It can be the loop line. Never beg for likes, shares or subscribes.
5. **Follow up on winners.** Before taking the next topic, read this channel's last 10 Shorts (Zapier YouTube read; Ticks & Tycoons needs its own
   connection_id). A winner is at least 48 hours old with 3 times the channel's middle (median) views, or 3 times its middle likes per view with
   1,000+ views. If there is a NEW winner, add 2 follow-ups under "Winner follow-ups" at the top of this channel's queue: same FEELING, new topic,
   new example, new look, and still inside the channel's topic rule. Take those first, at most one a day. No winner, or the read fails: just use the queue.

Limits: line 1 must be true, never a trick. No fear about health, no fake urgency. Ticks & Tycoons: the feeling comes from everyday life and curiosity,
never from profits, getting rich, or fear of losing money.
**Check before the voice:** point to the feeling, the thing to do, the line to send and the question. If one is missing, rewrite.
Use the "First line" written in the topic queue unless the fact check shows it is wrong; then fix it and say so in the report.

## 2. Generate
0. Run setup and words.py with the network guard, in the SAME command: `source shared/tools/net.sh; bash <setup.sh> ...`
   Without it a half-blocked Whisper download can hang the run.
1. Ready check: the `mcp__Elevenlabs_MCP__` tools are present (ToolSearch), `account_get_usage` shows enough credits left
   (about 1 per character), and `curl -sS -o /dev/null -w '%{http_code}' https://elevenlabsusercontent.com/` is not `000`.
2. Ready: `creative_generate_speech` with the channel's voice_id, `model_id: eleven_v4`, `generations_count: 1`. Poll
   `creative_get_flow_run_status` until `all_completed`, then download `download_url` with curl. Never repeat a call to retry.
   Make ONE full take of the whole script. The finished result lists every word with its start time: save them as
   `take1.words.txt` ("word seconds" pairs, tags left out) and pass `--times`. This is the normal route; it is exact.
   (Whisper, when it can download, is the cross-check or the route for a recording that has no times.)
3. Not ready: use the previous local voice (`voice.py`; Brainy `am_puck` 1.05, Ticks `am_michael` 1.0), carry on, and say in the
   report which check failed.

## 3. The accepted recording is the timing master
```bash
<scripts>/py shared/tools/import_narration.py <project> --audio take1.mp3 --times take1.words.txt --words <faceless-shorts>/scripts/words.py
```
It writes `narration.wav`, `lines.json` and `words.json` (do not run voice.py after it). Time every reveal, gesture, chart
move and caption from those. After ANY replacement take: import again, then lip sync (Ticks), `check`, `cues`, mix and QC again.

## 4. Narration QC (add to the channel's own QC)
- [ ] right voice_id for this channel (or the report names the fallback)
- [ ] script.json and captions hold only spoken words; no tags
- [ ] the take says the approved script: transcribe with Whisper if installed, else compare the take's length and sentence count
- [ ] pauses in VOICE-DIRECTION.md survive in the timing; no clipped words at cuts
- [ ] reveals, gestures, chart moves and captions land on their words
- [ ] timing was rebuilt after the last replacement take
- [ ] final MP4: audio track present, full length, voice clear over music (loudness check), key frames looked at
Claude cannot hear audio. Do the measurable checks, and never write that a take was "listened to".

## 5. Topics and publishing
- Before choosing: read the channel's `topics.json` AND `_published.md`. Compare the learning objective and the example, not
  just the title. Log topic, premise, example, sources and status right after selection. A review render counts as used.
- The user's scheduled runs are approved to publish (confirmed 2026-12-15). Anything made outside them needs an explicit yes.
