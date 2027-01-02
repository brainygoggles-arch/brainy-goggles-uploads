# Performance loop (asked for by the user, 16 Dec 2026)

Every run, morning and evening, does this BEFORE choosing the topic: **check old Shorts -> learn -> make the next one better.**
At most 10 minutes. If a read fails, note it in the report and carry on: a failed review never stops the new Short.
Numbers live in `shorts.json`; `python3 brainy-goggles/tools/perf.py` does all the arithmetic. Never work out medians by hand.

## 1. Check (Zapier YouTube read, default connection = Brainy Goggles)
Use `_zap_raw_request` / `youtube_make_api_get_request` with method GET and fail_on_errors "false".
Three checks per Short, because views come in waves and YouTube's numbers arrive at two speeds:

| check | when | read | write in shorts.json |
|---|---|---|---|
| early | 9-13 hours old. Each run normally finds the previous run's Short here (about 11 h), so it is like for like | youtube/v3/videos, part=snippet,statistics | `early`: {age_h, views, likes} |
| day 1 | 14-30 hours old (the Short from the same slot yesterday) | same as early | `day1`: {age_h, views, likes}. A second wave often starts 5-15 hours after publishing, so an early number never means "it died" |
| final | 4+ days old and the numbers exist (YouTube Analytics is about 3 days behind) | youtubeanalytics v2/reports, dimensions=video, metrics=views,engagedViews,averageViewPercentage,likes,comments,shares | `final`: {...} |

With the final check, also read where people leave: same reports URL, dimensions=elapsedVideoTimeRatio, metrics=audienceWatchRatio,
filters=video==ID. Divide by the first value and save `hold`: {"1s","3s","5s","8s","half","end"}. Save `biggest_drop`: the steepest
stretch of about 2-3 s, in seconds, and what was on screen then (use the episode's script.json).
Add every new public Short to `shorts.json`, the user's own reels too. Public view counts can be lower than YouTube Studio's.

### What was said (get it yourself; NEVER ask the user to send a script or transcript)
Read what each checked Short actually says, with times, before judging it. Use the first source that exists and write it in its `script` field:
1. `brainy-goggles/episodes/<slug>/` (or `references/`): script.json + the `*.words.txt` word times. Every run saves both, and shots.js, for its new Short.
2. `performance/transcripts.json`.
3. Not there (the user's own reels, old Shorts): read YouTube's captions. Only the channel's own videos work, with the default connection:
   GET youtube/v3/captions?part=snippet&videoId=ID -> take the track's id -> GET youtube/v3/captions/<track id>?tfmt=srt. It comes back as text.
   Add it to transcripts.json as [second, text] pairs. Captions appear a few minutes after upload and are automatic, so names can be wrong.
Then answer two questions: what are the words in the first 2 seconds, and what is being said at `biggest_drop`?

## 2. Learn (perf.py prints this)
- **Main number (from 31 Dec 2026, CHANNEL.md "Rewatch fixes"): average % viewed.** Usual about 75 %, goal 90 %+. Over 100 % means people
  watched it again; the three Shorts that broke out had 95-105 %. With `biggest_drop` it shows where the middle fails.
- **Second number: engaged % = engaged views / views.** It shows whether the first second works. Usual 56 %, goal 60 %. On its own it
  does not predict views here (correlation 0.02 over 42 finals).
- **Likes per 100 engaged views:** whether the story works for the people who stay. Usual 2.2.
- "Stayed to watch" in the Studio app is a DIFFERENT number (higher). Never compare it with engaged %.

**One Short proves nothing.** Normal Shorts here swing from 44% to 57% for no clear reason. So:
- Never change a rule because of one Short, or because of early numbers.
- A test ends after 8 Shorts with final numbers. Keep the change if their middle engaged % is 5 or more points above the old one; drop it
  if it is 5 or more below; otherwise write "no clear difference" and test something else.
- Between the two styles inside a test (4 Shorts each), 7 points or more is a real hint; less is noise.
- The same kind of moment is the biggest drop in 3 of the last 5 final checks: the next Shorts must change that moment.

## 3. Use it in the next Short
Follow "First second" and "Current test" below. Write in the script.json of every new Short:
`"opening": {"style": "face" or "object", "first_line": "...", "rejected": ["...", "..."], "learned_from": "one line: what old Shorts changed here"}`

### First second (the biggest leak: about half the viewers are gone)
- [ ] Before the voice, write 3 different openings and pick the strongest. The queue's "First line" is one of the three and may be shortened.
- [ ] Line 1: 8 words or fewer, finished within about 2 seconds. Say the thing people FEEL first; the explanation comes later.
- [ ] Frame 0 has ONE subject, at least half the frame wide, with one clear emotion or action.
- [ ] 3 words or fewer on screen in frame 0 (the caption not counted). Never a label AND a speech bubble together.
- [ ] Something clearly moves or changes within the first 0.5 s, and the picture changes by 2 s.
- [ ] Small-screen test: look at frames 0.0, 0.5 and 1.0 at 270 px wide. If you must read to get it, redo it.

### First second, the SOUND (from the user, 16 Dec 2026: it matters as much as the picture)
The voice must sound most alive in line 1, not at second 8.
- [ ] Direct it: put the feeling in the tag and make it strong ([shocked], [laughing], [whispering a secret], [excited]), never a calm or "explaining"
      start. CAPITALS on the one word that carries the feeling, and that word is among the first 3 or 4.
- [ ] No dramatic pause inside line 1. The pause, if any, comes after it.
- [ ] One real sound from the picture in the first 0.3 s (a gasp, a chop, a ring, a "hello"), not just a whoosh. It must not cover a word.
- [ ] Music stays low under line 1. Never an intro sound or music before the voice.
- [ ] Ear and eye say the same thing: the feeling word lands on the face or action that shows it.
- [ ] After importing the take run `<scripts>/py brainy-goggles/tools/open_check.py <project>`, and after the final render again with `--video renders/<name>.mp4`.
      It checks start, words, pauses, pitch and loudness. Pitch is a hint, not a law: a whispered or deep opening may be low on purpose; say so in VOICE-DIRECTION.md.
- [ ] If it says FIX: first shorten line 1 or change the tag. At most ONE new take per Short, and only if ElevenLabs has more than 5,000 credits left.
Claude cannot hear. These are measurements; never write that the opening "sounds good".

### Seconds 5-10 (the second leak)
The two Shorts measured so far lost about a third of their remaining viewers here. Put a new surprise or a visible change at about 5 s and again at about 8 s.
Never start the explanation there with a calm picture.

## 3b. Act on it (from the user, 18 Dec 2026): every run turns the check into one action
Write the action in the report (line 3). Use public counts at the early/day-1 checks and the user's Studio numbers when he sends them.
| what you see | action |
|---|---|
| a new winner (3x the middle views, see shared/NARRATION.md) | 2 follow-ups at the top of the queue: same feeling, new topic (exists) |
| the last 2 series Shorts both at or under the channel middle at day 1 | rest the series for 3 evenings; use viral-check Queue topics |
| 3 Shorts with the same opening style or first-scene type all at or under the middle | don't use that opening for the next 3 Shorts |
| "Stayed to watch" under 70% (user's screenshot) or engaged/views under 50% | next opening: a different first-frame type, line 1 shorter, the strongest picture first |
| biggest drop at an explanation line | next script hides the explanation inside a hook (CHANNEL.md "Viral fixes" C) |
| a topic family (body / mind / world) has 3+ Shorts at or under the middle | move its queue topics down; move families above the middle up |
| a topic scored 6-7 in the viral check but stayed at the wall | note it: demand alone is not enough; look at its first 3 s |
| nothing new | say "no action" in one line |

## 4. Current test: "Rewatch" (from the user, starts 1 Jan 2027)
The next 8 short Shorts (18-24 s) follow CHANNEL.md "Rewatch fixes" R1-R5. Give each `"test": "rewatch"` and its `"rewatch_type"` in shorts.json.
Compare their middle **average % viewed** (and views at day 1) with the 24 Shorts of "simple-first-second" and "try-in-3s": keep the change if the
middle average % viewed is 10 or more points higher, drop it if 10 or more lower, otherwise "no clear difference". Series Shorts do not count.
The length and the rewatch reason change together, so a win cannot say which of the two helped.

## 4b. Previous test: "Try it in the first 3 seconds" (27-31 Dec 2026; 8 made, collecting final numbers)
"Simple first second" ENDED on 27 Dec 2026 with 8 of 8 final numbers: middle engaged +1.6 points against the old Shorts = **no clear difference**
(face 55.3 % from 4, object 53.4 % from 4: under 7 points, noise). Keep following "First second" above as the house style.
New test, the next 8 short ones (22-32 s): line 1 or 2 gives the viewer a safe test on their OWN body that they can start by 3 s
(why: Knuckles 27.7k, Lips 2,337, Floaters 2,537, Ears 2,015 at day 1 all did this; one each, a hint only). Give each `"test": "try-in-3s"`.
Change nothing else on purpose; compare engaged % and average % viewed with the 16 "simple-first-second" Shorts by the rules in section 2.

## 4a. Old test: "Simple first second" (16-27 Dec 2026, ended: no clear difference)
The next 8 short ones (22-32 s; normally the morning run's) count for this test. Series Shorts follow "First second" too but do not count. They all follow "First second" above and take turns, whatever the time of day:
- **face**: one big face with a strong feeling + the line people feel ("That voice you hate? Your mom loves it.")
- **object**: one big everyday thing already doing the surprising thing
Give each `"test": "simple-first-second"` and `"opening": "face"/"object"` in shorts.json. Take the style used less so far. Change nothing else on purpose.
The picture and the sound change together, so this test cannot say which of the two helped. If it wins, test them apart next.
Compare with the old Shorts (`"test": "baseline"`). If a topic truly cannot use its turn's style, use the other one and say so.

## 5. What a run may change by itself
- Yes: `shorts.json`, and in this file "Current test" (when it has ended by the rules above) and "What we know".
- No, only suggest it in the report: topics and their order, length, voice, posting times, titles already live, and the rules in CHANNEL.md or shared/.
- Never loosen: true facts with sources, simple English, no fear, no begging for likes, no copying, hand-made look.
- Never delete and re-upload a Short to give it a second chance: YouTube says that can look like spam.

## 6. Report (add to the run's normal message, at most 4 short lines)
1. The last Short's early number against the usual. 2. Any new final number. 3. What was changed in today's Short because of it.
4. The test so far ("3 of 8, too early to say"). If there is nothing new, say so in one line.

## What we know (newest first; each line needs numbers)
- 2 Jan 2027 (evening): new final: Two noses (try-in-3s, object) 56.4 % engaged, 92.8 % viewed (1,094 views, read at 3.95 days; hold 88 % at 3 s, 75 % at 8 s, 37 % at the end; steepest drop 0.3-2.6 s, the opening instruction). Sun sneeze (Rewatch, face, hidden detail) 954 at 11 h (early middle 1,206); Floating arm (Rewatch, face, seamless loop) 1,126 at 23 h (day-1 middle 1,302); Wrist cord (Rewatch, object, try-twice) 7,024 at 35 h with 10 comments, about 5x the middle (the 48 h winner check falls to tomorrow morning). Try-in-3s: 6 of 8 finals, middle 83.9 % viewed, too early. Action: the two face openings are under the middles and the opening is the steepest drop in Two noses, so tonight's Finger snap uses a different first-frame type (an object already mid-action: a giant hand right after the snap with POP), line 1 of 2 words in 0.9 s, and Wrist cord's try-twice rewatch type.
- 2 Jan 2027 (morning): new final: Finger sausage (try-in-3s, object) 57.9 % engaged, 86.0 % viewed (1,524 views, read at 3.95 days; hold 91 % at 3 s, 73 % at 8 s, 31 % at the end; steepest drop 3.9-6.7 s, the plain instruction lines 'Tips almost touching. Look past them. See it float?'). Wrist cord (Rewatch, object) 6,416 at 23 h, 4.9x the day-1 middle (1,302), 9 comments: a winner if it still has 3x at 48 h (tonight's run checks). Floating arm (Rewatch, face) 1,015 at 11 h (early middle 1,220). In 4 of the last 5 finals the steepest drop sits at 4-9 s on plain lines with no new surprise (instructions, recap or cause). Try-in-3s: 5 of 8 finals, middle 81.8 % viewed, too early. Action: today's Sun sneeze has no instruction lines at all (the result is line 1) and 3-9 s is a chain of new pictures: the fourth face sneezes (3.8 s), mom and dad from the frame-0 background sneeze (6.3-7.1 s), the 1600s man (8.7 s).
- 1 Jan 2027 (evening): new finals: Knee kick (try-in-3s, object) 60.0 % engaged, 89.3 % viewed (1,215 views, read at 3.95 days; hold 91 % at 3 s, 70 % at 8 s, 34 % at the end; steepest drop 4.2-6.7 s, the first plain cause lines 'Your brain didn't even get a vote. The message doesn't wait for your head.'); Ears rumble (try-in-3s, face) 60.6 %, 71.9 % (1,076 views, read at 4.45 days; hold 94 % at 3 s, 72 % at 8 s, 25 % at the end; steepest drop 7.0-9.5 s, the cause starting 'And it's secretly shaking. A muscle doesn't pull just once.'). Wrist cord (first Rewatch Short, try-twice challenge, 22 s) 3,665 at 11 h, 3.0x the early middle (1,213), with 5 comments; Phantom buzz 1,027 at 23 h (day-1 middle 1,308). Try-in-3s: 4 of 8 finals, middle 80.4 % viewed, too early. Action: biggest drop at an explanation line in both new finals, so tonight's cause hides inside a joke picture ('There's a ghost in your shoulder.') with no 'that's because' line; face opening again (the 3-Short ban ended).
- 1 Jan 2027 (morning): no new final (Ears rumble at 3.96 days: YouTube Analytics had only 118 of its ~980 views, so it waits for the next run). Phantom buzz (object) 1,000 at 11 h (early middle 1,220); Chair (object) 1,000 at 23 h, flat since 11 h (988; day-1 middle 1,313); both last Shorts under the middles, both 'Why You ...' statement titles. Action: the Rewatch test starts (Short 1 of 8: Wrist cord, a try-twice challenge, 22 s, not a 'why' explainer, an 'Are you ...?' title); object opening #3 of 3, a new first-scene type (a huge forearm with the cord already up).
- 31 Dec 2026 (the user asked why views stay at 1-2k): over 42 finals, the 3 breakouts (Spit 28.1k, Knuckles 27.7k, Voice 13.4k) had 95.1 / 104.6 / 98.7 % average viewed and 54 % engaged; the other 39: middle 75 % viewed, 56 % engaged. Correlation with log views: average % viewed 0.35, engaged % 0.02. Shares 0-5 and comments mostly 0 on every Short. The user approved the "Rewatch fixes" in CHANNEL.md (a rewatch reason, 18-24 s, varied titles and looks).
- 31 Dec 2026 (evening): new final: Breath (try-in-3s, face) 60.8 % engaged, 79 % viewed (1,437 views, read at 3.95 days; hold 89 % at 3 s, 73 % at 8 s, 29 % at the end; steepest drop 6.0-9.0 s, right after the 'WARM!' payoff, the recap beats 'Same breath. Same lungs. So who cooled it down?'). Chair (object) 988 at 11 h (early middle 1,220); Foot flips (face) 1,079 at 23 h, flat since 11 h (day-1 middle 1,313). Try-in-3s: 2 of 8 finals (face 60.6 %), too early. Action: after the first payoff, go straight to the next surprise with a new picture and no recap line (tonight's Phantom buzz: 'Nothing. Not one text.' cuts straight to the 9-in-10 phones); object opening #2 of 3.
- 31 Dec 2026 (morning): new final: Tongue roll 60.5 % engaged, 81.8 % viewed (1,359 views, read at 3.96 days; hold 88 % at 3 s, 72 % at 8 s, 30 % at the end; steepest drop 0.3-2.7 s, the opening itself 'Roll your tongue. Can't? It's NOT just genes.'; next steepest 9.7-12.2 s, the number line 'seven of thirty-three pairs'). Foot flips (try-in-3s, face) 1,064 at 11 h (early middle 1,222); Ears still try (object) 2,160 at 23 h, 1.6x the day-1 middle (1,313), a second wave after 11 h. The last three face openings (Breath 1,296, Ears rumble 974 at day 1, Foot flips 1,064 at 11 h) are all under the middles. Action: no face opening for the next 3 Shorts; today's Chair is object #1 of 3 (a big grinning chair, line 1 a 7-word dare you can do while sitting). The try-in-3s test now has its 8 Shorts made; Chair follows the pattern but does not count.
- 30 Dec 2026 (evening): new final: Blind spot 56.7 % engaged, 76.9 % viewed (1,362 views, read at 3.96 days; hold 93 % at 5 s, 85 % at 8 s, 24 % at the end; steepest drop 9.1-11.7 s, right after the 'Gone!' payoff when the cause began as plain lines 'Your brain just drew it in. That's because there's a hole in your eye.'). Ears still try (try-in-3s, object) 1,298 at 11 h (early middle 1,222); Two noses 1,094 at 23 h, flat since 11 h (day-1 middle 1,313). Action: biggest drop at an explanation line again, so tonight's cause rides on a picture joke (hand and foot as 'best buddies'), with no 'that's because' line; face opening after three object openings.
- 30 Dec 2026 (morning): new final: Lips 58.8 % engaged, 95.8 % viewed (2,366 views, read at 3.96 days; hold 84 % at 3 s, 73 % at 8 s, 32 % at the end; steepest drop 19.8-22.3 s, the separate closing-question beat 'Be honest. How many times did you just lick them?'). Two noses (try-in-3s, object) 1,084 at 11 h (early middle 1,222); Finger sausage 1,350 at 23 h (day-1 middle 1,313). Action: today's question is folded into the loop line ('Are you one? Try again.') with no lead-in beat; object opening #3 of 3.
- 29 Dec 2026 (evening): new final: Shower curtain 64.9 % engaged, 69.7 % viewed (1,115 views, read at 3.95 days; hold 87 % at 5 s, 73 % at 8 s; steepest drop 8.8-11.5 s, the cause told as plain lines 'The falling drops drag air down with them. It curls back up and spins'). Finger sausage (try-in-3s, object) 1,220 at 11 h (early middle 1,222); Knee kick 1,171 at 23 h (day-1 middle 1,313), flat since 11 h. Action: biggest drop at an explanation line, so tonight's cause rides on a picture joke (Viral fixes C); object opening #2 of 3.
- 29 Dec 2026 (morning): no new finals (none 4+ days old without one). Knee kick (try-in-3s, object) 1,101 at 11 h (early middle 1,236); Ears rumble 974 at 23 h, flat since 11 h (day-1 middle 1,400). The last three face openings (Tongue 1,308, Breath 1,296, Ears rumble 974 at day 1) are all under the middle. Action: no face opening for the next 3 Shorts (Finger sausage is object #1 of 3); its 'GONE!' cuts straight on with a puff and a pop-back, no pause (Hum's drop).
- 28 Dec 2026 (evening): new finals: Floaters 57.9 % engaged, 79.2 % viewed (2,519 views; steepest drop 0.3-2.8 s, the opening itself), Hum 56.0 %, 80.7 % (1,221 views; steepest drop 4.4-6.9 s, a 1.2 s pause after 'gone' with no new picture). Ears rumble (try-in-3s, face) 963 at 11 h (early middle 1,236); Breath 1,296 at 23 h (day-1 middle 1,400). In 3 of the last 5 finals (Ears pop, Ring finger, Hum) the steepest drop is at about 4-8 s. Action: Knee kick keeps 2-8 s a fast chain with a new picture per line and no pause (no vote -> doesn't wait for your head -> zips to your back), and the first object opening after the 3-Short ban.
- 27 Dec 2026 (evening): new finals: Ears pop 59.9 % engaged, 76.5 % viewed (2,188 views; hold 82 % at 5 s, 64 % at 8 s: the steepest stretch 4.4-8 s, when the cause started as a plain line 'That was a secret door. A tiny tunnel runs from your throat to your ear.'); Funny bone 66.6 %, 62.6 % (1,038 views, read at 3.95 days). Tongue roll (first try-in-3s) 1,222 at 11 h (early middle 1,290); Blind spot 1,247 at 23 h (day-1 middle 1,560). Action: the next script hides the cause inside a hook (Breath: the 'hitchhikers' joke carries it), and the second of three face openings.
- 27 Dec 2026: new finals: Knuckles 51.6 % engaged but 104.5 % viewed (27,721 views; people watched it again; steepest drop 0-2.4 s, the opening), Voice (series) 59.1 %, 60.4 % (steepest drop 3.9-6.2 s, short beats with no new picture). Test "simple-first-second" ended: +1.6 points, no clear difference. The last four object openings (Funny bone 969, Ring finger 1,482, Shower curtain 1,085 at day 1; Blind spot 1,128 at 11 h) are all under the middles, while the last four face openings on your own body (Ears 2,015, Floaters 2,077, Hum 1,216, Lips 2,337) hold three of the best four. Action: no object opening for the next 3 Shorts.
- 26 Dec 2026 (evening): Lips (face opening, a lick-and-blow test on your own lips by 5 s) 1,997 at 11 h, the best early number since Floaters (early middle 1,290); Shower curtain (object, world topic, no test) 1,085 at day 1, flat since 11 h. The try-it-on-your-own-body pattern holds again (one Short each, a hint only).
- 26 Dec 2026: new finals: Brain freeze 53.3 % engaged, 88.4 % viewed (1,090 views; steepest drop 0-3 s, the opening itself), Metal recut 55.9 %, 86.3 %. Hum (6/7) 1,216 at day 1 and Shower curtain (6/7) 1,062 at 11 h, both under the middles (1,560 / 1,290), while the face-opening tests on your own body (Floaters 2,220, Ears 2,209) are the two best non-winners this week.
- 25 Dec 2026: Knuckles' two follow-ups scored high in the viral check but sit at or under the middle (Ring finger 7/7: 1,543 at 2 days; Hum 6/7: 1,003 at 11 h, early middle 1,306), while Floaters (face opening, a test on your own eyes) is above it (2,077 at 23 h). Demand alone is not enough; look at the first 3 s.
- 24 Dec 2026: Knuckles (object opening, a test on your own hand in second 1, try it twice) is the channel's biggest Short so far: 27,506 public views at 47 h (day-1 14,335), about 20x the middle. Its ears-pop sister (also try-it-now) was above the day-1 middle (2,015). New finals: Jerk 53.7 % engaged, Onions 57.8 %, Snot 64.6 %, Stomach 58.3 %; in Jerk, Onions and Snot the steepest drop was at about 4-6.5 s (a second line that adds words but no new picture, a number, a repeated beat), so the 4-6 s moment must be a second surprise on screen.
- 21 Dec 2026, first final numbers for the two winners: Spit 54.3 % engaged, 95 % viewed; Voice 54.1 %, 98.7 %. Their sisters Brain 57.2 %, 88 % and Eyelids 59.0 %, 69 % had MORE engaged
  but far fewer views. A hint only (4 Shorts): here the share watched to the end (and again) went with the big view counts, not the first-second number. So loops and things to test on yourself matter as much as line 1.
- 21 Dec 2026: the last five body "why" Shorts sit at 1,110-1,320 views after about a day (Hiccup 7/7: 1,236 at 11 h; Stomach 6/7: 1,283 at 23 h; Onions 7/7: 945 at 23 h). Strong topic demand has not helped any of them.
- 18 Dec 2026: Spit climbed from about hour 8 to hour 22, then went flat at about 28,000 (Studio: 15.1k engaged views, 6.8k unique viewers, 88.2% stayed).
  Voice was still growing (12,700). Burps had about 2,000 at 16 h although Shorts on "can't burp" have 3-4M: topic demand alone does not carry a Short.
  Research summary and the demand check: `RESEARCH-2026-12-18.md`.
- 17 Dec 2026, views by kind of topic (middle): world and science 1,250 (8 Shorts) · body, explained with "why" 1,250 (4) · mind and habits 1,380 (4) · series "It Just Stopped" 1,600, 1,560
  and 14,400 (3). So "about your body" is not enough by itself. What stands out: something of YOURS breaks and you feel it on a real object within 3 s.
- 17 Dec 2026: viewers so far: US about half the views and the longest watching (77 % viewed; India 45 %). Ages 25-44 about half, 13-17 about a fifth. Numbers end around 14 Dec.
- 17 Dec 2026: the two best Shorts so far are Spit (14,400 views, 88.4 % stayed to watch) and Voice (5,500, 78.7 %). Likes per 100 views are ordinary (1.2 and 1.6),
  so likes do not explain it; staying does. Both are about your own mouth or voice, give you something you can feel or try at once, and hold the explanation
  until about 10 s. Spit: "You bite a cracker. It turns to dust." by 3 s.
- 17 Dec 2026: the format alone is not the reason. Spit's two sister Shorts (same series, same evening, same length) had about 1,600 views each after a day.
  Their first 5 s are a countdown (eyelids) and a list (brain): nothing happens to an object you can picture.
- 17 Dec 2026: the first comments ever came on these Shorts. "What food would you miss most?" got real answers. Ask for ONE easy thing people like to name.
- 17 Dec 2026, from the transcripts: ALL ten old Shorts opened with a question, mostly "Why...?", and most answered with an explanation by 3-4 s.
  In both Shorts measured, the biggest drop is the moment the explanation starts. So: no plain "Why" question as line 1, no explanation before a second surprise.
- 17 Dec 2026, a hint only (4 Shorts against 6): topics about your own body or face kept more people, 54.3 % engaged against 49.9 %.
- 16 Dec 2026: the voice Short opened flat. Line 1 had 9 words and ended at 2.6 s, its strong word came at 1.2 s, and its voice was lower than the rest
  (124 Hz against 156). The liveliest lines (about 210 Hz) came at 7-13 s, after half the viewers had gone. One Short, measured, not proven as the cause.
- 17 Dec 2026, CORRECTED: the first hours do NOT always decide. "Your Spit Just Stopped" sat near 2,000 views, then climbed from about hour 5 to 14,400 at hour 14;
  the voice Short went from 1,500 to 5,500 after about hour 8; the yawn Short from 346 at 15 h to 1,203. The first four old Shorts had no such second wave.
- 16 Dec 2026: two leaks. About half leave before it counts as an engaged view; in the two Shorts measured, a third or so of the rest leave at 5-10 s.
- 16 Dec 2026, a hint only: a warm ending about someone you love may bring likes (the bird 3.1 and the voice 2.4 likes per 100 views, usual 1.3).
