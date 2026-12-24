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
- **Sound:** separately toggle narration, captions, background music and effects. Captions remain visible when speech is off or unavailable. Hindi and English use localized narration where available; if speech is off or unavailable, timed text continues the same tour. The guide, score and effects are prerecorded, AI-generated audio. No speech keys are needed in the browser.

### Maintaining the project

Run `npm run build && npm test` before publishing. Serve the repository root over HTTP, not via file://. The build refreshes the root document, fonts and bundled assets. Keep `media/` at the repository root on deployment: music and recordings are loaded on demand, not copied into the JS bundle or placed inside the temporary build folder.

- `src/journey.json`: one stable ID for each of the 11 chapters and 36 introductions. Both translations are stored together to keep stop selection stable while changing languages. Keep tour keys in playback order.
- `src/locale.js`: UI copy, labels, detail text and help. Match bodies by their canonical keys, not translated labels. The Hindi font license is under `media/hi/`.
- `src/studio.js`: playback, pauses, speech interruption, fallback timing and saved settings. A chapter waits for the camera to arrive. Caption-only timing comes from the language manifest or reading time.
- `media/{en,hi}/lengths.json`: an object mapping each story ID to a duration in seconds. Each recording is `<id>.mp3` alongside the manifest. The Each manifest maps available recordings; unrecorded lines use timed localized text. Never substitute speech from another language.
- `showcase/`: timed subtitle masters for the 1080p showcase editions (about 30 seconds for English; 44 seconds for Hindi). The English cut uses a separate creator voice, not the guide, and a faster, pitch-preserved narration edit. The Hindi cut uses a separate creator voice when native narration is available. The videos are delivered separately to avoid adding large movie files to the site.


## Learning model and limitations
The explorer includes the Sun, eight planets, all five recognized dwarf planets, Halley's comet and 21 selected moons (36 bodies). It is an **illustrative simulation**, not a precision ephemeris or location-specific observing tool. The displayed date, simplified moon orbits, rotation axes, fast-time surface rotation and stellar background are educational approximations. The true-scale option uses proportional distances and nominal radii. Haumea's elongated shape and the surfaces of Haumea, Makemake and Eris use illustrative procedural material rather than claimed spacecraft imagery. Jupiter and Neptune have faint schematic rings. Comparison readings show equivalent Earth scale readings, not a change in mass; gas giants and the Sun lack a solid surface.

Data references:
- NASA Solar System: https://science.nasa.gov/solar-system/
- NASA Haumea, Makemake and Eris fact pages: https://science.nasa.gov/dwarf-planets/
- NASA Mercury: https://science.nasa.gov/mercury/facts/ and Venus: https://science.nasa.gov/venus/venus-facts/
- JPL approximate planetary positions and scope limitations: https://ssd.jpl.nasa.gov/planets/approx_pos.html
- Outer dwarf-planet illustrative orbit elements: BAA Handbook 2015, dwarf planet table (MPC elements, equinox J2000, epoch JD 2456600.5); mean longitude back-projected approximately using NASA rounded periods.
- Existing image textures are preserved from the original project; their individual provenance was not established in the QA. See the existing credits above and the licenses directory. New outer-dwarf surfaces are procedural.

## Compatibility and QA
Browsers without WebGL can use the same bilingual tour and destination facts with a text guide. Add `?mode=text` to open the guide directly. Browser regressions cover all 36 body cards per language, the complete caption-only tour (including audio failure), playback/menu switching, small viewports, exercises, and help keyboard behavior. Run `npm test` and `npm run build` and serve the repository root for the production check. For browser testing, install Playwright and its Chromium, serve the root on port 5182, and run `node tests/regression.cjs`. Existing preference data stays local. No account, external voice API, or public-discovery marketing infrastructure is required.
