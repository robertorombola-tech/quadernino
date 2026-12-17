'use strict';
/* =========================================================
   Quadernino — schermate e navigazione
   ========================================================= */

const AVATARS = ['🦊', '🐼', '🐯', '🐸', '🦄', '🐵', '🐧', '🐙', '🦁', '🐨', '🐰', '🐲'];
const STICKERS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦉',
  '🦋', '🐞', '🐢', '🐍', '🐙', '🦀', '🐠', '🐬', '🐳', '🦈', '🐊', '🦒', '🐘', '🦘', '🦓', '🦔', '🦕', '🦖', '🐉', '🦄',
  '🌈', '🚀', '🏰', '🎪', '🎠', '🪁', '🎸', '🏆', '👑', '💎'];
const STARS_PER_STICKER = 3;
const CHEERS = ['Bravo!', 'Esatto!', 'Super!', 'Grande!', 'Perfetto!', 'Giusto!', 'Evviva!', 'Bene così!'];

/* giochi raccolti nella Sala giochi, per classe: [materia, argomento, n° gioco] */
const HALLS = {};
HALLS[2] = [
  ['matematica', 'orologio', 1],
  ['italiano', 'caratteri', 7],
  ['italiano', 'caratteri', 4],
  ['logica', 'matrici', 0],
  ['logica', 'sudoku', 0],
  ['logica', 'gira', 0],
  ['logica', 'bilance', 1],
  ['arte', 'puntini', 0],
  ['italiano', 'avoce', 0],
  ['arte', 'puntini', 1],
  ['inglese', 'animals', 3],
  ['coding', 'dettati', 0],
  ['arte', 'cornicette', 0],
  ['coding', 'pixel', 0],
  ['arte', 'lavagna', 0],
  ['matematica', 'regoli', 1],
  ['matematica', 'tabelline', 2],
  ['matematica', 'addizioni', 1],
  ['italiano', 'sillabe', 0],
  ['italiano', 'aggettivi', 1],
  ['matematica', 'tabelline', 3],
  ['inglese', 'animals', 2],
  ['geografia', 'percorsi', 0],
  ['matematica', 'orologio', 0],
  ['inglese', 'colours', 1],
  ['scienze', 'differenziata', 1],
];

const CONTATTO = 'info@rombie.it';
const ICON_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

const subjects = () => Grades.subjects(Grades.cur);
const findS = id => subjects().find(s => s.id === id);
const findT = (s, id) => s && s.topics.find(t => t.id === id);
/* le stelle della seconda hanno le chiavi di sempre; le altre classi hanno il numero davanti */
const key = (s, t, g) => `${s.grade === 2 ? '' : s.grade + ':'}${s.id}/${t.id}/${g}`;
const gradeStars = n => Grades.subjects(n).reduce((a, s) => a + subjectStars(s), 0);
const topicStars = (s, t) => t.games.reduce((a, g, i) => a + Store.stars(key(s, t, i)), 0);
const subjectStars = s => s.topics.reduce((a, t) => a + topicStars(s, t), 0);
const subjectMax = s => s.topics.reduce((a, t) => a + t.games.length * 3, 0);

function starsHTML(n, max = 3) {
  let h = '<span class="stars" aria-label="' + n + ' stelle su ' + max + '">';
  for (let i = 0; i < max; i++) h += `<span class="${i < n ? 'on' : 'off'}">★</span>`;
  return h + '</span>';
}

/* ---------- impostazioni: scelta della voce e velocità ---------- */
function voicePanel() {
  const S = Store.d.settings;
  const LANGS = [
    ['it-IT', '🇮🇹 Voce italiana', 'Ciao! Sono la voce del tuo quaderno. Quanto fa tre per quattro?'],
    ['en-GB', '🇬🇧 Voce inglese', 'Hello! The cat is under the table.'],
  ];
  const p = U.h(`<section class="panel"><h2>🗣️ La voce</h2>
    <div class="vsel"></div>
    <div class="toggle vrow"><span>Velocità<small>Più lenta aiuta a capire bene le parole</small></span>
      <div class="seg">${[[.85, '🐢 Lenta'], [1, 'Normale'], [1.12, '🐇 Veloce']].map(([v, t]) => `<button class="tool" data-rate="${v}" aria-pressed="${(S.rate || 1) === v}">${t}</button>`).join('')}</div></div>
    <p class="vnote">Per una voce più naturale:
      <b>Android</b>: installa «Servizi di sintesi vocale di Google» e in Impostazioni › Accessibilità › Sintesi vocale scarica la voce italiana.
      <b>iPhone e iPad</b>: Impostazioni › Accessibilità › Contenuti letti › Voci › Italiano: scarica una voce «Migliorata» o «Premium».
      <b>Computer</b>: con Microsoft Edge ci sono le voci «Natural», le più realistiche.</p></section>`);
  const fill = () => {
    const box = p.querySelector('.vsel');
    box.innerHTML = '';
    LANGS.forEach(([lang, title, sample]) => {
      const list = Voice.list(lang);
      const k = Voice.key(lang);
      const row = U.h(`<div class="toggle vrow"><span>${title}<small>${list.length ? list.length + ' voci su questo dispositivo' : 'Nessuna voce trovata per questa lingua'}</small></span>
        <div class="vctl"><select aria-label="${title}"><option value="">✨ Automatica (la migliore)</option></select><button class="btn">▶ Prova</button></div></div>`);
      const sel = row.querySelector('select');
      list.forEach(v => { const o = document.createElement('option'); o.value = v.name; o.textContent = v.label; sel.append(o); });
      sel.value = list.some(v => v.name === S[k]) ? S[k] : '';
      sel.onchange = () => { S[k] = sel.value; Store.save(); Voice.speak(sample, lang); };
      row.querySelector('.btn').onclick = () => Voice.speak(sample, lang);
      box.append(row);
    });
  };
  fill();
  Voice.onchange = () => { if (p.isConnected) fill(); };
  if (Voice.native && !Voice.list('it-IT').length) setTimeout(() => { if (p.isConnected) fill(); }, 1200);
  p.querySelectorAll('[data-rate]').forEach(b => {
    b.onclick = () => {
      S.rate = +b.dataset.rate; Store.save();
      p.querySelectorAll('[data-rate]').forEach(x => x.setAttribute('aria-pressed', x === b));
      Voice.speak('Così va bene?', 'it-IT');
    };
  });
  return p;
}

function setColor(c, soft) {
  document.documentElement.style.setProperty('--c', c || '#2F6FEB');
  document.documentElement.style.setProperty('--c-soft', soft || '#E4EDFE');
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = c || '#2F6FEB';
}

function applySettings() {
  document.body.classList.toggle('upper', !!Store.d.settings.upper);
}

const App = {
  cleanup: null,
  prevHash: '',
  curHash: '',

  init() {
    Store.load();
    Voice.init();
    applySettings();
    window.addEventListener('hashchange', () => this.route());
    document.addEventListener('pointerdown', () => Sound.init(), { once: true });
    this.route();
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  },

  /* torna indietro senza riempire la cronologia */
  back(target) {
    if (this.prevHash === target) history.back();
    else location.hash = target;
  },

  route() {
    if (this.cleanup) { this.cleanup(); this.cleanup = null; }
    Voice.stop();
    this.prevHash = this.curHash;
    this.curHash = location.hash || '#/';
    const app = $('#app');
    app.innerHTML = '';
    window.scrollTo(0, 0);
    document.querySelectorAll('.cheer, .confetti').forEach(e => e.remove());
    if (!Store.d.name) return Screens.welcome(app);
    const [s, a, b, c] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    switch (s) {
      case 's': return Screens.subject(app, a);
      case 't': return Screens.topic(app, a, b);
      case 'play': return Screens.play(app, a, b, +c);
      case 'giochi': return Screens.hall(app);
      case 'album': return Screens.album(app);
      case 'impostazioni': return Screens.settings(app);
      case 'classi': return Screens.grades(app);
      case 'genitori': return a === 'suggerisci' ? Screens.suggest(app, b, c) : Screens.parents(app);
      case 'sblocca': return Screens.unlock(app);
      default: return Screens.home(app);
    }
  },
};

function bar(title, backTo, extra = '') {
  const el = U.h(`<header class="bar">
      ${backTo ? `<button class="iconbtn" aria-label="Indietro">${ICON_BACK}</button>` : ''}
      <h1>${title}</h1>${extra}</header>`);
  if (backTo) el.querySelector('.iconbtn').onclick = () => App.back(backTo);
  return el;
}

function cheer() {
  const c = U.h(`<div class="cheer">${U.pick(CHEERS)}</div>`);
  document.body.append(c);
  setTimeout(() => c.remove(), 950);
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = U.h('<div class="confetti" aria-hidden="true"></div>');
  const cols = ['#E5484D', '#2F6FEB', '#30A46C', '#FFC83D', '#8E4EC6', '#0EA5B7', '#F97316'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = U.pick(cols);
    p.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
    p.style.animationDelay = (Math.random() * .6) + 's';
    box.append(p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 4500);
}

const Screens = {
  /* ---------- primo avvio ---------- */
  welcome(app) {
    setColor('#2F6FEB');
    let avatar = Store.d.avatar || AVATARS[0];
    const el = U.h(`<div class="welcome">
      <div class="logo" aria-hidden="true">📒</div>
      <h1>Quadernino</h1>
      <p class="hello">Il quaderno magico della scuola elementare.</p>
      <div class="panel" style="margin-top:26px">
        <h2>Come ti chiami?</h2>
        <input class="field-name" maxlength="16" autocomplete="off" placeholder="Il tuo nome" aria-label="Il tuo nome">
        <h2>Scegli il tuo amico</h2>
        <div class="avatars">${AVATARS.map(a => `<button aria-pressed="${a === avatar}" aria-label="${a}">${a}</button>`).join('')}</div>
        <button class="btn main big">Iniziamo!</button>
      </div></div>`);
    const input = el.querySelector('input');
    input.value = Store.d.name || '';
    el.querySelectorAll('.avatars button').forEach(b => b.onclick = () => {
      avatar = b.textContent;
      el.querySelectorAll('.avatars button').forEach(x => x.setAttribute('aria-pressed', x === b));
      Sound.play('tap');
    });
    el.querySelector('.btn').onclick = () => {
      const n = input.value.trim();
      if (!n) { input.classList.add('shake'); input.focus(); setTimeout(() => input.classList.remove('shake'), 400); return; }
      Store.d.name = n.charAt(0).toUpperCase() + n.slice(1);
      Store.d.avatar = avatar;
      Store.save();
      Sound.play('win');
      location.hash = '#/';
      App.route();
    };
    app.append(el);
  },

  /* ---------- casa: gli scaffali dei quaderni ---------- */
  home(app) {
    setColor('#2F6FEB');
    const tot = Store.total();
    const head = U.h(`<header class="bar">
        <div class="avatar" aria-hidden="true">${Store.d.avatar}</div>
        <h1>Ciao, ${U.esc(Store.d.name)}!<span class="sub">Cosa impariamo oggi?</span></h1>
        <a class="starpill" href="#/album" aria-label="${tot} stelle, apri l'album"><span class="s">★</span>${tot}</a>
        <a class="iconbtn" href="#/impostazioni" aria-label="Impostazioni">⚙️</a>
      </header>`);
    const g = Grades.info(Grades.cur);
    const chip = U.h(`<a class="gradechip" href="#/classi" aria-label="Classe: ${g.long}. Cambia classe">
        <span class="gn">${g.n}ª</span>${g.long}<span class="chg">Cambia</span></a>`);
    const shelf = U.h('<nav class="shelf" aria-label="Materie"></nav>');
    subjects().forEach(s => {
      shelf.append(U.h(`<a class="nb" href="#/s/${s.id}" style="--c:${s.color}">
        <span class="label"><span class="e">${s.emoji}</span><span class="n">${s.name}</span>
        <span class="p"><b>★</b> ${subjectStars(s)} / ${subjectMax(s)}</span></span></a>`));
    });
    const hall = (HALLS[Grades.cur] || []).length;
    const acts = U.h(`<div class="wide-actions">
        ${hall ? '<a class="btn" href="#/giochi"><span class="e">🎮</span>Sala giochi</a>' : ''}
        <a class="btn" href="#/album"><span class="e">🏆</span>Album</a></div>`);
    app.append(head, chip, shelf, acts);
  },

  /* ---------- materia: elenco argomenti ---------- */
  subject(app, sid) {
    const s = findS(sid);
    if (!s) { location.hash = '#/'; return; }
    setColor(s.color, s.soft);
    app.append(bar('', '#/'));
    app.querySelector('.bar h1').remove();
    const h = U.h(`<div class="subject-head"><div class="label"><span class="e">${s.emoji}</span><h1>${s.name}</h1></div></div>`);
    app.querySelector('.bar').append(h);
    h.style.margin = '0';
    h.style.flex = '1';
    const rows = U.h('<div class="rows"></div>');
    s.topics.forEach(t => {
      const st = topicStars(s, t), max = t.games.length * 3;
      if (!Licenza.open(s, t)) {
        rows.append(U.h(`<a class="row locked" href="#/sblocca">
          <span class="ic" aria-hidden="true">${t.icon}</span>
          <span class="t">${t.title}<small>Nella versione completa</small></span>
          <span class="lock" aria-label="bloccato">🔒</span></a>`));
        return;
      }
      rows.append(U.h(`<a class="row" href="#/t/${s.id}/${t.id}">
        <span class="ic" aria-hidden="true">${t.icon}</span>
        <span class="t">${t.title}<small>${t.games.length} ${t.games.length === 1 ? 'gioco' : 'giochi'} · ★ ${st}/${max}</small></span>
        ${starsHTML(Math.round(st / max * 3))}</a>`));
    });
    app.append(rows);
  },

  /* ---------- argomento: impara + giochi ---------- */
  topic(app, sid, tid) {
    const s = findS(sid), t = findT(s, tid);
    if (!t) { location.hash = '#/'; return; }
    if (!Licenza.open(s, t)) { location.replace('#/sblocca'); return; }
    setColor(s.color, s.soft);
    app.append(bar(`<span aria-hidden="true">${t.icon}</span> ${t.title}`, `#/s/${s.id}`));
    const grid = U.h('<div class="topic-grid"></div>');
    const learn = U.h(`<article class="page"><h2>Impara <button class="speak" aria-label="Leggi ad alta voce">🔊</button></h2><div class="learn-body">${t.learn}</div></article>`);
    learn.querySelector('h2 .speak').onclick = () => {
      const body = learn.querySelector('.learn-body').cloneNode(true);
      body.querySelectorAll('.pita, .vocab').forEach(x => x.remove());
      Voice.speak(body.innerText.replace(/\s*-\s*/g, ' - '), 'it-IT');
    };
    learn.addEventListener('click', e => {
      const b = e.target.closest('[data-say]');
      if (b) { Voice.speak(b.dataset.say, b.dataset.lang || 'it-IT'); Sound.play('tap'); }
    });
    if (t.onLearn) t.onLearn(learn);
    const games = U.h('<section class="games"><h2>Gioca</h2></section>');
    t.games.forEach((g, i) => {
      games.append(U.h(`<a class="game-btn" href="#/play/${s.id}/${t.id}/${i}">
        <span class="e" aria-hidden="true">${g.icon || '🎯'}</span><span class="t">${g.name}</span>${starsHTML(Store.stars(key(s, t, i)))}</a>`));
    });
    games.append(U.h(`<a class="suggest-link" href="#/genitori/suggerisci/${s.id}/${t.id}">💡 Manca qualcosa? Suggeriscilo</a>`));
    grid.append(learn, games);
    app.append(grid);
  },

  /* ---------- partita ---------- */
  play(app, sid, tid, gi) {
    const s = findS(sid), t = findT(s, tid), g = t && t.games[gi];
    if (!g) { location.hash = '#/'; return; }
    if (!Licenza.open(s, t)) { location.replace('#/sblocca'); return; }
    setColor(s.color, s.soft);
    const topicHash = `#/t/${s.id}/${t.id}`;
    const pb = U.h(`<div class="playbar">
        <button class="iconbtn" aria-label="Esci dal gioco">${ICON_CLOSE}</button>
        <div class="pbar" role="progressbar" aria-label="Avanzamento"><i></i></div></div>`);
    pb.querySelector('.iconbtn').onclick = () => App.back(topicHash);
    const stage = U.h('<div class="stage"></div>');
    app.append(pb, stage);
    const fill = pb.querySelector('.pbar i');

    const start = () => {
      if (App.cleanup) App.cleanup();
      stage.innerHTML = '';
      fill.style.width = '0%';
      const data = g.make();
      const api = {
        progress: f => { fill.style.width = Math.round(f * 100) + '%'; },
        cheer,
        done: (ratio, text) => end(ratio, text),
      };
      App.cleanup = Engines[g.engine || 'quiz'](stage, data, api, g);
    };

    const end = (ratio, text) => {
      const stars = ratio >= .9 ? 3 : ratio >= .65 ? 2 : 1;
      const before = Math.floor(Store.total() / STARS_PER_STICKER);
      const improved = Store.setStars(key(s, t, gi), stars);
      const after = Math.min(STICKERS.length, Math.floor(Store.total() / STARS_PER_STICKER));
      const newSticker = after > Math.min(before, STICKERS.length) ? STICKERS[after - 1] : null;
      const title = stars === 3 ? 'Fantastico!' : stars === 2 ? 'Molto bene!' : 'Ce l\'hai fatta!';
      const msg = stars === 3 ? '' : stars === 2 ? 'Gioca ancora per prendere 3 stelle.' : 'Rileggi la pagina «Impara» e riprova: diventerai bravissimo!';
      stage.innerHTML = '';
      const el = U.h(`<section class="end">
          <h2>${title}</h2>
          <div class="bigstars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}">★</span>`).join('')}</div>
          <p>${text}${msg ? '<br>' + msg : ''}${improved && stars > 0 ? '<br><b>Nuovo record!</b>' : ''}</p>
          ${newSticker ? `<div class="newsticker"><span class="e">${newSticker}</span>Hai vinto un nuovo adesivo per l'album!</div>` : ''}
          <div class="actions">
            <button class="btn main big again">🔁 Gioca ancora</button>
            <button class="btn back">Torna all'argomento</button>
          </div></section>`);
      el.querySelector('.again').onclick = start;
      el.querySelector('.back').onclick = () => App.back(topicHash);
      stage.append(el);
      fill.style.width = '100%';
      Sound.play('win');
      if (newSticker) setTimeout(() => Sound.play('sticker'), 900);
      if (stars === 3) confetti();
      Voice.speak(title + ' ' + (newSticker ? 'Hai vinto un nuovo adesivo!' : ''));
    };

    start();
  },

  /* ---------- sala giochi ---------- */
  hall(app) {
    setColor('#8E4EC6', '#F1E8FB');
    app.append(bar('🎮 Sala giochi', '#/'));
    const rows = U.h('<div class="rows"></div>');
    (HALLS[Grades.cur] || []).forEach(([sid, tid, gi]) => {
      const s = findS(sid), t = findT(s, tid), g = t && t.games[gi];
      if (!g || !Licenza.open(s, t)) return;
      rows.append(U.h(`<a class="row" href="#/play/${sid}/${tid}/${gi}" style="--c:${s.color};--c-soft:${s.soft}">
        <span class="ic" aria-hidden="true">${g.icon || t.icon}</span>
        <span class="t">${g.name}<small>${s.emoji} ${s.name} · ${t.title}</small></span>
        ${starsHTML(Store.stars(key(s, t, gi)))}</a>`));
    });
    app.append(rows);
  },

  /* ---------- album degli adesivi ---------- */
  album(app) {
    setColor('#F5A524', '#FFF3D6');
    const tot = Store.total();
    const have = Math.min(STICKERS.length, Math.floor(tot / STARS_PER_STICKER));
    const toNext = STARS_PER_STICKER - (tot % STARS_PER_STICKER);
    app.append(bar('🏆 Il mio album', '#/'));
    app.append(U.h(`<div class="panel"><h2>Hai ${tot} ${tot === 1 ? 'stella' : 'stelle'} e ${have} ${have === 1 ? 'adesivo' : 'adesivi'}</h2>
      ${have < STICKERS.length ? `<p style="margin:0">Ogni ${STARS_PER_STICKER} stelle vinci un adesivo. Te ne ${toNext === 1 ? 'manca' : 'mancano'} <b>${toNext}</b> per il prossimo!</p>
      <div class="meter"><i style="width:${((tot % STARS_PER_STICKER) / STARS_PER_STICKER) * 100}%"></i></div>` : '<p>Hai completato l\'album. Sei un campione!</p>'}</div>`));
    const grid = U.h('<div class="stickers"></div>');
    STICKERS.forEach((e, i) => grid.append(U.h(i < have
      ? `<button class="sticker" aria-label="adesivo ${e}">${e}</button>`
      : `<div class="sticker locked" aria-label="adesivo da scoprire">?</div>`)));
    grid.addEventListener('click', e => {
      const b = e.target.closest('button.sticker');
      if (b) { Sound.play('pop'); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(10deg)' }, { transform: 'scale(1)' }], 400); }
    });
    app.append(grid);
  },

  /* ---------- impostazioni e area genitori ---------- */
  /* (il pannello della voce è in voicePanel, qui sotto) */
  settings(app) {
    setColor('#2F6FEB');
    app.append(bar('⚙️ Impostazioni', '#/'));
    const S = Store.d.settings;
    const tog = (k, t, sub) => `<div class="toggle"><span>${t}<small>${sub}</small></span><button class="switch" role="switch" aria-checked="${!!S[k]}" data-k="${k}" aria-label="${t}"></button></div>`;
    const p1 = U.h(`<section class="panel"><h2>Per giocare</h2>
      ${tog('read', '🔊 Leggi le domande', 'La voce legge ogni domanda ad alta voce')}
      ${tog('sound', '🎵 Suoni', 'Suoni per le risposte giuste e sbagliate')}
      ${tog('upper', '🔠 TUTTO MAIUSCOLO', 'Per chi legge meglio lo stampato maiuscolo')}
      ${Mic.ok ? tog('mic', '🎤 Rispondi a voce', 'Il bambino può dire la risposta al microfono')
        : '<p style="font-size:16px;opacity:.75;margin:10px 0 0">🎤 Su questo browser le risposte a voce non sono disponibili (servono Chrome, Edge o Safari e l\'app aperta da un indirizzo https). Nei giochi «a voce» un grande potrà confermare con un tasto.</p>'}</section>`);
    p1.querySelectorAll('.switch').forEach(b => b.onclick = () => {
      S[b.dataset.k] = !S[b.dataset.k];
      b.setAttribute('aria-checked', S[b.dataset.k]);
      Store.save(); applySettings(); Sound.play('tap');
    });
    const p2 = U.h(`<section class="panel"><h2>Il mio profilo</h2>
      <div class="toggle"><span>${Store.d.avatar} ${U.esc(Store.d.name)}<small>Nome e amico scelti all'inizio</small></span><button class="btn">Cambia</button></div></section>`);
    p2.querySelector('.btn').onclick = () => { Store.d.name = ''; Store.save(); App.route(); };
    const p3 = U.h(`<section class="panel"><h2>Per i grandi</h2>
      <div class="toggle"><span>👪 Area genitori<small>Progressi, classi e azzeramento delle stelle</small></span><a class="btn" href="#/genitori">Apri</a></div>
      ${Voice.ok ? '' : '<p style="font-size:16px;opacity:.75;margin:10px 0 0">Questo dispositivo non ha la sintesi vocale: le domande non verranno lette.</p>'}</section>`);
    app.append(p1, voicePanel(), p2, p3);
  },

  /* ---------- scelta della classe ---------- */
  grades(app) {
    setColor('#2F6FEB');
    app.append(bar('📒 In che classe sei?', '#/'));
    const list = U.h('<div class="grades"></div>');
    GRADES.forEach(g => {
      const ready = Grades.ready(g.n), cur = g.n === Grades.cur;
      const el = U.h(`<button class="grade${cur ? ' cur' : ''}" ${ready ? '' : 'disabled'}>
          <span class="gn">${g.n}ª</span><span class="t">${g.long}
          <small>${!ready ? 'In arrivo' : cur ? 'La tua classe' : Licenza.owned(g.n) ? 'Pronta' : 'Da provare gratis'}</small></span>
          ${ready ? `<span class="st">★ ${gradeStars(g.n)}</span>` : '<span class="soon" aria-hidden="true">⏳</span>'}</button>`);
      if (ready) el.onclick = () => { Store.d.grade = g.n; Store.save(); Sound.play('tap'); location.hash = '#/'; };
      list.append(el);
    });
    app.append(list);
  },

  /* ---------- versione completa (per il bambino) ---------- */
  unlock(app) {
    setColor('#F5A524', '#FFF3D6');
    app.append(bar('', '#/'));
    app.append(U.h(`<section class="panel unlockbox">
        <div class="big-emoji" aria-hidden="true">🔒</div>
        <h2>Questa parte è nella versione completa</h2>
        <p>Hai già provato un argomento di ogni materia. Per aprire tutto il quaderno della ${Grades.info(Grades.cur).name.toLowerCase()}, chiedi aiuto a un grande.</p>
        <div class="actions"><a class="btn main big" href="#/genitori">👪 Chiama un grande</a><a class="btn" href="#/">Torna ai quaderni</a></div>
      </section>`));
    if (Store.d.settings.read) Voice.speak('Questa parte è nella versione completa. Chiedi aiuto a un grande.');
  },

  /* ---------- area genitori, con domanda per adulti ---------- */
  parents(app) {
    setColor('#2F6FEB');
    app.append(bar('👪 Area genitori', '#/'));
    if (!Gate.open()) { Gate.ask(app, () => App.route()); return; }
    const g = Grades.cur, gi = Grades.info(g);

    const pg = U.h(`<section class="panel"><h2>Le classi</h2><div class="pgrades"></div>
      ${Licenza.attiva ? '<p class="small">Ogni classe si può provare gratis: è aperto il primo argomento di ogni materia. L\'acquisto vale per sempre su questo account Google.</p><button class="btn restore">Ripristina gli acquisti</button>' : ''}</section>`);
    GRADES.forEach(x => {
      const ready = Grades.ready(x.n), owned = Licenza.owned(x.n);
      const row = U.h(`<div class="toggle"><span>${x.n}ª ${x.long}<small>${!ready ? 'In arrivo' : owned ? 'Tutta aperta' : 'In prova: un argomento per materia'}</small></span>
        ${ready && !owned ? `<button class="btn main buy">Sblocca la ${x.name.toLowerCase()}</button>` : ''}</div>`);
      const b = row.querySelector('.buy');
      if (b) b.onclick = () => Shop.buy(x.n);
      pg.querySelector('.pgrades').append(row);
    });
    const r = pg.querySelector('.restore');
    if (r) r.onclick = () => Shop.restore();

    const pp = U.h(`<section class="panel"><h2>I progressi della ${gi.name.toLowerCase()}</h2>
      ${subjects().map(s => {
        const pct = Math.round(subjectStars(s) / subjectMax(s) * 100);
        return `<div class="subj-prog"><span aria-hidden="true">${s.emoji}</span><span>${s.name}<div class="bar2"><i style="width:${pct}%;background:${s.color}"></i></div></span><span>${pct}%</span></div>`;
      }).join('')}
      <p class="small">I progressi restano salvati solo su questo dispositivo.</p>
      <button class="btn reset">🗑️ Azzera tutte le stelle</button></section>`);
    pp.querySelector('.reset').onclick = () => {
      Ask('Vuoi davvero cancellare tutte le stelle e gli adesivi? Non si può annullare.', 'Sì, cancella', 'No')
        .then(y => { if (y) { Store.reset(); App.route(); } });
    };

    const ps = U.h(`<section class="panel"><h2>💡 Suggerisci</h2>
      <p class="small">Manca un esercizio, un argomento, una materia? Hai trovato un errore? Scrivicelo: Quadernino cresce con i vostri suggerimenti.</p>
      <a class="btn main" href="#/genitori/suggerisci">✍️ Scrivi un suggerimento</a></section>`);
    const pi = U.h(`<section class="panel"><h2>Chi siamo</h2>
      <p class="small">Quadernino è un'app di <b>rombie</b>. Niente pubblicità e nessun dato raccolto: nomi, stelle e progressi restano su questo dispositivo.</p>
      <p class="small">Per qualsiasi cosa: <a href="mailto:${CONTATTO}">${CONTATTO}</a></p></section>`);
    app.append(pg, ps, pp, pi);
  },

  /* ---------- suggerimenti degli utenti: si spediscono per email ---------- */
  suggest(app, sid, tid) {
    setColor('#2F6FEB');
    app.append(bar('💡 Suggerisci', '#/genitori'));
    if (!Gate.open()) { Gate.ask(app, () => App.route()); return; }
    const TIPI = [['esercizi', '➕ Nuovi esercizi'], ['argomento', '📚 Un argomento nuovo'], ['errore', '🐞 Un errore'], ['altro', '💬 Altro']];
    const s0 = sid && findS(sid), t0 = s0 && findT(s0, tid);
    let tipo = 'esercizi';
    const subjOpts = g => Grades.subjects(g).map(s => `<option value="${s.id}">${s.emoji} ${s.name}</option>`).join('');
    const el = U.h(`<section class="panel suggest">
        <p class="small">Si aprirà la tua app di posta con il messaggio già scritto: dovrai solo premere <b>Invia</b>.</p>
        <h2>Cosa vuoi suggerire?</h2>
        <div class="seg tipi">${TIPI.map(([k, t]) => `<button class="tool" data-k="${k}" aria-pressed="${k === tipo}">${t}</button>`).join('')}</div>
        <div class="sg-grid">
          <label>Classe<select class="sg-g">${GRADES.map(g => `<option value="${g.n}"${g.n === Grades.cur ? ' selected' : ''}>${g.long}</option>`).join('')}</select></label>
          <label>Materia<select class="sg-s"><option value="">Qualsiasi o nuova</option>${subjOpts(Grades.cur)}</select></label>
        </div>
        <label>Argomento<input class="sg-t" maxlength="80" placeholder="Es.: le doppie, le frazioni, i Romani…" autocomplete="off"></label>
        <label>Il tuo suggerimento<textarea class="sg-x" rows="6" maxlength="1500" placeholder="Es.: più esercizi sulle doppie con parole lunghe; un gioco per imparare le tabelline a memoria; la cartina dell'Italia con le regioni…"></textarea></label>
        <button class="btn main big send">✉️ Invia per email</button>
        <p class="small sg-ko" hidden>Scrivi almeno qualche parola nel suggerimento.</p>
      </section>`);
    const $s = el.querySelector('.sg-s'), $g = el.querySelector('.sg-g'), $t = el.querySelector('.sg-t'), $x = el.querySelector('.sg-x');
    if (s0) $s.value = s0.id;
    if (t0) $t.value = t0.title;
    $g.onchange = () => { $s.innerHTML = `<option value="">Qualsiasi o nuova</option>${subjOpts(+$g.value)}`; };
    el.querySelectorAll('.tipi .tool').forEach(b => b.onclick = () => {
      tipo = b.dataset.k;
      el.querySelectorAll('.tipi .tool').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    el.querySelector('.send').onclick = () => {
      const txt = $x.value.trim();
      if (txt.length < 3) { el.querySelector('.sg-ko').hidden = false; $x.focus(); return; }
      const tipoTxt = TIPI.find(x => x[0] === tipo)[1].replace(/^\S+\s/, '');
      const sub = Grades.subjects(+$g.value).find(s => s.id === $s.value);
      const corpo = [
        `Tipo: ${tipoTxt}`,
        `Classe: ${Grades.info(+$g.value).long}`,
        `Materia: ${sub ? sub.name : 'qualsiasi o nuova'}`,
        $t.value.trim() ? `Argomento: ${$t.value.trim()}` : '',
        '', txt, '',
        `— inviato da Quadernino (${window.AndroidApp ? 'app Android' : 'sito'})`,
      ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
      const oggetto = `Quadernino – ${tipoTxt.toLowerCase()}${$t.value.trim() ? ': ' + $t.value.trim() : ''}`;
      location.href = `mailto:${CONTATTO}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(corpo)}`;
      setTimeout(() => Ask('Grazie! Se l\'app di posta non si è aperta, scrivici a ' + CONTATTO + '.', 'Ok', ''), 900);
    };
    app.append(el);
  },
};

/* domanda per adulti prima dell'area genitori (vale qualche minuto) */
const Gate = {
  until: 0,
  open() { return Date.now() < this.until; },
  ask(app, ok) {
    const U1 = ['dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'];
    const U2 = ['sei', 'sette', 'otto', 'nove'];
    const a = U.rnd(12, 19), b = U.rnd(6, 9);
    const el = U.h(`<section class="panel gate"><h2>Solo per i grandi</h2>
        <p>Per entrare scrivi in cifre il risultato di:<br><b class="gq">${U1[a - 12]} per ${U2[b - 6]}</b></p>
        <div class="gate-row"><input inputmode="numeric" autocomplete="off" aria-label="Risultato" maxlength="4"><button class="btn main">Entra</button></div>
        <p class="small gate-ko" hidden>Risultato sbagliato. Riprova.</p></section>`);
    const inp = el.querySelector('input');
    const go = () => {
      if (+inp.value.trim() === a * b) { this.until = Date.now() + 5 * 60 * 1000; ok(); }
      else { el.querySelector('.gate-ko').hidden = false; inp.value = ''; inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400); }
    };
    el.querySelector('.btn').onclick = go;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    app.append(el);
  },
};

/* acquisti: li fa l'app Android (Google Play Billing); qui solo il collegamento */
const Shop = {
  buy(n) {
    if (window.AndroidApp && AndroidApp.buy) AndroidApp.buy('classe_' + n);
    else Ask('L\'acquisto si fa dall\'app Quadernino scaricata dal Play Store.', 'Ho capito', '');
  },
  restore() {
    if (window.AndroidApp && AndroidApp.restorePurchases) AndroidApp.restorePurchases();
  },
};
/* l'app Android chiama questa funzione quando un acquisto va a buon fine (anche al ripristino) */
window.__acquistato = n => {
  Store.d.owned[n] = true; Store.save();
  if (location.hash.startsWith('#/genitori') || location.hash.startsWith('#/sblocca')) App.route();
};

App.init();
