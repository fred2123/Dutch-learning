// The study plan: which date belongs to which lesson, and what to do each evening.
(function () {
  const C = window.COURSE;
  const DAY = 86400000;
  const day0 = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  let start = day0(C.start); // each person can choose their own first day
  const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');

  const PARTS = [
    { from: 1, to: 4, name: 'Month 1', theme: 'First words' },
    { from: 5, to: 9, name: 'Month 2', theme: 'Daily life' },
    { from: 10, to: 13, name: 'Month 3', theme: 'Past and future' },
    { from: 14, to: 17, name: 'Month 4', theme: 'Reasons and opinions' },
    { from: 18, to: 22, name: 'Month 5', theme: 'Stories and detail' },
    { from: 23, to: 26, name: 'Month 6', theme: 'Fluency' },
    { from: 27, to: 30, name: 'Month 7', theme: 'People around you' },
    { from: 31, to: 35, name: 'Month 8', theme: 'Running your life' },
    { from: 36, to: 39, name: 'Month 9', theme: 'Work' },
    { from: 40, to: 43, name: 'Month 10', theme: 'Stories and culture' },
    { from: 44, to: 48, name: 'Month 11', theme: 'The world around you' },
    { from: 49, to: 52, name: 'Month 12', theme: 'Independent speaker' },
  ];
  const TESTS = [
    'Introduce yourself and your family, then order something in a café. Speak for two minutes without notes.',
    'Describe your home and your whole day, and explain how to reach your home by public transport. Three minutes.',
    'You are halfway! Tell what you did last weekend, describe a trip and say what you will do next month. Four minutes. Compare with your week 1 recording.',
    'Explain what your work is, why you do it, and give your opinion on two topics. Use omdat, dat and als. Four minutes.',
    'Tell a story about your childhood, then describe a famous person and your view on the environment. Five minutes.',
    'Have a 15-minute conversation, or talk for eight minutes about past, present, plans and opinions. Then listen to your week 1 recording.',
    'Chat for ten minutes with someone you don’t know well: your week, your neighbourhood and a plan together.',
    'Explain a recipe, a purchase that went wrong and one healthy habit. Six minutes without notes.',
    'Hold a job interview of ten minutes, then summarise it in a formal e-mail.',
    'Tell a story of five minutes and recommend a film or book. Record both and compare with week 26.',
    'Retell a news article, explain the cause and the result, and give your opinion. Six minutes.',
    'Have a 20-minute conversation in Dutch only, and do a full B1 practice exam.',
  ];
  const LINKS = {
    learndutch: ['LearnDutch.org', 'https://www.learndutch.org/'],
    potje: ['Potje Nederlands', 'https://www.rug.nl/language-centre/develop-yourself/potje-nederlands?lang=en'],
    duo: ['DUO practice exam', 'https://inburgeren.nl/en/taking-the-integration-exam/practicing.jsp'],
    oefenen: ['Oefenen.nl', 'https://oefenen.nl/'],
  };
  const ext = k => `<a href="${LINKS[k][1]}" target="_blank" rel="noopener">${LINKS[k][0]}</a>`;

  function listening(n, own) {
    if (own) return own; // a week can bring its own listening task
    const base = `${ext('learndutch')}, “1000 most common words”, lessons ${2 * n - 1} and ${2 * n}. Watch once without text, once with.`;
    if (n < 8) return base;
    if (n < 14) return `${base} If time is left: one ${ext('potje')} episode.`;
    if (n < 21) return `${base} If time is left: one Easy Dutch episode.`;
    return {
      21: 'Een Beetje Nederlands (podcast): one episode, first without, then with the free transcript.',
      22: `${ext('duo')}, A2 Listening. Note your score.`,
      23: 'Een Beetje Nederlands (podcast): one episode. Write a three-sentence summary.',
      24: 'NOS Jeugdjournaal: watch today’s episode twice and write down three headlines.',
      25: `${ext('duo')}, A2 Speaking, on a computer, not in Safari.`,
      26: 'Een Beetje Nederlands (podcast): one episode without stopping. Compare with week 21.',
    }[n] || 'Een Beetje Nederlands (podcast): one episode without the transcript. Retell it aloud in one minute.';
  }

  // Seven evenings of 60 minutes. Each step is [minutes, html].
  function evenings(w, short) {
    if (short) return shortEvenings(w);
    const n = w.n;
    const to = (section, text) => `<a href="#/week/${n}/${section}">${text}</a>`;
    const cards = (k, text) => `<a href="#/cards/${k}">${text}</a>`;
    const review = n === 1
      ? 'Read the <a href="#/reference/sounds">sounds page</a> aloud'
      : `Review the words of ${cards(n - 1, 'week ' + (n - 1))}${n > 4 ? ' and ' + cards(n - 4, 'week ' + (n - 4)) : ''}`;
    const cp = PARTS.findIndex(p => p.to === n);
    const say = 'Say this week’s ' + to('words', 'words') + ' aloud';
    const read = `Read the ${to('reading', 'text')}, answer the questions`;
    return [
      ['Words and dialogue', [[10, review], [20, `Learn ${to('words', 'word set 1')}`], [20, `Read the ${to('dialogue', 'dialogue')}, then say it along with the audio`], [10, 'Make five sentences of your own, aloud']]],
      ['Grammar 1', [[5, 'Review set 1'], [15, `Learn ${to('words', 'word set 2')}`], [25, `${to('grammar-1', w.grammar[0].title)}. Read the examples aloud`], [15, to('exercises', 'Exercise A')]]],
      ['Grammar 2', [[5, 'Review sets 1 and 2'], [15, `Learn ${to('words', 'word set 3')}`], [25, `${to('grammar-2', w.grammar[1].title)}. Read the examples aloud`], [15, to('exercises', 'Exercise B')]]],
      ['Listening', [[10, `Review ${cards(n, 'all 30 words')}`], [30, listening(n, w.listening)], [20, `Dictation: hide the Dutch, play the ${to('dialogue', 'dialogue')} line by line and write what you hear`]]],
      ['Speaking', [[10, `${to('words', 'Hide the Dutch')} and say each word from the English`], [15, 'Act out the dialogue from memory, both roles'], [25, `${to('speak-write', 'Speaking task')}. Record yourself`], [10, 'Listen back, fix three things, record again']]],
      ['Reading and writing', n === 23
        ? [[5, say], [15, read], [20, `${ext('duo')}, A2 Reading: first part`], [20, to('speak-write', 'Writing task')]]
        : [[10, say], [20, read], [25, to('speak-write', 'Writing task')], [5, 'Check it against the text and the grammar']]],
      ['Review and test', cp >= 0
        ? [[10, cards(n, 'Test all 30 words')], [15, to('exercises', 'Exercise C')], [35, `${to('checkpoint', 'Checkpoint ' + (cp + 1))} at the end of this week`]]
        : [[15, cards(n, 'Test all 30 words')], [15, to('exercises', 'Exercise C')], [15, 'Retell the reading text in your own words'], [15, 'Repeat whatever went wrong this week']]],
    ].map(([focus, steps]) => ({ focus, steps }));
  }

  // The same week in seven evenings of 30 minutes.
  function shortEvenings(w) {
    const n = w.n;
    const to = (section, text) => `<a href="#/week/${n}/${section}">${text}</a>`;
    const cards = (k, text) => `<a href="#/cards/${k}">${text}</a>`;
    const cp = PARTS.findIndex(p => p.to === n);
    const listen = n < 14
      ? `${ext('learndutch')}, “1000 most common words”, lesson ${n}. Watch it twice`
      : 'NOS Jeugdjournaal: watch one news item twice and write down five words you know';
    return [
      ['Words and dialogue', [[5, n === 1 ? 'Read the <a href="#/reference/sounds">sounds page</a> aloud' : `Review the words of ${cards(n - 1, 'week ' + (n - 1))}`], [10, `Learn ${to('words', 'word set 1')}`], [15, `Read the ${to('dialogue', 'dialogue')}, then say it along with the audio`]]],
      ['Grammar 1', [[10, `Learn ${to('words', 'word set 2')}`], [10, `${to('grammar-1', w.grammar[0].title)}. Read the examples aloud`], [10, to('exercises', 'Exercise A')]]],
      ['Grammar 2', [[10, `Learn ${to('words', 'word set 3')}`], [10, `${to('grammar-2', w.grammar[1].title)}. Read the examples aloud`], [10, to('exercises', 'Exercise B')]]],
      ['Listening', [[5, `Review ${cards(n, 'the words')}`], [15, listen], [10, `Dictation: hide the Dutch, play four lines of the ${to('dialogue', 'dialogue')} and write what you hear`]]],
      ['Speaking', [[5, `${to('words', 'Hide the Dutch')} and say ten words from the English`], [10, 'Act out the dialogue with someone, or play both roles'], [15, `${to('speak-write', 'Speaking task')}. Record yourself and listen back`]]],
      ['Reading and writing', [[15, `Read the ${to('reading', 'text')}, answer the questions`], [15, to('speak-write', 'Writing task')]]],
      ['Review and test', cp >= 0
        ? [[5, cards(n, 'Test your words')], [10, to('exercises', 'Exercise C')], [15, `${to('checkpoint', 'Checkpoint ' + (cp + 1))} at the end of this week`]]
        : [[10, cards(n, 'Test all 30 words')], [10, to('exercises', 'Exercise C')], [10, 'Tell someone about the reading text in your own words']]],
    ].map(([focus, steps]) => ({ focus, steps }));
  }

  function dateOf(week, day) {
    const d = new Date(start + ((week - 1) * 7 + day) * DAY);
    return { weekday: DAYS[d.getUTCDay()], text: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, year: d.getUTCFullYear() };
  }
  // Lesson for the visitor's own calendar date, counted from their first day.
  function today(from) {
    const now = new Date(), first = from ? day0(from) : start;
    const index = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - first) / DAY);
    const total = C.weeks.length * 7;
    return { index, before: index < 0, after: index >= total, week: Math.floor(index / 7) + 1, day: ((index % 7) + 7) % 7 };
  }

  window.PLAN = { PARTS, TESTS, evenings, dateOf, today, ext, setStart(iso) { start = day0(iso); } };
})();
