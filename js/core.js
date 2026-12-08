'use strict';
/* =========================================================
   Quadernino — strumenti di base
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);

const U = {
  rnd: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  sample: (a, n) => U.shuffle(a).slice(0, n),
  h(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  },
  esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  /* opzioni: la risposta + altre prese da un elenco */
  opts(answer, pool, n = 3) {
    const others = U.shuffle([...new Set(pool.filter(x => x !== answer))]).slice(0, n - 1);
    return U.shuffle([answer, ...others]);
  },
  /* opzioni numeriche vicine alla risposta */
  numOpts(answer, n = 4, spread = 5, min = 0, max = 999) {
    const s = new Set([answer]);
    let guard = 0;
    while (s.size < n && guard++ < 200) {
      const v = answer + U.rnd(-spread, spread);
      if (v >= min && v <= max) s.add(v);
    }
    return U.shuffle([...s]);
  },
  /* genera n domande diverse fra loro */
  gen(n, fn) {
    const out = [], seen = new Set();
    let guard = 0;
    while (out.length < n && guard++ < n * 40) {
      const q = fn(out.length);
      const k = q.key || (q.q + '|' + (q.visual || '') + '|' + q.answer);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(q);
    }
    return out;
  },
  /* mescola più generatori: [[peso, fn], ...] */
  mix(list) {
    const tot = list.reduce((a, b) => a + b[0], 0);
    let r = Math.random() * tot;
    for (const [w, fn] of list) { if ((r -= w) < 0) return fn(); }
    return list[0][1]();
  },
};

/* ---------- salvataggio ---------- */
const Store = {
  key: 'quadernino-v1',
  d: null,
  defaults: () => ({ name: '', avatar: '🦊', grade: 2, owned: {}, stars: {}, settings: { read: true, sound: true, upper: false, mic: true } }),
  load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(this.key)); } catch (e) { /* nessun dato */ }
    const def = this.defaults();
    this.d = Object.assign(def, d || {});
    this.d.settings = Object.assign(def.settings, (d && d.settings) || {});
    this.d.owned = Object.assign({}, (d && d.owned) || {});
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* memoria piena */ } },
  stars(k) { return this.d.stars[k] || 0; },
  setStars(k, n) {
    if (n > this.stars(k)) { this.d.stars[k] = n; this.save(); return true; }
    return false;
  },
  total() { return Object.values(this.d.stars).reduce((a, b) => a + b, 0); },
  /* azzera le stelle: nome, classe, impostazioni e acquisti restano */
  reset() { const keep = { name: this.d.name, avatar: this.d.avatar, grade: this.d.grade, owned: this.d.owned, settings: this.d.settings }; this.d = Object.assign(this.defaults(), keep); this.save(); },
};

/* ---------- suoni (sintetizzati, nessun file) ---------- */
const Sound = {
  ctx: null,
  init() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) this.ctx = new C();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(f, t0 = 0, dur = .15, type = 'sine', vol = .16) {
    const c = this.ctx, t = c.currentTime + t0;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + .05);
  },
  play(name) {
    if (!Store.d.settings.sound) return;
    this.init();
    if (!this.ctx) return;
    const T = {
      ok: [[660, 0, .12], [990, .09, .22]],
      ko: [[200, 0, .28, 'triangle', .2]],
      tap: [[520, 0, .06, 'triangle', .08]],
      flip: [[430, 0, .07, 'triangle', .08]],
      pop: [[880, 0, .06, 'square', .05], [300, .02, .12, 'sine', .12]],
      win: [[523, 0, .16], [659, .14, .16], [784, .28, .16], [1047, .42, .4]],
      sticker: [[784, 0, .1], [1047, .1, .1], [1319, .2, .3]],
    }[name];
    if (T) T.forEach(a => this.tone(...a));
  },
};

/* ---------- voce (sintesi vocale del dispositivo) ---------- */
const Voice = {
  voices: [],
  // nell'app Android la voce arriva dal telefono attraverso il ponte AndroidApp
  get native() { return !!window.AndroidApp; },
  get ok() { return this.native || 'speechSynthesis' in window; },
  onchange: null,
  init() {
    if (!this.ok || this.native) return;
    const load = () => { this.voices = speechSynthesis.getVoices(); if (this.onchange) this.onchange(); };
    load();
    speechSynthesis.onvoiceschanged = load;
  },
  /* più punti = voce più naturale (le voci "Natural" di Edge, "Premium/Migliorata" di Apple, Google) */
  rank(v, L) {
    const n = v.name;
    let s = 0;
    if (/natural|neural/i.test(n)) s += 60;
    if (/premium/i.test(n)) s += 55;
    if (/enhanced|migliorat|siri/i.test(n)) s += 45;
    if (/online/i.test(n)) s += 20;
    if (/google/i.test(n)) s += 40;
    if (/compact|espeak|eloquence|novelty|grandma|grandpa|jester|zarvox|trinoids|whisper|bells|boing|bubbles|cellos|organ|wobble|bahh|albert|fred|junior|ralph|superstar/i.test(n)) s -= 80;
    if (v.lang.toLowerCase().replace('_', '-') === L) s += 10;
    return s;
  },
  key: lang => 'voice_' + lang.slice(0, 2),
  /* voci disponibili per una lingua, la migliore per prima: [{name, label}] */
  list(lang) {
    const L = lang.toLowerCase();
    if (this.native) {
      try {
        return JSON.parse(AndroidApp.voices(lang)).map(v => ({ name: v.name, label: `${v.locale} · ${v.net ? 'online, ' : ''}qualità ${v.q >= 400 ? 'alta' : v.q >= 300 ? 'media' : 'base'} · ${v.name}` }));
      } catch (e) { return []; }
    }
    return this.voices.filter(v => v.lang.toLowerCase().replace('_', '-').slice(0, 2) === L.slice(0, 2))
      .sort((a, b) => this.rank(b, L) - this.rank(a, L))
      .map(v => ({ name: v.name, label: `${v.name} (${v.lang})` }));
  },
  pick(lang) {
    const L = lang.toLowerCase();
    const same = this.voices.filter(v => v.lang.toLowerCase().replace('_', '-').slice(0, 2) === L.slice(0, 2));
    const chosen = Store.d.settings[this.key(lang)];
    return (chosen && same.find(v => v.name === chosen)) || same.sort((a, b) => this.rank(b, L) - this.rank(a, L))[0] || null;
  },
  rate(lang) { return (lang.startsWith('it') ? .95 : .85) * (Store.d.settings.rate || 1); },
  clean(t, lang) {
    let s = String(t)
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/_+|\?{2,}/g, ' ... ')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}]/gu, ' ');
    if (lang.startsWith('it')) {
      s = s.replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h, m) => (m === '00' ? h : `${h} e ${+m}`))
        .replace(/×/g, ' per ').replace(/÷|:(?=\s*\d)/g, ' diviso ').replace(/\+/g, ' più ')
        .replace(/−/g, ' meno ').replace(/=/g, ' uguale ').replace(/€/g, ' euro ')
        .replace(/\bda\b(?= *u\b)/g, '');
    }
    return s.replace(/\s+/g, ' ').trim();
  },
  speak(text, lang = 'it-IT') {
    if (!this.ok || !text) return;
    if (this.native) {
      try { AndroidApp.speak(this.clean(text, lang), lang, this.rate(lang), Store.d.settings[this.key(lang)] || ''); } catch (e) { /* voce non pronta */ }
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(this.clean(text, lang));
    u.lang = lang;
    const v = this.pick(lang);
    if (v) u.voice = v;
    u.rate = this.rate(lang);
    // le voci naturali suonano meglio con il tono normale
    u.pitch = v && this.rank(v, lang.toLowerCase()) >= 40 ? 1 : 1.05;
    speechSynthesis.speak(u);
  },
  stop() {
    if (this.native) { try { AndroidApp.stopSpeak(); } catch (e) { /* niente */ } return; }
    if (this.ok) speechSynthesis.cancel();
  },
};

/* ---------- microfono: riconoscimento vocale del dispositivo ---------- */
const Mic = {
  get Rec() { return window.SpeechRecognition || window.webkitSpeechRecognition; },
  // serve https (o localhost) e un browser che lo supporti: Chrome, Edge, Safari
  get ok() {
    if (window.AndroidApp) { try { return !!AndroidApp.micAvailable(); } catch (e) { return false; } }
    return !!this.Rec && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname));
  },
  get on() { return this.ok && !this.blocked && Store.d.settings.mic !== false; },
  cur: null,
  blocked: false, // il browser (o la pagina che ci ospita) non permette il microfono
  listen(lang = 'it-IT') {
    if (window.AndroidApp) return this.listenAndroid(lang);
    return new Promise((resolve, reject) => {
      this.stop(); Voice.stop();
      const r = new this.Rec();
      this.cur = r;
      r.lang = lang; r.interimResults = false; r.continuous = false; r.maxAlternatives = 5;
      const got = [];
      r.onresult = e => { const res = e.results[0]; for (let k = 0; k < res.length; k++) got.push(res[k].transcript); };
      r.onerror = e => {
        if (this.cur === r) this.cur = null;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') this.blocked = true;
        reject(e.error || 'error');
      };
      r.onend = () => { if (this.cur === r) this.cur = null; resolve(got); };
      try { r.start(); } catch (e) { this.cur = null; reject('error'); }
      setTimeout(() => { if (this.cur === r) r.stop(); }, 8000);
    });
  },
  /* app Android: il riconoscimento è del telefono, il risultato torna con __micResult / __micError */
  listenAndroid(lang) {
    return new Promise((resolve, reject) => {
      this.stop();
      const token = {};
      this.cur = token;
      const end = () => { if (this.cur === token) this.cur = null; window.__micResult = window.__micError = null; clearTimeout(t); };
      window.__micResult = list => { end(); resolve(list || []); };
      window.__micError = code => {
        end();
        if (code === 'not-allowed') this.blocked = true;
        reject(code);
      };
      const t = setTimeout(() => { try { AndroidApp.stopListen(); } catch (e) { /* niente */ } end(); resolve([]); }, 12000);
      try { AndroidApp.listen(lang); } catch (e) { end(); reject('error'); }
    });
  },
  stop() {
    const r = this.cur; this.cur = null;
    if (!r) return;
    if (window.AndroidApp) {
      try { AndroidApp.stopListen(); } catch (e) { /* niente */ }
      if (window.__micResult) window.__micResult([]);
      return;
    }
    try { r.abort(); } catch (e) { /* già fermo */ }
  },
  errorText(e) {
    return e === 'not-allowed' || e === 'service-not-allowed'
      ? 'Il microfono è spento: chiedi a un grande di permetterlo.'
      : e === 'network' ? 'Per capire la voce serve internet.' : 'Non ho sentito bene. Riprova!';
  },
};

/* ---------- domanda Sì/No dentro la pagina (al posto di confirm) ---------- */
const Ask = (msg, yes = 'Sì', no = 'No') => new Promise(res => {
  const d = U.h('<div class="ask" role="dialog" aria-modal="true"><div class="ask-box"><p></p><div class="ask-row"><button class="btn no"></button><button class="btn main yes"></button></div></div></div>');
  d.querySelector('p').textContent = msg;
  d.querySelector('.no').textContent = no;
  d.querySelector('.no').hidden = !no;      // Ask(msg, 'Ok', '') = un solo tasto
  d.querySelector('.yes').textContent = yes;
  const end = v => { d.remove(); document.removeEventListener('keydown', esc); res(v); };
  const esc = e => { if (e.key === 'Escape') end(false); };
  d.querySelector('.no').onclick = () => end(false);
  d.querySelector('.yes').onclick = () => end(true);
  d.onclick = e => { if (e.target === d) end(false); };
  document.addEventListener('keydown', esc);
  document.body.append(d);
  d.querySelector(no ? '.no' : '.yes').focus();
});

/* ---------- confronto tra quello che si sente e la risposta ---------- */
const Speech = {
  norm: s => String(s).replace(/<[^>]+>/g, ' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/['’`]/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(),
  IT: ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'],
  EN: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
  TENS: [['vent', 20], ['trent', 30], ['quarant', 40], ['cinquant', 50], ['sessant', 60], ['settant', 70], ['ottant', 80], ['novant', 90]],
  word(w) {
    if (w === 'un' || w === 'una') return 1;
    const i = this.IT.indexOf(w); if (i >= 0) return i;
    if (w === 'cento') return 100;
    for (const [st, v] of this.TENS) if (w.startsWith(st)) {
      let r = w.slice(st.length);
      if (r === 'i' || r === 'a') return v;
      if (r[0] === 'i' || r[0] === 'a') r = r.slice(1);
      if (r === 'un') return v + 1;
      const u = this.IT.indexOf(r); if (u > 0 && u < 10) return v + u;
    }
    if (w.startsWith('cento') && w.length > 5) { const r = this.word(w.slice(5)); if (r != null) return 100 + r; }
    const e = this.EN.indexOf(w); if (e >= 0) return e;
    return null;
  },
  /* "ventitré", "23", "fa 23" → 23 */
  num(s) {
    const t = this.norm(s);
    const d = t.match(/\d+/); if (d) return +d[0];
    for (const w of t.split(' ')) { const v = this.word(w); if (v != null) return v; }
    return null;
  },
  sim(a, b) {
    if (a === b) return 1;
    const m = a.length, n = b.length; if (!m || !n) return 0;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return 1 - prev[n] / Math.max(m, n);
  },
  has: (a, t) => (' ' + a + ' ').includes(' ' + t + ' '),
  /* quanto somiglia la frase sentita (più ipotesi) a una delle risposte giuste: 0..1 */
  score(heard, targets) {
    let best = 0;
    for (const h of heard) {
      const a = this.norm(h);
      for (const t0 of [].concat(targets)) {
        const t = this.norm(t0);
        if (!t) continue;
        if (this.has(a, t)) return 1;
        const na = this.num(a), nt = this.num(t);
        if (na != null && na === nt && /^\d+$|^[a-z]+$/.test(t)) return 1;
        best = Math.max(best, this.sim(a, t));
      }
    }
    return best;
  },
};

/* ---------- costruttori di domande ---------- */
const Q = {
  choice: (q, options, answer, x = {}) => Object.assign({ type: 'choice', q, options, answer }, x),
  num: (q, answer, x = {}) => Object.assign({ type: 'num', q, answer }, x),
  order: (q, pieces, x = {}) => Object.assign({ type: 'order', q, pieces }, x),
};

/* colori dei regoli (dal bianco = 1 all'arancione = 10) */
const ROD_COL = [null, '#F7F7F2', '#E5484D', '#8BD17C', '#E58FD0', '#FFD23F', '#1E8A47', '#2B2B2B', '#8B5A2B', '#2F5FD0', '#F28C28'];
const ROD_NAME = [null, 'bianco', 'rosso', 'verde chiaro', 'rosa', 'giallo', 'verde scuro', 'nero', 'marrone', 'blu', 'arancione'];

/* ---------- disegni riutilizzabili ---------- */
const V = {
  blank: (w = '') => `<span class="blank">?</span>${w}`,
  emoji: e => `<div class="big-emoji">${e}</div>`,

  clock(h, m) {
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    let nums = '';
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      nums += `<text x="${100 + 72 * Math.cos(a)}" y="${100 + 72 * Math.sin(a) + 7}" text-anchor="middle" font-size="20" font-family="Grandstander, sans-serif" font-weight="800" fill="#1D2B53">${i}</text>`;
    }
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 88 : 84;
      ticks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 92 * Math.sin(a)}" y2="${100 - 92 * Math.cos(a)}" stroke="#1D2B53" stroke-width="${i % 5 ? 1.5 : 3}"/>`;
    }
    return `<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="orologio">
      <circle cx="100" cy="100" r="96" fill="#fff" stroke="#1D2B53" stroke-width="5"/>
      ${ticks}${nums}
      <line x1="100" y1="100" x2="100" y2="52" stroke="#E5484D" stroke-width="9" stroke-linecap="round" transform="rotate(${ha} 100 100)"/>
      <line x1="100" y1="100" x2="100" y2="24" stroke="#2F6FEB" stroke-width="6" stroke-linecap="round" transform="rotate(${ma} 100 100)"/>
      <circle cx="100" cy="100" r="7" fill="#1D2B53"/></svg>`;
  },

  blocks(tens, units) {
    const ten = `<div class="ten">${'<i></i>'.repeat(10)}</div>`;
    return `<div class="blocks">${ten.repeat(tens)}<div class="units">${'<span class="unit"><i></i></span>'.repeat(units)}</div>
      <div class="lab">🟧 decina = 10 · 🟦 unità = 1</div></div>`;
  },

  column(a, b, op) {
    const d = n => [Math.floor(n / 10) || '', n % 10];
    const [a1, a0] = d(a), [b1, b0] = d(b);
    return `<div class="colop"><span></span><span class="hd">da</span><span class="hd">u</span>
      <span></span><span>${a1}</span><span>${a0}</span>
      <span>${op}</span><span>${b1}</span><span>${b0}</span>
      <span class="ln"></span><span></span><span class="q">?</span><span class="q">?</span></div>`;
  },

  money(list) {
    return `<div class="money">${list.map(v => v <= 2
      ? `<span class="coin e${v}">${v}€</span>`
      : `<span class="note n${v}">${v} €</span>`).join('')}</div>`;
  },

  shape(name, color = '#2F6FEB') {
    const st = `fill="${color}" stroke="#1D2B53" stroke-width="5" stroke-linejoin="round"`;
    const s = {
      quadrato: `<rect x="45" y="25" width="110" height="110" ${st}/>`,
      rettangolo: `<rect x="15" y="40" width="170" height="85" ${st}/>`,
      triangolo: `<polygon points="100,18 180,140 20,140" ${st}/>`,
      cerchio: `<circle cx="100" cy="80" r="62" ${st}/>`,
      rombo: `<polygon points="100,10 165,80 100,150 35,80" ${st}/>`,
    }[name];
    return `<svg viewBox="0 0 200 160" width="200" height="160" role="img" aria-label="figura">${s}</svg>`;
  },

  line(kind) {
    const st = 'fill="none" stroke="#1D2B53" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
    const p = {
      retta: `<line x1="20" y1="110" x2="200" y2="40" ${st}/>`,
      curva: `<path d="M15 90 C 60 10, 100 160, 140 70 S 200 60, 210 100" ${st}/>`,
      spezzata: `<polyline points="15,110 55,40 95,110 135,40 175,110 210,50" ${st}/>`,
      mista: `<path d="M15 110 L 70 40 L 110 100 C 140 150, 180 10, 210 70" ${st}/>`,
      aperta: `<path d="M40 120 C 0 60, 60 10, 110 40 S 200 30, 190 100 S 120 140, 100 110" ${st}/>`,
      chiusa: `<path d="M110 20 C 170 15, 215 70, 180 115 S 70 150, 40 110 S 50 25, 110 20 Z" ${st}/>`,
    }[kind];
    return `<svg viewBox="0 0 225 150" width="225" height="150" role="img" aria-label="linea">${p}</svg>`;
  },

  region(inside) {
    const pos = inside ? [110, 75] : U.pick([[18, 22], [205, 130], [205, 20], [20, 135]]);
    return `<svg viewBox="0 0 225 150" width="225" height="150" role="img" aria-label="linea chiusa con un punto">
      <path d="M110 20 C 170 15, 200 60, 180 105 S 70 140, 45 105 S 50 25, 110 20 Z" fill="#E4EDFE" stroke="#1D2B53" stroke-width="5"/>
      <circle cx="${pos[0]}" cy="${pos[1]}" r="11" fill="#E5484D" stroke="#1D2B53" stroke-width="3"/></svg>`;
  },

  /* regoli colorati */
  rod(v, extra = '') {
    return `<span class="rod${extra}" style="--v:${v};--rc:${ROD_COL[v]}" aria-label="regolo ${ROD_NAME[v]}, vale ${v}"></span>`;
  },

  /* abaco: valori [h, da, u] oppure [da, u] */
  abaco(vals, interactive = false) {
    const labs = vals.length === 3 ? ['h', 'da', 'u'] : ['da', 'u'];
    return `<div class="abaco">${vals.map((n, i) => `<div class="spike s-${labs[i]}">
        <div class="beads">${'<i></i>'.repeat(n)}</div><div class="stick"></div>
        <b>${labs[i]}</b>${interactive ? `<div class="pm"><button data-d="-1" aria-label="togli">−</button><button data-d="1" aria-label="aggiungi">+</button></div>` : ''}</div>`).join('')}</div>`;
  },

  /* linea dei numeri con i salti */
  numline(start, jump, lo = 0, hi = 20) {
    const W = 640, x0 = 22, step = (W - 44) / (hi - lo), X = n => x0 + (n - lo) * step;
    let s = `<svg class="numline" viewBox="0 0 ${W} 130" role="img" aria-label="linea dei numeri">`;
    s += `<line x1="8" y1="92" x2="${W - 8}" y2="92" stroke="#1D2B53" stroke-width="3"/>`;
    for (let n = lo; n <= hi; n++) {
      const big = n % 5 === 0;
      s += `<line x1="${X(n)}" y1="${big ? 82 : 86}" x2="${X(n)}" y2="${big ? 102 : 98}" stroke="#1D2B53" stroke-width="${big ? 3 : 2}"/>`;
      s += `<text x="${X(n)}" y="124" text-anchor="middle" font-size="${big ? 19 : 16}" font-weight="${big ? 800 : 400}" fill="#1D2B53" font-family="Andika, sans-serif">${n}</text>`;
    }
    const dir = Math.sign(jump), hops = Math.abs(jump);
    const col = dir > 0 ? '#30A46C' : '#E5484D';
    const single = hops > 6;
    const segs = single ? [[start, start + jump]] : Array.from({ length: hops }, (_, i) => [start + i * dir, start + (i + 1) * dir]);
    segs.forEach(([a, b]) => {
      const xa = X(a), xb = X(b), h = single ? 70 : 34;
      s += `<path d="M${xa} 86 Q ${(xa + xb) / 2} ${86 - h} ${xb} 86" fill="none" stroke="${col}" stroke-width="3.5" marker-end="url(#ah${dir > 0 ? 'p' : 'm'})"/>`;
    });
    if (single) s += `<text x="${(X(start) + X(start + jump)) / 2}" y="34" text-anchor="middle" font-size="24" font-weight="800" fill="${col}" font-family="Grandstander, sans-serif">${dir > 0 ? '+' : '−'}${hops}</text>`;
    s += `<circle cx="${X(start)}" cy="92" r="9" fill="#FFC83D" stroke="#1D2B53" stroke-width="3"/>`;
    s += `<defs><marker id="ah${dir > 0 ? 'p' : 'm'}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${col}"/></marker></defs>`;
    return s + '</svg>';
  },

  groups(n, per, e) {
    return `<div class="groups">${Array.from({ length: n }, () => `<div class="g">${e.repeat(per)}</div>`).join('')}</div>`;
  },
};

/* ---------- classi, materie e argomenti ---------- */
/* ogni file di contenuti registra le sue materie con subject({...}); grade dice la classe (2 se manca) */
const GRADES = [
  { n: 1, name: 'Prima', long: 'Prima elementare' },
  { n: 2, name: 'Seconda', long: 'Seconda elementare' },
  { n: 3, name: 'Terza', long: 'Terza elementare' },
  { n: 4, name: 'Quarta', long: 'Quarta elementare' },
  { n: 5, name: 'Quinta', long: 'Quinta elementare' },
];
const ALL_SUBJECTS = [];
function subject(def) { def.grade = def.grade || 2; ALL_SUBJECTS.push(def); return def; }
const Grades = {
  subjects: n => ALL_SUBJECTS.filter(s => s.grade === n),
  ready: n => ALL_SUBJECTS.some(s => s.grade === n),
  get cur() { const g = Store.d.grade; return this.ready(g) ? g : 2; },
  info: n => GRADES.find(g => g.n === n),
};

/* ---------- versione completa: classi da sbloccare ----------
   Licenza.attiva è false nel sito e nell'APK di prova: tutto è aperto.
   Nella versione del Play Store diventa true: gratis il primo argomento di ogni materia,
   il resto si sblocca comprando la classe (acquisto gestito dall'app Android). */
const Licenza = {
  attiva: /[?&]prova-vendita\b/.test(location.search) || !!(window.AndroidApp && AndroidApp.billingAvailable && AndroidApp.billingAvailable()),
  owned(g) { return !this.attiva || !!Store.d.owned[g]; },
  open(s, t) { return this.owned(s.grade) || s.topics.indexOf(t) === 0; },
};

/* aiuti per scrivere i contenuti */
const C = {
  /* parola da completare: {e, w:'_sa', a:'ca', o?:[...], x?} */
  fill(items, pool, explain, n = 10) {
    return () => U.sample(items, Math.min(n, items.length)).map(it => {
      const word = it.w.replace('_', it.a);
      const parts = it.w.split('_');
      return Q.choice('Completa la parola', U.opts(it.a, it.o || pool, it.k || 3), it.a, {
        visual: `${V.emoji(it.e)}<div class="word">${U.esc(parts[0])}<span class="blank">?</span>${U.esc(parts[1] || '')}</div>`,
        say: 'Completa la parola: ' + word,
        explain: it.x || explain,
        cols: 3,
      });
    });
  },

  /* frase con buco: {s:'Il cane _ bianco.', a:'è', o:['è','e'], e?, x?} */
  gap(question, items, opts = {}) {
    const n = opts.n || 10;
    return () => U.sample(items, Math.min(n, items.length)).map(it => {
      const [pre, post] = it.s.split('_');
      const options = it.o || opts.options;
      const apo = String(it.a).endsWith("'");
      return Q.choice(question, U.shuffle(options), it.a, {
        visual: `${it.e ? `<div class="mid-emoji">${it.e}</div>` : ''}<div class="sentence">${U.esc(pre)}<span class="blank">?</span>${U.esc(post || '')}</div>`,
        say: opts.sayFull ? it.s.replace('_', it.a) : question + '. ' + it.s.replace('_', ' ... '),
        explain: it.x || (opts.explain && opts.explain(it)),
        cols: Math.min(options.length, 3),
        apo,
      });
    });
  },

  /* classifica in gruppi: groups [{id, t, e}], items [{t, e, g, x?}] */
  sort(question, groups, items, n = 10, extra = {}) {
    return () => U.sample(items, Math.min(n, items.length)).map(it => Q.choice(question,
      groups.map(g => ({ value: g.id, label: `<span class="be">${g.e}</span><span class="bt">${g.t}</span>`, text: g.t })),
      it.g, Object.assign({
        visual: `${it.e ? `<div class="big-emoji">${it.e}</div>` : ''}${it.t ? `<div class="word">${U.esc(it.t)}</div>` : ''}`,
        say: question + ' ' + (it.t || it.s || ''),
        style: 'buckets',
        cols: groups.length === 3 ? 3 : 2,
        explain: it.x,
      }, extra)));
  },

  /* scegli una parola nella frase */
  pickWord(question, items, n = 10) {
    return () => U.sample(items, Math.min(n, items.length)).map(([s, a]) => {
      const words = s.replace(/[.,!?]/g, '').split(' ');
      return Q.choice(question, [...new Set(words)], a, {
        visual: `<div class="sentence">${U.esc(s)}</div>`,
        say: question + ' ' + s,
        cols: 3, style: 'words',
      });
    });
  },

  /* domande pronte [testo, risposta, [opzioni], emoji?, spiegazione?] */
  list(items, n = 10, extra = {}) {
    return () => U.sample(items, Math.min(n, items.length)).map(([q, a, o, e, x]) =>
      Q.choice(q, U.shuffle(o), a, Object.assign({ visual: e ? V.emoji(e) : '', explain: x, cols: o.length === 3 ? 3 : 2 }, extra)));
  },

  /* metti in ordine: items = array di sequenze */
  sequences(question, seqs, n = 6, join = ' ') {
    return () => U.sample(seqs, Math.min(n, seqs.length)).map(s => Q.order(question, s, { join }));
  },
};
