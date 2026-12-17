# Brainy Goggles: channel rules (read in full; wins over the faceless-shorts skill where they differ)

Read `shared/NARRATION.md` too. Style, engine and steps stay those of the skill's `brainy-goggles` style (its STYLE.md).

- **Voice:** ElevenLabs "Mike Mills – Engaging Social Media", `x2Mp3WLNhBEjiIBi4a4f`.
- **Length:** 22-32 seconds (60-85 spoken words) during the retention test below. The 60-second allowance returns only if the data supports it.
  Exception since 17 Dec 2026 (Spit: 57 s, 88.4 % stayed): the series "It Just Stopped" may run 50-58 seconds (about 150-165 words), evening run only. Everything else keeps 22-32 s.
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
