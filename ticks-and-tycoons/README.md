# Ticks & Tycoons

Everything for the **Ticks & Tycoons** YouTube Shorts channel (trading concepts + company rise/fall stories).
This folder is completely separate from the Brainy Goggles files in the rest of this repo.

| Path | What it is |
|---|---|
| `STYLE.md` | The channel's art direction ("Night Desk"): palette, fonts, motion rules, anti-patterns |
| `engine/` | The video engine: chart animation, presenter bubble, subtitles, compositor (runs in a cloud workspace, no PC needed) |
| `engine/tools/setup.sh` | Prepares a fresh cloud workspace (pulls the shared voice/capture/mixer tools from the faceless-shorts skill) |
| `engine/tools/lipsync.py` | Mouth-shape timing (Rhubarb) + voice loudness for the presenter |
| `PIPELINE.md` | The step-by-step recipe every daily scheduled run follows |
| `engine/examples/` | Reference Shorts to start from (market structure lesson, all scene helpers) |
| `data/topics.json` | Permanent topic database: checked before every new Short so lessons never repeat |
| `_published.md` | Log of published Shorts |
| `videos/` | Temporary hand-off for uploads (each file is deleted after YouTube accepts it) |

Rules: educational content only, no trade calls or price targets, hypothetical charts are labelled, every factual claim has a source.
Fonts: Fraunces, Archivo, IBM Plex Mono (SIL Open Font License 1.1, see `engine/fonts/`).
