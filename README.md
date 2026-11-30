# De vuelta — Mexico City

A personal soundscape and interactive visual diary of Sofia Carrillo's recent trip home to Mexico City, made for **Design with Sound & Vision**.

**Live website:** https://sofmc50.github.io/de-vuelta-mexico-city/

**Repository:** https://github.com/sofmc50/de-vuelta-mexico-city

## The experience

The 65-second soundscape moves from the quiet canals to a plaza and courtyard, then builds through a marimba performance into a lucha libre crowd. It uses audio extracted from six original trip recordings, with 1.1-second equal-power crossfades, gentle rumble removal, balanced levels, and a fade in and out. There is no added stock music or synthesized sound.

Press **Play soundscape** to listen. The visual changes with the chapters; you can also choose a memory yourself. The frequency display and subtle image treatment respond to the actual sound. The photos open into a larger view. Pause, seek, volume, reduced motion, a native audio player, and an audio download are included.

## Visual direction

The Día de Muertos palette draws on the original ofrenda photo: cempasúchil orange, magenta papel picado, violet, and candlelight cream. An original inline SVG cut-paper garland frames the page, while a close crop of the same ofrenda highlights flowers and candles. The sound-reactive display uses marigold and magenta.

## Technical focus

- Semantic HTML5 audio and video; muted, inline video playback.
- JavaScript playback, chapter selection, seeking, and an accessible photo dialog.
- Web Audio API analyser driving a live visual display.
- Responsive CSS, keyboard focus states, and reduced-motion support.
- Static files with relative paths; no framework, build step, external libraries, analytics, or CDN dependencies.

## Files

- `index.html`, `styles.css`, `app.js`: the webpage.
- `assets/manifest.json`: chapter timings, scene descriptions, and gallery entries.
- `assets/de-vuelta-soundscape.mp3`: the finished 65-second stereo soundscape.
- `assets/*.mp4`: browser-ready H.264 video without duplicate audio.
- `assets/*.jpg`: converted photographs and video posters.

All files the site needs are included in this repository. The large original MOV/HEIC files are not required for playback. Location and camera metadata were removed from the exported media.

## Soundscape source map

| Start | Memory | Original recording | Excerpt |
| --- | --- | --- | --- |
| 0:00.0 | On the water | IMG_8963.MOV | 0–10.0 s |
| 0:08.9 | A slower rhythm | IMG_8964.MOV | 0–12.8 s |
| 0:20.6 | Under the trees | IMG_8883.MOV | 0–14.5 s |
| 0:34.0 | A pause in the city | IMG_8885.MOV | 0–11.8 s |
| 0:44.7 | A melody in passing | IMG_8926.MOV | 0–13.7 s |
| 0:57.3 | One last roar | IMG_8975.MOV | 0–7.7 s |

Chapters overlap during crossfades. The complete mix is exactly 65 seconds before MP3 encoder padding. Export: 192 kbps MP3, 48 kHz stereo; approximately −18.2 LUFS integrated and −1.7 dBTP.

Gallery photos come from IMG_8848.HEIC (arrival), IMG_8866.HEIC (meal), and IMG_8886.HEIC (ofrenda). Additional stills come from IMG_8844.MOV (tacos) and IMG_8977.MOV (wrestling ring). The gallery represents memories from the wider trip; captions do not assign unverified neighborhoods or locations.

## Run locally

Serve this folder with any static web server, for example `python3 -m http.server 8000`, then open `http://localhost:8000`. A server is needed because the page loads its local JSON manifest. Opening `index.html` directly as a file may block that request.

## Publish

GitHub Pages is configured to deploy the `main` branch from the repository root. The assignment progress commit is named **Class Progress**.

## Credits

Personal trip photographs and recordings: **Sofia Carrillo**. Editing, implementation, and technical checks developed with AI assistance. The media documents sounds present in the original recordings, including the live marimba performance and ambient crowd audio; no separate commercial music track was added. Media is not offered under an open-source license.
