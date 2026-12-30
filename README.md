# Marquez Family - Dutch Learning Journey

A website for learning Dutch from zero: 26 weekly topics, one hour every evening, 30 December 2026 to 29 June 2027.

Each week has a seven-evening plan, 30 words, two grammar lessons, a dialogue, a reading text, exercises with answers, and speaking and writing tasks. Two extra sections cover playing at a tennis club and football for the kids. The site also has word cards, search, audio, irregular verbs and a pronunciation guide.

## Open it

Download the repository and open `index.html` in a browser. There is nothing to install or build.

To put it online with GitHub Pages: **Settings > Pages > Deploy from a branch**, then choose the branch and the `/ (root)` folder.

## Change it

| File | What it holds |
| --- | --- |
| `js/course.js` | All lessons, words, exercises and verbs. Edit text here. |
| `js/sport.js` | The extra sections on playing at a tennis club and football for the kids. |
| `js/vocab.js` | Extra words for the English to Dutch vocabulary, and the level of each word. |
| `js/plan.js` | Start date, the seven evenings and the checkpoints. The start date itself is `start` in `course.js`. |
| `js/app.js` | The pages, audio, word cards and search. |
| `css/style.css` | How it looks. |

Progress ticks are saved only in the browser you use. "How it works" has buttons to move them to another device.

The font is Inter, under the licence in `fonts/LICENSE.txt`.
