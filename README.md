# Solar System Explorer
An interactive solar system built with three.js, designed by Nishant Kumawat.

## Work on it
- Source is in `src/`.
- `npm install`, then `npm run dev` to try changes.
- `npm run build` updates the live files (`index.html`, `assets/`, `img/`). Commit them too.

## Credits
- three.js (MIT)
- Star and constellation data: d3-celestial (BSD-3), © Olaf Frohn
- Fonts: Inter, Space Grotesk, Playfair Display (SIL Open Font License, see `licenses/`)

## Two ways to explore

Choose English or हिन्दी on first launch. Reopen the sound menu to change language or settings. The app remembers these choices locally; no account or external speech service is required. Direct links can use `?lang=en` or `?lang=hi` to skip the chooser. Audio starts on interaction.

- **Guided tour:** Earth, Moon, Sun, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto. Allow about 2½ minutes without pauses. Use the chapter controls to pause, repeat, go back, skip or exit. Selecting a different destination exits the tour. Try comparing your weight on Mars or tilting Saturn's rings. The final challenge is to find Earth again.
- **Motion:** camera flights take roughly 1.3–1.7 seconds, with a livelier orbit during guided narration. Reduced-motion preferences shorten flights and disable the automatic guided camera orbit. Real-time and faster simulation settings remain available.
- **Free exploration:** select a destination. A short introduction follows the camera flight the first time you visit it in that language. Use Replay in the sound menu on later visits.
- **Sound:** separately toggle narration, captions, background music and effects. Captions remain visible when speech is off or unavailable. Hindi uses timed text without an English fallback. The English guide, score and effects are prerecorded, AI-generated audio. No speech keys are needed in the browser.

### Maintaining the project

Run `npm run build && npm test` before publishing. Serve the repository root over HTTP, not via file://. The build refreshes the root document, fonts and bundled assets. Keep `media/` at the repository root on deployment: music and recordings are loaded on demand, not copied into the JS bundle or placed inside the temporary build folder.

- `src/journey.json`: one stable ID for each of the 11 chapters and 33 introductions. Both translations are stored together to keep stop selection stable while changing languages. Keep tour keys in playback order.
- `src/locale.js`: UI copy, labels, detail text and help. Match bodies by their canonical keys, not translated labels. The Hindi font license is under `media/hi/`.
- `src/studio.js`: playback, pauses, speech interruption, fallback timing and saved settings. A chapter waits for the camera to arrive. Caption-only timing comes from the language manifest or reading time.
- `media/{en,hi}/lengths.json`: an object mapping each story ID to a duration in seconds. Each recording is `<id>.mp3` alongside the manifest. The Hindi manifest is empty until native recordings are ready. Publish a complete set before enabling it. Never substitute speech from another language.
- `showcase/`: timed subtitle masters for the 1080p showcase editions (about 30 seconds for English; 44 seconds for Hindi). The English cut uses a separate creator voice, not the guide, and a faster, pitch-preserved narration edit. The Hindi cut is currently text-led. The videos are delivered separately to avoid adding large movie files to the site.

