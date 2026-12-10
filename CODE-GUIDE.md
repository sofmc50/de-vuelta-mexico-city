# De vuelta — code walkthrough preparation

Use this outline to prepare a **2–3 minute individual demonstration**. Open the live website alongside the source files and practice explaining the functions in your own words. This is a study guide, not a claim that you already understand every implementation decision.

## A short demonstration route

| Time | Show | Explain |
| --- | --- | --- |
| 0:00–0:25 | `scenes.js`, then choose two wheel photographs | Each object contains one memory's text, assets, colours, and audio interval. Separating content from logic makes six states manageable without six separate pages. |
| 0:25–0:55 | `setScene()` in `app.js` | All navigation enters one function. It wraps the index, records the visit, closes the previous reveal, changes media/text/colour, updates controls, and seeks the audio when the visitor chooses a scene. `fromSound` distinguishes automatic progression from manual choice. |
| 0:55–1:25 | Drag the flower, then hold or tap to reveal | `wander()` converts pointer position into an angle and rounds it to one of six positions. `startHold()` measures elapsed time; `setRevealed()` performs the same reveal for hold and tap controls. |
| 1:25–1:55 | Enable sound, then use **Let the sound lead** | The analyser measures the recording, while the `timeupdate` listener chooses a scene from its start/end times. Free exploration repeats one excerpt; the journey plays the complete mix. |
| 1:55–2:25 | Open weather details; show `fetchCityWeather()` and `loadWeather()` | The asynchronous request leaves the interface usable while it waits. Validated data changes the atmosphere. A timeout or error produces a neutral fallback and a retry control. |
| 2:25–2:45 | Toggle Stillness and resize the page | CSS handles the responsive layout. Stillness stops video and ambient animation; click/tap and keyboard controls provide alternatives to dragging and holding. |

## Logic worth understanding

**One scene state.** `state.index` identifies the current scene. `state.revealed`, `state.following`, and `state.still` describe independent behaviours. `state.visited` is a `Set`, so returning to a scene does not count it twice. The current scene can also be represented by the URL hash.

**Pointer angle.** `wander()` subtracts the wheel's centre from the pointer coordinates. `Math.atan2(y, x)` gives the angle. The calculation moves the origin to the top, normalizes it to a full circle, and divides by `Math.PI / 3`: six equal sectors of 60 degrees. Rounding chooses the nearest scene. Pointer capture keeps the drag connected when the pointer moves away from the small flower control.

**A timed reveal.** `startHold()` saves `performance.now()`. Each animation frame calculates `(now - holdStart) / 850`, clamped at 1, and writes the result to the CSS property `--hold`. Releasing early calls `cancelHold()`. A completed hold or the tap alternative calls `setRevealed(true)`. Beginning a reveal leaves the automatic journey so a memory can remain open.

**Measured sound energy.** `enableAudio()` connects the audio element to an `AnalyserNode`. In `render()`, `getByteTimeDomainData()` supplies waveform samples centred around 128. Each sample is normalized with `(value - 128) / 128`; the code squares the samples, averages them, and takes the square root. This RMS value estimates signal energy. Smoothing blends the previous value with the new value before CSS changes the ring's scale and opacity. It is not beat detection or a measurement of microphone input.

**A weather promise and fallback.** `fetchCityWeather()` in `weather.js` requests a fixed Mexico City coordinate, with an `AbortController` timeout. It checks the response, units, numeric values, and timestamp before returning a simplified object. `loadWeather()` in `app.js` awaits that promise inside `try/catch`. Success updates the text and canvas mood; failure reports unavailable weather and restores a neutral atmosphere. No visitor geolocation is used.

**Presentation versus state.** CSS custom properties such as `--accent`, `--hold`, and `--energy` connect JavaScript values to appearance. The CSS `memory-bloom` and `appear` keyframes animate scene changes. The JavaScript canvas loop draws weather particles. Stillness and reduced-motion handling stop decorative movement without removing access to content.

## Practice questions

- Trace one photograph click from its event listener through `setScene()` to the DOM updates.
- Why does `setScene()` use modulo arithmetic? What should happen after the sixth scene?
- Why is a `Set` useful for visited memories instead of incrementing a counter on every click?
- Why measure elapsed milliseconds for the hold instead of counting animation frames?
- What stops a partially completed hold, and what makes tap reveal equivalent?
- How does `fromSound` prevent the journey from cancelling itself at every scene change?
- What is the difference between sound playback, audio analysis, and video playback?
- What happens if weather data is incomplete, the request fails, or the visitor has no connection?
- Which code changes would be needed to add a seventh scene? Look for assumptions about six sectors as well as the data array.
- Which parts were developed with AI assistance, and which decisions can you demonstrate and explain yourself?

Before class, rehearse the route once without reading this guide. If a function is unclear, inspect it and practice changing one safe value locally, such as a caption or hold duration, then restore it. Keep the contribution statement accurate in the final presentation.
