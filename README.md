# Ελληνικά A2

A phone-first web app for daily Greek practice at A2 level: vocabulary in context, verb conjugation and pronouns, with Russian translations. It works offline, installs to the home screen, and keeps progress on the device.

## Screens

- **Σήμερα**: one session with a clear end. It takes the most urgent reviews from words, verbs, pronouns and pictures, adds a few new things when there is room, and is never longer than the daily goal. The list is fixed when you start; you can stop and continue later the same day.
- **Εξάσκηση**: a Greek sentence with a missing word and four options (sometimes a Russian word to translate into Greek).
- **Μαθαίνω**: verbs learned as three forms (γράφω, έγραψα, θα γράψω) in families that change the same way, plus endings, "once or often" sentences and an exercise that asks one verb for "once", "every day" and "still going on", past and future (έγραψα, έγραφα, θα γράψω, θα γράφω). Answers step up from choosing to tiles to typing. Pronouns are 14 small decisions (кого or кому, мой or свой, where the word stands) in four groups, with a table of forms and the rules. Picture themes (eleven so far, from the kitchen to the beach) ask you to find an object, choose its name, then write it with the article; at most five new objects per visit.
- **Sound**: play buttons and the listening exercises (Ακούω, in Μαθαίνω and in the daily session) use the Greek voice installed on the device; without one they are hidden. A known word is heard in a sentence: choose the meaning, put the sentence together, then write the word.
- **Στατιστικά**: daily goal, streak, remembered words, activity calendar, settings, backups.
- **Λέξεις**: the whole word list with search, status filters and examples.

A word counts as remembered after four correct reviews spread over about eleven days, or when you tap "Το ξέρω". A wrong answer sends it back to learning.

## Commands

```bash
npm install
npm run dev        # local development
npm test           # unit tests
npm run content    # rebuild src/data from content/raw
npm run build      # production build in dist/
```

## Content

`content/raw` holds the source files: 16 topic sets of words (each word has two gap sentences with three wrong options and Russian translations), three sets of verb conjugation tables, example phrases and extra accepted forms (`extra-verbs.json`), sentences where only one aspect fits (`aspect.json`), and sentences where only one pronoun or word order fits (`pronouns.json`). `npm run content` validates and merges them into `src/data` and writes what it dropped to `content/build-report.txt`.

Picture themes live in `src/scenes`: each object has a drawing, a tap area and a word from the word list, which supplies the translation and example sentences. `node scripts/preview-scene.mjs <file> <folder>` draws a theme to PNG files and checks its words and tap areas.

The content was generated and proofread by AI. If you find a mistake, fix it in `content/raw` and run `npm run content`.

## Deploy

Pushing to `main` builds and publishes the app with GitHub Actions (`.github/workflows/deploy.yml`). In the repository settings, set Pages → Source to "GitHub Actions".

## Progress and backups

Progress is stored in the browser (IndexedDB, with a localStorage copy) on each device. Every save merges with what is already stored, so an old or empty copy cannot erase newer answers. If saved progress exists but cannot be read, the app says so instead of starting empty.

- **Snapshots**: one a day (7 days, then one a week for 5 weeks), plus one before every reset, restore or import. Restore them from the stats screen, "Προηγούμενα αντίγραφα".
- **Online copy**: connect a private GitHub repository on the stats screen. The app keeps `progress.json` there, at most every two minutes while you practise. The access key stays in the browser on that device and is never part of a backup; use a fine-grained token limited to that one repository (Contents: read and write).
- **Files**: "Εξαγωγή προόδου" and "Εισαγωγή προόδου". An import is merged into the present progress.

Version 1 data (database `greek-learner`, key `greek-learner-progress`) is copied on the first start and never changed. Do not rename existing item keys (`w:<word>`, `v:<lemma>:<tense>` from the old drill, `s:<lemma>[:past|:perf]`, `e:<set>:<person>`, `a:<skill>:<slot>`, `c:<lemma>` for once, often or still, `p:<skill>:<slot>`, `o:<word>`, `l:<word>` for listening): progress is attached to them.
