// Checks the course files for missing or misshapen parts. Run: node tools/check.js
global.window = global;
for (const f of ['course', 'course-2', 'roadmap', 'sport', 'school', 'vocab', 'kids', 'plan']) require(`../js/${f}.js`);
const errors = [];
const pairs = a => Array.isArray(a) && a.every(x => x.length === 2 && x.every(s => typeof s === 'string' && s));
COURSE.weeks.forEach((w, i) => {
  const need = (ok, what) => { if (!ok) errors.push(`Week ${w.n}: ${what}`); };
  need(w.n === i + 1, `should be number ${i + 1}`);
  ['title', 'goal', 'speak', 'write', 'realLife', 'goodToKnow'].forEach(k => need(w[k], `${k} is missing`));
  need(pairs(w.words) && w.words.length === 30, 'needs 30 word pairs');
  need(w.grammar && w.grammar.length === 2 && w.grammar.every(g => g.title && g.text && pairs(g.examples)), 'needs 2 grammar parts with examples');
  need(w.dialogue && w.dialogue.length && w.dialogue.every(d => d.length === 3), 'dialogue lines need speaker, Dutch and English');
  need(w.reading && w.reading.text && pairs(w.reading.words) && pairs(w.reading.questions), 'reading is incomplete');
  need(w.exercises && w.exercises.length === 3 && w.exercises.every(pairs), 'needs 3 exercises');
  PLAN.evenings(w).forEach((e, d) => need(e.steps.reduce((s, x) => s + x[0], 0) === 60, `evening ${d + 1} is not 60 minutes`));
  PLAN.evenings(w, true).forEach((e, d) => need(e.steps.reduce((s, x) => s + x[0], 0) === 30, `short evening ${d + 1} is not 30 minutes`));
});
ROADMAP.year1.forEach((r, i) => { if (r[0] !== i + 27 || r.length !== 5) errors.push(`Roadmap line ${i + 1} is wrong`); });
KIDS.forEach(k => {
  const different = i => new Set(k.words.map(w => w[i])).size === k.words.length;
  if (k.words.length < 8 || !k.words.every(w => w.length === 3 && w.every(Boolean)) || !different(0) || !different(1)) errors.push(`Kids topic ${k.n}: needs 8 or more words, each with its own picture`);
  if (!k.title || !k.en || !k.pic || !pairs(k.say) || !k.todo) errors.push(`Kids topic ${k.n} is incomplete`);
});
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`${COURSE.weeks.length} weeks are complete.`);
