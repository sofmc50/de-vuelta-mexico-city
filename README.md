# De vuelta — Home returns in fragments

An experimental interface about Sofia Carrillo's recent trip home to Mexico City, developed for **The interface is the message**. The project builds on the original **Design with Sound & Vision** soundscape and trip media.

- [Live website](https://sofmc50.github.io/de-vuelta-mexico-city/)
- [GitHub repository](https://github.com/sofmc50/de-vuelta-mexico-city)
- [Design notebook in Figma](https://www.figma.com/design/WEFb2UZdtrbE8Ddg9n88Ty)
- [Code walkthrough preparation](CODE-GUIDE.md)

## Concept

Home returns through small sensory fragments: water, a table, light, a melody, a crowd. The interface makes remembering an action. A circular wheel allows visitors to move by association; holding a moment open reveals another image from the trip. Visitors can linger, change direction, or let the 65-second soundscape lead.

The weather layer connects the recorded trip to the city in the present. It uses current modelled conditions, clearly separated from weather in the original recordings. Captions are grounded in the supplied media and avoid unverified neighborhood names.

## Explore

Drag the orange flower around the wheel, or select any of the six photographs. When a wheel control is focused, the arrow keys move between memories; Home and End select the first and last. Hold **Hold to remember** for about 0.85 seconds, or use the equivalent **Or tap to reveal** button. **Return to the moment** closes the revealed photograph. Gather also has a second photograph to turn over.

**Sound** enables the original recording. In free exploration, the selected scene's audio excerpt loops. **Let the sound lead** starts the complete 65-second journey and changes scenes at its chapter boundaries. Choosing a scene or beginning a reveal returns control to the visitor. Sound and video have separate controls; **Stillness** stops video and ambient movement and respects the device's reduced-motion preference.

**Mexico City, now** opens weather details, the model-valid time in Mexico City, attribution, and a refresh button. **?** opens the concept, instructions, and credits.

## Assignment requirements

| Requirement | Implementation |
| --- | --- |
| 4–6 distinct states | Six scene objects: Drift, Look, Gather, Remember, Listen, Resound. Each changes the video, text, accent colour, photograph reveal, and audio excerpt. |
| At least 3 dynamic behaviours | Scene selection updates the experience; holding progressively reveals a photograph; audio energy changes the ring; the sound journey advances scenes; pointer movement shifts the frame and light; weather changes the ambient particles; visited fragments update progress. |
| At least 2 unconventional navigation or reveal mechanisms | A draggable flower navigates a circular memory wheel; holding a moment reveals a memory within it. Click/tap and keyboard alternatives reach the same content. |
| At least 2 animations or transitions | The `memory-bloom` scene transition, the `appear` text transition, and the photograph's opacity/scale reveal. |
| Responsive layout | Desktop uses a text-and-wheel composition. Narrower screens stack the story and wheel, resize controls, and allow normal page scrolling. |

## Six states and media

| State | Main recording | Revealed photograph | Audio chapter |
| --- | --- | --- | --- |
| Drift / Agua | Ducks and the yellow boat bow | Sunrise through an airplane window | 0:00–0:08.9 |
| Look / Reflejos | Trees and boats on the canal | Canal still | 0:08.9–0:20.6 |
| Gather / Encuentro | Fountain and people in a leafy plaza | Meal, then tacos | 0:20.6–0:34 |
| Remember / Memoria | Light in a garden courtyard | Ofrenda | 0:34–0:44.7 |
| Listen / Ritmo | Marimba musicians | Marimba still | 0:44.7–0:57.3 |
| Resound / Eco | Lucha libre crowd and action | Wrestling ring | 0:57.3–1:05 |

The photos are associations from the wider trip, rather than a claim that each photograph was taken at the same place or time as its background recording.

## Visual language and Figma documentation

The ofrenda photograph informs the Día de Muertos palette: cempasúchil orange, magenta, violet, and candlelight cream. Scene accents vary within this language. The wheel, flower control, soft particles, and arched media frame give the interface recurring motifs. Georgia provides expressive headings; Arial/Helvetica keeps instructions readable. These local system fonts require no download.

The Figma notebook documents key compositions, interaction ideas, and visual decisions for later presentation work. Its media regions are labelled placeholders because image upload was blocked by a tool permission; they are not screenshots of the completed website. Figma also uses substituted available fonts. The running website and its captured screenshots are the reference for final media, typography, and behaviour.

## Implementation

The project uses plain HTML, CSS, and JavaScript modules, without a framework or build step. Navigation converges on `setScene()` in `app.js`. The `scenes` array separates content from interaction logic. HTML5 audio and muted video supply the trip media; a Web Audio analyser measures the recording's time-domain signal. Smoothed RMS energy passes into CSS through `--energy`.

The hold gesture uses elapsed time and `requestAnimationFrame()`. The weather module fetches Open-Meteo data for a fixed Mexico City location, validates the result, and applies a timeout. Failure produces an honest unavailable state. Canvas draws the decorative atmosphere, while CSS handles scene and reveal transitions.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, media, controls, and information dialogs. |
| `styles.css` | Layout, colour, typography, transitions, responsive rules, and Stillness styles. |
| `app.js` | Scene state, navigation, reveal gestures, media playback, audio analysis, weather display, and canvas rendering. |
| `scenes.js` | Six scene definitions, assets, captions, accents, and soundscape chapter boundaries. |
| `weather.js` | Open-Meteo endpoint, condition mapping, validation, timeout, and error handling. |
| `assets/de-vuelta-soundscape.mp3` | Edited 65-second stereo soundscape. |
| `assets/*.mp4` | Browser-ready H.264 videos without duplicate audio. |
| `assets/*.jpg` | Photographs and video posters. |
| `assets/manifest.json` | Retained source map from the earlier version; this interface uses `scenes.js`. |
| `assets/README.md` | Media credit and usage note. |
| `CODE-GUIDE.md` | Preparation outline and practice questions for the individual code walkthrough. |

All runtime code and required media are included. The original MOV/HEIC files are not needed for playback. Location and camera metadata were removed from the exported media.

## Run and publish

Open a terminal in the project folder, then run:

```sh
python3 -m http.server 8000
```

Visit [localhost:8000](http://localhost:8000/). Serve the folder over HTTP; opening `index.html` directly with a `file://` URL can block JavaScript module imports. Python is an example local server, not a website dependency.

GitHub Pages publishes the `main` branch from the repository root. The earlier assignment's progress commit was named **Class Progress**. Keep the HTML, CSS, JavaScript, and `assets` folder together when uploading or zipping the project. A project ZIP does not need the `.git` directory.

## Limitations

- Weather requires an internet connection. It is fetched on page load and manual refresh, not continuously polled. The interface shows the estimate's time; it does not claim this weather was recorded during the trip.
- Weather uses fixed city-centre coordinates. Visitor location is never requested. There is no backend, account system, analytics, or saved browsing history. The visited count resets on reload; the URL hash can open a particular scene.
- Audio analysis depends on browser support for Web Audio. Sound requires an explicit action, and browser media policies can affect playback. Images and scene controls remain available without sound.
- Free exploration repeats the selected soundscape excerpt. The sound-led journey plays the complete composition. Videos loop independently within a scene; they are not synchronized frame-for-frame to the edited audio.
- JavaScript is needed for the six-state experience. A basic audio player remains in the no-JavaScript fallback. These documents do not replace the student's preparation for explaining the code.

## Original soundscape source map

The mix uses six original trip recordings with 1.1-second equal-power crossfades, gentle rumble removal, balanced levels, and a fade in and out. No stock music or synthesized sound was added.

| Mix start | Original recording | Source excerpt |
| --- | --- | --- |
| 0:00.0 | IMG_8963.MOV | 0–10.0 s |
| 0:08.9 | IMG_8964.MOV | 0–12.8 s |
| 0:20.6 | IMG_8883.MOV | 0–14.5 s |
| 0:34.0 | IMG_8885.MOV | 0–11.8 s |
| 0:44.7 | IMG_8926.MOV | 0–13.7 s |
| 0:57.3 | IMG_8975.MOV | 0–7.7 s |

Chapters overlap during crossfades. The complete mix is 65 seconds before MP3 encoder padding; export is 192 kbps MP3, 48 kHz stereo, approximately −18.2 LUFS integrated and −1.7 dBTP.

Photographs come from IMG_8848.HEIC (arrival), IMG_8866.HEIC (meal), and IMG_8886.HEIC (ofrenda). Additional stills come from IMG_8844.MOV (tacos) and IMG_8977.MOV (wrestling ring).

## Credits and references

Personal trip photographs and recordings: **Sofia Carrillo**. Concept development, media editing, implementation, design documentation, and technical checks were developed with AI assistance. The source recordings include the live marimba performance and ambient crowd audio; no separate commercial music track was added. Personal media is not offered under an open-source licence.

- [Open-Meteo](https://open-meteo.com/) supplies current modelled weather; see the [Forecast API documentation](https://open-meteo.com/en/docs). Weather attribution is also visible in the website.
- Open-Meteo data are provided under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The interface rounds temperature and wind for display and maps weather codes into decorative clear, cloud, or rain moods.
- [MDN: `AnalyserNode.getByteTimeDomainData()`](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/getByteTimeDomainData) documents the audio samples used for the responsive ring.
- [MDN: `requestAnimationFrame()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) documents the timing mechanism used for holding and animation.
