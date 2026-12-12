# Space Documentary Video Studio

An isolated, code-driven Remotion pipeline for short educational space documentaries. It does not modify the host application. The repository base checkout currently contains no WebGL application source, so the capture adapter targets an existing app through `SPACE_APP_URL` when supplied and otherwise uses the included local WebGL fallback stage at `public/space-demo.html`.

## What is included

- `curriculum.json` — hierarchical topics and subtopics with object IDs, routes, camera coordinates, telemetry, and comparisons.
- `src/themes.ts` — locked 1920×1080, 30 fps documentary design tokens and topic-adaptive palettes.
- `src/components/` — reusable title, telemetry, comparison, chapter-marker, and phrase-synced caption components.
- `scripts/capture-broll.ts` — Playwright capture adapter. It hides application chrome, navigates to the curriculum camera route, captures 1080p frames, and encodes MP4 with the npm-provided FFmpeg binary.
- `scripts/generate-episode.ts` — topic/subtopic episode generator. It uses ElevenLabs when `ELEVENLABS_API_KEY` is present, otherwise Edge-TTS, and falls back to an offline timing tone when network TTS is unavailable.
- `src/SpaceEpisode.tsx` — Remotion assembly with narration-locked scenes, animated telemetry, comparisons, captions, and b-roll.

## Install

```bash
cd video-studio
npm install
```

Playwright uses the bundled Chromium package when available. To use another browser, set `CHROME_EXECUTABLE_PATH`.

## Generate any subtopic

```bash
npm run capture:broll -- --topic solar-system --subtopic saturn-rings --seconds 5
npm run generate -- --topic solar-system --subtopic saturn-rings
npm run render
```

The generated episode JSON is written to `src/data/episode.json`, b-roll to `public/broll/`, narration to `public/audio/`, and the render to `out/episode.mp4`.

For a deterministic offline run in a network-restricted environment:

```bash
npm run capture:broll -- --topic solar-system --subtopic saturn-rings --seconds 3
npm run generate -- --topic solar-system --subtopic saturn-rings --offline
npm run render:test
```

## Existing WebGL application integration

Set `SPACE_APP_URL` to the local 3D application's origin. The adapter appends:

- `objectId`
- `topic`
- `subtopic`
- `camera` as JSON
- `cleanUi=1`
- `videoMode=1`

The host application can read those parameters to select its existing object and camera preset. If the app needs a custom start command, set `SPACE_APP_COMMAND` and optionally `SPACE_APP_CWD` in your shell; the adapter starts it, waits for `SPACE_APP_URL` (or `SPACE_APP_PORT`), and shuts it down after capture. No host source is edited by this project.

## Batch season generation

The curriculum is data-driven. Run the same two commands for each pair in `curriculum.json`, or use a shell loop:

```bash
for pair in \
  'solar-system saturn-rings' \
  'stars stellar-fusion' \
  'deep-space event-horizon' \
  'space-exploration orbits'; do
  set -- $pair
  npm run capture:broll -- --topic "$1" --subtopic "$2" --seconds 5
  npm run generate -- --topic "$1" --subtopic "$2" --offline
done
npm run render
```

## Verification

```bash
npm run audit
npm run typecheck
npx remotion compositions src/index.ts
npm run render:test
```

`generate-episode.ts` measures every narration file with `music-metadata`, converts each exact duration to 30 fps, and starts the matching visual scene at the measured frame cursor. Captions use proportional phrase/word cues within those measured scene durations, so the visual timeline cannot outlive or drift ahead of its narration.
