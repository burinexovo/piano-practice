# Piano Studio

[Live website](https://burinexovo.github.io/piano-practice/)

[繁體中文](README.md)

Piano Practice is a bilingual (Traditional Chinese / English) piano learning tool featuring scales, chromatic scales, arpeggios, chords, double notes, Hanon exercises 1–5, note reading, and rest quizzes.

### Getting started

Open `piano-practice-en.html` directly to use the English version offline. Open `piano-practice.html` for Traditional Chinese, or switch languages using the link at the top right. Piano samples and fonts are embedded in both HTML files.

For automatic reload while editing, start the local server with Node.js:

```sh
node dev-server.cjs
```

Open [the English version](http://127.0.0.1:5173/piano-practice-en.html) or [the Chinese version](http://127.0.0.1:5173/). The server listens only on your computer. Press Ctrl+C to stop it.

### Practice and quizzes

- Light theme is the default. Use the theme toggle at the top right to switch to dark mode; your choice is saved across both languages. Keys and notation retain clear contrast.
- Exercises include right- and left-hand fingerings, keyboard demonstrations, and recorded piano samples. The sound toggle at the top right controls audio throughout the app.
- Choose 10–50 note-reading questions or 10 rest questions. Both quizzes are scored out of 100. Revealing an answer or using a hint earns no points for that question.
- Hanon demonstrations cover ascending and descending basic patterns and three consecutive groups. Consult the original score for complete turns and endings.
- Fingerings are suggestions; adapt them to your hand, phrasing, and teacher’s guidance.

### Updating the English version

Edit the shared source files in `src/`. After changing it, update the translations in `scripts/en-translations.json` and regenerate the English page:

```sh
python3 scripts/build.py
```

This preserves embedded fonts and audio unchanged. Both generated pages remain standalone and work offline.

### Audio and notation credits

- Salamander Grand Piano by Alexander Holm: CC BY 3.0. See `assets/piano/ATTRIBUTION.md` for sources and sample processing details.
- Bravura notation symbols by Steinberg: SIL OFL 1.1. See `assets/notation/Bravura-LICENSE.txt`.
- Noto Sans TC: SIL OFL 1.1. License text is retained in the HTML.

### Roadmap

See `TODO.md` (currently in Traditional Chinese). App packaging and MIDI integration are planned for later and have not been implemented.


Daily checkmarks are saved locally by calendar date. Closing the timer stops it. Mark tasks complete manually. The Scales tab includes an eight-frame Blender lesson for ascending right-hand C major. See [Blender tools](tools/blender/README.md). Icons from Lucide 0.468.0 ([license](src/lucide-LICENSE.txt)).
