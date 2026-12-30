(function () {
  const C = window.COURSE, P = window.PLAN, SPORT = window.SPORT, VOCAB = window.VOCAB, ROAD = window.ROADMAP;
  const WEEKS = C.weeks.length;
  const main = document.getElementById('main');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const week = n => C.weeks[n - 1];
  const CLUBS = 'For your sports clubs';
  const sport = id => SPORT.find(x => x.id === id);

  /* ---------- people and their progress, kept in this browser ---------- */
  const PEOPLE = window.PEOPLE, KEY = 'dutch-progress', WHO = 'dutch-person';
  const person = id => PEOPLE.find(p => p.id === id);
  const isDate = s => /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s));
  const isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  // Only known fields of the right type get in, also from a loaded file.
  function clean(d, time) {
    d = d && typeof d === 'object' ? d : {};
    const flags = o => Object.fromEntries(Object.entries(o || {}).filter(x => x[1] === true));
    return {
      done: flags(d.done), checks: flags(d.checks), slow: d.slow === true,
      score: Object.fromEntries(Object.entries(d.score || {}).filter(x => Number.isFinite(x[1]))),
      at: Object.fromEntries(Object.entries(d.at || {}).filter(x => Number.isFinite(x[1]))),
      photo: typeof d.photo === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,200000}$/.test(d.photo) ? d.photo : '',
      start: isDate(d.start) ? d.start : C.start, time: isTime(d.time) ? d.time : time || '21:00',
    };
  }
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
  const load = id => clean(read(`${KEY}:${id}`), person(id).time);
  const write = (key, text) => { try { localStorage.setItem(key, text); return true; } catch (e) { return false; } };
  // Before there were profiles, all progress belonged to the first person.
  if (read(KEY) && !read(`${KEY}:${PEOPLE[0].id}`)) write(`${KEY}:${PEOPLE[0].id}`, JSON.stringify(clean(read(KEY))));

  const copy = s => JSON.parse(JSON.stringify(s));
  let me = null, state = clean(), saved = clean();
  function choose(id) {
    me = person(id); state = load(id); saved = copy(state);
    P.setStart(state.start); write(WHO, JSON.stringify(id)); showMe();
  }
  function save() {
    SYNC.stamp(state, saved); saved = copy(state); SYNC.later(me.id);
    if (!write(`${KEY}:${me.id}`, JSON.stringify(state))) toast('Your browser is blocking storage, so progress will not be kept.');
  }
  /* the same progress on every device, see sync.js */
  const SYNC = window.SYNC, ALL = PEOPLE.map(p => p.id);
  const syncText = s => s.state === 'busy' ? 'Syncing…' : s.state === 'error' ? s.message : s.state === 'ok' ? `Up to date at ${s.when.toTimeString().slice(0, 5)}.` : 'Connected.';
  SYNC.init({
    get: id => me && id === me.id ? state : load(id),
    blank: id => clean(null, person(id).time),
    clean: (d, id) => clean(d, person(id).time),
    show(s) { const el = $('#syncstat'); if (el) el.textContent = syncText(s); else if (s.state === 'error' && s.code) toast(s.message); },
    who: () => (me ? me.id : ''),
    devices: () => drawDevices(),
    removed() { if (current === 'people') { current = null; route(); } toast('This device was disconnected from another device. Your progress stays here.'); },
    set(id, s) {
      write(`${KEY}:${id}`, JSON.stringify(s));
      const mine = me && id === me.id;
      if (mine) { state = s; saved = copy(s); P.setStart(s.start); }
      // Redraw pages that show progress. Elsewhere only the ticks change, so nobody loses what they are typing.
      const list = !me || current === 'people', typing = document.activeElement && document.activeElement.matches('input:not([type=checkbox])');
      if ((list || (mine && ['', 'course', 'kids'].includes(current))) && !typing) { const y = scrollY; current = null; route(); scrollTo(0, y); }
      else if (mine) {
        $$('[data-done]').forEach(x => { x.checked = !!s.done[x.dataset.done]; });
        $$('[data-check]').forEach(x => { x.checked = !!s.checks[x.dataset.check]; });
        $$('[data-slow]').forEach(x => { x.checked = s.slow; });
      }
    },
  });
  const syncNow = () => { if (document.visibilityState === 'visible') SYNC.sync(ALL); else if (me) SYNC.sync([me.id]); };
  document.addEventListener('visibilitychange', syncNow);
  window.addEventListener('online', syncNow);
  async function connect(k) {
    await SYNC.connect(k, ALL);
    current = null; route(); toast('Connected. Progress now syncs on this device.');
  }
  const seenText = t => {
    const d = new Date(t), now = new Date(), at = `at ${d.toTimeString().slice(0, 5)}`;
    const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    return days <= 0 ? `today ${at}` : days === 1 ? `yesterday ${at}` : `on ${d.getDate()} ${d.toLocaleString('en', { month: 'long' })}${d.getFullYear() === now.getFullYear() ? '' : ` ${d.getFullYear()}`}`;
  };
  function drawDevices() {
    const box = $('#devices'); if (!box || box.contains(document.activeElement)) return;
    const list = SYNC.devices();
    box.innerHTML = !list.length ? '<li>The list appears after the first sync.</li>' : list.map(d => `<li><span><b>${esc(d.name)}</b><small>${d.mine ? 'This device' : `Last synced ${seenText(d.seen)}`}${person(d.who) ? `, used by ${esc(person(d.who).name)}` : ''}</small></span><button class="link" ${d.mine ? 'data-rename' : `data-off="${esc(d.id)}"`} aria-label="${d.mine ? 'Rename' : 'Disconnect'} ${esc(d.name)}">${d.mine ? 'Rename' : 'Disconnect'}</button></li>`).join('');
    $$('[data-off]', box).forEach(b => b.onclick = async () => {
      if (b.dataset.sure !== 'yes') { b.dataset.sure = 'yes'; b.textContent = 'Tap again to disconnect'; return; }
      b.blur(); b.disabled = true;
      try { await SYNC.remove(b.dataset.off); toast('Done. That device stops syncing the next time it opens the website.'); } catch (e) { toast(e.message); drawDevices(); }
    });
    const r = $('[data-rename]', box);
    if (r) r.onclick = () => {
      const li = r.closest('li'), old = list[0].name;
      li.innerHTML = `<form class="row"><input aria-label="Name of this device" maxlength="40" value="${esc(old)}"><button class="btn quiet">Save</button></form>`;
      $('input', li).select();
      $('form', li).onsubmit = async e => { e.preventDefault(); const v = $('input', li).value; document.activeElement.blur(); try { await SYNC.rename(v); } catch (err) { toast(err.message); } drawDevices(); };
    };
  }
  function syncSection() {
    const make = `https://github.com/settings/personal-access-tokens/new?name=Dutch+progress&description=Saves+our+Dutch+course+progress&target_name=${SYNC.REPO.split('/')[0]}&expires_in=none&contents=write`;
    const repo = `https://github.com/new?name=${SYNC.REPO.split('/')[1]}&visibility=private&description=Progress+of+our+Dutch+course`;
    return `<section id="sync"><h2>All your devices</h2>${SYNC.on() ? `<p class="prose">This device is connected. Everyone’s ticks, stars and scores sync by themselves. <b id="syncstat" role="status">${esc(syncText(SYNC.status()))}</b></p>
        <p class="acts left"><button class="btn" id="pair">Connect another device</button><button class="btn quiet" id="syncnow">Sync now</button><button class="btn quiet" id="unsync">Disconnect this device</button></p><div id="pairbox"></div>
        <h3 class="ph">Connected devices</h3><ul id="devices"></ul><p class="sub">Each browser counts as one device. Lost a phone? Disconnect it here, and also delete the key in <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener">your GitHub settings</a>, so that it can’t be used any more.</p>`
      : `<p class="prose">Connect each phone, tablet and computer once. After that, everyone’s progress is the same everywhere. If one of your devices is already connected, choose <b>Connect another device</b> there and scan the code with this one.</p>
        <details class="ans"><summary>Set up the first device (once, about five minutes)</summary><ol class="prose habits"><li><a href="${esc(repo)}" target="_blank" rel="noopener">Make the private storage on GitHub</a>. Everything is filled in. Check that it says <b>Private</b>, then press <b>Create repository</b>.</li><li><a href="${esc(make)}" target="_blank" rel="noopener">Make the key</a>. Under <b>Repository access</b>, choose <b>Only select repositories</b> and pick <b>dutch-progress</b>. Then press <b>Generate token</b>.</li><li>Copy the key and paste it here. Don’t send it to anyone.</li></ol>
        <form id="keyform"><label for="key">Key</label><div class="row"><input id="key" type="password" autocomplete="off" spellcheck="false"><button class="btn">Connect</button></div><p class="fb" id="keyfb" role="status"></p></form></details>`}</section>`;
  }
  function syncEvents() {
    drawDevices();
    const on = (id, f) => { if ($(id)) $(id).onclick = f; };
    if ($('#keyform')) $('#keyform').onsubmit = async e => {
      e.preventDefault();
      const b = $('#keyform button'); b.disabled = true; $('#keyfb').textContent = 'Connecting…';
      const k = $('#key').value; $('#key').blur();
      try { await connect(k); } catch (err) { const fb = $('#keyfb'); if (fb) { fb.textContent = err.message; b.disabled = false; } else toast(err.message); }
    };
    on('#syncnow', () => SYNC.sync(ALL));
    on('#unsync', async () => { $('#unsync').disabled = true; await SYNC.disconnect(); const y = scrollY; current = null; route(); scrollTo(0, y); toast('Disconnected. Progress stays on this device.'); });
    on('#pair', () => {
      const q = qrcode(0, 'M'); q.addData(SYNC.link()); q.make();
      $('#pairbox').innerHTML = `<div class="pair">${q.createSvgTag({ cellSize: 4, margin: 16, scalable: true, title: 'Code to connect a device' })}<div><p>Open the camera on the other phone or tablet and point it at this code. Then tap the link.</p><p class="sub">Only use it on your own devices. Anyone with this code can see and change your progress.</p><p class="acts left"><button class="btn quiet" id="paircopy">Copy the link instead</button></p></div></div>`;
      $('#paircopy').onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(SYNC.link()) : Promise.reject()).then(() => toast('Copied. Open it on your other device.'), () => toast('Copying is blocked here. Scan the code instead.'));
    });
  }

  const photoOf = p => (me && p.id === me.id ? state : load(p.id)).photo || p.photo || '';
  const avatar = p => `<span class="av" style="background:${p.colour}" aria-hidden="true">${photoOf(p) ? `<img src="${photoOf(p)}" alt="">` : esc(p.name[0])}</span>`;
  function showMe() {
    const a = $('#me');
    a.hidden = !me;
    if (me) { a.innerHTML = `${avatar(me)}<span>${esc(me.name)}</span>`; a.setAttribute('aria-label', `${me.name}: change person or settings`); }
    document.body.classList.toggle('kid', !!(me && me.kid));
  }
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 5000);
  }

  /* ---------- speech ---------- */
  const synth = window.speechSynthesis;
  let voices = [], playId = 0;
  const loadVoices = () => { voices = synth.getVoices().filter(v => /^nl/i.test(v.lang)); };
  if (synth) { loadVoices(); synth.addEventListener && synth.addEventListener('voiceschanged', loadVoices); }
  const spoken = s => s.replace(/^\d\. /, '').replace(/\([^)]*\)/g, '').replace(/\.\.\.,?/g, ' ').replace(/\s*[→\/]\s*/g, ', ').trim();
  function speak(lines, onLine) {
    if (!synth) { toast('This browser cannot read text aloud. Try Chrome, Edge or Safari.'); return; }
    synth.cancel();
    const id = ++playId;
    if (synth.getVoices().length && !voices.length) toast('No Dutch voice found on this device. Add Dutch in its text-to-speech settings to hear the right sounds.');
    const voice = voices.find(v => /nl[-_]NL/i.test(v.lang)) || voices[0];
    const next = i => {
      if (id !== playId) return;
      if (onLine) onLine(i < lines.length ? i : -1);
      if (i >= lines.length) return;
      const u = new SpeechSynthesisUtterance(spoken(lines[i]));
      u.lang = 'nl-NL'; if (voice) u.voice = voice;
      u.rate = state.slow ? 0.65 : me && me.kid ? 0.75 : 0.9;
      u.onend = () => next(i + 1);
      u.onerror = () => { if (id === playId && onLine) onLine(-1); };
      synth.speak(u);
    };
    next(0);
  }
  function stopSpeech() { playId++; if (synth) synth.cancel(); }

  const ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5v5h3l4 3.5v-12l-4 3.5z" fill="currentColor"/><path d="M12.8 7.2a4 4 0 0 1 0 5.6M15 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const say = t => `<button class="say" data-say="${esc(t)}" aria-label="Listen: ${esc(t)}">${ICON}</button>`;
  const nl = t => `<span lang="nl">${esc(t)}</span>`;
  const slowToggle = () => `<label class="tog"><input type="checkbox" data-slow ${state.slow ? 'checked' : ''}> Slow audio</label>`;
  const hideToggles = () => `<label class="tog"><input type="checkbox" data-hide="nl"> Hide Dutch</label><label class="tog"><input type="checkbox" data-hide="en"> Hide English</label>`;

  /* ---------- small pieces ---------- */
  const doneCount = n => Array.from({ length: 7 }, (_, i) => state.done[`${n}-${i}`]).filter(Boolean).length;
  function tiles(n) {
    const t = P.today();
    return `<span class="tiles" role="img" aria-label="${doneCount(n)} of 7 evenings done">` + Array.from({ length: 7 }, (_, i) =>
      `<i class="${state.done[`${n}-${i}`] ? 'on' : ''}${!t.before && !t.after && t.week === n && t.day === i ? ' now' : ''}"></i>`).join('') + '</span>';
  }
  const range = n => { const a = P.dateOf(n, 0), b = P.dateOf(n, 6); return `${a.text} to ${b.text}`; };
  const stepList = steps => `<ol class="steps">${steps.map(([m, h]) => `<li><b>${m} min</b><span>${h}</span></li>`).join('')}</ol>`;
  const table = (rows, head, cls = '') => `<div class="scroll"><table class="${cls}">${head ? `<thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  const examples = rows => `<ul class="examples">${rows.map(([a, b]) => `<li>${say(a)}<b lang="nl">${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul>`;
  const wordsSection = (sets, cardsId) => `<section id="words"><div class="bar"><h2>Words</h2>${hideToggles()}${slowToggle()}<a class="btn" href="#/cards/${cardsId}">Practise with cards</a></div>
    <div class="sets${sets.length === 4 ? ' two' : ''}">${sets.map(([name, words], s) => `<div><h3>${esc(name)} <button class="link" data-play="set${s}">Play all</button></h3><ul data-list="set${s}">${words.map(([a, b]) =>
      `<li data-line="${esc(a)}">${say(a)}<b class="nl" lang="nl">${esc(a)}</b><span class="en">${esc(b)}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`;
  const dialogueSection = (id, title, lines) => `<section id="${id}"><div class="bar"><h2>${title}</h2>${hideToggles()}${slowToggle()}<button class="btn" data-play="${id}">Play all</button></div>
    <ul class="dlg" data-list="${id}">${lines.map(([who, a, b]) => `<li data-line="${esc(a)}">${say(a)}<span class="who">${esc(who)}</span><span class="tx"><b class="nl" lang="nl">${esc(a)}</b><span class="en">${esc(b)}</span></span></li>`).join('')}</ul></section>`;
  const readingSection = (title, r) => `<section id="reading"><div class="bar"><h2>${title}</h2>${slowToggle()}<button class="btn" data-play="read">Listen</button></div>
    <p class="text" lang="nl" data-list="read" data-line="${esc(r.text)}">${esc(r.text)}</p>
    <p class="gloss">${r.words.map(([a, b]) => `<span><b lang="nl">${esc(a)}</b> ${esc(b)}</span>`).join('')}</p>
    <h3>Questions</h3><ol class="qs">${r.questions.map(([q, a]) => `<li>${nl(q)}<details class="ans"><summary>Show answer</summary><p lang="nl">${esc(a)}</p></details></li>`).join('')}</ol></section>`;
  const exercisesSection = groups => `<section id="exercises"><h2>Exercises</h2><p class="sub">Type your answer and press Enter to check it. Other answers can be right too, especially in translations: je/u and ze/zij are usually interchangeable.</p>
    ${groups.map(([name, x], i) => `<h3>${esc(name)}</h3><ol class="ex">${x.map(([q, a], j) => `<li><form data-answer="${esc(a)}"><label for="x${i}${j}">${esc(q)}</label>
      <div class="row"><input id="x${i}${j}" lang="nl" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="btn quiet">Check</button></div><p class="fb" role="status"></p></form></li>`).join('')}</ol>`).join('')}</section>`;

  /* ---------- pages ---------- */
  function home() {
    const t = P.today();
    let card;
    if (t.after) card = `<h2>You finished week ${WEEKS}</h2><p class="sub">Take the <a href="#/next">check before you go on</a>, then start the next stage. Every topic stays here to review.</p>`;
    else {
      const wk = t.before ? 1 : t.week, day = t.before ? 0 : t.day, d = P.dateOf(wk, day);
      const ev = P.evenings(week(wk), me.short)[day], k = `${wk}-${day}`;
      card = `<p class="when">${esc(me.name)}, ${t.before ? 'your first lesson' : `today at ${state.time}`}, ${d.weekday} ${d.text}</p>
        <h2>${ev.focus}</h2><p class="sub">Week ${wk}: <a href="#/week/${wk}">${esc(week(wk).title)}</a></p>
        ${stepList(ev.steps)}
        <label class="done"><input type="checkbox" data-done="${k}" ${state.done[k] ? 'checked' : ''}> I did this lesson</label>
        <p class="sub"><a href="#/people/plan">Change your first day or time</a></p>`;
    }
    const total = Object.values(state.done).filter(Boolean).length;
    return {
      title: 'Contents', nav: 'home', html: `
      <div class="home">
        <section class="tonight" aria-label="Lesson for today">${card}</section>
        <section class="toc">
          <h1>Contents</h1>
          <p class="sub">${WEEKS} weeks, one topic each. Each tile is one evening. <span id="total">${total} of ${WEEKS * 7}</span> done.</p>
          ${(me.short ? ['School and friends', CLUBS] : [CLUBS, 'School and friends']).map(g => `<h2>${g}</h2><ul>${SPORT.filter(x => (x.group || CLUBS) === g).map(x => `<li><a href="#/sport/${x.id}"><span class="n"></span><span class="t"><b>${esc(x.title)}</b><small>${esc(x.short)}</small></span><span class="r"><small>Extra, any time</small></span></a></li>`).join('')}</ul>`).join('')}
          ${P.PARTS.filter(p => p.from <= WEEKS).map(p => `<h2>${p.name}: ${p.theme}</h2><ul>${C.weeks.slice(p.from - 1, p.to).map(w => `
            <li class="${!t.before && !t.after && t.week === w.n ? 'current' : ''}"><a href="#/week/${w.n}"><span class="n">${w.n}</span>
              <span class="t"><b>${esc(w.title)}</b><small>${esc(w.grammar[0].title)}; ${esc(w.grammar[1].title)}</small></span>
              <span class="r"><small>${range(w.n)}</small>${tiles(w.n)}</span></a></li>`).join('')}</ul>`).join('')}
          <h2>After week ${WEEKS}</h2>
          <ul><li><a href="#/next"><span class="n"></span><span class="t"><b>What comes next</b><small>The plan for the rest of year one, up to B1, and for year two, up to B2</small></span></a></li></ul>
          <h2>Reference</h2>
          <ul>${REF.map(([id, name, note]) => `<li><a href="#/reference/${id}"><span class="n"></span><span class="t"><b>${name}</b><small>${note}</small></span></a></li>`).join('')}</ul>
        </section>
      </div>`,
    };
  }

  function weekPage(n) {
    const w = week(n), t = P.today();
    const isNow = !t.before && !t.after && t.week === n;
    const firstOpen = [0, 1, 2, 3, 4, 5, 6].find(i => !state.done[`${n}-${i}`]);
    const open = isNow ? t.day : (firstOpen === undefined ? -1 : firstOpen);
    const cp = P.PARTS.findIndex(p => p.to === n);
    const tabs = [['plan', 'Plan'], ['words', 'Words'], ['grammar-1', 'Grammar'], ['dialogue', 'Dialogue'], ['reading', 'Reading'], ['exercises', 'Exercises'], ['speak-write', 'Speak and write']];
    if (cp >= 0) tabs.push(['checkpoint', 'Checkpoint']);
    const ex = [`A. ${w.grammar[0].title}`, `B. ${w.grammar[1].title}`, 'C. Translate into Dutch'];
    const y = P.dateOf(n, 6).year;
    return {
      title: `Week ${n}: ${w.title}`, nav: 'home', html: `
      <article class="week">
        <header><p class="when">Week ${n} of ${WEEKS}, ${range(n)} ${y}</p><h1>${esc(w.title)}</h1><p class="goal">${esc(w.goal)}</p></header>
        <nav class="tabs" aria-label="On this page">${tabs.map(([id, name]) => `<a href="#/week/${n}/${id}">${name}</a>`).join('')}</nav>

        <section id="plan"><h2>Your seven evenings</h2><div class="plan">${P.evenings(w, me.short).map((e, i) => {
          const d = P.dateOf(n, i), k = `${n}-${i}`;
          return `<div class="ev${isNow && t.day === i ? ' now' : ''}"><input type="checkbox" data-done="${k}" ${state.done[k] ? 'checked' : ''} aria-label="Done: ${d.weekday} ${d.text}, ${e.focus}">
            <details ${i === open ? 'open' : ''}><summary><b>${d.weekday} ${d.text}</b><span>${e.focus}</span></summary>${stepList(e.steps)}</details></div>`;
        }).join('')}</div></section>

        ${wordsSection([0, 1, 2].map(i => [`Set ${i + 1}`, w.words.slice(i * 10, i * 10 + 10)]), n)}

        ${w.grammar.map((g, i) => `<section id="grammar-${i + 1}"><h2><small>Grammar ${i + 1}</small> ${esc(g.title)}</h2><p class="prose">${g.text}</p>
          ${examples(g.examples)}</section>`).join('')}

        ${dialogueSection('dialogue', 'Dialogue', w.dialogue)}

        ${readingSection('Reading', w.reading)}

        ${exercisesSection(w.exercises.map((x, i) => [ex[i], x]))}

        <section id="speak-write"><h2>Speak and write</h2>${me.short ? '<p class="prose sub">If a task is about work, talk about school instead.</p>' : ''}<dl class="tasks"><dt>Speak</dt><dd>${esc(w.speak)}</dd><dt>Write</dt><dd>${esc(w.write)}</dd><dt>Real life</dt><dd>${esc(w.realLife)}</dd><dt>Good to know</dt><dd>${esc(w.goodToKnow)}</dd></dl></section>

        ${cp >= 0 ? checkpoint(cp) : ''}
        <nav class="prevnext" aria-label="Weeks">${n > 1 ? `<a href="#/week/${n - 1}"><small>Week ${n - 1}</small>${esc(week(n - 1).title)}</a>` : '<span></span>'}${n < WEEKS ? `<a href="#/week/${n + 1}"><small>Week ${n + 1}</small>${esc(week(n + 1).title)}</a>` : '<a href="#/next"><small>After this</small>What comes next</a>'}</nav>
      </article>`,
    };
  }
  function sportPage(x) {
    const tabs = [['start', 'First steps'], ['how', 'How it works'], ['words', 'Words'], ['phrases', 'Phrases'], ['dialogue-1', 'Dialogues'], ['reading', 'Reading'], ['message', 'Message'], ['exercises', 'Exercises']];
    const lines = l => l.map(t => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('');
    return {
      title: x.title, nav: 'home', html: `
      <article class="week">
        <header><p class="when">${x.group || CLUBS}</p><h1>${esc(x.title)}</h1><p class="goal">${esc(x.goal)}</p></header>
        <nav class="tabs" aria-label="On this page">${tabs.map(([id, name]) => `<a href="#/sport/${x.id}/${id}">${name}</a>`).join('')}</nav>
        <section id="start"><h2>First steps</h2><p class="prose sub">This is extra, next to your evening lessons. Take ten minutes when it suits you and tick a step when it’s done.</p>
          <div class="plan todo">${x.steps.map(([t, hint], i) => `<label class="ev"><input type="checkbox" data-check="${x.id}-${i}" ${state.checks[`${x.id}-${i}`] ? 'checked' : ''}><span>${esc(t)}${hint ? `<small>${esc(hint)}</small>` : ''}</span></label>`).join('')}</div></section>
        <section id="how"><h2>How it works in the Netherlands</h2><dl class="tasks">${x.facts.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}</dl></section>
        ${wordsSection(x.words, x.id)}
        <section id="phrases"><h2>Phrases</h2>${x.phrases.map(([name, rows]) => `<h3>${esc(name)}</h3>${examples(rows)}`).join('')}</section>
        ${x.dialogues.map(([name, d], i) => dialogueSection(`dialogue-${i + 1}`, `<small>Dialogue ${i + 1}</small> ${esc(name)}`, d)).join('')}
        ${readingSection(`<small>Reading</small> ${esc(x.reading.title)}`, x.reading)}
        <section id="message"><h2>${esc(x.message.title)}</h2><p class="prose sub">Replace the parts in square brackets with your own details.</p>
          <div class="letter"><div lang="nl" id="letter">${lines(x.message.nl)}</div><div class="en">${lines(x.message.en)}</div></div><p class="acts left"><button class="btn" data-copy="letter">Copy the Dutch text</button></p></section>
        ${exercisesSection(x.exercises)}
        <section id="practice"><h2>Practise for real</h2><dl class="tasks">${x.practice.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>
        <nav class="prevnext" aria-label="More"><a href="#/">Contents</a>${SPORT.filter(o => o !== x).map(o => `<a href="#/sport/${o.id}">${esc(o.title)}</a>`).join('')}</nav>
      </article>`,
    };
  }
  function checkpoint(i) {
    const p = P.PARTS[i];
    return `<section id="checkpoint" class="cp"><h2>Checkpoint ${i + 1}: weeks ${p.from} to ${p.to}</h2><p>Tick what you can do <b>without looking anything up</b>.</p>
      ${C.weeks.slice(p.from - 1, p.to).map(w => `<label><input type="checkbox" data-check="${w.n}" ${state.checks[w.n] ? 'checked' : ''}><span>Week ${w.n}: ${esc(w.goal)}</span></label>`).join('')}
      <p><b>Speaking test.</b> ${esc(P.TESTS[i])}${me.short ? ' Talk about school instead of work, and half the time is fine.' : ''}</p>
      <p><b>Word test.</b> <a href="#/cards/${p.from}-${p.to}">Test 20 random words from these weeks</a>. Aim for 16 or more. If you score lower, or left a box empty, spend the next Saturday repeating that week instead of the listening task.</p></section>`;
  }

  /* cards: one week, or 20 random words from a range of weeks */
  function cardsPage(arg) {
    const x = sport(arg);
    if (x) {
      const words = x.words.flatMap(s => s[1]); shuffle(words);
      return cardsView(`#/sport/${x.id}`, x.title, 'Word cards', words, x.id);
    }
    const l = VOCAB.level(arg);
    if (l) {
      const words = l.words.map(([en, d]) => [d, en]); shuffle(words);
      return cardsView(`#/vocabulary/${l.id}`, `Vocabulary: ${l.name}`, '20 random words', words.slice(0, 20), null);
    }
    const [a, b] = arg.split('-').map(Number);
    const to = b || a;
    if (!week(a) || !week(to)) return notFound();
    let words = C.weeks.slice(a - 1, to).flatMap(w => w.words);
    shuffle(words = [...words]); if (b) words = words.slice(0, 20);
    return cardsView(`#/week/${to}`, `Week ${to}: ${week(to).title}`, b ? `Word test, weeks ${a} to ${b}` : 'Word cards', words, b ? null : a);
  }
  // scoreKey: a week number or sport id to keep the best score for, or null
  function cardsView(href, from, title, words, scoreKey) {
    return {
      title: `${title}, ${from}`, nav: 'home',
      html: `<div class="cards"><p class="when"><a href="${href}">${esc(from)}</a></p><h1>${title}</h1>
        <div class="bar"><label class="tog"><input type="checkbox" id="flip"> Show Dutch first</label>${slowToggle()}</div><div id="deck"></div></div>`,
      after() { deck(words, scoreKey); },
    };
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }
  function deck(words, scoreKey) {
    const box = $('#deck'), total = words.length;
    let queue = words.map(w => ({ w, first: true })), right = 0, shown = false;
    const draw = focus => {
      if (!queue.length) {
        const best = scoreKey ? state.score[scoreKey] : undefined;
        if (scoreKey && (best === undefined || right > best)) { state.score[scoreKey] = right; save(); }
        box.innerHTML = `<div class="card"><p class="big">${right} of ${total}</p><p>right the first time.${scoreKey ? ` Best so far: ${Math.max(right, best || 0)}.` : ''}</p></div><div class="acts"><button class="btn" data-act="again">Go again</button></div>`;
        $('[data-act]', box).onclick = () => { shuffle(words); deck(words, scoreKey); };
        if (focus) $('[data-act]', box).focus();
        return;
      }
      const [d, e] = queue[0].w, dutchFirst = $('#flip').checked;
      const D = `<b lang="nl">${esc(d)}</b>`, E = `<span>${esc(e)}</span>`;
      box.innerHTML = `<p class="sub">${queue.length} to go</p><div class="card"><p class="big">${dutchFirst ? D : E}</p>${shown ? `<p class="big ans">${dutchFirst ? E : D}</p>` : ''}${shown || dutchFirst ? say(d) : ''}</div>
        <div class="acts">${shown ? '<button class="btn quiet" data-act="no">Not yet</button><button class="btn" data-act="yes">I knew it</button>' : '<button class="btn" data-act="show">Show answer</button>'}</div>`;
      $$('[data-act]', box).forEach(b => b.onclick = () => {
        if (b.dataset.act === 'show') { shown = true; draw(true); return; }
        const c = queue.shift(); shown = false;
        if (b.dataset.act === 'yes') { if (c.first) right++; }
        else { c.first = false; queue.splice(Math.min(4, queue.length), 0, c); }
        draw(true);
      });
      if (focus) $('.acts .btn:last-child', box).focus();
    };
    $('#flip').onchange = () => { shown = false; draw(); };
    draw();
  }

  /* ---------- picture course for children ---------- */
  const KIDS = window.KIDS;
  const stars = (s, n) => Math.min(3, Math.max(0, s.score[`kids-${n}`] || 0));
  const starRow = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  const named = t => t.replace('{name}', me.name);
  const kidsNext = s => KIDS.find(k => !stars(s, k.n));
  function kidsHome() {
    const nx = kidsNext(state) || KIDS[0], total = KIDS.reduce((n, k) => n + stars(state, k.n), 0), played = KIDS.filter(k => stars(state, k.n)).length;
    return {
      title: 'Picture lessons', nav: 'home', html: `<article class="kids"><header><h1><span lang="nl">Hallo ${esc(me.name)}!</span></h1><p class="goal">You have ${total} ${total === 1 ? 'star' : 'stars'}.</p></header>
        <a class="knext" href="#/kids/${nx.n}"><span class="pic" aria-hidden="true">${nx.pic}</span><span><small>${played ? 'Next' : 'Start here'}</small><b lang="nl">${esc(nx.title)}</b><span>${esc(nx.en)}</span></span></a>
        ${played > 1 ? '<p class="acts left"><a class="btn" href="#/kids/mix">Play with all my words</a></p>' : ''}
        <h2>All topics</h2>
        <div class="ktopics">${KIDS.map(k => `<a href="#/kids/${k.n}"><span class="pic" aria-hidden="true">${k.pic}</span><b lang="nl">${esc(k.title)}</b><small>${esc(k.en)}</small>${starRow(stars(state, k.n))}</a>`).join('')}</div>
        <section class="parents"><h2>For parents</h2><p class="prose">Do one topic a week, about ten minutes a day. Tap the pictures, listen and say each word aloud together, then play the game. Playing a topic again on another day helps more than doing a new one. If the sound is English or silent, add Dutch in the text-to-speech settings of your device. The <a href="#/course">full course</a> is there for later.</p></section></article>`,
    };
  }
  function kidsTopic(k) {
    return {
      title: `${k.title} (${k.en})`, nav: 'home', html: `<article class="kids"><header><p class="when"><a href="#/kids">All topics</a></p><h1 lang="nl">${esc(k.title)}</h1><p class="goal">${esc(k.en)}</p>${starRow(stars(state, k.n))}</header>
        <h2>Tap, listen and say it</h2>
        <div class="kpics">${k.words.map(([pic, a, b]) => `<button data-say="${esc(a)}"><span class="pic" aria-hidden="true">${pic}</span><b lang="nl">${esc(a)}</b><small>${esc(b)}</small></button>`).join('')}</div>
        <p class="acts"><a class="btn kplay" href="#/kids/${k.n}/play">Play the game</a></p>
        <h2>Say it like this</h2>${examples(k.say.map(([a, b]) => [named(a), named(b)]))}
        <h2>Do it for real</h2><p class="ktodo">${esc(k.todo)}</p>
        <nav class="prevnext" aria-label="Topics">${KIDS[k.n - 2] ? `<a href="#/kids/${k.n - 1}"><small>Before</small>${esc(KIDS[k.n - 2].title)}</a>` : '<span></span>'}${KIDS[k.n] ? `<a href="#/kids/${k.n + 1}"><small>Next</small>${esc(KIDS[k.n].title)}</a>` : ''}</nav></article>`,
    };
  }
  // Eight or ten rounds: hear a word and find the picture, then see a picture and find the word.
  function kidsGame(k) {
    const pool = k ? k.words : KIDS.filter(x => stars(state, x.n)).flatMap(x => x.words);
    if (!pool.length) return kidsHome();
    return {
      title: 'Game', nav: 'home', html: `<article class="kids"><p class="when"><a href="#/kids${k ? `/${k.n}` : ''}">${k ? esc(k.title) : 'All topics'}</a></p><h1>Game</h1><div id="game"></div></article>`,
      after() {
        const box = $('#game'), words = [...pool]; shuffle(words);
        const rounds = words.slice(0, 10);
        let i = 0, right = 0;
        const end = () => {
          const got = right >= rounds.length - 1 ? 3 : right >= rounds.length / 2 ? 2 : 1;
          if (k && got > stars(state, k.n)) { state.score[`kids-${k.n}`] = got; save(); }
          box.innerHTML = `<div class="card">${starRow(got)}<p class="big" lang="nl">${got === 3 ? 'Super!' : 'Goed gedaan!'}</p><p>${right} of ${rounds.length} right the first time.</p></div><p class="acts"><button class="btn quiet" id="again">Play again</button><a class="btn" href="#/kids">All topics</a></p>`;
          $('#again').onclick = () => { current = null; route(); }; $('#again').focus();
          speak([got === 3 ? 'Super!' : 'Goed gedaan!']);
        };
        const round = () => {
          if (!box.isConnected) return;
          if (i >= rounds.length) return end();
          const w = rounds[i], findPic = i < rounds.length / 2;
          // No second answer with the same picture or the same word.
          const others = pool.filter(o => o[0] !== w[0] && o[1] !== w[1]); shuffle(others);
          const seen = [w];
          others.forEach(o => { if (seen.length < (findPic ? 4 : 3) && !seen.some(s => s[0] === o[0] || s[1] === o[1])) seen.push(o); });
          shuffle(seen);
          let clean1 = true, busy = false;
          box.innerHTML = `<p class="sub">${i + 1} of ${rounds.length}</p><div class="kask">${findPic ? `${say(w[1])}<b lang="nl">${esc(w[1])}</b>` : `<span class="pic" role="img" aria-label="${esc(w[2])}">${w[0]}</span>`}</div><p class="kq" id="kq" tabindex="-1">${findPic ? 'Which picture is it?' : 'Which word is it?'}</p>
            <div class="${findPic ? 'kpics four' : 'kwords'}">${seen.map((o, j) => `<button data-pick="${j}">${findPic ? `<span class="pic" role="img" aria-label="${esc(o[2])}">${o[0]}</span>` : `<b lang="nl">${esc(o[1])}</b>`}</button>`).join('')}</div><p class="kfb" role="status"></p>`;
          $$('[data-pick]', box).forEach(b => b.onclick = () => {
            if (busy) return;
            const o = seen[b.dataset.pick];
            if (o !== w) { clean1 = false; b.disabled = true; $('.kfb', box).textContent = 'Not that one. Try again!'; speak([w[1]]); $('#kq').focus({ preventScroll: true }); return; }
            busy = true; if (clean1) right++;
            b.classList.add('yes'); $('.kfb', box).innerHTML = `<span lang="nl">Goed zo!</span> ${esc(w[1])} = ${esc(w[2])}`;
            speak([w[1]]); i++; setTimeout(round, 1600);
          });
          $('#kq').focus({ preventScroll: true });
          if (findPic) speak([w[1]]);
        };
        round();
      },
    };
  }
  const kids = (arg, section) => arg === 'mix' ? kidsGame(null) : !arg ? kidsHome() : !KIDS[arg - 1] ? notFound() : section === 'play' ? kidsGame(KIDS[arg - 1]) : kidsTopic(KIDS[arg - 1]);

  /* what comes after the written weeks */
  function next() {
    const planned = ROAD.year1.filter(r => r[0] > WEEKS);
    const stage = (when, level, text) => `<div><small>${when}</small><b>${level}</b><span>${text}</span></div>`;
    const checks = ['I scored 16 or more in the last word test.', 'I can talk about my past, my present and my plans for five minutes.', 'I can tell a short story with toen, terwijl and daarna.', 'I can put the verb in the right place after omdat, dat and als.', 'I can follow an easy news item for children.'];
    return {
      title: 'What comes next', nav: 'home', html: `<article class="week"><header><h1>What comes next</h1><p class="goal">Your first six months are step one. The same evening rhythm carries you on for a year, and then for as long as you like.</p></header>
      <section><div class="levels stages">${stage('Weeks 1 to 26', 'A2', 'Get by: shops, appointments, travel and small talk.')}${stage('Weeks 27 to 52', 'B1', 'Take part: work, school, news and real conversations.')}${stage('Year two', 'B2', 'Feel at home: debate, write well and follow fast speech.')}</div>
        <p class="prose sub stagenote">The levels are targets at about an hour a day. How fast you get there depends most on how much you speak outside the lessons.</p></section>
      <section id="ready"><h2>Before you go on after week 26</h2><p class="prose">Tick what is true. With four or five ticks, start the next week. With fewer, first spend two to four weeks repeating the weeks where you had low word scores.</p>
        <div class="plan todo">${checks.map((t, i) => `<label class="ev"><input type="checkbox" data-check="ready-${i}" ${state.checks[`ready-${i}`] ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></section>
      ${planned.length ? `<section id="year1"><h2>Year one, second half</h2><p class="prose sub">These topics are planned. The full lessons are added month by month, so that they can follow what you find easy or hard.</p>
        ${P.PARTS.filter(p => p.to > WEEKS && p.from > 26).map(p => `<h3>${p.name}: ${p.theme}</h3><ul class="road">${planned.filter(r => r[0] >= p.from && r[0] <= p.to).map(([n, t, goal, g1, g2]) =>
          `<li><b class="n">${n}</b><div><b>${esc(t)}</b><p>${esc(goal)}</p><small>${esc(g1)}<br>${esc(g2)}</small></div><small class="d">${range(n)}</small></li>`).join('')}</ul>`).join('')}</section>` : ''}
      <section id="year2"><h2>Year two: one theme a month</h2><p class="prose sub">From here you study with real Dutch: books, series, debates and your own work.</p>
        <ul class="road">${ROAD.year2.map(([t, goal, g], i) => `<li><b class="n">${i + 13}</b><div><b>${esc(t)}</b><p>${esc(goal)}</p><small>${esc(g)}</small></div></li>`).join('')}</ul></section>
      <section id="exam"><h2>If you want a certificate</h2><p class="prose">The state exam <b>Staatsexamen NT2</b> has two programmes: <b>Programma I</b> is level B1 and <b>Programma II</b> is level B2. Aim for the first around week 52 and the second at the end of year two. <a href="https://duo.nl/particulier/staatsexamen-nt2/hoe-het-staatsexamen-nt2-werkt.jsp" target="_blank" rel="noopener">How the exam works (DUO, in Dutch)</a>.</p></section></article>`,
    };
  }

  /* vocabulary: English to Dutch, three levels */
  let vocabView = 'topic';
  const vocabRows = words => `<ul>${words.map(([en, d]) => `<li><span>${esc(en)}</span><b class="nl" lang="nl">${esc(d)}</b>${say(d)}</li>`).join('')}</ul>`;
  function vocabulary(id) {
    const l = VOCAB.level(id);
    return {
      title: `Vocabulary: ${l.name}`, nav: 'reference', html: `<article class="week vocab"><header><p class="when"><a href="#/reference">Reference</a></p><h1>Vocabulary</h1><p class="goal">English to Dutch, ${VOCAB.LEVELS.reduce((n, x) => n + x.words.length, 0)} words in three levels.</p></header>
        <nav class="tabs" aria-label="Level">${VOCAB.LEVELS.map(x => `<a href="#/vocabulary/${x.id}" ${x === l ? 'aria-current="page"' : ''}>${x.name}</a>`).join('')}</nav>
        <section><label for="vq">Look up a word in all three levels, in English or Dutch</label><input id="vq" type="search" autocomplete="off" autocapitalize="off" spellcheck="false">
          <div class="bar"><label class="tog"><input type="checkbox" id="az" ${vocabView === 'az' ? 'checked' : ''}> A to Z</label><label class="tog"><input type="checkbox" data-hide="nl"> Hide Dutch</label>${slowToggle()}<a class="btn" href="#/cards/${l.id}">Practise 20 words</a></div>
          <p class="sub" id="vcount" role="status"></p><div id="vlist"></div></section></article>`,
      after() {
        const input = $('#vq'), list = $('#vlist');
        const groups = g => `<div class="vgroups">${g.map(([name, words, href]) => `<div class="vgroup"><h2>${href ? `<a href="${href}">${esc(name)}</a>` : esc(name)}</h2>${vocabRows(words)}</div>`).join('')}</div>`;
        const run = () => {
          const q = fold(input.value.trim());
          if (q) {
            const hit = VOCAB.LEVELS.map(x => [x.name, x.words.filter(w => fold(w[0]).includes(q) || fold(w[1]).includes(q))
              .sort((a, b) => (VOCAB.sortKey(b[0]).startsWith(q) ? 1 : 0) - (VOCAB.sortKey(a[0]).startsWith(q) ? 1 : 0))]).filter(x => x[1].length);
            const n = hit.reduce((s, x) => s + x[1].length, 0);
            $('#vcount').textContent = n ? `${n} found` : 'Nothing found. Try a shorter part of the word.';
            list.innerHTML = groups(hit);
            return;
          }
          $('#vcount').textContent = `${l.name}: ${l.words.length} words. ${l.note}.`;
          if (vocabView === 'az') {
            const by = {};
            l.words.forEach(w => { const c = VOCAB.sortKey(w[0])[0].toUpperCase(); (by[c] = by[c] || []).push(w); });
            list.innerHTML = groups(Object.entries(by));
          } else list.innerHTML = groups(l.topics.map(t => [t.name, t.words, t.href]));
        };
        input.oninput = run;
        $('#az').onchange = e => { vocabView = e.target.checked ? 'az' : 'topic'; run(); };
        run();
      },
    };
  }

  const REF = [
    ['vocabulary', 'Vocabulary', 'English to Dutch: basic, intermediate and advanced'],
    ['sounds', 'Sounds of Dutch', 'How each letter combination is said'],
    ['phrases', 'Survival phrases', 'Ten sentences for any conversation'],
    ['numbers', 'Numbers and months', '0 to 1000, January to December'],
    ['verbs', 'Irregular verbs', `${C.verbs.length} verbs with past and perfect`],
    ['resources', 'Free resources', 'Videos, podcasts and practice exams'],
  ];
  function reference() {
    const res = [
      [P.ext('learndutch'), '1 to 20', 'Free video course with 40 lessons of 25 words. The main listening task on Saturdays.'],
      [P.ext('potje'), 'from 8', 'University of Groningen podcast for beginners (A1).'],
      ['Easy Dutch', 'from 14', 'Podcast and street conversations with real people. Search the name in your podcast app or on YouTube.'],
      ['Een Beetje Nederlands', 'from 21', 'Clear, slow podcast with free transcripts, for B1/B2. Expect to miss a lot at first.'],
      ['NOS Jeugdjournaal', 'from 24', 'Children’s TV news in simple Dutch, on the NOS website and app.'],
      [P.ext('duo').replace('exam<', 'exams<'), 'from 22', 'Free official A2 practice tests for listening, reading, writing and speaking.'],
      [P.ext('oefenen'), 'any', 'Extra reading and everyday-life exercises, in Dutch.'],
      ['Taalcafé or Taalhuis', 'from 8', 'Free conversation groups and language help, usually in the public library. Search “taalcafé” and your town.'],
    ];
    const v = t => `<b lang="nl">${esc(t)}</b>`;
    return {
      title: 'Reference', nav: 'reference', html: `<article class="week ref"><header><h1>Reference</h1></header>
      <nav class="tabs" aria-label="On this page">${REF.map(([id, name]) => `<a href="#/reference/${id}">${name}</a>`).join('')}</nav>
      <section id="vocabulary"><h2>Vocabulary, English to Dutch</h2><div class="levels">${VOCAB.LEVELS.map(l => `<a href="#/vocabulary/${l.id}"><b>${l.name}</b><span>${l.words.length} words</span><small>${l.note}</small></a>`).join('')}</div></section>
      <section id="sounds"><h2>Sounds of Dutch</h2><p class="prose">Dutch spelling is regular: once you know these sounds, you can read any word aloud.</p>${table(C.sounds.map(([a, b, c]) => [`<b>${esc(a)}</b>`, esc(b), `<span class="wl">${say(c)}${nl(c)}</span>`]), ['Letters', 'Sound', 'Examples'])}</section>
      <section id="phrases"><h2>Survival phrases</h2><p class="prose">The last column is a rough guide: <b>gh</b> is the throat sound, <b>uu</b> is “ee” with rounded lips.</p>${table(C.phrases.map(([a, b, c]) => [`<span class="wl">${say(a)}${v(a)}</span>`, esc(b), esc(c)]), ['Dutch', 'English', 'Say it like'])}</section>
      <section id="numbers"><h2>Numbers and months</h2><ul class="nums">${C.numbers.map(([a, b]) => `<li>${say(b.replace(/ \(.*/, ''))}<b>${a}</b> ${nl(b)}</li>`).join('')}</ul><h3>Months</h3><ul class="nums">${C.months.map(m => `<li>${say(m)}${nl(m)}</li>`).join('')}</ul></section>
      <section id="verbs"><h2>Irregular verbs</h2><p class="prose">Learn five a week from week 11. The past column shows singular / plural. “heeft/is” means: zijn with a destination or a change, otherwise hebben.</p>${table(C.verbs.map(r => [`<span class="wl">${say(`${r[0]}, ${r[1]}, ${r[2].replace('heeft/is', 'heeft')}`)}${v(r[0])}</span>`, nl(r[1]), nl(r[2]), esc(r[3])]), ['Infinitive', 'Past', 'Perfect', 'English'])}</section>
      <section id="resources"><h2>Free resources</h2><p class="prose">You need no paid material for this plan. The evening plans tell you when to use each of these.</p>${table(res, ['Name', 'Weeks', 'What it is'])}</section></article>`,
    };
  }

  function guide() {
    return {
      title: 'How it works', nav: 'guide', html: `<article class="week"><header><h1>How it works</h1></header>
      <section><p class="prose">Every week has one topic and the same seven-evening rhythm. Open the contents page at your lesson time: today’s lesson is at the top. Tick it when you finish, and one tile fills in.</p></section>
      <section><h2>What you can expect after six months</h2><p class="prose">${me.short ? 'Half an hour a day adds up to about 90 hours. With the Dutch you hear and speak during the day, you can work towards <b>A2 level</b>' : 'An hour a day adds up to about 180 hours. For most English speakers that is enough for a good <b>A2 level</b>'}: you can handle shops, appointments, travel, small talk and simple news, and tell people about your life. The grammar in the second half already reaches into B1. You will not be fluent yet, and fast conversations between native speakers will still be hard. Any extra Dutch in your day moves you further.</p></section>
      <section><h2>Five habits that matter most</h2><ol class="prose habits"><li><b>Say everything aloud.</b> Reading silently does not teach your mouth to speak.</li><li><b>Learn every noun with de or het.</b> “het huis”, never just “huis”.</li><li><b>Use the word cards.</b> English first, then say the Dutch before you look.</li><li><b>Record yourself every Sunday.</b> Keep the files. They are your best proof of progress.</li><li><b>Never miss twice.</b> If you skip an evening, do 15 minutes of words the next day and carry on with the plan.</li></ol></section>
      <section><h2>Audio</h2><p class="prose">The speaker buttons use the Dutch voice on your own phone or computer. If you hear an English accent or nothing at all, add Dutch in the text-to-speech or spoken content settings of your device, then reload the page.</p><p>${say('Goedenavond! Welkom bij de les.')} <b lang="nl">Goedenavond! Welkom bij de les.</b></p></section>
      <section><h2>Someone to talk to</h2><p class="prose">From week 3, try to speak with a person once a week: a colleague, a neighbour, a taalcafé or an online tutor. You can also practise with Claude. Try: <i>“Speak simple A1 Dutch with me about ordering in a café. Correct my mistakes after each answer.”</i></p></section>
      <section><h2>Your progress</h2><p class="prose">Each person has their own ticks, scores, first day and lesson time. <a href="#/people">Change person, or sync your devices</a>.</p></section></article>`,
    };
  }

  /* who is studying, and that person's settings */
  function people() {
    const row = p => {
      const s = me && p.id === me.id ? state : load(p.id), t = P.today(s.start), n = Object.keys(s.done).length;
      const where = t.before ? 'Not started yet' : t.after ? 'Finished all weeks' : `Week ${t.week}: ${esc(week(t.week).title)}`;
      const nx = kidsNext(s), stat = p.kid ? [nx ? `Next: ${esc(nx.title)}` : 'All topics played', `${KIDS.filter(k => stars(s, k.n)).length} of ${KIDS.length} topics played`] : [where, `${n} of ${WEEKS * 7} lessons done`];
      return `<button class="who-card" data-person="${p.id}" ${me === p ? 'aria-current="true"' : ''}>${avatar(p)}<b>${esc(p.name)}</b><span>${stat[0]}</span><small>${stat[1]}</small></button>`;
    };
    return {
      title: 'Who is studying?', nav: '', html: `<article class="week"><header><h1>Who is studying?</h1><p class="goal">Choose your name. Everyone has their own lessons, ticks and word scores.</p></header>
        <section><div class="people">${PEOPLE.map(row).join('')}</div></section>
        ${me ? `<section id="plan"><h2>${esc(me.name)}’s ${me.kid ? 'profile' : 'plan'}</h2>${me.kid ? '' : `<p class="prose">Set the day of your first lesson and the time you like to study. Your ticks stay where they are.</p>
          <div class="fields"><label>First day<input type="date" id="start" value="${state.start}" required></label><label>Lesson time<input type="time" id="time" value="${state.time}" required></label></div>`}
          <h3 class="ph">Profile photo</h3><p class="prose sub">A photo you add here stays in this browser. It isn’t put on the public website.</p>
          <p class="acts left"><label class="btn quiet file">${photoOf(me) ? 'Change photo' : 'Add photo'}<input type="file" id="photo" accept="image/*"></label>${state.photo ? '<button class="btn quiet" id="nophoto">Remove photo</button>' : ''}</p></section>
        ${syncSection()}
        <section id="move"><h2>Keep a copy yourself</h2><p class="prose">You can also save your progress as a file and load it again later, here or on another device.</p>
          <p class="acts left"><button class="btn quiet" id="exp">Save ${esc(me.name)}’s progress</button><label class="btn quiet file">Load a saved copy<input type="file" id="imp" accept="application/json,.json"></label></p></section>` : ''}</article>`,
      after() {
        $$('[data-person]').forEach(b => b.onclick = () => {
          choose(b.dataset.person); current = null;
          if (/^#\/people/.test(location.hash)) location.hash = '#/'; else route();
        });
        if (!me) return;
        syncEvents();
        if (!me.kid) $('#start').onchange = e => { if (isDate(e.target.value)) { state.start = e.target.value; P.setStart(state.start); save(); toast(`Saved. Your first lesson is ${P.dateOf(1, 0).weekday} ${P.dateOf(1, 0).text}.`); } };
        if (!me.kid) $('#time').onchange = e => { if (isTime(e.target.value)) { state.time = e.target.value; save(); toast(`Saved. Your lesson time is ${state.time}.`); } };
        const redraw = () => { save(); showMe(); const y = scrollY; current = null; route(); scrollTo(0, y); };
        $('#photo').onchange = async e => {
          const f = e.target.files[0]; if (!f) return;
          const url = URL.createObjectURL(f);
          try {
            const img = new Image(); img.src = url; await img.decode();
            // Square crop from the middle, a little towards the top, where faces usually are.
            const side = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
            c.width = c.height = 256;
            c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 3, side, side, 0, 0, 256, 256);
            state.photo = c.toDataURL('image/jpeg', 0.85); redraw(); toast('Photo saved on this device.');
          } catch (err) { toast('That photo could not be opened. Try a JPG or PNG file.'); }
          URL.revokeObjectURL(url);
        };
        if ($('#nophoto')) $('#nophoto').onclick = () => { state.photo = ''; redraw(); toast('Photo removed.'); };
        $('#exp').onclick = () => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([JSON.stringify({ person: me.id, ...state })], { type: 'application/json' }));
          a.download = `dutch-progress-${me.id}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        };
        $('#imp').onchange = async ev => {
          const f = ev.target.files[0]; if (!f) return;
          try {
            const d = JSON.parse(await f.text());
            if (!d || typeof d.done !== 'object' || d.done === null) throw 0;
            const id = person(d.person) ? d.person : me.id; // a file always goes to the person it was saved for
            if (!write(`${KEY}:${id}`, JSON.stringify(clean(d)))) throw 0;
            choose(id); SYNC.later(id); current = null; route(); toast(`Progress loaded for ${me.name}.`);
          } catch (e) { toast('That file could not be loaded. Nothing was changed.'); }
          ev.target.value = '';
        };
      },
    };
  }

  /* search */
  const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const INDEX = C.weeks.flatMap(w => [
    { w: w.n, s: '', a: w.title, b: w.goal, kind: 'Topic' },
    ...w.words.map(([a, b]) => ({ w: w.n, s: 'words', a, b, kind: 'Word', nl: 1 })),
    ...w.reading.words.map(([a, b]) => ({ w: w.n, s: 'reading', a, b, kind: 'Word', nl: 1 })),
    ...w.grammar.flatMap((g, i) => [{ w: w.n, s: `grammar-${i + 1}`, a: g.title, b: g.text.replace(/<[^>]+>/g, ''), kind: 'Grammar' },
      ...g.examples.map(([a, b]) => ({ w: w.n, s: `grammar-${i + 1}`, a, b, kind: 'Example', nl: 1 }))]),
    ...w.dialogue.map(([, a, b]) => ({ w: w.n, s: 'dialogue', a, b, kind: 'Dialogue', nl: 1 })),
  ]).concat(SPORT.flatMap(x => {
    const at = (s, a, b, kind, isNl) => ({ href: `#/sport/${x.id}${s ? '/' + s : ''}`, from: x.id, a, b, kind, nl: isNl });
    return [at('', x.title, x.goal, 'Topic'), ...x.words.flatMap(s => s[1].map(([a, b]) => at('words', a, b, 'Word', 1))),
      ...x.phrases.flatMap(p => p[1].map(([a, b]) => at('phrases', a, b, 'Phrase', 1))),
      ...x.dialogues.flatMap(([, d], i) => d.map(([, a, b]) => at(`dialogue-${i + 1}`, a, b, 'Dialogue', 1))),
      ...x.reading.words.map(([a, b]) => at('reading', a, b, 'Word', 1)),
      ...x.facts.map(([a, b]) => at('how', a, b.replace(/<[^>]+>/g, ''), 'How it works'))];
  })).concat(VOCAB.LEVELS.flatMap(l => l.topics.filter(t => !t.href).flatMap(t => t.words.map(([en, d]) => ({ href: `#/vocabulary/${l.id}`, from: l.name.toLowerCase(), a: d, b: en, kind: 'Word', nl: 1 }))))).concat(C.verbs.map(r => ({ ref: 'verbs', a: r[0], b: `${r[3]}: ${r[1]}, ${r[2]}`, kind: 'Verb', nl: 1 }))).map(e => ({ ...e, fa: fold(e.a), fb: fold(e.b) }));
  function results(q) {
    q = fold(q.trim()); if (q.length < 2) return null;
    const rank = e => {
      const bare = e.fa.replace(/^(de|het|zich) /, '');
      if (bare === q || e.fa === q) return 0;
      if (e.fb.split(/[,;\/(]\s*/).some(x => x.trim().replace(/^to /, '') === q)) return 1;
      if (bare.startsWith(q)) return 2;
      if (e.fa.includes(q)) return 3;
      if (e.fb.includes(q)) return 4;
      return 9;
    };
    return INDEX.map(e => [rank(e), e]).filter(x => x[0] < 9).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  }
  function search(q = '') {
    return {
      title: 'Search', nav: 'search',
      html: `<div class="search"><h1>Search</h1><label for="q">Find a word, topic or grammar point, in Dutch or English</label><input id="q" type="search" value="${esc(q)}" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="sub" id="count" role="status"></p><ul id="hits"></ul></div>`,
      after() {
        const input = $('#q');
        const run = () => {
          const r = results(input.value);
          $('#count').textContent = r === null ? 'Type at least two letters.' : r.length ? `${r.length} found${r.length > 60 ? ', showing the first 60' : ''}` : 'Nothing found. Try the basic form of the word, such as “lopen” instead of “loopt”.';
          $('#hits').innerHTML = (r || []).slice(0, 60).map(e => `<li>${e.nl ? say(e.a) : '<span class="say ghost"></span>'}<a href="${e.href ? e.href : e.ref ? `#/reference/${e.ref}` : `#/week/${e.w}${e.s ? '/' + e.s : ''}`}"><b ${e.nl ? 'lang="nl"' : ''}>${esc(e.a)}</b><span>${esc(e.b.length > 130 ? e.b.slice(0, 130).replace(/\s\S*$/, '') + ' …' : e.b)}</span><small>${e.kind}${e.w ? `, week ${e.w}` : e.from ? `, ${e.from}` : ''}</small></a></li>`).join('');
        };
        input.oninput = () => { run(); history.replaceState(null, '', '#/search/' + encodeURIComponent(input.value)); };
        run(); input.focus();
      },
    };
  }
  const notFound = () => ({ title: 'Page not found', nav: '', html: '<h1>Page not found</h1><p><a href="#/">Go to the contents</a></p>' });

  /* ---------- routing ---------- */
  let current = null;
  function route() {
    // A scanned code opens #/connect/<key>. Take the key out of the address at once.
    const link = location.hash.match(/^#\/connect\/(\w+)$/);
    if (link) {
      history.replaceState(null, '', '#/people');
      toast('Connecting…'); connect(link[1]).catch(e => toast(e.message));
    }
    const raw = location.hash.replace(/^#\/?/, '');
    let [page, arg, section] = raw.split('/');
    try { arg = arg && decodeURIComponent(arg); } catch (e) { arg = ''; }
    const n = Number(arg);
    if (page === 'reference' || page === 'people') section = arg;
    const key = !me ? 'choose' : page === 'people' ? 'people' : page === 'week' || page === 'sport' ? `${page}/${arg}` : page === 'reference' ? 'reference' : raw;
    const first = current === null, same = key === current;
    if (!same) {
      stopSpeech();
      const v = !me || page === 'people' ? people() : page === 'kids' || (!page && me.kid) ? kids(arg, section) : !page || page === 'course' ? home() : page === 'week' && week(n) ? weekPage(n) : page === 'sport' && sport(arg) ? sportPage(sport(arg)) : page === 'vocabulary' && (!arg || VOCAB.level(arg)) ? vocabulary(arg || 'basic') : page === 'cards' && arg ? cardsPage(arg) : page === 'reference' ? reference() : page === 'next' ? next() : page === 'guide' ? guide() : page === 'search' ? search(arg) : notFound();
      current = key;
      document.body.classList.toggle('choosing', !me);
      main.innerHTML = v.html;
      document.title = page ? `${v.title} | Marquez Family - Dutch Learning Journey` : 'Marquez Family - Dutch Learning Journey';
      $$('[data-nav]').forEach(a => a.dataset.nav === v.nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      window.scrollTo(0, 0);
      if (!first) main.focus({ preventScroll: true });
      if (v.after) v.after();
    }
    const target = section && document.getElementById(section);
    if (target) target.scrollIntoView(); else if (same) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  $('#skip').onclick = e => { e.preventDefault(); main.focus(); };

  /* ---------- shared events ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === location.hash) route(); // same link twice: scroll there again
    const s = e.target.closest('[data-say]');
    if (s) { speak([s.dataset.say]); return; }
    const c = e.target.closest('[data-copy]');
    if (c) {
      const text = $$('p', document.getElementById(c.dataset.copy)).map(p => p.innerText).join('\n\n');
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Copied. Paste it into your e-mail.'), () => toast('Copying is blocked here. Select the text and copy it yourself.'));
      return;
    }
    const p = e.target.closest('[data-play]');
    if (p) {
      if (p.classList.contains('playing')) { stopSpeech(); endPlay(); return; }
      endPlay();
      const list = $(`[data-list="${p.dataset.play}"]`);
      const items = list.dataset.line ? [list] : $$('[data-line]', list);
      // Read long texts sentence by sentence: some browsers cut off long speech.
      const lines = list.dataset.line ? list.dataset.line.match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g) : items.map(i => i.dataset.line);
      p.classList.add('playing'); p.dataset.label = p.textContent; p.textContent = 'Stop';
      speak(lines, i => {
        items.forEach(x => x.classList.remove('speaking'));
        if (i < 0) endPlay(); else if (items[i] && items.length > 1) items[i].classList.add('speaking');
      });
      if (!synth) endPlay();
    }
  });
  function endPlay() {
    $$('.playing').forEach(b => { b.classList.remove('playing'); b.textContent = b.dataset.label; });
    $$('.speaking').forEach(b => b.classList.remove('speaking'));
  }
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.done) {
      state.done[t.dataset.done] = t.checked; save();
      if (/^(#\/?|#\/course)?$/.test(location.hash)) { const y = scrollY; current = null; route(); scrollTo(0, y); const c = $(`[data-done="${t.dataset.done}"]`); if (c) c.focus({ preventScroll: true }); }
    }
    if (t.dataset.check) { state.checks[t.dataset.check] = t.checked; save(); }
    if (t.hasAttribute('data-slow')) { state.slow = t.checked; save(); $$('[data-slow]').forEach(x => { x.checked = t.checked; }); }
    if (t.dataset.hide) t.closest('section').classList.toggle('hide-' + t.dataset.hide, t.checked);
  });

  const norm = s => fold(s).replace(/[’‘`']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function accepted(answer) {
    return answer.split(' / ').flatMap(a => [a.replace(/[()]/g, ''), a.replace(/\([^)]*\)/g, '')]).map(norm);
  }
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-answer]'); if (!f) return;
    e.preventDefault();
    const val = norm($('input', f).value), fb = $('.fb', f), ok = val && accepted(f.dataset.answer).includes(val);
    fb.className = 'fb ' + (ok ? 'ok' : 'cmp');
    fb.innerHTML = ok ? `Goed zo! <span lang="nl">${esc(f.dataset.answer)}</span>` : `${val ? 'Compare with' : 'Answer'}: <span lang="nl">${esc(f.dataset.answer)}</span>`;
  });

  const last = read(WHO);
  if (person(last)) choose(last);
  route();
  SYNC.sync(ALL);
})();
