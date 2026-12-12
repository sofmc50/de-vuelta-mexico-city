# De vuelta — code walkthrough preparation

Prepare a **2–3 minute individual demonstration** with the website and source files open together. Explain the logic in your own words and practice making a small, reversible change. This guide supports study; it does not claim that you already understand every implementation decision.

## A 2-minute-45-second demonstration

| Time | Show | Explain |
| --- | --- | --- |
| 0:00–0:25 | `albums.js`, then open a book | Five data objects describe five books; the shelf is the sixth primary state. Each book has a cover, colour, sound interval, and page array. Content is separate from the interaction code. |
| 0:25–0:55 | `openBook()` and `renderPage()` in `app.js` | Opening a book selects its index and remembered page, marks it visited, opens a dialog, and renders content. One renderer updates the picture/video, text, note, page count, and available controls. |
| 0:55–1:25 | Pull a book up, turn a page, then flip the photograph | `attachBookPull()` and `attachPageSwipe()` translate gestures into `openBook()` and `turnPage()`. Buttons and arrow keys call the same functions. `flipPhoto()` changes a class and accessibility state to expose the note. |
| 1:25–1:50 | Close and reopen the book; show `saveBookmarks()` | A `Set` counts each visited book once. Local storage saves the last page of every book and the visited IDs. Invalid or unavailable storage falls back safely. |
| 1:50–2:15 | Use **Listen to this memory**, then play a video | Video and audio are separate. The audio listener loops the current book’s excerpt; a Web Audio analyser turns waveform energy into the CSS value `--energy`. Moving away pauses playback. |
| 2:15–2:45 | Open weather details; toggle Stillness and resize | `refreshWeather()` awaits validated API data and changes the room’s light. Failure restores neutral light. CSS adapts the spread to small screens, and Stillness removes animation without removing the content. |

## Logic worth understanding

**A shelf and five books.** `state.book === -1` means no book is open. Otherwise, the index selects an object in `albums`. `state.page` selects a page within that book. `openBook()` restores a valid bookmarked page, while `turnPage(step)` checks the new page against the array’s bounds before changing it. `renderPage()` is the shared DOM update function, so all navigation methods show the same content.

**Data-driven media.** Each page contains `type`, `file`, `label`, `caption`, and `note`. `renderPage()` creates either an `<img>` or a `<video>` from `page.type`. Videos receive native controls, a poster, and `playsInline`; they are not autoplayed. The photo and video paths are relative so they work under the GitHub Pages repository path. Read one book object and trace every value into its visible output.

**Turning gestures into decisions.** `attachBookPull()` records pointer coordinates at press time. On release, a movement more than 45 pixels upward and less than 70 pixels sideways opens the book. Pointer capture keeps the pull associated with that book. `attachPageSwipe()` requires more than 55 pixels of horizontal movement and a horizontal distance greater than 1.5 times the vertical distance, helping distinguish a page turn from scrolling. Dragging the corner more than 25 pixels left also turns forward. The code excludes video controls, links, and buttons from the paper swipe so their normal behaviour remains available.

**One action, several inputs.** A tap or Enter opens the same book as a pull. Page buttons, the paper swipe, the corner, and arrow keys all reach `turnPage()`. This avoids maintaining separate content logic for each input method. `flipPhoto()` toggles `state.flipped` and the `flipped` class; CSS rotates the card by 180 degrees. `aria-hidden` identifies the exposed side, and `inert` prevents interacting with a video hidden on the reverse.

**Bookmarks and storage.** `state.visited` is a `Set`, which prevents repeat visits from increasing the count. `state.bookmarks` maps book IDs to zero-based page numbers. `saveBookmarks()` serializes the object and converts the Set into an array for JSON. `restoreBookmarks()` accepts only known IDs and integer page indices within the current page arrays. Both functions use `try/catch`, so blocked storage or old data cannot prevent reading. These data stay in the visitor’s browser; there is no account or server database.

**Sound and video are independent.** `toggleSound()` starts the soundscape only after the visitor presses the control. Each book’s `sound` pair sets the excerpt boundaries. The audio `timeupdate` listener seeks back to the beginning of that interval when the end is reached. `pauseMedia()` stops audio and any current video before page changes or closing. The original MP4 exports have no audio; the separate soundscape is an association, not frame-accurate video synchronization.

**Measured energy, not microphone input.** `initialiseAudio()` connects the `<audio>` element to an `AnalyserNode` and then the output. `drawSound()` reads waveform samples centred on 128, normalizes each with `(sample - 128) / 128`, squares and averages them, and takes the square root. This RMS estimate changes `--energy`, which CSS uses to scale the five sound bars. `requestAnimationFrame()` updates the display while sound plays; Stillness stops the indicator’s animation. The code does not request microphone access or detect individual beats.

**A weather promise and fallback.** `fetchCityWeather()` in `weather.js` requests a fixed Mexico City coordinate and validates the response, units, numeric values, and time. An `AbortController` cancels the request after eight seconds. `refreshWeather()` awaits it inside `try/catch`. Success sets weather/day-night attributes and the `--light` colour. Failure removes those attributes and reports that neutral light is in use. The media retain their original colours. No visitor location is requested.

**Presentation, routes, and accessibility.** CSS provides the book opening, directional page transition, cover reveal, and photograph flip. Media queries change the two-column spread into one column on small screens. `setStillness()` starts from `prefers-reduced-motion` and controls the corresponding classes. `setRoute()` writes a hash such as `#agua/2`; `readRoute()` can open that page from a shared link. Closing restores keyboard focus to the shelf book. Live announcements describe page changes and revealed notes.

## Practice questions

- Trace a book click from its listener through `openBook()` and `renderPage()` to the DOM.
- Why are page indices zero-based in JavaScript but displayed starting at 1?
- What happens if a visitor tries to turn past the last page? Where is that rule enforced?
- Why do gestures and buttons call the same navigation functions?
- How does the swipe threshold help avoid turning a page during vertical scrolling?
- Why do the front of a flipped card and its video controls need `inert` as well as a visual transform?
- Why serialize the visited Set as an array? How are old or invalid bookmark values rejected?
- What happens when the visitor closes the book, changes tabs, or opens another page during playback?
- What does RMS measure, and why is it different from beat detection?
- How does the experience behave if weather fails or the visitor requests reduced motion?
- To add a page, which data change is needed? To add a sixth book, how would the assignment’s state count and shelf layout need reconsideration?
- Which parts were developed with AI assistance, and which design and implementation decisions can you demonstrate and explain yourself?

Before class, rehearse once without reading this guide. Try changing one caption locally, verify it appears on the correct page, then restore it. Keep the contribution statement accurate in the presentation.
