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

/* giochi raccolti nella Sala giochi: [materia, argomento, n° gioco] */
const HALL = [
  ['matematica', 'orologio', 1],
  ['italiano', 'caratteri', 7],
  ['italiano', 'caratteri', 4],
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

const ICON_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

const findS = id => SUBJECTS.find(s => s.id === id);
const findT = (s, id) => s && s.topics.find(t => t.id === id);
const key = (s, t, g) => `${s.id}/${t.id}/${g}`;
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
      <p class="hello">Il quaderno magico della seconda elementare.</p>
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
    const shelf = U.h('<nav class="shelf" aria-label="Materie"></nav>');
    SUBJECTS.forEach(s => {
      shelf.append(U.h(`<a class="nb" href="#/s/${s.id}" style="--c:${s.color}">
        <span class="label"><span class="e">${s.emoji}</span><span class="n">${s.name}</span>
        <span class="p"><b>★</b> ${subjectStars(s)} / ${subjectMax(s)}</span></span></a>`));
    });
    const acts = U.h(`<div class="wide-actions">
        <a class="btn" href="#/giochi"><span class="e">🎮</span>Sala giochi</a>
        <a class="btn" href="#/album"><span class="e">🏆</span>Album</a></div>`);
    app.append(head, shelf, acts);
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
    grid.append(learn, games);
    app.append(grid);
  },

  /* ---------- partita ---------- */
  play(app, sid, tid, gi) {
    const s = findS(sid), t = findT(s, tid), g = t && t.games[gi];
    if (!g) { location.hash = '#/'; return; }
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
    HALL.forEach(([sid, tid, gi]) => {
      const s = findS(sid), t = findT(s, tid), g = t && t.games[gi];
      if (!g) return;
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
    const p3 = U.h(`<section class="panel"><h2>Per i genitori: i progressi</h2>
      ${SUBJECTS.map(s => {
        const pct = Math.round(subjectStars(s) / subjectMax(s) * 100);
        return `<div class="subj-prog"><span aria-hidden="true">${s.emoji}</span><span>${s.name}<div class="bar2"><i style="width:${pct}%;background:${s.color}"></i></div></span><span>${pct}%</span></div>`;
      }).join('')}
      <p style="font-size:16px;opacity:.75;margin:12px 0">I progressi restano salvati solo su questo dispositivo.
      ${Voice.ok ? '' : '<br>Questo dispositivo non ha la sintesi vocale: le domande non verranno lette.'}</p>
      <button class="btn reset">🗑️ Azzera tutte le stelle</button></section>`);
    p3.querySelector('.reset').onclick = () => {
      Ask('Vuoi davvero cancellare tutte le stelle e gli adesivi? Non si può annullare.', 'Sì, cancella', 'No')
        .then(y => { if (y) { Store.reset(); App.route(); } });
    };
    app.append(p1, voicePanel(), p2, p3);
  },
};

App.init();
