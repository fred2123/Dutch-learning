# Marquez Family - Dutch Learning Journey

A website for learning Dutch from zero: 26 weekly topics, one hour every evening, 30 December 2026 to 29 June 2027.

Each week has a seven-evening plan, 30 words, two grammar lessons, a dialogue, a reading text, exercises with answers, and speaking and writing tasks. Extra sections cover playing at a tennis club, football for the kids, and school and friends. The site also has word cards, search, audio, irregular verbs and a pronunciation guide.

## Open it

Download the repository and open `index.html` in a browser. There is nothing to install or build.

To put it online with GitHub Pages: **Settings > Pages > Deploy from a branch**, then choose the branch and the `/ (root)` folder.

## Change it

| File | What it holds |
| --- | --- |
| `js/course.js` | All lessons, words, exercises and verbs. Edit text here. |
| `js/course-2.js` | Weeks 27 and later, empty for now. |
| `js/roadmap.js` | The plan for weeks 27 to 52 and for year two. |
| `js/sport.js` | The extra sections on playing at a tennis club and football for the kids. |
| `js/school.js` | The extra section on school and friends. |
| `js/vocab.js` | Extra words for the English to Dutch vocabulary, and the level of each word. |
| `js/kids.js` | The picture course for children: words, sentences and things to do. |
| `js/people.js` | The profiles. `kid: true` opens the picture course, `short: true` gives evenings of 30 minutes. |
| `js/plan.js` | Start date, the seven evenings and the checkpoints. The start date itself is `start` in `course.js`. |
| `js/sync.js` | Keeps progress the same on every device, through a private repository. |
| `js/qr.js` | Draws the code for connecting a device ([qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), MIT licence). |
| `js/app.js` | The pages, audio, word cards and search. |
| `css/style.css` | How it looks. |

### Add more weeks

1. Pick the next week from `js/roadmap.js`.
2. Copy a week from `js/course.js` into `js/course-2.js`, give it the next number and write the new content. An optional `"listening"` text sets the Saturday listening task.
3. Run `node tools/check.js` (needs Node.js). It reports anything missing.

`node tools/today.js` prints the lesson for today.

The contents, dates, progress tiles, checkpoints, cards, search and vocabulary list update by themselves.

Everyone has their own profile with progress, first day and lesson time. This is saved in the browser you use. The profile page explains how to connect devices, so that progress syncs through the private repository `dutch-progress`. The key for it is kept only on your devices: never add it to this repository. There are no passwords: anyone using the same browser can open every profile.

The font is Inter, under the licence in `fonts/LICENSE.txt`.
