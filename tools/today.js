// Prints the lesson for a date, for the evening reminder. Run: node tools/today.js [YYYY-MM-DD]
global.window = global;
for (const f of ['course', 'course-2', 'plan']) require(`../js/${f}.js`);
const SITE = 'https://fred2123.github.io/Dutch-learning/';
const date = process.argv[2] || new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());
const index = Math.round((Date.parse(date) - Date.parse(COURSE.start)) / 86400000), week = Math.floor(index / 7) + 1, w = COURSE.weeks[week - 1];
if (!w) console.log(index < 0 ? `${date}: the course has not started.` : `${date}: all ${COURSE.weeks.length} written weeks are over. See ${SITE}#/next`);
else {
  const e = PLAN.evenings(w)[index % 7];
  const text = h => h.replace(/<a href="#([^"]*)"[^>]*>(.*?)<\/a>/g, `[$2](${SITE}#$1)`).replace(/<a href="([^"]*)"[^>]*>(.*?)<\/a>/g, '[$2]($1)').replace(/<[^>]+>/g, '');
  console.log(`${date}, week ${week}, evening ${index % 7 + 1} of 7\nTopic: ${w.title}\nTonight: ${e.focus}\n${e.steps.map(([m, h]) => `- ${m} min: ${text(h)}`).join('\n')}\nWords: ${w.words.slice(0, 30).map(x => x.join(' = ')).join('; ')}`);
}
