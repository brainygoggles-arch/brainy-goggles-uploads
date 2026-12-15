# Trading Shorts: art direction ("Night Desk")

The channel looks like a calm, precise trader's desk at night. The charts are the instrument. The presenter is a
friendly cartoon teacher, never a claimed expert or real trader. Everything on screen should look *placed by someone*, never spat out by a template.

## 1. Palette (only these on screen)
| role | hex | rule |
|---|---|---|
| desk (background) | `#0F1113` | the base of every frame; never pure black |
| panel | `#16191D` / edge `#22272D` | the chart's glass panel; one level of depth only |
| grid | `#1F2429` | barely there; price/time grid is a guide, not decoration |
| ink (text) | `#ECE6D9` | warm off-white, never pure white |
| muted ink | `#8A8F96` | axis labels, secondary notes |
| bull | `#3CCB8F` | ONLY price going up (candles, up-moves). Never decoration |
| bear | `#EE5D5D` | ONLY price going down. Never "danger" decoration |
| marker (amber) | `#F2B544` | the teaching pen: annotations, the one key term, levels being discussed |
| cool note | `#7FA7D9` | secondary annotation when two things must be told apart (rare) |

Green/red always mean direction. If something is a warning, it's said in words and amber, not red.

## 2. Type
- **Fraunces** (serif, 900 / 700 italic): concept titles and the "big idea" cards. Sentence case. It gives the channel an
  editorial, human voice instead of the usual all-caps grotesk.
- **Archivo** (800): subtitles and labels. Sentence case.
- **IBM Plex Mono** (500-700): every price, number, ratio, timestamp. Numbers never appear in the serif.
- Minimum on-screen size: 44 px for labels, 62 px for subtitles, 96 px for titles (1080×1920 frame, phone viewing).
- Fonts are SIL OFL 1.1 (licenses in `engine/fonts/`).

## 3. Frame and safe areas (1080×1920)
- Keep essential things inside x 70–950 (right edge leaves room for Shorts buttons), y 220–1560.
- Subtitle band: y 1360–1560, max 2 lines, centred. Nothing important under it.
- Every chart carries a small "Hypothetical example" tag (muted ink, top-left of the panel) unless the data is real,
  verified, and labelled with its source and date.

- Candle-based lessons show price with candlesticks. Bid/ask lessons use an order-book ladder.

## 4. Motion language
- **Default is stillness.** A shot holds while the viewer reads the chart; motion starts only when something changes.
- **Cuts are hard cuts.** No white flash, no automatic punch-in. A transition is chosen per cut and must have a reason:
  - `cut` (default) · `carry` (the chart stays, the camera moves to the next idea: continuity) · `wipe` (amber pen
    stroke clears the frame: a new chapter, max once per video) · `fade` (only into the final takeaway).
- **Curves are per action, never one easing for everything:**
  - camera pans/zooms: slow in, slow out (quint in-out), 0.8–1.6 s. Pushes only when the narration narrows the focus.
  - a candle forming: price walks its real intra-candle path (open → extreme → other extreme → close), so wicks are
    the trace of where price went.
  - pen annotations (lines, circles, underlines): draw on at hand speed, ease at both ends, slight overshoot
    then settle; the stroke has a faint ink-pressure taper so it reads as drawn, not as a vector tween.
  - labels/chips: rise 12 px and fade in 0.25 s. No bounce, no pop-scaling.
- Reveal on the word: the thing being named appears just *before* its word (≈0.1 s), not on the sentence boundary.

## 5. Sound
- Voice first. Music bed is low, soft, warm; it ducks under speech.
- Effects are small and physical: pen scratch for drawings, soft tick for a label, low thump for a break of structure.
  No whooshes on every cut.

## 6. Anti-patterns (QA rejects these)
- Same camera move, same chart entrance, or same transition on 3+ consecutive shots.
- Subtitles every word popping in yellow (that's the facts channel's look, not this one).
- Random candles that don't demonstrate the concept being said.
- Any chart without the hypothetical tag, any price target or "buy/sell here" framing, any profit claim.
- Gradients/glows/particles used to make a weak shot look busy.
