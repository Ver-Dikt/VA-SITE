# Russian / English

The default Russian site stays at the existing URL. `npm run build` generates an English mirror in `dist/en/` with self-canonical and reciprocal hreflang links. Both versions share the existing assets; supplied PDFs remain Russian and are labelled accordingly.

`src/translations.js` is the shared phrase dictionary for static HTML and dynamically generated UI. Update it whenever Russian visitor copy changes. `src/i18n.js` translates dynamic text and accessibility labels without replacing controls or their handlers. The header switch preserves the page, query and section; a saved English preference is honoured on later visits. A direct `/en/` URL always opens English. Storage errors do not prevent use.

Source HTML stays Russian. Preview the built `dist` folder to test both languages. Verify navigation, clipboard biography, playback and error states, downloads and mobile layout in both languages after copy changes.
