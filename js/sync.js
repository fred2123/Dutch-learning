// Keeps progress the same on every device. Each person's progress is one small file in a private GitHub
// repository. The key that opens it is typed or scanned once per device and is kept only in that browser.
// Never put the key in this repository: everything here is public.
(function () {
  const REPO = 'fred2123/dutch-progress', SITE = 'https://fred2123.github.io/Dutch-learning/', STORE = 'dutch-sync';
  const API = `https://api.github.com/repos/${REPO}`;
  let key = null;
  try { key = localStorage.getItem(STORE); } catch (e) { /* no storage, no sync */ }
  const isKey = k => /^github_pat_[A-Za-z0-9_]{20,300}$/.test(k || '');
  if (!isKey(key)) key = null;

  // Every change is stamped with its time. For each item the latest change wins, so ticks made on two
  // devices are both kept. Scores keep the best result.
  const FLAGS = { done: 'd:', checks: 'c:' }, FIELDS = ['start', 'time', 'slow'];
  function stamp(state, before) {
    const now = Date.now();
    for (const [f, p] of Object.entries(FLAGS)) {
      for (const k of new Set([...Object.keys(state[f]), ...Object.keys(before[f])])) if (!!state[f][k] !== !!before[f][k]) state.at[p + k] = now;
    }
    FIELDS.forEach(f => { if (state[f] !== before[f]) state.at[f] = now; });
  }
  function merge(a, b, blank) {
    const out = { ...a, done: {}, checks: {}, score: { ...a.score }, at: { ...a.at } };
    Object.entries(b.at).forEach(([k, t]) => { out.at[k] = Math.max(t, out.at[k] || 0); });
    for (const [f, p] of Object.entries(FLAGS)) {
      for (const k of new Set([...Object.keys(a[f]), ...Object.keys(b[f])])) {
        const x = a.at[p + k] || 0, y = b.at[p + k] || 0;
        if (x === y ? a[f][k] || b[f][k] : x > y ? a[f][k] : b[f][k]) out[f][k] = true;
      }
    }
    Object.entries(b.score).forEach(([k, n]) => { if (!(out.score[k] >= n)) out.score[k] = n; });
    FIELDS.forEach(f => {
      const x = a.at[f] || 0, y = b.at[f] || 0;
      if (y > x || (x === y && a[f] === blank[f])) out[f] = b[f];
    });
    return out;
  }
  // The same progress always gives the same text. Photos stay on the device.
  const sorted = o => Object.fromEntries(Object.entries(o).filter(x => x[1] !== false).sort((x, y) => (x[0] < y[0] ? -1 : 1)));
  const text = s => JSON.stringify({ done: sorted(s.done), checks: sorted(s.checks), score: sorted(s.score), slow: s.slow, start: s.start, time: s.time, at: sorted(s.at) });

  const encode = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const decode = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));

  const fail = (code, message) => Object.assign(new Error(message), { code });
  async function call(path, options = {}, k = key) {
    let r;
    try {
      r = await fetch(API + path, { cache: 'no-store', ...options, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${k}` } });
    } catch (e) { throw fail(0, 'No connection. Your progress is saved here and will sync later.'); }
    if (r.ok) return r.json();
    if (r.status === 401) throw fail(401, 'The key does not work any more. Disconnect this device and connect it with a new key.');
    if (r.status === 403 || r.status === 429) throw fail(403, 'GitHub refused to save. The key needs Contents set to “Read and write”.');
    throw fail(r.status, r.status === 404 ? 'The key cannot open the dutch-progress storage. Choose that repository when you make the key.' : 'GitHub had a problem. This will be tried again.');
  }
  async function pull(id) {
    try {
      const f = await call(`/contents/${id}.json`);
      let data = null;
      try { data = JSON.parse(decode(f.content)); } catch (e) { /* a broken file is replaced */ }
      return { data, sha: f.sha };
    } catch (e) { if (e.code === 404) return { data: null }; throw e; }
  }
  const push = (id, body, sha) => call(`/contents/${id}.json`, { method: 'PUT', body: JSON.stringify({ message: `Progress ${id}`, content: encode(body), ...(sha ? { sha } : {}) }) });

  // app gives: get(id) and blank(id), clean(data, id), set(id, state) and show(status)
  let app, status = { state: 'idle' };
  const show = s => { status = s; app.show(s); };
  async function one(id, force) {
    for (let attempt = 0; ; attempt++) {
      const remote = await pull(id);
      const there = app.clean(remote.data, id), here = app.get(id), blank = app.blank(id);
      const both = merge(here, there, blank);
      if (text(both) !== text(here)) app.set(id, both);
      if (text(both) === (remote.data ? text(there) : force ? '' : text(blank))) return;
      try { await push(id, text(both), remote.sha); return; }
      catch (e) { if ((e.code !== 409 && e.code !== 422) || attempt > 3) throw e; } // someone else just saved: read again
    }
  }

  // devices.json lists the connected browsers: { id: { name, who, seen, off } }.
  const DEVICE = 'dutch-device', NAME = 40, FRESH = 10 * 60000;
  let device = null, devices = {};
  function guess() {
    const ua = navigator.userAgent, touch = navigator.maxTouchPoints > 1;
    const what = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && touch) ? 'iPad' : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet') : /Windows/.test(ua) ? 'Windows PC' : /Macintosh/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'Chromebook' : 'Computer';
    const browser = /Edg|EdgiOS/.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR/.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'browser';
    return `${what}, ${browser}`;
  }
  const isDevice = d => d && typeof d.name === 'string' && d.name && Number.isFinite(d.seen);
  function thisDevice() {
    if (device) return device;
    try { device = JSON.parse(localStorage.getItem(DEVICE)); } catch (e) { /* make a new one */ }
    if (!device || !/^[a-z0-9]{8,20}$/.test(device.id) || !device.name) keep({ id: Array.from(crypto.getRandomValues(new Uint8Array(12)), n => (n % 36).toString(36)).join(''), name: guess() });
    return device;
  }
  function keep(d) { device = d; try { localStorage.setItem(DEVICE, JSON.stringify(d)); } catch (e) { /* only for this visit */ } }
  function forget() {
    key = null; device = null; devices = {}; clearTimeout(timer);
    try { localStorage.removeItem(STORE); localStorage.removeItem(DEVICE); } catch (e) { /* nothing kept */ }
    show({ state: 'idle' });
  }
  // change(list) edits the list and returns true if it has to be saved.
  async function editDevices(change) {
    for (let attempt = 0; ; attempt++) {
      const remote = await pull('devices');
      const list = Object.fromEntries(Object.entries(remote.data || {}).filter(([id, d]) => /^[a-z0-9]{8,20}$/.test(id) && isDevice(d)));
      try {
        if (change(list)) await push('devices', JSON.stringify(list), remote.sha);
        devices = list; app.devices(); return;
      } catch (e) { if ((e.code !== 409 && e.code !== 422) || attempt > 3) throw e; }
    }
  }
  async function checkIn() {
    const me = thisDevice(), who = app.who();
    let removed = false;
    await editDevices(list => {
      const d = list[me.id];
      removed = !!(d && d.off);
      if (removed) { delete list[me.id]; return true; }
      if (d && d.name === me.name && (d.who === who || !who) && Date.now() - d.seen < FRESH) return false;
      list[me.id] = { name: me.name, who: who || (d && d.who) || '', seen: Date.now() };
      return true;
    });
    if (removed) { forget(); app.removed(); }
  }

  let running = null, waiting = new Set(), timer;
  function sync(ids, force) {
    if (!key) return Promise.resolve();
    ids.forEach(id => waiting.add(id));
    if (!running) {
      show({ state: 'busy' });
      running = (async () => {
        try {
          while (waiting.size && key) { const [id] = waiting; await one(id, force); waiting.delete(id); }
          if (key) await checkIn();
          if (key) show({ state: 'ok', when: new Date() });
        } catch (e) { waiting.clear(); show({ state: 'error', message: e.message, code: e.code }); } finally { running = null; }
      })();
    }
    return running;
  }
  async function connect(k, ids) {
    k = (k || '').trim();
    if (!isKey(k)) throw fail(1, 'That is not a complete key. It starts with github_pat_');
    const repo = await call('', {}, k).catch(e => { throw e.code === 401 ? fail(401, 'GitHub does not know this key. Copy it again, or make a new one.') : e; });
    if (!repo.private) throw fail(2, 'The dutch-progress repository is public. Make it private first.');
    if (running) await running;
    key = k;
    await sync(ids, true);
    if (status.state === 'error' && status.code) { const m = status.message; key = null; show({ state: 'idle' }); throw fail(3, m); }
    try { localStorage.setItem(STORE, k); } catch (e) { throw fail(4, 'Your browser is blocking storage, so this device cannot stay connected.'); }
  }
  window.SYNC = {
    REPO, merge, stamp, text, sync, connect,
    devices: () => Object.entries(devices).filter(x => !x[1].off).map(([id, d]) => ({ id, ...d, mine: !!device && id === device.id })).sort((a, b) => b.mine - a.mine || b.seen - a.seen),
    rename(name) { name = name.trim().slice(0, NAME); if (name) keep({ ...thisDevice(), name }); return checkIn(); },
    // The other device sees this at its next sync and then disconnects itself.
    remove: id => editDevices(list => { if (!list[id]) return false; list[id].off = true; return true; }),
    init(a) { app = a; },
    on: () => !!key,
    status: () => status,
    later(id) { if (!key) return; clearTimeout(timer); timer = setTimeout(() => sync([id]), 1500); },
    async disconnect() {
      const { id } = thisDevice();
      try { if (running) await running; await editDevices(list => delete list[id]); } catch (e) { /* offline: it stays in the list until someone removes it */ }
      forget();
    },
    link: () => `${SITE}#/connect/${key}`,
  };
})();
