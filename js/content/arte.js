'use strict';
/* =========================================================
   ARTE — cornicette, disegni da colorare, lavagna libera
   ========================================================= */

const ART_PAL = [
  ['#1D2B53', 'nero'], ['#E5484D', 'rosso'], ['#F28C28', 'arancione'], ['#FFD23F', 'giallo'], ['#30A46C', 'verde'],
  ['#5BB8F5', 'azzurro'], ['#2F6FEB', 'blu'], ['#8E4EC6', 'viola'], ['#F79AC0', 'rosa'], ['#8B4A2B', 'marrone'], ['#FFFFFF', 'bianco'],
];

/* coordinate del puntatore dentro un SVG con viewBox */
function svgPoint(svg, e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX; p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}

/* ---------- cornicette: continua il motivo sui quadretti ---------- */
Engines.cornicetta = function (root, d, api) {
  const C = 10, H = d.h || 4;
  // quadretti grandi abbastanza per il dito (almeno ~30px): sul telefono meno moduli
  const avail = Math.min(root.clientWidth || innerWidth, 900) - 30;
  const fit = Math.floor((Math.floor(avail / 30) - 1) / d.p);
  const n = Math.max((d.give || 1) + 2, Math.min(d.n, fit));
  const W = d.p * n;
  const key = (a, b) => { const [p, q] = [a, b].sort((u, v) => u[0] - v[0] || u[1] - v[1]); return `${p[0]},${p[1]}-${q[0]},${q[1]}`; };
  const unitSegs = (pts, ox) => {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      let [x, y] = pts[i - 1]; const [x2, y2] = pts[i];
      const sx = Math.sign(x2 - x), sy = Math.sign(y2 - y);
      while (x !== x2 || y !== y2) { out.push(key([x + ox, y], [x + sx + ox, y + sy])); x += sx; y += sy; }
    }
    return out;
  };
  const lines = d.lines.map(l => l.split(' ').map(p => p.split(',').map(Number)));
  const given = new Set(), all = new Set();
  const cellsAll = new Map(), cellsGiven = new Set();
  for (let m = 0; m < n; m++) {
    lines.forEach(pts => unitSegs(pts, m * d.p).forEach(s => { all.add(s); if (m < (d.give || 1)) given.add(s); }));
    (d.cells || []).forEach(([x, y, c]) => {
      const k = `${x + m * d.p},${y}`;
      cellsAll.set(k, c);
      if (m < (d.give || 1)) cellsGiven.add(k);
    });
  }
  const need = new Set([...all].filter(s => !given.has(s)));
  const needCells = [...cellsAll.keys()].filter(k => !cellsGiven.has(k));
  const usedCols = [...new Set([...cellsAll.values()])];
  const mine = new Set(), mineCells = new Set();
  let mistakes = 0, finished = false, mode = 'pen', color = usedCols[0] || ART_PAL[1][0];

  root.innerHTML = '';
  const el = U.h(`<div class="cn">
      <p class="qtext cn-q">Continua la cornicetta! ${usedCols.length ? 'Traccia le linee e colora i quadretti.' : 'Traccia le linee da un puntino all\'altro.'}</p>
      <div class="cn-sheet"><svg class="cn-svg" viewBox="${-C / 2} ${-C / 2} ${W * C + C} ${H * C + C}"></svg></div>
      <div class="hint" hidden></div>
      <div class="cn-tools">
        <button class="tool" data-m="pen" aria-pressed="true">✏️ Matita</button>
        ${usedCols.length ? `<button class="tool" data-m="fill" aria-pressed="false">🖌️ Colora</button>
        <div class="cn-cols">${usedCols.map(c => `<button class="dot" data-c="${c}" style="--pc:${c}" aria-label="${(ART_PAL.find(p => p[0] === c) || [, 'colore'])[1]}"></button>`).join('')}</div>` : ''}
      </div></div>`);
  root.append(el);
  const svg = el.querySelector('svg'), hint = el.querySelector('.hint');

  let g = '<g class="cn-grid">';
  for (let x = 0; x <= W; x++) g += `<line x1="${x * C}" y1="0" x2="${x * C}" y2="${H * C}"/>`;
  for (let y = 0; y <= H; y++) g += `<line x1="0" y1="${y * C}" x2="${W * C}" y2="${y * C}"/>`;
  g += '</g><g class="cn-cells"></g><g class="cn-segs"></g><g class="cn-dots">';
  for (let x = 0; x <= W; x++) for (let y = 0; y <= H; y++) g += `<circle cx="${x * C}" cy="${y * C}" r=".9"/>`;
  g += '</g><circle class="cn-cur" r="2.4" cx="-99" cy="-99"/>';
  svg.innerHTML = g;
  if ((d.give || 1) * d.p < W) svg.insertAdjacentHTML('afterbegin', `<rect class="cn-model" x="0" y="0" width="${(d.give || 1) * d.p * C}" height="${H * C}"/>`);
  const segG = svg.querySelector('.cn-segs'), cellG = svg.querySelector('.cn-cells'), cur = svg.querySelector('.cn-cur');

  const segEl = (s, cls) => {
    const [a, b] = s.split('-').map(p => p.split(',').map(Number));
    return `<line class="${cls}" x1="${a[0] * C}" y1="${a[1] * C}" x2="${b[0] * C}" y2="${b[1] * C}"/>`;
  };
  const cellEl = (k, c, cls = '') => { const [x, y] = k.split(',').map(Number); return `<rect class="${cls}" x="${x * C}" y="${y * C}" width="${C}" height="${C}" fill="${c}"/>`; };
  const draw = () => {
    segG.innerHTML = [...given].map(s => segEl(s, 'giv')).join('') + [...mine].map(s => segEl(s, 'mine')).join('');
    cellG.innerHTML = [...cellsGiven].map(k => cellEl(k, cellsAll.get(k))).join('') + [...mineCells].map(k => cellEl(k, cellsAll.get(k))).join('');
    const done = mine.size + mineCells.size, tot = need.size + needCells.length;
    api.progress(done / tot);
    if (!finished && done === tot) win();
  };
  const flashWrong = html => {
    svg.insertAdjacentHTML('beforeend', html);
    const w = svg.lastElementChild;
    setTimeout(() => w.remove(), 600);
    mistakes++;
    Sound.play('ko');
    hint.innerHTML = '💡 Guarda bene il modello nel riquadro colorato e ripeti lo stesso disegno.';
    hint.hidden = false;
  };

  /* matita: trascina da un puntino all'altro */
  let last = null, down = false;
  const nearPoint = e => {
    const p = svgPoint(svg, e);
    const gx = Math.round(p.x / C), gy = Math.round(p.y / C);
    const dist = Math.hypot(p.x - gx * C, p.y - gy * C);
    if (gx < 0 || gy < 0 || gx > W || gy > H || dist > C * .38) return null;
    return [gx, gy];
  };
  const addSeg = (a, b) => {
    const s = key(a, b);
    if (given.has(s) || mine.has(s)) return;
    if (need.has(s)) { mine.add(s); Sound.play('tap'); hint.hidden = true; draw(); }
    else flashWrong(segEl(s, 'bad'));
  };
  svg.addEventListener('pointerdown', e => {
    if (finished) return;
    if (mode === 'fill') {
      const p = svgPoint(svg, e), k = `${Math.floor(p.x / C)},${Math.floor(p.y / C)}`;
      if (cellsGiven.has(k) || mineCells.has(k)) return;
      if (cellsAll.get(k) === color) { mineCells.add(k); Sound.play('tap'); hint.hidden = true; draw(); }
      else flashWrong(cellEl(k, color, 'badcell'));
      return;
    }
    down = true;
    svg.setPointerCapture?.(e.pointerId);
    last = nearPoint(e);
    if (last) { cur.setAttribute('cx', last[0] * C); cur.setAttribute('cy', last[1] * C); }
  });
  svg.addEventListener('pointermove', e => {
    if (!down || mode !== 'pen' || finished) return;
    const p = nearPoint(e);
    if (!p) return;
    if (!last) { last = p; return; }
    if (p[0] === last[0] && p[1] === last[1]) return;
    if (Math.abs(p[0] - last[0]) <= 1 && Math.abs(p[1] - last[1]) <= 1) addSeg(last, p);
    last = p;
    cur.setAttribute('cx', p[0] * C); cur.setAttribute('cy', p[1] * C);
  });
  const up = () => { down = false; last = null; cur.setAttribute('cx', -99); };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);

  const setMode = m => { mode = m; el.querySelectorAll('.tool').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); };
  const setColor = c => { color = c; el.querySelectorAll('.dot').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); setMode('fill'); };
  el.querySelectorAll('.tool').forEach(b => { b.onclick = () => { setMode(b.dataset.m); Sound.play('tap'); }; });
  el.querySelectorAll('.dot').forEach(b => { b.onclick = () => { setColor(b.dataset.c); Sound.play('tap'); }; });
  if (usedCols.length) el.querySelectorAll('.dot')[0].setAttribute('aria-pressed', 'true');

  function win() {
    finished = true;
    svg.classList.add('finished');
    Sound.play('ok'); api.cheer();
    el.querySelector('.cn-q').textContent = `Che bella cornicetta: ${d.name.toLowerCase()}!`;
    const ratio = mistakes <= 2 ? 1 : mistakes <= 6 ? .7 : .45;
    setTimeout(() => api.done(ratio, `Hai completato <b>${d.name.toLowerCase()}</b> con ${mistakes} ${mistakes === 1 ? 'errore' : 'errori'}.`), 1400);
  }

  draw();
  if (Store.d.settings.read) Voice.speak('Continua la cornicetta! Guarda il modello e ripetilo fino alla fine.');
  return () => {};
};

/* ---------- disegni da colorare: tocca una zona per riempirla ---------- */
Engines.colora = function (root, d, api) {
  let color = ART_PAL[1][0], filled = 0;
  root.innerHTML = '';
  const el = U.h(`<div class="cl">
      <p class="qtext">Scegli un colore e tocca le parti del disegno.</p>
      <div class="cl-sheet">${d.svg}</div>
      <div class="pal">${ART_PAL.map(([c, n]) => `<button class="dot" data-c="${c}" style="--pc:${c}" aria-label="${n}"></button>`).join('')}</div>
      <button class="btn main big">✅ Ho finito!</button></div>`);
  root.append(el);
  const regs = el.querySelectorAll('.cl-sheet [data-r]');
  regs.forEach(r => {
    r.addEventListener('click', () => {
      if (!r.dataset.done) { r.dataset.done = 1; filled++; }
      r.style.fill = color;
      Sound.play('pop');
      api.progress(filled / regs.length);
    });
  });
  const setC = c => { color = c; el.querySelectorAll('.dot').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); };
  el.querySelectorAll('.dot').forEach(b => { b.onclick = () => { setC(b.dataset.c); Sound.play('tap'); }; });
  setC(color);
  el.querySelector('.btn').onclick = () => {
    const pct = filled / regs.length;
    if (pct < .5) {
      Sound.play('ko');
      el.querySelector('.qtext').textContent = 'Colora ancora un po\': mancano tante parti!';
      return;
    }
    api.done(pct >= .9 ? 1 : .7, `Hai colorato <b>${d.name.toLowerCase()}</b>. Che artista!`);
  };
  if (Store.d.settings.read) Voice.speak('Scegli un colore e tocca le parti del disegno.');
  return () => {};
};

/* ---------- lavagna libera: disegna con il dito ---------- */
Engines.lavagna = function (root, d, api) {
  root.innerHTML = '';
  const el = U.h(`<div class="lv">
      <div class="lv-sheet${d.grid ? ' quad' : ''}"><canvas></canvas></div>
      <div class="pal">${ART_PAL.map(([c, n]) => `<button class="dot" data-c="${c}" style="--pc:${c}" aria-label="${n}"></button>`).join('')}</div>
      <div class="lv-tools">
        <button class="tool" data-s="4" aria-label="punta fine">✏️ Fine</button>
        <button class="tool" data-s="10" aria-label="punta media">🖍️ Media</button>
        <button class="tool" data-s="22" aria-label="punta grossa">🖌️ Grossa</button>
        <button class="tool" data-er="1">🧽 Gomma</button>
        <button class="tool" data-clear="1">🗑️ Pulisci</button>
      </div>
      <button class="btn main big">✅ Ho finito!</button></div>`);
  root.append(el);
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
  let color = ART_PAL[0][0], size = 10, erase = false, down = false, lx = 0, ly = 0, strokes = 0;
  const fit = () => {
    const r = cv.parentElement.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const img = cv.width ? ctx.getImageData(0, 0, cv.width, cv.height) : null;
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (img) ctx.putImageData(img, 0, 0);
  };
  requestAnimationFrame(fit);
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => {
    down = true; cv.setPointerCapture(e.pointerId); [lx, ly] = pos(e);
    ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(lx, ly, (erase ? size * 2 : size) / 2, 0, Math.PI * 2); ctx.fill();
    strokes++;
  });
  cv.addEventListener('pointermove', e => {
    if (!down) return;
    const [x, y] = pos(e);
    ctx.strokeStyle = color; ctx.lineWidth = erase ? size * 2 : size;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
    [lx, ly] = [x, y];
  });
  cv.addEventListener('pointerup', () => { down = false; });
  cv.addEventListener('pointercancel', () => { down = false; });
  const setC = c => { color = c; erase = false; el.querySelectorAll('.dot').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); el.querySelector('[data-er]').setAttribute('aria-pressed', 'false'); };
  el.querySelectorAll('.dot').forEach(b => { b.onclick = () => { setC(b.dataset.c); Sound.play('tap'); }; });
  el.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { size = +b.dataset.s; el.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); Sound.play('tap'); }; });
  el.querySelector('[data-er]').onclick = e => { erase = true; e.currentTarget.setAttribute('aria-pressed', 'true'); el.querySelectorAll('.dot').forEach(b => b.setAttribute('aria-pressed', 'false')); Sound.play('tap'); };
  el.querySelector('[data-clear]').onclick = () => { Ask('Vuoi cancellare tutto il disegno?', 'Sì, cancella', 'No').then(y => { if (y) ctx.clearRect(0, 0, cv.width, cv.height); }); };
  el.querySelector('[data-s="10"]').setAttribute('aria-pressed', 'true');
  setC(color);
  el.querySelector('.btn.main').onclick = () => {
    if (strokes < 3) { Sound.play('ko'); return; }
    api.done(1, 'Che bel disegno! Puoi fare uno screenshot per mostrarlo a tutti.');
  };
  api.progress(0);
  return () => {};
};

/* ---------- unisci i puntini: tocca (o trascina) i puntini in ordine ---------- */
Engines.puntini = function (root, d, api) {
  const P = d.pts, L = d.labels, N = P.length;
  const cx = P.reduce((a, p) => a + p[0], 0) / N, cy = P.reduce((a, p) => a + p[1], 0) / N;
  let next = 1, mistakes = 0, streak = 0, finished = false, down = false;
  const timers = [];
  root.innerHTML = '';
  const el = U.h(`<div class="pt">
      <p class="qtext pt-q">Unisci i puntini ${d.rule}. Comincia da <b>${L[0]}</b>!</p>
      <div class="pt-sheet"><svg class="pt-svg" viewBox="-9 -9 118 118" role="img" aria-label="Unisci i puntini"></svg></div>
      <p class="pt-now" aria-live="polite"></p>
      <div class="hint" hidden></div></div>`);
  root.append(el);
  const svg = el.querySelector('svg'), now = el.querySelector('.pt-now'), hint = el.querySelector('.hint');
  let s = `<polygon class="pt-fill" points="${P.map(p => p.join(',')).join(' ')}" fill="${d.color}"/><polyline class="pt-line" points="${P[0].join(',')}"/>`;
  P.forEach(([x, y], i) => {
    let dx = x - cx, dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    dx = dx / len * 6; dy = dy / len * 6;
    s += `<g class="pt-dot${i === 0 ? ' cur done' : ''}" data-i="${i}"><circle class="d" cx="${x}" cy="${y}" r="1.9"/>
      <text x="${x + dx}" y="${y + dy}">${L[i]}</text></g>`;
  });
  svg.innerHTML = s;
  const line = svg.querySelector('.pt-line'), dots = [...svg.querySelectorAll('.pt-dot')];
  const tell = () => { now.innerHTML = `Sei al <b>${L[next - 1]}</b>. Qual è il prossimo?`; };

  const nearest = e => {
    const p = svgPoint(svg, e);
    let best = -1, bd = 7.5;
    P.forEach(([x, y], i) => { const dd = Math.hypot(p.x - x, p.y - y); if (dd < bd) { bd = dd; best = i; } });
    return best;
  };
  const connect = () => {
    const pts = P.slice(0, next + 1);
    if (next === N) pts.push(P[0]);
    line.setAttribute('points', pts.map(p => p.join(',')).join(' '));
    dots.forEach(g => g.classList.remove('cur', 'help'));
    if (next < N) { dots[next].classList.add('done', 'cur'); }
  };
  const tryDot = (i, tap) => {
    if (finished || i < 0) return;
    if (i === next) {
      streak = 0; hint.hidden = true;
      Sound.play('tap');
      if (Store.d.settings.read) Voice.speak(String(L[i]));
      connect();
      next++;
      api.progress((next - 1) / (N - 1));
      if (next === N) { connect(); win(); } else tell();
    } else if (tap && i !== next - 1 && !dots[i].classList.contains('done')) {
      mistakes++; streak++;
      Sound.play('ko');
      dots[i].classList.add('bad');
      timers.push(setTimeout(() => dots[i].classList.remove('bad'), 600));
      hint.innerHTML = `💡 Dopo <b>${L[next - 1]}</b> non viene <b>${L[i]}</b>. ${streak >= 2 ? 'Guarda il puntino che lampeggia!' : 'Cerca bene!'}`;
      hint.hidden = false;
      if (streak >= 2) dots[next].classList.add('help');
    }
  };
  svg.addEventListener('pointerdown', e => { down = true; svg.setPointerCapture?.(e.pointerId); tryDot(nearest(e), true); });
  svg.addEventListener('pointermove', e => { if (down) tryDot(nearest(e), false); });
  const up = () => { down = false; };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);

  function win() {
    finished = true;
    svg.classList.add('finished');
    Sound.play('ok'); api.cheer();
    now.innerHTML = `<b>È ${d.name.toLowerCase()}!</b> 🎉`;
    Voice.speak('È ' + d.name.toLowerCase() + '!');
    const ratio = mistakes <= 1 ? 1 : mistakes <= 4 ? .7 : .45;
    timers.push(setTimeout(() => api.done(ratio, `Hai unito i puntini e trovato <b>${d.name.toLowerCase()}</b> con ${mistakes} ${mistakes === 1 ? 'errore' : 'errori'}.`), 1800));
  }

  tell();
  if (Store.d.settings.read) Voice.speak(`Unisci i puntini ${d.rule}. Comincia da ${L[0]}.`);
  return () => timers.forEach(clearTimeout);
};

(function () {
  /* unisci i puntini: disegni in un foglio 100×100 */
  const PUNTINI = [
    { name: 'La stella', color: '#FFD23F', pts: [[50, 5], [61, 38], [96, 38], [68, 59], [79, 93], [50, 72], [21, 93], [32, 59], [4, 38], [39, 38]] },
    { name: 'Il gatto', color: '#F28C28', pts: [[20, 90], [10, 55], [15, 8], [38, 32], [50, 30], [62, 32], [85, 8], [90, 55], [80, 90], [50, 97]] },
    { name: 'La barca a vela', color: '#5BB8F5', pts: [[50, 5], [85, 58], [53, 58], [53, 66], [95, 66], [80, 90], [20, 90], [5, 66], [47, 66], [47, 20]] },
    { name: 'La casa', color: '#E5484D', pts: [[15, 95], [15, 45], [5, 45], [50, 8], [95, 45], [85, 45], [85, 95], [60, 95], [60, 65], [40, 65], [40, 95]] },
    { name: 'Il pesce', color: '#2F6FEB', pts: [[8, 50], [25, 30], [45, 22], [65, 25], [80, 40], [95, 25], [95, 75], [80, 60], [65, 75], [45, 78], [25, 70]] },
    { name: 'Il razzo', color: '#8E4EC6', pts: [[50, 4], [65, 22], [68, 60], [82, 75], [82, 94], [66, 82], [34, 82], [18, 94], [18, 75], [32, 60], [35, 22]] },
    { name: 'Il fungo', color: '#E5484D', pts: [[32, 95], [32, 60], [8, 60], [10, 40], [25, 18], [50, 8], [75, 18], [90, 40], [92, 60], [68, 60], [68, 95]] },
    { name: 'Il cuore', color: '#F79AC0', pts: [[50, 30], [40, 15], [25, 10], [10, 18], [5, 35], [12, 55], [30, 72], [50, 92], [70, 72], [88, 55], [95, 35], [90, 18], [75, 10], [60, 15]] },
    { name: 'L\'albero di Natale', color: '#30A46C', pts: [[50, 4], [70, 30], [60, 30], [80, 55], [66, 55], [92, 82], [56, 82], [56, 96], [44, 96], [44, 82], [8, 82], [34, 55], [20, 55], [40, 30], [30, 30]] },
    { name: 'La mela', color: '#E5484D', pts: [[50, 28], [55, 10], [66, 4], [62, 18], [56, 26], [75, 20], [92, 35], [92, 62], [80, 86], [62, 95], [50, 90], [38, 95], [20, 86], [8, 62], [8, 35], [25, 20]] },
    { name: 'La farfalla', color: '#8E4EC6', pts: [[50, 25], [70, 8], [95, 15], [92, 45], [70, 52], [88, 75], [75, 95], [55, 78], [50, 90], [45, 78], [25, 95], [12, 75], [30, 52], [8, 45], [5, 15], [30, 8]] },
  ];
  const ALFA = 'ABCDEFGHILMNOPQRSTUVZ'.split('');
  let lastDot = '';
  const dots = (rule, label, fits = () => true) => () => {
    const list = PUNTINI.filter(fits);
    let s; let g = 0;
    do { s = U.pick(list); } while (s.name === lastDot && list.length > 1 && ++g < 20);
    lastDot = s.name;
    return { ...s, rule, labels: s.pts.map((_, i) => label(i, s.pts.length)) };
  };
  const PUNTINI_GAMES = [
    { name: 'Conta da 1 in poi', icon: '1️⃣', engine: 'puntini', make: dots('in ordine', i => i + 1) },
    { name: 'Salta di 2 in 2', icon: '2️⃣', engine: 'puntini', make: dots('contando di 2 in 2', i => (i + 1) * 2) },
    { name: 'Salta di 5 in 5', icon: '5️⃣', engine: 'puntini', make: dots('contando di 5 in 5', i => (i + 1) * 5, s => s.pts.length <= 20) },
    { name: 'Salta di 10 in 10', icon: '🔟', engine: 'puntini', make: dots('contando di 10 in 10', i => (i + 1) * 10, s => s.pts.length <= 10) },
    { name: 'Conta all\'indietro', icon: '🔙', engine: 'puntini', make: dots('contando all\'indietro', (i, n) => n - i) },
    { name: 'Segui l\'alfabeto', icon: '🔤', engine: 'puntini', make: dots('seguendo l\'alfabeto', i => ALFA[i], s => s.pts.length <= 21) },
  ];
  /* cornicette: lines = spezzate nel modulo (x,y), cells = [x, y, colore] */
  const R_ = '#E5484D', B_ = '#2F6FEB', G_ = '#30A46C', Y_ = '#FFD23F', O_ = '#F28C28', P_ = '#F79AC0', V_ = '#8E4EC6', A_ = '#5BB8F5';
  const FACILE = [
    { name: 'I merli del castello', p: 2, n: 7, lines: ['0,3 0,1 1,1 1,3 2,3'] },
    { name: 'Lo zig zag', p: 4, n: 4, lines: ['0,3 2,1 4,3'] },
    { name: 'Le scalette', p: 3, n: 5, lines: ['0,3 0,2 1,2 1,1 2,1 2,3 3,3'] },
    { name: 'Le onde a punta', p: 2, n: 7, lines: ['0,2 1,1 2,2', '0,3 1,2 2,3'] },
    { name: 'I quadretti colorati', p: 2, n: 7, lines: ['0,1 2,1', '0,3 2,3'], cells: [[0, 1, R_], [1, 2, B_]] },
  ];
  const MEDIO = [
    { name: 'Le torri colorate', p: 2, n: 7, lines: ['0,3 0,1 1,1 1,3 2,3'], cells: [[0, 1, R_], [0, 2, R_]] },
    { name: 'Le frecce', p: 2, n: 7, lines: ['0,1 1,2 0,3', '1,1 2,2 1,3'] },
    { name: 'I rombi', p: 2, n: 7, lines: ['0,2 1,1 2,2 1,3 0,2'] },
    { name: 'La scacchiera', p: 2, n: 7, lines: ['0,1 2,1', '0,3 2,3'], cells: [[0, 1, Y_], [1, 1, G_], [0, 2, G_], [1, 2, Y_]] },
    { name: 'Le casette', p: 3, n: 5, lines: ['0,4 0,2 1,1 2,2 2,4 0,4', '2,4 3,4'], cells: [[0, 3, Y_], [1, 3, O_]], h: 5 },
    { name: 'I fiocchi', p: 3, n: 5, lines: ['0,1 2,3', '0,3 2,1', '2,2 3,2'] },
  ];
  const DIFFICILE = [
    { name: 'La greca', p: 4, n: 4, lines: ['0,4 4,4', '1,4 1,1 3,1 3,3 2,3'], h: 5 },
    { name: 'Le onde colorate', p: 4, n: 4, lines: ['0,3 1,2 2,2 3,3 4,3'], cells: [[1, 2, A_], [0, 3, B_], [1, 3, B_], [2, 3, B_], [3, 3, B_]], h: 4 },
    { name: 'Le stelline', p: 3, n: 5, lines: ['1,1 1,3', '0,2 2,2', '0,1 2,3', '0,3 2,1'], cells: [[2, 0, Y_], [2, 3, Y_]] },
    { name: 'I cuoricini', p: 4, n: 4, lines: ['1,4 0,3 0,2 1,1 2,2 3,1 4,2 4,3 3,4', '1,4 3,4'], cells: [[1, 2, R_], [2, 2, R_], [1, 3, R_], [2, 3, R_]], h: 5 },
    { name: 'Le caramelle', p: 4, n: 4, lines: ['1,1 3,1 3,3 1,3 1,1', '1,2 0,1 0,3 1,2', '3,2 4,1 4,3 3,2'], cells: [[1, 1, P_], [2, 1, V_], [1, 2, V_], [2, 2, P_]] },
  ];

  const pick = list => { let last; return () => { let d; do { d = U.pick(list); } while (list.length > 1 && d === last); last = d; return d; }; };

  /* disegni da colorare: ogni zona con data-r si colora toccandola */
  const S = 'stroke="#1D2B53" stroke-width="4" stroke-linejoin="round" fill="#fff"';
  const DISEGNI = [
    { name: 'La casa', svg: `<svg viewBox="0 0 300 260" role="img" aria-label="casa da colorare">
      <rect data-r x="0" y="200" width="300" height="60" ${S}/>
      <circle data-r cx="250" cy="50" r="30" ${S}/>
      <path data-r d="M30 70 q15 -25 40 -10 q20 -20 40 5 q20 5 10 25 h-90 q-20 -10 0 -20z" ${S}/>
      <rect data-r x="70" y="110" width="160" height="100" ${S}/>
      <polygon data-r points="55,115 150,40 245,115" ${S}/>
      <rect data-r x="130" y="150" width="40" height="60" ${S}/>
      <rect data-r x="85" y="130" width="35" height="30" ${S}/>
      <rect data-r x="180" y="130" width="35" height="30" ${S}/>
      <rect data-r x="185" y="55" width="22" height="40" ${S}/></svg>` },
    { name: 'Il fiore', svg: `<svg viewBox="0 0 300 300" role="img" aria-label="fiore da colorare">
      <polygon data-r points="95,230 205,230 190,295 110,295" ${S}/>
      <rect data-r x="143" y="120" width="14" height="112" ${S}/>
      <path data-r d="M150 200 q-50 -30 -70 0 q35 25 70 0z" ${S}/>
      <path data-r d="M150 175 q50 -30 70 0 q-35 25 -70 0z" ${S}/>
      ${[0, 60, 120, 180, 240, 300].map(a => `<ellipse data-r cx="150" cy="55" rx="22" ry="38" transform="rotate(${a} 150 95)" ${S}/>`).join('')}
      <circle data-r cx="150" cy="95" r="26" ${S}/></svg>` },
    { name: 'Il pesce', svg: `<svg viewBox="0 0 320 240" role="img" aria-label="pesce da colorare">
      <rect data-r x="0" y="0" width="320" height="240" ${S}/>
      <path data-r d="M20 240 q10 -40 -5 -80 q25 30 20 80z" ${S}/>
      <path data-r d="M290 240 q-15 -50 5 -95 q15 50 5 95z" ${S}/>
      <polygon data-r points="230,120 290,75 290,165" ${S}/>
      <ellipse data-r cx="145" cy="120" rx="100" ry="60" ${S}/>
      <path data-r d="M120 62 q30 -40 70 -5 z" ${S}/>
      <path data-r d="M130 150 q20 40 50 15 z" ${S}/>
      <path data-r d="M95 75 q-30 45 0 90 q20 -45 0 -90z" ${S}/>
      <circle data-r cx="78" cy="105" r="10" ${S}/>
      <circle data-r cx="60" cy="40" r="10" ${S}/><circle data-r cx="40" cy="15" r="7" ${S}/></svg>` },
    { name: 'La farfalla', svg: `<svg viewBox="0 0 300 260" role="img" aria-label="farfalla da colorare">
      <path data-r d="M150 110 C 110 20, 20 20, 40 100 C 50 130, 120 130, 150 120z" ${S}/>
      <path data-r d="M150 110 C 190 20, 280 20, 260 100 C 250 130, 180 130, 150 120z" ${S}/>
      <path data-r d="M150 125 C 100 130, 50 170, 80 210 C 110 230, 140 180, 150 135z" ${S}/>
      <path data-r d="M150 125 C 200 130, 250 170, 220 210 C 190 230, 160 180, 150 135z" ${S}/>
      <circle data-r cx="85" cy="80" r="14" ${S}/><circle data-r cx="215" cy="80" r="14" ${S}/>
      <circle data-r cx="105" cy="185" r="10" ${S}/><circle data-r cx="195" cy="185" r="10" ${S}/>
      <ellipse data-r cx="150" cy="140" rx="11" ry="60" ${S}/>
      <path d="M145 85 q-15 -40 -35 -50 M155 85 q15 -40 35 -50" stroke="#1D2B53" stroke-width="4" fill="none" stroke-linecap="round"/></svg>` },
    { name: 'Il gelato', svg: `<svg viewBox="0 0 240 300" role="img" aria-label="gelato da colorare">
      <polygon data-r points="65,150 175,150 120,295" ${S}/>
      <circle data-r cx="85" cy="135" r="38" ${S}/>
      <circle data-r cx="155" cy="135" r="38" ${S}/>
      <circle data-r cx="120" cy="90" r="42" ${S}/>
      <circle data-r cx="120" cy="38" r="14" ${S}/>
      <path d="M85 170 l50 70 M155 170 l-50 70" stroke="#1D2B53" stroke-width="3" fill="none"/></svg>` },
    { name: 'Il razzo', svg: `<svg viewBox="0 0 300 300" role="img" aria-label="razzo da colorare">
      <rect data-r x="0" y="0" width="300" height="300" ${S}/>
      <polygon data-r points="35,40 42,58 60,60 46,72 50,90 35,80 20,90 24,72 10,60 28,58" ${S}/>
      <polygon data-r points="255,190 260,203 274,204 263,213 266,227 255,219 244,227 247,213 236,204 250,203" ${S}/>
      <path data-r d="M120 250 q30 50 60 0 z" ${S}/>
      <polygon data-r points="110,190 75,245 120,230" ${S}/>
      <polygon data-r points="190,190 225,245 180,230" ${S}/>
      <path data-r d="M110 100 Q150 0 190 100 L190 240 L110 240 Z" ${S}/>
      <circle data-r cx="150" cy="140" r="22" ${S}/></svg>` },
  ];

  subject({
    id: 'arte', name: 'Arte', emoji: '🎨', color: '#F2711C', soft: '#FFE9DA',
    topics: [
      {
        id: 'cornicette', title: 'Le cornicette', icon: '〰️',
        learn: `<p>Le <b>cornicette</b> sono disegni che si <b>ripetono</b> sempre uguali, uno dopo l'altro, come un motivo.</p>
          <p>Guarda il <b>modello</b> nel riquadro colorato all'inizio: è il pezzetto da ripetere.</p>
          <p>Con la <b>matita ✏️</b> trascina il dito da un puntino all'altro per tracciare le linee. Con il <b>pennello 🖌️</b> scegli il colore e tocca i quadretti da colorare.</p>
          <div class="tip">Conta i quadretti del modello: quanti in su? Quanti a destra? Poi ripeti uguale!</div>`,
        games: [
          { name: 'Facile', icon: '🟢', engine: 'cornicetta', make: pick(FACILE) },
          { name: 'Medio', icon: '🟡', engine: 'cornicetta', make: pick(MEDIO) },
          { name: 'Difficile', icon: '🔴', engine: 'cornicetta', make: pick(DIFFICILE) },
        ],
      },
      {
        id: 'puntini', title: 'Unisci i puntini', icon: '✏️',
        learn: `<p>Ogni puntino ha un <b>numero</b> (o una <b>lettera</b>). Tocca i puntini <b>in ordine</b>, uno dopo l'altro: la linea li unisce e appare un disegno!</p>
          <p>Puoi anche <b>trascinare</b> il dito da un puntino al successivo.</p>
          <p>Nei giochi più difficili devi contare <b>di 2 in 2</b> (2, 4, 6…), <b>di 5 in 5</b>, <b>di 10 in 10</b>, all'indietro o seguire l'alfabeto.</p>
          <div class="tip">Non sai qual è il prossimo? Ripeti la conta a voce dall'inizio: 2, 4, 6, 8…</div>`,
        games: PUNTINI_GAMES,
      },
      {
        id: 'colorare', title: 'Disegni da colorare', icon: '🖍️',
        learn: `<p>Scegli un colore dalla tavolozza e <b>tocca</b> una parte del disegno: si colora da sola!</p>
          <p>Puoi cambiare colore quante volte vuoi. Quando hai finito, premi <b>Ho finito!</b></p>
          <div class="tip">I colori <b>caldi</b> sono rosso, arancione e giallo. I colori <b>freddi</b> sono blu, azzurro e viola.</div>`,
        games: DISEGNI.map(dd => ({ name: dd.name, icon: '🖍️', engine: 'colora', make: () => dd })),
      },
      {
        id: 'lavagna', title: 'La lavagna magica', icon: '🖌️',
        learn: `<p>Disegna quello che vuoi con il dito!</p>
          <p>Puoi scegliere il colore, la grandezza della punta e usare la gomma.</p>
          <div class="tip">Idee: disegna la tua famiglia, il tuo animale preferito o cosa hai fatto oggi.</div>`,
        games: [
          { name: 'Foglio bianco', icon: '📄', engine: 'lavagna', make: () => ({}) },
          { name: 'Foglio a quadretti', icon: '📓', engine: 'lavagna', make: () => ({ grid: true }) },
        ],
      },
    ],
  });
})();
