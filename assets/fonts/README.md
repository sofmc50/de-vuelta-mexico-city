# Fonts

These font families match the observed typefaces used by the visual reference,
[Virtual Library](https://www.virtual-library.app/). They are self-hosted so the
album does not require a Google Fonts connection at runtime.

Downloaded from the official Google Fonts service on 12 December 2026:

- **Cormorant Garamond:** normal and italic variable fonts, weights 300–700.
- **Karla:** normal variable font, weights 200–800.
- **Space Mono:** normal, weight 400.

The WOFF2 files use Google Fonts' Latin subsets, which include Spanish accented
characters. The fonts are unmodified. Each font family's SIL Open Font License
is included beside the files. These licenses allow bundling and redistribution
with this project.

Official font sources:

- [Cormorant Garamond on Google Fonts](https://fonts.google.com/specimen/Cormorant+Garamond)
- [Karla on Google Fonts](https://fonts.google.com/specimen/Karla)
- [Space Mono on Google Fonts](https://fonts.google.com/specimen/Space+Mono)
- [Google Fonts source and licenses](https://github.com/google/fonts)

Stylesheet endpoint used:
`https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Karla:wght@200..800&family=Space+Mono&display=swap`

Link `assets/fonts/fonts.css` before the main stylesheet. Use a serif fallback
for Cormorant Garamond, a sans-serif fallback for Karla, and a monospace fallback
for Space Mono. Font files use `font-display: swap` so text remains visible while
they load.
