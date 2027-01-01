# ince-ev

A bilingual design concept for a residential renovation studio in Adana, Türkiye. The website is a small static project with no framework, build command or third-party tracking.

- [Türkçe](https://p-ww.github.io/ince-ev/?lang=tr)
- [English](https://p-ww.github.io/ince-ev/?lang=en)

## Preview

Open `index.html` in a modern browser, or serve the repository root with `python3 -m http.server 8000`. The language toggle remembers the selected language. An explicit `?lang=tr` or `?lang=en` takes priority.

## Editing

- `index.html` holds Turkish copy, English translations, image descriptions and the page structure.
- `style.css` controls typography, responsive layouts and motion.
- `site.js` handles the gallery, inspection details, language switch and project brief. The brief stays in the page until the visitor copies, downloads or shares it. No personal data is submitted to a server.
- `assets/` contains the concept images, social preview, icon and locally hosted fonts. Cormorant Garamond and DM Sans are provided with their SIL Open Font License files under `assets/fonts/`.

## Preview and launch settings

The site uses relative paths for GitHub Pages. Publish from the root of the configured branch. The HTML requests that search engines skip indexing during review.

All imagery is AI-generated concept art. For a public business launch, confirm the brand and services, add approved contact details to the `contact` object in `site.js`, update social metadata if the domain changes, and revisit the robots setting. A WhatsApp number uses international digits without punctuation. Email opens a draft in the visitor’s mail app. The visitor chooses whether to send.
