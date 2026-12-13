# De vuelta — A shelf of memories

An interactive photo album about Sofia Carrillo’s recent trip home to Mexico City, developed for **The interface is the message**. Two stacked shelves lead into five collections of photographs, moving pictures, and sounds. The project reuses the original **Design with Sound & Vision** media and 65-second soundscape.

- [Live website](https://sofmc50.github.io/de-vuelta-mexico-city/)
- [GitHub repository](https://github.com/sofmc50/de-vuelta-mexico-city)
- [Code walkthrough preparation](CODE-GUIDE.md)
- [Album design documentation in Figma](https://www.figma.com/design/WEFb2UZdtrbE8Ddg9n88Ty)

## Concept

Returning home becomes a collection of small memories: water, food, colour, music, and a crowd. The interface treats these memories as physical objects. Visitors pull a book from a shelf, turn its pages, and look behind a photograph. They choose their own order and can return to a bookmarked page.

The shelf’s layout and typography take inspiration from [Virtual Library](https://www.virtual-library.app/). This adaptation removes the search bar and replaces its library content with personal trip media. The weather connection adds a second sense of time: the photographs preserve the trip, while light around the shelf responds to Mexico City’s current modelled weather.

## Explore

Scroll either shelf left or right to browse, then pull a book upward or click/tap it to open. The upper shelf repeats four trip collections—El agua, La memoria, La música, and El eco—five times. The lower shelf repeats eleven food books three times; each opens a particular photograph in the shared **Sabores de México** album. These repeated books provide room to scroll on desktop and mobile without adding new content. Each shelf starts at its middle copy, with books available in both directions.

Swipe on a touchscreen, scroll sideways with a trackpad, or drag horizontally with a mouse or pen. With a shelf focused, **Left/Right** scroll it and **Home/End** move to its edges. Only the middle copy of each book is in the Tab sequence; every repeated book remains clickable. On desktop, hovering over a book or focusing it with the keyboard reveals its cover. Cover widths stay fixed during a horizontal drag so the books do not shift around the pointer.

Inside a book, swipe across the paper, drag the lower-right page corner, or use **Previous page** and **Next page**. The left and right arrow keys also turn pages. **Turn the photograph over** reveals a written note; video pages have the equivalent **Read the note behind this scene** control. **Return to the shelf** or Escape closes the book and restores focus to the button that opened it. The reader also offers navigation to the next collection.

Videos have native playback controls and begin paused. The video exports are silent; **Listen to this memory** separately plays a looping section of the original soundscape. Changing pages or books, closing a book, or leaving the browser tab pauses media. The sound indicator responds to the recording’s energy.

Upper-shelf books gain a ribbon when their collection has been visited. On the food shelf, a ribbon marks the last food page read. Every repeated copy shows the same bookmark status. The last page of each collection and the opened-collection count are saved in this browser’s local storage. Choosing a food book always opens its pictured page; upper-shelf books resume their saved page. **Stillness** removes animation, stops the sound indicator’s movement, and pauses a currently playing video. It starts enabled when the device requests reduced motion. Media can still be played deliberately.

**Mexico City, now** opens the weather source, model-valid time, and refresh control. **About the archive** explains the concept, gestures, keyboard controls, and credits.

## Assignment requirements

| Requirement | Implementation |
| --- | --- |
| 4–6 distinct states | Six primary states: one view containing both shelves and five underlying collections. There are 21 internal pages, including an 11-photo food album. The lower shelf provides direct entry to those food pages. Each collection changes the media, captions, colour, and soundscape excerpt. |
| At least 3 dynamic behaviours | Page selection replaces media and text; photo flipping reveals a note; bookmarks and opened-collection progress persist locally; measured audio energy moves the sound indicator; weather changes the room’s light. |
| At least 2 unconventional navigation or reveal mechanisms | Pulling a book upward opens it; swiping the paper or dragging a page corner turns pages; flipping a photograph exposes a note on its reverse. Tap and keyboard controls reach the same content. |
| At least 2 animations or transitions | Book cover reveal and lift; opening-book transition; directional page-turn transition; three-dimensional photograph flip. |
| Responsive layout | Both stacked shelves scroll horizontally on desktop and mobile. Desktop shows a two-page spread; narrow screens stack the album pages with normal vertical scrolling. |

## The five collections

| Collection | Contents | Pages | Soundscape excerpt |
| --- | --- | --- | --- |
| Donde el agua va despacio / Where the water slows down | Airplane arrival, ducks beside the boat, canal reflections | 3 | 0:00–0:20.6 |
| Sabores de México / A food photo album | Breakfast, fruit, seafood, tacos, dinner, and dessert | 11 | 0:20.6–0:34 |
| Lo que se queda / What stays with us | Ofrenda, garden courtyard, leafy plaza | 3 | 0:34–0:44.7 |
| La ciudad tiene ritmo / The city has a rhythm | Marimba video and still | 2 | 0:44.7–0:57.3 |
| El eco de la ciudad / The city’s echo | Lucha libre video and ring photograph | 2 | 0:57.3–1:05 |

These are thematic associations from the trip. They do not imply that every photograph and its book’s sound were recorded in the same place or at the same time. Captions avoid unverified neighbourhood names.

## Visual language

The neutral grey background, centred italic heading, compact monospaced labels, and upright books follow the reference’s visual language. Cormorant Garamond supplies the expressive titles, Karla the reading text, and Space Mono the labels and controls. The fonts are self-hosted; their original SIL Open Font License texts and source links are included in [assets/fonts](assets/fonts/README.md).

Book covers use green, terracotta, plum, ochre, and blue. The ofrenda, warm paper, flower motifs, and plum/ochre accents carry forward the trip’s Día de los Muertos imagery. Book shadows, page edges, a binding, photograph borders, and handwritten-style notes make the interaction feel tactile. Photographs and videos use `object-fit: contain` inside the open album so portrait media remains fully visible.

The Figma notebook contains the [previous single-shelf arrangement](https://www.figma.com/design/WEFb2UZdtrbE8Ddg9n88Ty?node-id=6-80) and the [open album and interactions](https://www.figma.com/design/WEFb2UZdtrbE8Ddg9n88Ty?node-id=7-95). These editable boards document the typography and reader design; they have not been updated to show the two-shelf layout. Photo regions remain labelled placeholders. Use the running website and current screenshots to show the latest arrangement and actual trip media. Earlier circular-interface boards are labelled as the previous concept.

## Implementation

Plain HTML, CSS, and JavaScript modules require no framework or build step. `albums.js` defines five collections and their 21 pages. In `app.js`, `state.book` identifies the open collection (`-1` means the shelf view), while `state.page`, `state.flipped`, and `state.still` describe the current interaction. `buildShelf()` renders 20 city buttons (five copies of four books) and 33 food buttons (three copies of eleven books). `data-book` and optional `data-page` select the same underlying content; `data-copy` identifies each repetition and `data-canonical` marks the middle copy. Only the 15 canonical books enter the Tab sequence. These repetitions add scrolling space, not media files or primary states. `openBook()`, `turnPage()`, and `renderPage()` provide shared paths for pointer, button, keyboard, and URL navigation.

`attachShelfGestures()` distinguishes a horizontal shelf drag from an upward book pull. After eight pixels of movement, a direction must dominate the other by a factor of 1.2 before it locks. Mouse and pen drags change the shelf’s scroll position; touch keeps native horizontal panning. An upward pull greater than 45 pixels opens its book. A completed drag suppresses its synthetic click, while keyboard activation remains available. Click and pull handlers pass the exact triggering button to `openBook()`, so closing restores focus to the selected copy. Existing links such as `#mesa/4` still open the same food page and use its canonical middle copy for return focus. `attachPageSwipe()` separately handles the reader’s page turns. CSS handles the cover reveal, book opening, page-turn illusion, and photograph flip. `localStorage` saves validated page bookmarks and visited collection IDs; unavailable storage falls back to the current visit without blocking the album.

HTML5 video and audio provide separate media controls. A Web Audio analyser measures the soundscape’s time-domain signal and passes RMS energy to CSS through `--energy`. The weather module fetches fixed Mexico City coordinates, validates the data, and applies an eight-second timeout. Success changes weather attributes and the light colour; failure restores neutral lighting and a clear unavailable message.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Two-shelf structure, album reader, media controls, and information dialogs. |
| `styles.css` | Layout, book and paper appearance, animation, responsive rules, and Stillness styles. |
| `app.js` | Shelf creation, book/page state, gestures, photograph flipping, bookmarks, media, and weather presentation. |
| `albums.js` | Five collections with page media, captions, notes, cover colours, and soundscape intervals. |
| `weather.js` | Open-Meteo endpoint, condition mapping, validation, timeout, and error handling. |
| `assets/de-vuelta-soundscape.mp3` | Original edited 65-second stereo soundscape. |
| `assets/*.mp4` | Browser-ready H.264 video exports without duplicate audio. |
| `assets/*.jpg` | Personal photographs, video stills, and posters. |
| `assets/fonts/` | Four WOFF2 files, font stylesheet, three licences, and source notes. |
| `assets/manifest.json` | Retained source map from the first assignment; this version uses `albums.js`. |
| `assets/README.md` | Media credit and usage note. |
| `CODE-GUIDE.md` | Preparation for the individual code walkthrough. |

All runtime code, fonts, and required media are included. The original MOV/HEIC files are not needed for playback. Location and camera metadata were removed from the exported media.

## Run and publish

Open a terminal in the project folder, then run:

```sh
python3 -m http.server 8000
```

Visit [localhost:8000](http://localhost:8000/). Serve the folder over HTTP; opening `index.html` directly with a `file://` URL can block JavaScript module imports. Python is an example local server, not a website dependency.

GitHub Pages publishes the `main` branch from the repository root. The earlier assignment’s progress commit was named **Class Progress**. Keep the HTML, CSS, JavaScript, and complete `assets` folder together when uploading or zipping the project. A project ZIP does not need the `.git` directory.

## Limitations

- Weather needs an internet connection and is fetched on page load or manual refresh. It represents current modelled city-centre conditions, not weather during the recorded trip. The album stays usable if the API fails.
- No visitor location is requested. Bookmarks are stored only in this browser, do not sync across devices, and can be cleared with the browser’s site-data controls. There is no backend, account system, or analytics.
- Sound requires an explicit action. The videos are silent and play independently from the looping soundscape excerpt; they are not synchronized frame-for-frame. The full 65-second MP3 is included and can be opened directly.
- Stillness disables decorative motion. Visitors can still choose to play video and audio. CSS page turns suggest a paper gesture rather than simulating a physically deforming page.
- JavaScript is needed for the album; the no-JavaScript fallback links to the soundscape. Buttons and keyboard alternatives provide access without gesture precision.
- The presentation deck and recorded presentation are separate deliverables. This documentation and code guide support preparation; they do not replace the student’s own understanding of the implementation.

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

Photographs come from IMG_8848.HEIC (arrival), IMG_8866.HEIC (meal), and IMG_8886.HEIC (ofrenda). The expanded food album also uses IMG_8828, IMG_8947, IMG_8950, IMG_8953, IMG_8954, IMG_8956, IMG_8959, IMG_8881, and IMG_8857.HEIC. IMG_8866 2.HEIC is a pixel-identical copy of the existing meal photograph and is represented once. Export mappings are in assets/README.md. Additional stills come from IMG_8844.MOV (tacos) and IMG_8977.MOV (wrestling ring).

## Credits and references

Personal trip photographs and recordings: **Sofia Carrillo**. Concept development, reflective caption writing, media editing, implementation, design documentation, and technical checks were developed with AI assistance. The recordings include live marimba performance and ambient crowd audio; no separate commercial music track was added. Personal media is not offered under an open-source licence.

- [Virtual Library](https://www.virtual-library.app/) — visual reference for the shelf, typographic hierarchy, and book presentation. Its library content and branding are not used in this personal archive.
- [Cormorant Garamond licence](https://github.com/google/fonts/blob/main/ofl/cormorantgaramond/OFL.txt), [Space Mono licence](https://github.com/google/fonts/blob/main/ofl/spacemono/OFL.txt), and [Karla licence](https://github.com/google/fonts/blob/main/ofl/karla/OFL.txt) — each family uses SIL Open Font License 1.1; original notices are bundled with the fonts.
- [Open-Meteo](https://open-meteo.com/) and its [Forecast API documentation](https://open-meteo.com/en/docs) — current modelled weather, provided under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The interface rounds temperature and wind and maps weather codes into decorative lighting moods. Attribution is visible in the website.
- [MDN: Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) — pointer input shared by mouse, touch, and pen.
- [MDN: `localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) — browser-local bookmark persistence.
- [MDN: `<video>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video) — native video playback controls.
- [MDN: `AnalyserNode.getByteTimeDomainData()`](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/getByteTimeDomainData) — waveform samples used by the sound indicator.
