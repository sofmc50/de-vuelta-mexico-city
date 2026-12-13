# De vuelta — code walkthrough preparation

Prepare a **2–3 minute individual demonstration** with the website and source files open together. Explain the logic in your own words and practice making a small, reversible change. This guide supports study; it does not claim that you already understand every implementation decision.

## A 2-minute-45-second demonstration

| Time | Show | Explain |
| --- | --- | --- |
| 0:00–0:25 | `albums.js`, then scroll both shelves | Five data objects describe five collections with 21 pages; the shelf view is the sixth primary state. Four city books repeat five times and eleven food books repeat three times to create horizontal scrolling space. |
| 0:25–0:55 | Open a food book; show `openBook()` and `renderPage()` | `data-book` identifies the collection and `data-page` identifies the food photograph. An explicit page overrides the bookmark. One renderer updates the media, text, note, page count, and controls. |
| 0:55–1:25 | Drag a shelf, pull a book up, then turn and flip a page | `attachShelfGestures()` locks the gesture direction to distinguish scrolling from opening. `attachPageSwipe()` calls `turnPage()`. Buttons and keyboard controls offer alternatives. `flipPhoto()` changes a class and accessibility state to expose the note. |
| 1:25–1:50 | Close the food album; show its ribbon and `saveBookmarks()` | The food ribbon marks the last page read; upper ribbons mark visited collections. A `Set` counts each collection once. Local storage saves these IDs and page bookmarks, with safe fallbacks. |
| 1:50–2:15 | Use **Listen to this memory**, then play a video | Video and audio are separate. The audio listener loops the current book’s excerpt; a Web Audio analyser turns waveform energy into the CSS value `--energy`. Moving away pauses playback. |
| 2:15–2:45 | Open weather details; toggle Stillness and resize | `refreshWeather()` awaits validated API data and changes the room’s light. Failure restores neutral light. CSS adapts the spread to small screens, and Stillness removes animation without removing the content. |

## Logic worth understanding

**Two shelves, five collections.** `state.book === -1` means no collection is open. Otherwise, the index selects an object in `albums`, and `state.page` selects one of its pages. `buildShelf()` repeats the four city books five times (20 buttons) and the eleven food books three times (33 buttons). The 53 buttons provide scrolling space but still lead to five collections and 21 pages. Together with the shelf view, these form six primary states. Each shelf starts at the middle repetition so visitors can scroll either way.

**One collection, several entry points.** Each shelf button has `data-book`; food buttons also have `data-page`. `data-copy` identifies its repetition, and `data-canonical` marks the middle copy. Only canonical books enter the Tab sequence, avoiding repeated keyboard stops, while all copies remain clickable. Click and pull handlers pass the collection, optional page, and exact triggering button into `openBook()`. An explicit food page takes priority over a saved bookmark, while other books resume their saved page. `turnPage(step)` checks array bounds before changing pages. `renderPage()` is shared by every entry point, so food images and captions are not duplicated.

**Data-driven media.** Each page contains `type`, `file`, `label`, `caption`, and `note`. `renderPage()` creates either an `<img>` or a `<video>` from `page.type`. Videos receive native controls, a poster, and `playsInline`; they are not autoplayed. The photo and video paths are relative so they work under the GitHub Pages repository path. Read one book object and trace every value into its visible output.

**Turning shelf gestures into decisions.** `attachShelfGestures()` records the starting pointer position and shelf offset. After eight pixels of movement, a direction must dominate the other by a factor of 1.2 before it locks. A horizontal mouse or pen drag changes `scrollLeft`; touchscreen horizontal movement keeps native panning. An upward pull greater than 45 pixels opens the selected book. Locking the direction prevents a scroll that ends diagonally from becoming a book open. Cover widths are held during horizontal dragging, and its following synthetic click is suppressed without blocking keyboard activation. Pointer capture and cancellation cleanup keep a gesture tied to its starting shelf.

**Turning reader gestures into decisions.** `attachPageSwipe()` requires more than 55 pixels of horizontal movement and a horizontal distance greater than 1.5 times the vertical distance, helping distinguish a page turn from scrolling. Dragging the corner more than 25 pixels left also turns forward. The code excludes video controls, links, and buttons from the paper swipe so their normal behaviour remains available.

**One action, several inputs.** A tap or Enter opens the same collection and page as a pull. A focused shelf accepts Left/Right to scroll and Home/End to reach its edges. Keeping the exact triggering button lets closing return focus to the selected copy; direct URL navigation uses the canonical middle copy. Inside the reader, page buttons, the paper swipe, the corner, and arrow keys all reach `turnPage()`. `flipPhoto()` toggles `state.flipped` and the `flipped` class; CSS rotates the card by 180 degrees. `aria-hidden` identifies the exposed side, and `inert` prevents interacting with a video hidden on the reverse.

**Bookmarks and storage.** `state.visited` is a `Set`, which prevents repeat visits from increasing the five-collection count. `state.bookmarks` maps collection IDs to zero-based page numbers. Upper-shelf ribbons mean the collection has been visited; the food shelf shows a ribbon on every copy of its last-read page. Progress updates use each button’s data attributes rather than its DOM position, because 53 buttons map to five collections. `saveBookmarks()` serializes the object and converts the Set into an array for JSON. `restoreBookmarks()` accepts only known IDs and valid integer page indices. Both functions use `try/catch`, so blocked storage or old data cannot prevent reading. These data stay in the visitor’s browser.

**Sound and video are independent.** `toggleSound()` starts the soundscape only after the visitor presses the control. Each book’s `sound` pair sets the excerpt boundaries. The audio `timeupdate` listener seeks back to the beginning of that interval when the end is reached. `pauseMedia()` stops audio and any current video before page changes or closing. The original MP4 exports have no audio; the separate soundscape is an association, not frame-accurate video synchronization.

**Measured energy, not microphone input.** `initialiseAudio()` connects the `<audio>` element to an `AnalyserNode` and then the output. `drawSound()` reads waveform samples centred on 128, normalizes each with `(sample - 128) / 128`, squares and averages them, and takes the square root. This RMS estimate changes `--energy`, which CSS uses to scale the five sound bars. `requestAnimationFrame()` updates the display while sound plays; Stillness stops the indicator’s animation. The code does not request microphone access or detect individual beats.

**A weather promise and fallback.** `fetchCityWeather()` in `weather.js` requests a fixed Mexico City coordinate and validates the response, units, numeric values, and time. An `AbortController` cancels the request after eight seconds. `refreshWeather()` awaits it inside `try/catch`. Success sets weather/day-night attributes and the `--light` colour. Failure removes those attributes and reports that neutral light is in use. The media retain their original colours. No visitor location is requested.

**Presentation, routes, and accessibility.** CSS provides the book opening, directional page transition, cover reveal, and photograph flip. Both shelves scroll sideways at every screen size, and media queries stack the reader into one column. `setStillness()` starts from `prefers-reduced-motion`. `setRoute()` writes a hash such as `#agua/2` or `#mesa/4`; existing food links keep their meaning. `readRoute()` opens that page from a shared link. Closing restores keyboard focus to the exact shelf button. Food buttons identify their photograph in accessible names, and live announcements describe page changes and revealed notes.

## Practice questions

- Trace a book click from its listener through `openBook()` and `renderPage()` to the DOM.
- Why can 53 shelf buttons lead to five collections? How do `data-book`, `data-page`, `data-copy`, and `data-canonical` describe a repeated entry?
- Why does each shelf start at its middle copy, and why are only canonical books in the Tab sequence?
- Why should clicking a particular food photograph override its collection’s saved bookmark?
- Why are page indices zero-based in JavaScript but displayed starting at 1?
- What happens if a visitor tries to turn past the last page? Where is that rule enforced?
- Why do gestures and buttons call the same navigation functions?
- How does the swipe threshold help avoid turning a page during vertical scrolling?
- How does direction locking distinguish a horizontal shelf drag from an upward pull? Why suppress a click after dragging?
- Why do the front of a flipped card and its video controls need `inert` as well as a visual transform?
- Why serialize the visited Set as an array? How are old or invalid bookmark values rejected?
- What happens when the visitor closes the book, changes tabs, or opens another page during playback?
- What does RMS measure, and why is it different from beat detection?
- How does the experience behave if weather fails or the visitor requests reduced motion?
- To add a page, which data change is needed? How does adding a food entry differ from adding a sixth underlying collection?
- Which parts were developed with AI assistance, and which design and implementation decisions can you demonstrate and explain yourself?

Before class, rehearse once without reading this guide. Try changing one caption locally, verify it appears on the correct page, then restore it. Keep the contribution statement accurate in the presentation.
