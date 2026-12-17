'use strict';
/* =========================================================
   LOGICA — matrici (sullo stile delle matrici progressive), serie, intrusi,
   analogie, rotazioni, sudoku con i simboli, indizi.
   Tutte le figure sono originali e vengono create dall'app ogni volta.
   ========================================================= */

const Logica = (() => {
  const INK = '#1D2B53';

  /* ---------- le figure ----------
     f = { shape, color, fill, n, size, rot }                 figure semplici
     f = { segni: ['cerchio', 'piu', ...] }                   disegni sovrapposti
     f = { pos }                                              pallino che cammina in una griglia 3×3
     f = { poly: [[x,y],...], color }                         figura fatta di quadretti            */
  const COL = { rosso: ['#E5484D', '#D63A40'], blu: ['#2F6FEB', '#2F6FEB'], giallo: ['#FFC83D', '#E09E00'] };
  const COLS = Object.keys(COL);
  const SHAPES = ['cerchio', 'quadrato', 'triangolo', 'stella', 'croce', 'cuore'];
  const ROTS = ['freccia', 'bandierina', 'semicerchio'];
  const FILLS = ['vuoto', 'punto', 'pieno'];
  const SIZES = ['piccolo', 'medio', 'grande'];
  const SEGNI = {
    cerchio: '<circle cx="50" cy="50" r="38" fill="none"/>',
    quadrato: '<rect x="27" y="27" width="46" height="46" fill="none"/>',
    piu: '<path d="M50 8V92M8 50H92" fill="none"/>',
    ics: '<path d="M12 12L88 88M88 12L12 88" fill="none"/>',
    punto: `<circle cx="50" cy="50" r="14" fill="${INK}"/>`,
    su: '<path d="M8 6H92" fill="none"/>',
    giu: '<path d="M8 94H92" fill="none"/>',
  };
  const SEGNO_NOME = { cerchio: 'cerchio', quadrato: 'quadrato', piu: 'croce dritta', ics: 'croce storta', punto: 'punto', su: 'linea in alto', giu: 'linea in basso' };

  /* contorno di una forma centrata in 0,0 con raggio circa 1 */
  const star = (() => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .48 : 1.08;
      p.push((r * Math.cos(a)).toFixed(3) + ' ' + (r * Math.sin(a) + .06).toFixed(3));
    }
    return 'M' + p.join('L') + 'Z';
  })();
  const PATH = {
    cerchio: 'M-.95 0A.95 .95 0 1 1 .95 0A.95 .95 0 1 1 -.95 0Z',
    quadrato: 'M-.84 -.84H.84V.84H-.84Z',
    triangolo: 'M0 -.98L1.02 .82H-1.02Z',
    stella: star,
    croce: 'M-.33 -.95H.33V-.33H.95V.33H.33V.95H-.33V.33H-.95V-.33H-.33Z',
    cuore: 'M0 .95C-1.5 -.1 -.95 -.95 -.45 -.85C-.15 -.8 0 -.55 0 -.4C0 -.55 .15 -.8 .45 -.85C.95 -.95 1.5 -.1 0 .95Z',
    freccia: 'M0 -1L.85 -.1H.35V1H-.35V-.1H-.85Z',
    bandierina: 'M-.55 1V-1L.8 -.5L-.25 0V1Z',
    semicerchio: 'M-1 .45A1 1 0 0 1 1 .45Z',
  };
  const DOTS = { // dove vanno 1..6 figure nella casella
    1: [[50, 50]], 2: [[28, 50], [72, 50]], 3: [[50, 27], [27, 71], [73, 71]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[23, 23], [77, 23], [50, 50], [23, 77], [77, 77]], 6: [[28, 18], [72, 18], [28, 50], [72, 50], [28, 82], [72, 82]],
  };
  const RN = { 1: 33, 2: 19, 3: 19, 4: 18, 5: 14, 6: 13 };
  const RS = { piccolo: 19, medio: 28, grande: 41 };

  function draw(f) {
    let s = '';
    if (f.segni) {
      s = `<g stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${f.segni.map(k => SEGNI[k]).join('')}</g>`;
    } else if (f.pos) {
      for (let i = 1; i < 3; i++) s += `<path d="M${5 + i * 30} 5V95M5 ${5 + i * 30}H95" stroke="#9FB2D0" stroke-width="2.5"/>`;
      s = `<rect x="5" y="5" width="90" height="90" fill="#fff" stroke="${INK}" stroke-width="4"/>${s}
        <circle cx="${20 + f.pos[0] * 30}" cy="${20 + f.pos[1] * 30}" r="11" fill="${COL[f.color || 'rosso'][0]}" stroke="${INK}" stroke-width="3"/>`;
    } else if (f.poly) {
      const w = Math.max(...f.poly.map(p => p[0])) + 1, h = Math.max(...f.poly.map(p => p[1])) + 1, u = 22;
      const x0 = 50 - w * u / 2, y0 = 50 - h * u / 2;
      s = f.poly.map(([x, y]) => `<rect x="${x0 + x * u}" y="${y0 + y * u}" width="${u}" height="${u}" fill="${COL[f.color || 'blu'][0]}" stroke="${INK}" stroke-width="3.5"/>`).join('');
    } else {
      const n = f.n || 1, r = f.size ? RS[f.size] : RN[n], fill = f.fill || 'pieno';
      const [c, line] = COL[f.color || 'blu'];
      const sw = fill === 'pieno' ? 3.5 : Math.max(3.5, r * .2);
      s = DOTS[n].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(${f.rot || 0})">
        <path d="${PATH[f.shape]}" transform="scale(${r})" fill="${fill === 'pieno' ? c : '#fff'}" stroke="${fill === 'pieno' ? INK : line}" stroke-width="${(sw / r).toFixed(3)}" stroke-linejoin="round"/>
        ${fill === 'punto' ? `<circle cy="${f.shape === 'triangolo' ? r * .22 : 0}" r="${Math.max(r * .3, 5.5)}" fill="${line}"/>` : ''}</g>`).join('');
    }
    return `<svg viewBox="0 0 100 100" role="img" aria-label="${nome(f)}">${s}</svg>`;
  }

  const ROT_NOME = { 0: 'in su', 45: 'in alto a destra', 90: 'a destra', 135: 'in basso a destra', 180: 'in giù', 225: 'in basso a sinistra', 270: 'a sinistra', 315: 'in alto a sinistra' };
  function nome(f) {
    if (f.segni) return f.segni.map(k => SEGNO_NOME[k]).join(', ') || 'casella vuota';
    if (f.pos) return `pallino nella riga ${f.pos[1] + 1}, colonna ${f.pos[0] + 1}`;
    if (f.poly) return 'figura di quadretti';
    return [f.n > 1 ? f.n + ' ×' : '', f.shape, f.color, f.fill || '', f.size || '', f.rot != null ? ROT_NOME[f.rot] : ''].filter(Boolean).join(' ');
  }
  /* due figure con la stessa firma sono uguali a vedersi */
  function sig(f) {
    if (f.segni) return 'g' + f.segni.slice().sort().join();
    if (f.pos) return 'p' + f.pos;
    if (f.poly) return 'q' + norm(f.poly).join('|');
    return [f.shape, f.color, f.fill || 'pieno', f.n || 1, f.size || '', ROTS.includes(f.shape) ? (f.rot || 0) : ''].join('/');
  }

  /* opzioni con i disegni: la risposta + alternative tutte diverse */
  function figOpts(answer, pool, n) {
    const seen = new Set([sig(answer)]), out = [answer];
    for (const f of pool) {
      if (out.length >= n) break;
      const k = sig(f);
      if (!seen.has(k)) { seen.add(k); out.push(f); }
    }
    return U.shuffle(out);
  }
  function figQ(q, options, answer, x = {}) {
    return Q.choice(q, options.map(f => ({ value: sig(f), label: draw(f), text: '' })), sig(answer),
      Object.assign({ style: 'figs', cols: options.length > 4 ? 3 : 4 }, x, { key: (x.visual || '') + sig(answer) + options.map(sig).sort().join() }));
  }
  const pick3 = a => U.sample(a, 3);

  /* ---------- matrici 2×2 e 3×3 ---------- */
  const DOM = { shape: SHAPES, color: COLS, fill: FILLS, size: SIZES, n: [1, 2, 3, 4], rot: [0, 90, 180, 270] };
  const NOMI = { shape: 'la forma', color: 'il colore', fill: 'il riempimento (vuota, con il punto, piena)', size: 'la grandezza', n: 'il numero di figure', rot: 'la direzione' };
  const RULE = { row: (r, c) => r, col: (r, c) => c, diagA: (r, c) => (r + c) % 3, diagB: (r, c) => (r - c + 3) % 3 };

  function baseFig() { return { shape: U.pick(SHAPES), color: U.pick(COLS), fill: 'pieno' }; }
  function values(attr, n) {
    if (attr === 'n') { const a = n === 3 ? [1, 2, 3] : U.pick([[1, 2], [2, 3], [2, 4], [1, 3]]); return U.pick([a, a.slice().reverse()]); }
    if (attr === 'size') { const a = n === 3 ? SIZES : ['piccolo', 'grande']; return U.pick([a, a.slice().reverse()]); }
    if (attr === 'rot') { const s = U.pick(DOM.rot), d = U.pick([90, 270]); return Array.from({ length: n }, (_, i) => (s + d * i) % 360); }
    if (attr === 'fill' && n === 2) return U.shuffle(['vuoto', 'pieno']);
    return U.sample(DOM[attr], n);
  }
  /* rules: [[attributo, 'row'|'col'|'diagA'|'diagB'], ...] */
  function matrix(n, rules) {
    const base = baseFig();
    if (rules.some(r => r[0] === 'rot')) base.shape = U.pick(ROTS);
    if (rules.some(r => r[0] === 'size')) base.size = 'medio';
    const vals = rules.map(([a]) => values(a, n));
    const cell = (r, c) => {
      const f = Object.assign({}, base);
      rules.forEach(([a, k], i) => { f[a] = vals[i][RULE[k](r, c)]; });
      return f;
    };
    const cells = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push(cell(r, c));
    const answer = cells[n * n - 1];
    // alternative: cambia una sola cosa (prima una per ogni regola), poi due
    const one = rules.map(([a], i) => {
      const pool = n === 2 || a === 'shape' ? DOM[a].filter(v => a !== 'n' || v <= 4) : vals[i];
      const near = U.shuffle(vals[i].filter(v => v !== answer[a])), far = U.shuffle(pool.filter(v => v !== answer[a] && !near.includes(v)));
      return near.concat(far).map(v => Object.assign({}, answer, { [a]: v }));
    });
    const pool = [];
    for (let k = 0; k < 2; k++) one.forEach(l => l[k] && pool.push(l[k]));
    if (one.length > 1) pool.push(Object.assign({}, one[0][0], { [rules[1][0]]: one[1][0][rules[1][0]] }));
    if (one.length > 1) pool.push(Object.assign({}, one[0][1] || one[0][0], { [rules[1][0]]: (one[1][1] || one[1][0])[rules[1][0]] }));
    one.forEach(l => l.slice(2).forEach(f => pool.push(f)));
    pool.push(Object.assign({}, answer, { color: COLS.find(c => c !== answer.color) }), Object.assign({}, answer, { color: COLS.filter(c => c !== answer.color)[1] }));
    return { n, rules, vals, cells, answer, options: figOpts(answer, pool, n === 2 ? 4 : 6) };
  }
  const grid = (cells, n) => `<div class="mx mx${n}">${cells.map((f, i) => i === cells.length - 1
    ? '<span class="mxc qhole" aria-label="casella da trovare">?</span>' : `<span class="mxc">${draw(f)}</span>`).join('')}</div>`;

  function spiega(m) {
    return m.rules.map(([a, k]) => {
      if (k === 'row') return `In ogni <b>riga</b> → ${NOMI[a]} resta uguale.`;
      if (k === 'col') return `In ogni <b>colonna</b> ↓ ${NOMI[a]} resta uguale.`;
      return `Guarda ${NOMI[a]}: in ogni riga ce ne sono <b>tre diversi</b>. Quale manca nell'ultima?`;
    }).join('<br>');
  }
  const DOMANDA = 'Quale figura manca?';
  const matrixQ = m => figQ(DOMANDA, m.options, m.answer, { visual: grid(m.cells, m.n), explain: spiega(m), m });

  const PAIRS2 = [['shape', 'color'], ['shape', 'fill'], ['shape', 'n'], ['shape', 'size'], ['color', 'n'], ['color', 'size'], ['color', 'rot'], ['fill', 'rot'], ['n', 'fill'], ['size', 'fill']];
  const facile = () => { const [a, b] = U.shuffle(U.pick(PAIRS2)); return matrix(2, [[a, 'row'], [b, 'col']]); };
  const medio = () => { const [a, b] = U.shuffle(U.pick(PAIRS2)); return matrix(3, [[a, 'row'], [b, 'col']]); };
  const DIAG = [['shape', 'color'], ['shape', 'fill'], ['color', 'fill'], ['shape', 'n'], ['color', 'n'], ['fill', 'n'], ['shape', 'size'], ['fill', 'size'], ['color', 'rot']];
  const difficile = () => {
    const [a, b] = U.shuffle(U.pick(DIAG));
    return matrix(3, U.pick([
      [[a, 'diagA'], [b, 'diagB']],
      [[a, 'diagA'], [b, 'row']], [[a, 'diagB'], [b, 'col']],
    ]));
  };

  /* somma e sottrazione di disegni: in ogni riga 1ª + 2ª = 3ª oppure 1ª − 2ª = 3ª */
  function somma(meno) {
    const K = Object.keys(SEGNI);
    const rows = [];
    let guard = 0;
    while (rows.length < 3 && guard++ < 500) {
      const s = U.shuffle(K), na = U.rnd(1, 2), nb = U.rnd(1, 2);
      const a = s.slice(0, na), b = s.slice(na, na + nb), ab = a.concat(b);
      const row = meno ? [ab, b, a] : [a, b, ab];
      if (rows.length === 2 && na + nb < 3) continue;                    // l'ultima riga non troppo facile
      if (rows.some(r => r[2].slice().sort().join() === row[2].slice().sort().join())) continue;
      rows.push(row);
    }
    const cells = rows.flat().map(segni => ({ segni })), answer = cells[8];
    const [x, y, z] = rows[2], S = k => ({ segni: k });
    const fuori = U.shuffle(K.filter(k => !x.includes(k) && !y.includes(k)));
    const pool = meno
      ? [S(y), S(x), S(z.concat(y[0])), S(z.concat(fuori[0])), S([fuori[1]]), S(y.concat(fuori[0])), S([fuori[0], fuori[1]])]
      : [S(z.slice(1)), S(z.slice(0, -1)), S(z.slice(1).concat(fuori[0])), S(x), S(z.concat(fuori[0])), S(y), S(z.slice(0, -1).concat(fuori[1]))];
    return { n: 3, cells, answer, meno, options: figOpts(answer, pool.filter(f => f.segni.length), 6) };
  }
  const sommaQ = m => figQ(m.meno ? 'Togli! Che cosa resta nell\'ultima riga?' : 'Metti insieme! Che cosa viene nell\'ultima riga?', m.options, m.answer, {
    visual: grid(m.cells, 3).replace('class="mx ', `class="mx op${m.meno ? 'meno' : 'piu'} `),
    explain: m.meno ? 'In ogni riga: prendi la <b>prima</b> figura e <b>cancella</b> le linee della seconda. Quello che resta è la terza.'
      : 'In ogni riga: metti la <b>prima</b> figura <b>sopra</b> la seconda. Insieme formano la terza.',
  });

  /* ---------- il tappeto bucato ---------- */
  const W = 300, H = 180, PEZZO = 78;
  const TINTE = [['#FFE3E3', '#D63A40'], ['#E4EDFE', '#2F6FEB'], ['#FFF3CF', '#C98A00'], ['#E3F5EA', '#1E8A47'], ['#F1E8FB', '#8E4EC6']];
  /* un disegno che riempie il rettangolo W×H; t = tipo, g = passo */
  const TESSUTI = {
    righeO: g => Array.from({ length: Math.ceil(H / g) + 1 }, (_, i) => `<path d="M0 ${i * g + g / 2}H${W}"/>`).join(''),
    righeV: g => Array.from({ length: Math.ceil(W / g) + 1 }, (_, i) => `<path d="M${i * g + g / 2} 0V${H}"/>`).join(''),
    diagSu: g => Array.from({ length: Math.ceil((W + H) / (g * 1.4)) + 1 }, (_, i) => `<path d="M${i * g * 1.4} 0L${i * g * 1.4 - H} ${H}"/>`).join(''),
    diagGiu: g => Array.from({ length: Math.ceil((W + H) / (g * 1.4)) + 1 }, (_, i) => `<path d="M${i * g * 1.4 - H} 0L${i * g * 1.4} ${H}"/>`).join(''),
    quadretti: g => TESSUTI.righeO(g) + TESSUTI.righeV(g),
    rete: g => TESSUTI.diagSu(g) + TESSUTI.diagGiu(g),
    pallini: g => { let s = ''; for (let y = g / 2; y < H + g; y += g) for (let x = g / 2; x < W + g; x += g) s += `<circle cx="${x}" cy="${y}" r="${g * .24}" stroke="none" fill="currentColor"/>`; return s; },
    onde: g => Array.from({ length: Math.ceil(H / g) + 2 }, (_, i) => {
      let d = `M-20 ${i * g}`;
      for (let x = -20; x < W + 20; x += 40) d += `q10 ${-g * .55} 20 0t20 0`;
      return `<path d="${d}"/>`;
    }).join(''),
    zigzag: g => Array.from({ length: Math.ceil(H / g) + 2 }, (_, i) => {
      let d = `M-15 ${i * g}`;
      for (let x = -15; x < W + 15; x += 30) d += `l15 ${-g * .55}l15 ${g * .55}`;
      return `<path d="${d}"/>`;
    }).join(''),
  };
  const TESS = Object.keys(TESSUTI);
  const SIMILI = { righeO: ['onde', 'righeV', 'zigzag', 'quadretti'], righeV: ['righeO', 'diagSu', 'quadretti', 'diagGiu'], diagSu: ['diagGiu', 'rete', 'righeV', 'righeO'], diagGiu: ['diagSu', 'rete', 'righeO', 'righeV'],
    quadretti: ['rete', 'righeO', 'righeV', 'pallini'], rete: ['quadretti', 'diagSu', 'diagGiu', 'zigzag'], pallini: ['quadretti', 'rete', 'onde', 'zigzag'], onde: ['zigzag', 'righeO', 'righeV', 'rete'], zigzag: ['onde', 'righeO', 'rete', 'diagSu'] };
  /* stoffa = {a:{t,g}, b?:{t,g}, split?:'v'|'h', at?} → disegno completo */
  function stoffa(d) {
    if (!d.b) return TESSUTI[d.a.t](d.a.g);
    const [w, h] = d.split === 'v' ? [d.at, H] : [W, d.at];
    const [x2, y2] = d.split === 'v' ? [d.at, 0] : [0, d.at];
    return `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${TESSUTI[d.a.t](d.a.g)}</svg>
      <svg x="${x2}" y="${y2}" width="${W - x2}" height="${H - y2}" viewBox="${x2} ${y2} ${W - x2} ${H - y2}">${TESSUTI[d.b.t](d.b.g)}</svg>
      <path d="${d.split === 'v' ? `M${d.at} 0V${H}` : `M0 ${d.at}H${W}`}" stroke-width="7"/>`;
  }
  const telo = (d, tinta, vb, cls = '') => `<svg class="${cls}" viewBox="${vb.join(' ')}" role="img" aria-label="pezzo di stoffa"><rect width="${W}" height="${H}" fill="${tinta[0]}"/><g fill="none" stroke="${tinta[1]}" color="${tinta[1]}" stroke-width="5">${stoffa(d)}</g></svg>`;
  function tappeto(i) {
    const tinta = U.pick(TINTE), due = i >= 3;
    const g = () => U.pick([20, 26]);
    const t = U.pick(TESS), a = { t, g: g() };
    const hx = U.rnd(24, W - PEZZO - 24), hy = U.rnd(20, H - PEZZO - 20);
    let d, alt;
    if (!due) {
      d = { a };
      alt = SIMILI[t].map(x => ({ a: { t: x, g: a.g } }));
      alt.splice(1, 0, { a: { t, g: a.g === 20 ? 38 : 13 } });
    } else {
      const b = { t: U.pick(SIMILI[t]), g: a.g }, split = U.pick(['v', 'h']);
      const at = split === 'v' ? hx + U.pick([26, 39, 52]) : hy + U.pick([26, 39, 52]);
      const altro = U.pick(SIMILI[t].filter(x => x !== b.t));
      d = { a, b, split, at };
      alt = [{ a: b, b: a, split, at }, { a }, { a: b }, { a, b: { t: altro, g: a.g }, split, at }, { a: { t: altro, g: a.g }, b, split, at }];
    }
    const vb = [hx, hy, PEZZO, PEZZO], n = due ? 6 : 4;
    const opts = U.shuffle([d, ...alt.slice(0, n - 1)]);
    return Q.choice('Quale toppa ripara il tappeto?', opts.map(o => ({ value: JSON.stringify(o), label: telo(o, tinta, vb, 'toppa'), text: '' })), JSON.stringify(d), {
      key: JSON.stringify([d, hx, hy]), style: 'figs', cols: n === 6 ? 3 : 4,
      visual: `<div class="tappeto">${telo(d, tinta, [0, 0, W, H])}<span class="qhole" style="left:${hx / W * 100}%;top:${hy / H * 100}%;width:${PEZZO / W * 100}%;height:${PEZZO / H * 100}%">?</span></div>`,
      explain: due ? 'Segui con il dito le linee <b>intorno al buco</b>: il disegno cambia proprio lì dentro!' : 'Segui con il dito le linee <b>intorno al buco</b>: devono continuare dentro la toppa.',
    });
  }

  /* ---------- serie di figure ---------- */
  const fila = cells => `<div class="fila" style="--n:${cells.length + 1}">${cells.map(f => `<span class="mxc">${draw(f)}</span>`).join('')}<span class="mxc qhole">?</span></div>`;
  const serieQ = (cells, answer, pool, explain) => figQ('Quale figura continua la fila?', figOpts(answer, pool, 4), answer, { visual: fila(cells), explain });
  const RITMI = ['ABABAB', 'AABAAB', 'ABBABB', 'ABCABC', 'ABABAB', 'ABCABC'];
  function ritmo() {
    const p = U.pick(RITMI), k = Math.max(...[...p].map(x => 'ABC'.indexOf(x))) + 1;
    const a = U.pick(k === 3 ? ['shape', 'color', 'tutto'] : ['shape', 'color', 'fill', 'tutto']);
    const b = baseFig(), sh = pick3(SHAPES), co = U.shuffle(COLS), fi = U.shuffle(FILLS);
    const F = [0, 1, 2].map(i => a === 'tutto' ? { shape: sh[i], color: co[i], fill: 'pieno' } : Object.assign({}, b, { [a]: { shape: sh, color: co, fill: fi }[a][i] }));
    const seq = [...p].map(x => F['ABC'.indexOf(x)]), answer = seq[5];
    const pool = U.shuffle(F.filter(f => sig(f) !== sig(answer)));
    const alt = DOM.shape.filter(s => !F.some(f => f.shape === s)).slice(0, 1).map(s => Object.assign({}, answer, { shape: s }));
    return serieQ(seq.slice(0, 5), answer, pool.concat(alt, SHAPES.map(s => Object.assign({}, answer, { shape: s }))),
      `Il gruppo che si ripete è fatto di <b>${p.startsWith('ABC') || p === 'AABAAB' || p === 'ABBABB' ? 'tre' : 'due'}</b> figure. Dillo ad alta voce, come un ritornello!`);
  }
  const GIRO = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
  function gira() {
    return U.mix([
      [3, () => { // freccia che gira
        const st = U.pick([90, 270, 45, 315]), s = U.rnd(0, 7) * 45, b = Object.assign(baseFig(), { shape: 'freccia' });
        const s0 = st % 90 ? s : Math.round(s / 90) * 90 % 360;
        const at = i => Object.assign({}, b, { rot: (s0 + st * i) % 360 });
        const answer = at(4);
        return serieQ([0, 1, 2, 3].map(at), answer, U.shuffle([at(3), at(5), at(6), at(2)]), 'La freccia gira sempre <b>della stessa quantità</b>, come una lancetta. Gira la testa con lei!');
      }],
      [2, () => { // figure che crescono o calano
        const su = U.pick([true, false]), st = U.pick([1, 1, 2]), b = baseFig();
        const ns = st === 2 ? [2, 4, 6] : U.pick([[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]]);
        const l = su ? ns : ns.slice().reverse(), at = n => Object.assign({}, b, { n });
        const vis = l.slice(0, -1), ans = l[l.length - 1];
        return serieQ(vis.map(at), at(ans), U.shuffle([1, 2, 3, 4, 5, 6].filter(n => n !== ans && Math.abs(n - ans) < 4)).map(at), `Conta le figure in ogni casella: ${vis.join(', ')}… Quante ne vengono dopo?`);
      }],
      [3, () => { // pallino che cammina
        const st = U.pick([1, 7, 2, 6]), s = U.rnd(0, 7), color = U.pick(COLS), at = i => ({ pos: GIRO[(s + st * i) % 8], color });
        return serieQ([0, 1, 2, 3].map(at), at(4), U.shuffle([at(3), { pos: [1, 1], color }, { pos: GIRO[(s + st * 4 + 1) % 8], color }, { pos: GIRO[(s + st * 4 + 7) % 8], color }, at(2)]), `Il pallino cammina lungo il bordo: ogni volta fa <b>${st === 1 || st === 7 ? 'un passo' : 'due passi'}</b> nella stessa direzione.`);
      }],
    ]);
  }
  /* due ritmi insieme: la forma ogni 2, il colore (o il riempimento) ogni 3 */
  function doppio() {
    const a = U.pick(['color', 'fill', 'n']), sh = U.sample(SHAPES, 2), v = a === 'n' ? [1, 2, 3] : U.shuffle(DOM[a]), b = baseFig();
    const giro = U.pick([[2, 3], [3, 2]]), forme = giro[0] === 3 ? pick3(SHAPES) : sh, altri = giro[1] === 3 ? v : v.slice(0, 2);
    const at = i => Object.assign({}, b, { shape: forme[i % forme.length], [a]: altri[i % altri.length] });
    const answer = at(5), pool = [];
    forme.forEach(s => altri.forEach(x => pool.push(Object.assign({}, answer, { shape: s, [a]: x }))));
    return serieQ([0, 1, 2, 3, 4].map(at), answer, U.shuffle(pool), `Ci sono <b>due ritmi insieme</b>: segui prima solo la forma, poi solo ${NOMI[a]}.`);
  }

  /* ---------- serie di numeri ---------- */
  function numeri(livello) {
    const T = livello === 1 ? [
      () => { const s = U.pick([2, 5, 10]), a = s === 10 ? U.rnd(0, 40) : s * U.rnd(0, 6); return [i => a + s * i, `Ogni volta si aggiunge <b>${s}</b>.`]; },
      () => { const s = U.pick([1, 2, 3]), a = U.rnd(16, 40); return [i => a - s * i, `Ogni volta si toglie <b>${s}</b>.`]; },
      () => { const s = U.pick([3, 4]), a = U.rnd(0, 10); return [i => a + s * i, `Ogni volta si aggiunge <b>${s}</b>.`]; },
      () => { const a = U.rnd(60, 99); return [i => a - 10 * i, 'Ogni volta si toglie <b>10</b>.']; },
    ] : [
      () => { const a = U.rnd(1, 5); return [i => a * 2 ** i, 'Ogni numero è il <b>doppio</b> di quello prima.']; },
      () => { const a = U.rnd(1, 20); return [i => a + i * (i + 1) / 2, 'Si aggiunge <b>1</b>, poi <b>2</b>, poi <b>3</b>, poi <b>4</b>…']; },
      () => { const a = U.rnd(1, 20), [p, q] = U.pick([[1, 2], [1, 3], [2, 3], [5, 1], [10, 1]]); return [i => a + Math.ceil(i / 2) * p + Math.floor(i / 2) * q, `Si aggiunge una volta <b>${p}</b> e una volta <b>${q}</b>.`]; },
      () => { const a = U.rnd(5, 20), [p, q] = U.pick([[3, 1], [4, 2], [5, 2], [10, 1]]); return [i => a + Math.ceil(i / 2) * p - Math.floor(i / 2) * q, `Una volta si aggiunge <b>${p}</b>, una volta si toglie <b>${q}</b>.`]; },
      () => { const a = U.rnd(1, 9), b = U.rnd(20, 40); return [i => i % 2 ? b - (i - 1) / 2 : a + i / 2, 'Sono <b>due file mescolate</b>: guarda un numero sì e uno no.']; },
    ];
    const [fn, explain] = U.pick(T)();
    const n = 6, hole = livello === 1 && Math.random() < .4 ? U.rnd(2, 4) : 5;
    const v = Array.from({ length: n }, (_, i) => fn(i));
    return Q.num('Quale numero manca?', v[hole], {
      key: v.join() + hole, explain, v,
      visual: `<div class="sentence serienum">${v.map((x, i) => i === hole ? '<span class="blank">?</span>' : `<span>${x}</span>`).join('')}</div>`,
      say: 'Quale numero manca? ' + v.map((x, i) => i === hole ? '...' : x).join(', '),
    });
  }

  /* ---------- l'intruso ---------- */
  function intruso() {
    // una sola caratteristica distingue l'intruso; un'altra cambia a coppie (2+2+2) per confondere
    const a = U.pick(['shape', 'color', 'fill', 'n', 'size']);
    const noise = U.pick(['shape', 'color', 'fill'].filter(x => x !== a && !(a === 'shape' && x === 'shape')));
    const b = baseFig();
    if (a === 'size') b.size = 'grande';
    const [v, w] = a === 'n' ? U.pick([[2, 3], [3, 4], [3, 2], [4, 3]]) : a === 'size' ? ['grande', 'piccolo'] : a === 'fill' ? U.pick([['pieno', 'vuoto'], ['vuoto', 'pieno'], ['vuoto', 'punto']]) : U.sample(DOM[a], 2);
    const nv = U.sample(DOM[noise], 3);
    const l = [0, 1, 2, 3, 4, 5].map(i => Object.assign({}, b, { [noise]: nv[Math.floor(i / 2)], [a]: i ? v : w }));
    return { l, a, noise };
  }
  function intrusoQ() {
    const { l, a, noise } = intruso(), answer = l[0], mix = U.shuffle(l);
    const D = { shape: 'la forma', color: 'il colore', fill: 'come sono riempite (vuote o piene)', n: 'quante figure ci sono', size: 'quanto sono grandi' };
    // le figure uguali fra loro hanno valori diversi, così l'errore si segna su quella toccata
    return Q.choice('Trova l\'intruso! Quale figura non va con le altre?', mix.map((f, i) => ({ value: f === answer ? 'x' : i, label: draw(f), text: '' })), 'x', {
      key: mix.map(sig).join(), style: 'figs', cols: 3, f: { l, a, noise },
      explain: `Guarda <b>${D[a]}</b>: in cinque caselle è uguale, in una no.`,
    });
  }

  /* ---------- analogie con le figure ---------- */
  function analogia(due) {
    const T = {
      fill: () => U.sample(FILLS, 2), size: () => U.sample(SIZES, 2), n: () => U.pick([[1, 2], [2, 3], [3, 4], [2, 1], [3, 2], [4, 3], [1, 3]]),
      color: () => U.sample(COLS, 2), rot: () => U.sample(DOM.rot, 2),
    };
    const combo = due ? U.pick([['fill', 'n'], ['color', 'n'], ['color', 'size'], ['fill', 'size'], ['fill', 'rot'], ['color', 'rot']]) : [U.pick(Object.keys(T))];
    const base = baseFig(), conRot = combo.includes('rot');
    if (combo.includes('size')) base.size = 'medio';
    const [s1, s2] = U.sample(conRot ? ROTS : SHAPES, 2);
    const A = Object.assign({}, base, { shape: s1 }), B = Object.assign({}, base, { shape: s1 });
    const vals = combo.map(a => [a, T[a]()]);
    vals.forEach(([a, [x, y]]) => { A[a] = x; B[a] = y; });
    const CC = Object.assign({}, A, { shape: s2 }), D = Object.assign({}, B, { shape: s2 });
    const pool = [B, CC];
    vals.forEach(([a, [x, y]]) => {
      if (due) pool.push(Object.assign({}, D, { [a]: x }));
      const z = (a === 'rot' ? DOM.rot : DOM[a]).find(v => v !== x && v !== y);
      pool.push(Object.assign({}, D, { [a]: z }));
    });
    const options = figOpts(D, U.shuffle(pool.slice(0, due ? 4 : 3)).concat(pool), 4);
    const CHE = { fill: 'come è riempita', size: 'la grandezza', n: 'quante sono', color: 'il colore', rot: 'la direzione' };
    return figQ('La prima coppia cambia così. E la seconda?', options, D, {
      visual: `<div class="analog"><span class="mxc">${draw(A)}</span><i>➜</i><span class="mxc">${draw(B)}</span><span class="mxc">${draw(CC)}</span><i>➜</i><span class="mxc qhole">?</span></div>`,
      explain: `Che cosa è cambiato nella prima coppia? ${combo.map(a => `<b>${CHE[a]}</b>`).join(' e ')}. Fai lo stesso con la seconda.`, parti: { A, B, C: CC, D },
    });
  }

  /* ---------- figure girate e allo specchio ---------- */
  const norm = p => { const mx = Math.min(...p.map(q => q[0])), my = Math.min(...p.map(q => q[1])); return p.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
  const giraP = (p, k) => { let q = p; for (let i = 0; i < k; i++) q = q.map(([x, y]) => [-y, x]); return norm(q); };
  const specchio = p => norm(p.map(([x, y]) => [-x, y]));
  const PEZZI = [ // tutti diversi dalla loro immagine allo specchio, anche girandoli
    [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
    [[1, 0], [1, 1], [0, 1], [0, 2], [0, 3]], [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    [[0, 0], [1, 0], [1, 1], [1, 2], [2, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [2, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [1, 0]],
  ].map(norm);
  const giri = p => [0, 1, 2, 3].map(k => giraP(p, k));
  const congr = (p, q) => giri(p).concat(giri(specchio(p))).some(x => x.join('|') === norm(q).join('|'));
  function girata(sfida) {
    const p = U.pick(PEZZI), st = U.rnd(0, 3), color = U.pick(COLS), k = U.rnd(1, 3);
    const M = q => ({ poly: q, color }), base = giraP(p, st), answer = giraP(base, k);
    const pool = sfida ? U.shuffle(giri(specchio(base))).map(M)
      : U.shuffle(PEZZI.filter(q => !congr(p, q))).sort((a, b) => (Math.abs(a.length - p.length)) - (Math.abs(b.length - p.length))).slice(0, 5).map(q => M(giraP(q, U.rnd(0, 3))));
    return figQ(sfida ? 'Quale è la stessa figura, solo girata? Attento a quelle allo specchio!' : 'Quale è la stessa figura, solo girata?', figOpts(M(answer), pool, 4), M(answer), {
      visual: `<div class="solo">${draw(M(base))}</div>`, p: { base, answer },
      explain: sfida ? 'Immagina di far girare il foglio sul tavolo, <b>senza voltarlo</b>. Se devi voltarlo, è la figura allo specchio!' : 'Immagina di far girare il foglio sul tavolo. Conta i quadretti di ogni pezzo!',
    });
  }
  function allospecchio() {
    const color = U.pick(COLS), M = q => ({ poly: q, color });
    let p, opt;
    do { p = giraP(U.pick(PEZZI), U.rnd(0, 3)); opt = [p, giraP(p, 2), giraP(specchio(p), 2), giraP(p, 1), giraP(specchio(p), 1)]; } while (new Set(opt.concat([specchio(p)]).map(x => x.join('|'))).size < 4);
    const answer = M(specchio(p));
    return figQ('Come diventa la figura nello specchio?', figOpts(answer, opt.slice(0, 3).concat(U.shuffle(opt.slice(3))).map(M), 4), answer, {
      visual: `<div class="spec"><span class="mxc">${draw(M(p))}</span><i class="vetro" aria-hidden="true"></i><span class="mxc qhole">?</span></div>`, p: { base: p },
      explain: 'Nello specchio quello che è vicino alla riga resta vicino: la <b>destra</b> e la <b>sinistra</b> si scambiano, ma l\'alto resta in alto.',
    });
  }

  /* ---------- indizi ---------- */
  const FORME_I = { cerchio: 'un cerchio', quadrato: 'un quadrato', triangolo: 'un triangolo', stella: 'una stella' };
  const COL_I = { rosso: 'rossa', blu: 'blu', giallo: 'gialla' }, FILL_I = { pieno: 'piena', vuoto: 'vuota' }, SIZE_I = { piccolo: 'piccola', grande: 'grande' };
  function indizi() {
    for (;;) {
      const all = [];
      for (const shape in FORME_I) for (const color in COL_I) for (const fill in FILL_I) for (const size in SIZE_I) all.push({ shape, color, fill, size });
      const fs = U.sample(all, 6), x = fs[0];
      const altro = (o, k) => U.pick(Object.keys(o).filter(z => z !== x[k]));
      const ns = altro(FORME_I, 'shape'), nc = altro(COL_I, 'color');
      const cl = U.sample([
        ['Non è ' + FORME_I[ns] + '.', f => f.shape !== ns], ['Non è ' + COL_I[nc] + '.', f => f.color !== nc],
        ['È ' + COL_I[x.color] + '.', f => f.color === x.color], ['È ' + FILL_I[x.fill] + '.', f => f.fill === x.fill], ['È ' + SIZE_I[x.size] + '.', f => f.size === x.size],
      ], 3);
      // tutti gli indizi devono servire, e insieme devono lasciare una sola figura
      const ok = l => fs.filter(f => l.every(c => c[1](f))).length;
      if (ok(cl) !== 1 || cl.some((_, i) => ok(cl.filter((__, j) => j !== i)) === 1)) continue;
      const testo = cl.map(c => c[0]);
      return figQ('Qual è la figura misteriosa?', U.shuffle(fs), x, {
        visual: `<ol class="indizi">${testo.map(t => `<li>${t}</li>`).join('')}</ol>`, say: 'Qual è la figura misteriosa? ' + testo.join(' '),
        explain: 'Leggi un indizio alla volta e <b>scarta</b> con il dito le figure che non vanno bene.', t: { fs, cl, x },
      });
    }
  }
  const CORSA = [['🐱', 'il gatto', 'del gatto'], ['🐶', 'il cane', 'del cane'], ['🐮', 'la mucca', 'della mucca'], ['🐰', 'il coniglio', 'del coniglio'], ['🐸', 'la rana', 'della rana'],
    ['🐷', 'il maiale', 'del maiale'], ['🦊', 'la volpe', 'della volpe'], ['🐢', 'la tartaruga', 'della tartaruga'], ['🦁', 'il leone', 'del leone'], ['🐭', 'il topo', 'del topo']];
  const Cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function corsa(n) {
    const l = U.sample(CORSA, n), frasi = [];
    for (let i = 0; i < n - 1; i++) frasi.push(Math.random() < .5 || n === 3 && i === 0 ? `${Cap(l[i][1])} arriva prima ${l[i + 1][2]}.` : `${Cap(l[i + 1][1])} arriva dopo ${l[i][1]}.`);
    const ord = ['primo', 'secondo', 'terzo', 'quarto'], k = n === 3 ? U.pick([0, 2]) : U.rnd(0, 3), come = k === n - 1 ? 'ultimo' : ord[k];
    const testo = n === 3 ? frasi : U.shuffle(frasi), q = `Chi arriva ${come}?`;
    return Q.choice(q, U.shuffle(l).map(a => ({ value: a[1], label: `<span class="be">${a[0]}</span><span class="bt">${Cap(a[1])}</span>`, text: a[1] })), l[k][1], {
      visual: `<ol class="indizi">${testo.map(t => `<li>${t}</li>`).join('')}</ol>`, say: testo.join(' ') + ' ' + q, style: 'buckets', cols: n === 3 ? 3 : 2,
      explain: `La fila giusta è: ${l.map(a => a[0]).join(' → ')}`, t: { l: l.map(a => a[1]), testo, k },
    });
  }

  /* ---------- bilance e valori nascosti ---------- */
  const FRUTTA = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐', '🥝', '🍋'];
  const bil = (sx, dx) => `<div class="bil"><svg viewBox="0 0 300 112" role="img" aria-label="${sx} pesa come ${dx}">
      <path d="M150 22V92M112 98H188M40 34H260" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="150" cy="28" r="9" fill="#FFC83D" stroke="${INK}" stroke-width="4"/>
      <path d="M12 72H128Q120 92 70 92T12 72ZM172 72H288Q280 92 230 92T172 72Z" fill="#E6ECF6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M40 34L18 72M40 34L122 72M260 34L178 72M260 34L282 72" stroke="${INK}" stroke-width="2.5"/></svg>
      <span class="pt sx">${sx}</span><span class="pt dx">${dx}</span></div>`;
  function bilancia() {
    const [a, b, c] = U.sample(FRUTTA, 3);
    if (Math.random() < .6) {
      const k = U.rnd(2, 4), m = U.rnd(2, 3);
      return Q.num(`${a.repeat(m)} pesano come quante ${b}?`, k * m, {
        key: 'b' + k + m + a + b, visual: bil(a, b.repeat(k)), say: `La bilancia è in equilibrio. Quante ne servono dall'altra parte per pesare come ${m}?`,
        explain: `Ogni ${a} vale ${k} ${b}. Allora ${m} volte ${k}…`,
      });
    }
    const k = 2, m = U.rnd(2, 3);
    return Q.num(`${a} pesa come quante ${c}?`, k * m, {
      key: 'c' + m + a + b + c, visual: `<div class="bil2">${bil(a, b.repeat(k))}${bil(b, c.repeat(m))}</div>`, say: 'Guarda le due bilance. Quante ne servono per pesare come la prima?',
      explain: `Scambia: al posto di ogni ${b} metti ${c.repeat(m)}. Quante ${c} in tutto?`,
    });
  }
  function valori() {
    const [a, b, c] = U.sample(FRUTTA, 3), x = U.rnd(1, 10), y = U.rnd(1, 9), z = U.rnd(1, 9);
    const L = t => `<div class="eq">${t}</div>`;
    if (Math.random() < .55) return Q.num(`Quanto vale ${b}?`, y, {
      key: [a, b, x, y].join(), visual: L(`${a} + ${a} = ${2 * x}`) + L(`${a} + ${b} = ${x + y}`), say: 'Ogni frutto vale un numero. Quanto vale l\'ultimo?',
      explain: `Comincia dalla prima riga: due ${a} uguali fanno ${2 * x}, quindi ${a} = ${x}.`, e: { x, y },
    });
    return Q.num(`Quanto vale ${c}?`, z, {
      key: [a, b, c, x, y, z].join(), visual: L(`${a} + ${a} = ${2 * x}`) + L(`${a} + ${b} = ${x + y}`) + L(`${b} + ${c} = ${y + z}`), say: 'Ogni frutto vale un numero. Quanto vale l\'ultimo?',
      explain: `Una riga alla volta: ${a} = ${x}, poi ${b} = ${y}, e infine ${c}.`, e: { x, y, z },
    });
  }

  /* ---------- sudoku con i simboli ---------- */
  function sudoku(n, vuote) { // n = 4 (riquadri 2×2) oppure 6 (riquadri 3×2)
    const bw = n === 4 ? 2 : 3, bh = 2;
    const can = (g, i, v) => {
      const r = Math.floor(i / n), c = i % n, br = r - r % bh, bc = c - c % bw;
      for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v || g[(br + Math.floor(k / bw)) * n + bc + k % bw] === v) return false;
      return true;
    };
    const full = g => { const i = g.indexOf(0); if (i < 0) return true; for (const v of U.shuffle(Array.from({ length: n }, (_, k) => k + 1))) if (can(g, i, v)) { g[i] = v; if (full(g)) return true; g[i] = 0; } return false; };
    const count = (g, max = 2) => { const i = g.indexOf(0); if (i < 0) return 1; let t = 0; for (let v = 1; v <= n && t < max; v++) if (can(g, i, v)) { g[i] = v; t += count(g, max - t); g[i] = 0; } return t; };
    const sol = Array(n * n).fill(0); full(sol);
    const g = sol.slice();
    let left = vuote;
    for (const i of U.shuffle(g.map((_, k) => k))) { if (!left) break; const v = g[i]; g[i] = 0; if (count(g.slice()) === 1) left--; else g[i] = v; }
    return { n, bw, bh, sol, g, count };
  }

  return { draw, sig, nome, matrix, matrixQ, facile, medio, difficile, somma, sommaQ, tappeto, ritmo, gira, doppio, numeri, intrusoQ, analogia, girata, allospecchio, indizi, corsa, bilancia, valori, sudoku, RULE, DOM, PEZZI, giri, specchio, grid, fila };
})();

/* ---------- motore del sudoku: scegli la casella, poi il simbolo ---------- */
Engines.sudoku = function (root, d, api) {
  const SIMB = d.simboli, timers = [];
  let round = 0, errors = 0, tot = 0, fatte = 0;
  const all = d.tavole.reduce((a, t) => a + t.g.filter(v => !v).length, 0);

  function play() {
    const t = d.tavole[round], g = t.g.slice(), n = t.n;
    let sel = g.indexOf(0);
    root.innerHTML = '';
    const el = U.h(`<div class="sud">
        <section class="qcard"><div class="qhead"><button class="speak" aria-label="Ascolta">🔊</button>
          <p class="qtext">Ogni figura <b>una volta sola</b> in ogni riga, colonna e riquadro.</p></div>
          <div class="sudgrid" style="--n:${n}"></div><div class="hint" hidden></div></section>
        <div class="sudtray" style="--n:${n}">${SIMB.slice(0, n).map((s, i) => `<button class="opt" data-v="${i + 1}" aria-label="metti ${s}">${s}</button>`).join('')}</div></div>`);
    const box = el.querySelector('.sudgrid'), hint = el.querySelector('.hint');
    el.querySelector('.speak').onclick = () => Voice.speak('Ogni figura una volta sola in ogni riga, in ogni colonna e in ogni riquadro.');
    g.forEach((v, i) => {
      const r = Math.floor(i / n), c = i % n;
      const b = U.h(`<button class="sc${v ? ' fisso' : ''}${(c + 1) % t.bw === 0 && c < n - 1 ? ' br' : ''}${(r + 1) % t.bh === 0 && r < n - 1 ? ' bb' : ''}" data-i="${i}"></button>`);
      b.onclick = () => { if (!g[i]) { sel = i; Sound.play('tap'); paint(); } };
      box.append(b);
    });
    const boxOf = i => [Math.floor(Math.floor(i / n) / t.bh), Math.floor(i % n / t.bw)].join();
    const vede = (i, j) => i !== j && (i % n === j % n || Math.floor(i / n) === Math.floor(j / n) || boxOf(i) === boxOf(j));
    function paint() {
      [...box.children].forEach((b, i) => {
        b.textContent = g[i] ? SIMB[g[i] - 1] : '';
        b.setAttribute('aria-label', `riga ${Math.floor(i / n) + 1}, colonna ${i % n + 1}: ${g[i] ? SIMB[g[i] - 1] : 'vuota'}`);
        b.classList.toggle('sel', i === sel);
        b.classList.toggle('vede', sel >= 0 && vede(sel, i));
      });
    }
    el.querySelectorAll('.sudtray .opt').forEach(b => b.onclick = () => {
      const v = +b.dataset.v;
      if (sel < 0 || g[sel]) return;
      const cell = box.children[sel];
      if (t.sol[sel] === v) {
        g[sel] = v; fatte++; tot++; hint.hidden = true;
        cell.classList.add('mio');
        Sound.play('ok');
        api.progress(fatte / all);
        const next = g.indexOf(0, sel), nx = next < 0 ? g.indexOf(0) : next;
        sel = nx; paint();
        if (nx < 0) {
          api.cheer(); round++;
          timers.push(setTimeout(() => round < d.tavole.length ? play()
            : api.done(Math.max(0, 1 - errors / Math.max(4, all)), errors ? `Sudoku finito con <b>${errors} ${errors === 1 ? 'errore' : 'errori'}</b>` : 'Sudoku finito <b>senza errori</b>!'), 1200));
        }
      } else {
        errors++; tot++;
        Sound.play('ko');
        cell.classList.remove('no'); void cell.offsetWidth; cell.classList.add('no');
        // spiega: dove si trova già quel simbolo?
        const gia = g.findIndex((x, j) => x === v && vede(sel, j));
        const dove = gia < 0 ? '' : Math.floor(gia / n) === Math.floor(sel / n) ? 'in questa <b>riga</b>' : gia % n === sel % n ? 'in questa <b>colonna</b>' : 'in questo <b>riquadro</b>';
        hint.innerHTML = '💡 ' + (dove ? `${SIMB[v - 1]} c'è già ${dove}.` : `Qui non va ${SIMB[v - 1]}: guarda bene quali figure mancano nella riga, nella colonna e nel riquadro.`);
        hint.hidden = false;
      }
    });
    paint();
    root.append(el);
    if (Store.d.settings.read && !round) timers.push(setTimeout(() => el.querySelector('.speak').click(), 300));
  }
  api.progress(0);
  play();
  return () => timers.forEach(clearTimeout);
};

(() => {
  const L = Logica;
  const ANIM = ['🐱', '🐶', '🐸', '🐷', '🦊', '🐼'], FORME = ['🔴', '🟦', '⭐', '💚', '🔶', '🟣'], FRU = ['🍎', '🍌', '🍇', '🍓', '🥝', '🍊'];
  const sud = (n, vuote, quante) => () => ({ simboli: U.pick([ANIM, FORME, FRU]), tavole: Array.from({ length: quante }, () => L.sudoku(n, vuote)) });
  const gen = (n, fn) => () => U.gen(n, fn);

  /* intrusi: [tre che stanno insieme, l'intruso, perché] */
  const INTRUSI = [
    [['🍎', '🍌', '🍐'], '🥕', 'Gli altri sono <b>frutti</b>, la carota è un ortaggio.'],
    [['🚗', '🚌', '🚲'], '⛵', 'Gli altri vanno sulla <b>strada</b>, la barca va sull\'acqua.'],
    [['🐶', '🐱', '🐰'], '🐟', 'Gli altri hanno <b>quattro zampe</b>, il pesce ha le pinne.'],
    [['🦅', '🦆', '🦉'], '🐴', 'Gli altri sono <b>uccelli</b>, il cavallo no.'],
    [['👕', '👖', '🧦'], '🍕', 'Gli altri si <b>indossano</b>, la pizza si mangia.'],
    [['🎸', '🎹', '🥁'], '📺', 'Gli altri sono <b>strumenti musicali</b>.'],
    [['☀️', '🌧️', '❄️'], '🪑', 'Gli altri parlano del <b>tempo</b> che fa.'],
    [['✏️', '📏', '✂️'], '🍦', 'Gli altri si usano a <b>scuola</b>.'],
    [['👁️', '👂', '👃'], '👟', 'Gli altri sono <b>parti del corpo</b>.'],
    [['🐄', '🐖', '🐔'], '🦁', 'Gli altri vivono nella <b>fattoria</b>, il leone è selvatico.'],
    [['⚽', '🏀', '🎾'], '🎲', 'Gli altri sono <b>palle</b>, il dado ha le facce piatte.'],
    [['🌹', '🌻', '🌷'], '🍄', 'Gli altri sono <b>fiori</b>, il fungo no.'],
    [['🐝', '🦋', '🐞'], '🐘', 'Gli altri sono <b>insetti</b>.'],
    [['🥛', '🧃', '☕'], '🍞', 'Gli altri si <b>bevono</b>, il pane si mangia.'],
    [['✈️', '🚁', '🎈'], '🚂', 'Gli altri <b>volano</b>, il treno va sulle rotaie.'],
    [['🐳', '🦈', '🐙'], '🐪', 'Gli altri vivono nel <b>mare</b>, il cammello nel deserto.'],
    [['🔨', '🪛', '🪚'], '🎂', 'Gli altri sono <b>attrezzi</b> da lavoro.'],
    [['🛏️', '🪑', '🛋️'], '🌳', 'Gli altri sono <b>mobili</b> della casa.'],
    [['🍰', '🍪', '🍩'], '🧀', 'Gli altri sono <b>dolci</b>, il formaggio è salato.'],
    [['👨‍🍳', '👩‍🚒', '👨‍⚕️'], '🧸', 'Gli altri sono <b>mestieri</b>, l\'orsetto è un giocattolo.'],
  ];
  const intrusi = () => U.sample(INTRUSI, 10).map(([l, x, p]) => Q.choice('Trova l\'intruso! Chi non c\'entra?', U.shuffle([...l, x]), x, { style: 'pics', cols: 2, explain: p }));

  /* analogie: A sta a B come C sta a … [A, B, C, risposta, altre, perché] */
  const ANALOGIE = [
    ['🐦', 'nido', '🐝', 'alveare', ['fiore', 'miele'], 'È la sua <b>casa</b>.'],
    ['🐶', 'cuccia', '🐴', 'stalla', ['sella', 'prato'], 'È il posto dove <b>dorme</b>.'],
    ['🐟', 'nuota', '🦅', 'vola', ['nido', 'becco'], 'È come si <b>muove</b>.'],
    ['🐱', 'miagola', '🐶', 'abbaia', ['muggisce', 'corre'], 'È il suo <b>verso</b>.'],
    ['🐄', 'vitello', '🐔', 'pulcino', ['uovo', 'gallo'], 'È il suo <b>cucciolo</b>.'],
    ['🐑', 'lana', '🐔', 'uova', ['piume', 'pollaio'], 'È quello che ci <b>dà</b>.'],
    ['☀️', 'giorno', '🌙', 'notte', ['stella', 'buio'], 'È <b>quando</b> si vede.'],
    ['🔥', 'caldo', '🧊', 'freddo', ['acqua', 'inverno'], 'Dice <b>com\'è</b>.'],
    ['👁️', 'vedere', '👂', 'sentire', ['parlare', 'orecchino'], 'È a che cosa <b>serve</b>.'],
    ['🦶', 'scarpa', '✋', 'guanto', ['dito', 'anello'], 'È quello che la <b>copre</b>.'],
    ['🚗', 'strada', '🚂', 'rotaie', ['stazione', 'fumo'], 'È <b>dove</b> va.'],
    ['🚢', 'mare', '✈️', 'cielo', ['ali', 'valigia'], 'È <b>dove</b> viaggia.'],
    ['✏️', 'scrivere', '✂️', 'tagliare', ['carta', 'colla'], 'È a che cosa <b>serve</b>.'],
    ['🍳', 'cucina', '🛏️', 'camera', ['cuscino', 'sonno'], 'È la <b>stanza</b> dove sta.'],
    ['👨‍🍳', 'ristorante', '👩‍🏫', 'scuola', ['lavagna', 'alunni'], 'È <b>dove</b> lavora.'],
    ['🍋', 'giallo', '🍓', 'rosso', ['dolce', 'verde'], 'È il suo <b>colore</b>.'],
    ['⛄', 'inverno', '🏖️', 'estate', ['sabbia', 'autunno'], 'È la sua <b>stagione</b>.'],
    ['🌳', 'foglie', '🐦', 'piume', ['ali', 'uova'], 'È quello che la <b>ricopre</b>.'],
    ['🍅', 'salsa', '🥛', 'formaggio', ['mucca', 'bianco'], 'È quello che si <b>prepara</b> con questo.'],
    ['🦁', 'savana', '🐧', 'ghiaccio', ['pesce', 'deserto'], 'È <b>dove</b> vive.'],
  ];
  const analogie = () => U.sample(ANALOGIE, 10).map(([a, b, c, r, o, x]) => Q.choice('Completa!', U.shuffle([r, ...o]), r, {
    visual: `<div class="anaw"><p><span>${a}</span> ➜ <b>${b}</b></p><p><span>${c}</span> ➜ <span class="blank">?</span></p></div>`,
    say: `Guarda la prima coppia: ${b}. Che parola va nella seconda?`, explain: `Guarda la prima coppia. ${x}`, cols: 3,
  }));

  /* ragionare: si può essere sicuri? */
  const S = 'Sì', N = 'No', B = 'Non si può sapere';
  const SICURI = [
    ['Tutti i gatti hanno i baffi. Micio è un gatto.', 'Micio ha i baffi?', S, 'Se li hanno <b>tutti</b>, li ha anche Micio.'],
    ['Tutti i pesci vivono nell\'acqua. Nino vive nell\'acqua.', 'Nino è di sicuro un pesce?', B, 'Nell\'acqua vivono anche le rane e i delfini: Nino potrebbe essere uno di loro.'],
    ['Nessun bambino della 2ª A ha la bici verde. Luca è in 2ª A.', 'Luca ha la bici verde?', N, '<b>Nessuno</b> vuol dire neanche uno: quindi nemmeno Luca.'],
    ['Alcuni bambini portano gli occhiali. Sara è una bambina.', 'Sara porta gli occhiali?', B, '<b>Alcuni</b> non vuol dire tutti: Sara potrebbe averli oppure no.'],
    ['Nella scatola ci sono solo palline rosse. Prendo una pallina.', 'La pallina è rossa?', S, 'Sono <b>solo</b> rosse: non può uscire un altro colore.'],
    ['Nella scatola ci sono palline rosse e palline blu. Prendo una pallina senza guardare.', 'La pallina è rossa?', B, 'Potrebbe essere rossa o blu.'],
    ['Se piove, Anna prende l\'ombrello. Oggi piove.', 'Anna prende l\'ombrello?', S, 'La regola dice: <b>se piove</b>, lo prende. E oggi piove!'],
    ['Se piove, Anna prende l\'ombrello. Anna ha l\'ombrello.', 'Piove di sicuro?', B, 'Anna potrebbe averlo preso anche per un altro motivo.'],
    ['Tutti i cani di Marco sono neri. Fido è un cane di Marco.', 'Fido è bianco?', N, 'Sono tutti neri, quindi Fido è nero.'],
    ['Leo è più grande di Mia. Mia è più grande di Teo.', 'Leo è più grande di Teo?', S, 'In fila, dal più grande: Leo, Mia, Teo.'],
    ['Leo è più grande di Mia. Leo è più grande di Teo.', 'Mia è più grande di Teo?', B, 'Sappiamo solo che Leo è il più grande. Di Mia e Teo non si dice niente.'],
    ['Tutte le caramelle del sacchetto sono alla menta. Gaia mangia una caramella del sacchetto.', 'È alla fragola?', N, 'Sono <b>tutte</b> alla menta.'],
    ['Il negozio è chiuso ogni domenica. Oggi è domenica.', 'Oggi il negozio è aperto?', N, '<b>Ogni</b> domenica è chiuso: anche oggi.'],
    ['Pino ha un animale. L\'animale ha quattro zampe.', 'È un gatto?', B, 'Anche il cane, il coniglio e la tartaruga hanno quattro zampe.'],
    ['Il tesoro è nella scatola rossa o in quella blu. Nella scatola rossa non c\'è.', 'Il tesoro è nella scatola blu?', S, 'Se non è in quella rossa, resta solo quella blu.'],
    ['Oggi a mensa c\'è la pasta oppure il riso. La pasta non c\'è.', 'Oggi c\'è il riso?', S, 'Le possibilità erano due: tolta la pasta, resta il riso.'],
  ];
  const sicuri = () => U.sample(SICURI, 8).map(([t, q, a, x]) => Q.choice(q, [S, N, B], a, {
    visual: `<div class="sentence premessa">${t}</div>`, say: `${t} ${q}`, explain: x, style: 'sicuri', cols: 1,
  }));

  /* esempi fissi per le pagine «Impara» */
  const f = (shape, color, x = {}) => Object.assign({ shape, color, fill: 'pieno' }, x);
  const ES_M = L.grid([f('cerchio', 'rosso'), f('cerchio', 'blu'), f('stella', 'rosso'), f('stella', 'blu')], 2);
  const ES_F = L.fila([f('cerchio', 'rosso'), f('stella', 'giallo'), f('cerchio', 'rosso'), f('stella', 'giallo'), f('cerchio', 'rosso')]);
  const P = L.PEZZI[0], MP = { poly: P, color: 'blu' };

  subject({
    id: 'logica', name: 'Logica', emoji: '🧩', color: '#648A12', soft: '#EFF6D8',
    topics: [
      {
        id: 'matrici', title: 'Il pezzo mancante', icon: '🧩',
        learn: `<p>In questi giochi <b>manca un pezzo</b>. Non serve sapere le cose a memoria: bisogna <b>guardare bene</b> e trovare la regola.</p>
          ${ES_M}
          <p>1. Guarda la <b>riga</b> →: che cosa resta uguale? Che cosa cambia?</p>
          <p>2. Guarda la <b>colonna</b> ↓ e fai lo stesso.</p>
          <p>3. Immagina il pezzo che manca, <b>poi</b> cercalo fra le risposte.</p>
          <div class="ex"><span>Qui manca una stella blu!</span></div>
          <div class="tip">Non c'è fretta: nessuno conta il tempo. Se sbagli, leggi l'aiuto 💡 e riprova.</div>`,
        games: [
          { name: 'Ripara il tappeto', icon: '🧵', make: gen(8, i => L.tappeto(i)) },
          { name: 'Facile: quattro caselle', icon: '🟢', make: gen(8, () => L.matrixQ(L.facile())) },
          { name: 'Medio: nove caselle', icon: '🟡', make: gen(8, () => L.matrixQ(L.medio())) },
          { name: 'Difficile: tre diverse in ogni riga', icon: '🔴', make: gen(8, () => L.matrixQ(L.difficile())) },
          { name: 'Sfida: metti insieme e togli', icon: '🏆', make: gen(8, i => L.sommaQ(L.somma(i >= 4))) },
        ],
      },
      {
        id: 'serie', title: 'Continua la fila', icon: '🚂',
        learn: `<p>Una <b>serie</b> è una fila che segue una regola. Se scopri la regola, sai che cosa viene dopo!</p>
          ${ES_F}
          <p>Dillo ad alta voce: cerchio, stella, cerchio, stella, cerchio… <b>stella!</b></p>
          <p>Con i numeri chiediti: da un numero all'altro <b>quanto si aggiunge</b>? O quanto si toglie?</p>
          <div class="ex"><span>3, 6, 9, 12 … +3 → 15</span></div>
          <div class="tip">Controlla la regola su <b>tutta</b> la fila, non solo sulle prime due figure.</div>`,
        games: [
          { name: 'Il ritornello di figure', icon: '🎵', make: gen(8, () => L.ritmo()) },
          { name: 'Gira, cresce, cammina', icon: '🔄', make: gen(8, () => L.gira()) },
          { name: 'Sfida: due ritmi insieme', icon: '🏆', make: gen(8, () => L.doppio()) },
          { name: 'File di numeri', icon: '🔢', make: gen(8, () => L.numeri(1)) },
          { name: 'Numeri per campioni', icon: '🥇', make: gen(8, () => L.numeri(2)) },
        ],
      },
      {
        id: 'intruso', title: 'Trova l\'intruso', icon: '🕵️',
        learn: `<p>L'<b>intruso</b> è quello che <b>non va con gli altri</b>.</p>
          <p>Cerca che cosa hanno in comune quasi tutti: la forma, il colore, la grandezza, oppure a che cosa servono.</p>
          <div class="ex"><span>🍎 🍌 🍐 🥕 → la carota non è un frutto</span></div>
          <div class="tip">Sai dire <b>perché</b> è l'intruso? Se riesci a spiegarlo, hai ragionato bene.</div>`,
        games: [
          { name: 'Chi non c\'entra?', icon: '🥕', make: intrusi },
          { name: 'L\'intruso fra le figure', icon: '🔷', make: gen(10, () => L.intrusoQ()) },
        ],
      },
      {
        id: 'analogie', title: 'Così come…', icon: '🔗',
        learn: `<p>Due cose possono essere legate da una <b>regola</b>. Trovala nella prima coppia, poi usala nella seconda.</p>
          <div class="ex"><span>🐦 ➜ nido</span><span>🐝 ➜ alveare</span></div>
          <p>Il nido è la casa dell'uccello, quindi per l'ape serve… la sua casa: l'<b>alveare</b>!</p>
          <div class="tip">«Miele» c'entra con l'ape, ma non è la sua casa: la regola deve essere <b>la stessa</b>.</div>`,
        games: [
          { name: 'Coppie di parole', icon: '🐝', make: analogie },
          { name: 'Coppie di figure', icon: '🔷', make: gen(8, () => L.analogia(false)) },
          { name: 'Sfida: cambiano due cose', icon: '🏆', make: gen(8, () => L.analogia(true)) },
        ],
      },
      {
        id: 'gira', title: 'Gira e specchia', icon: '🪞',
        learn: `<p>Se <b>giri</b> una figura sul tavolo, resta la stessa figura.</p>
          <div class="spec">${[0, 1, 2].map(k => `<span class="mxc">${L.draw({ poly: L.giri(P)[k], color: 'blu' })}</span>`).join('')}</div>
          <p>Se la guardi nello <b>specchio</b>, la destra e la sinistra si scambiano.</p>
          <div class="spec"><span class="mxc">${L.draw(MP)}</span><i class="vetro"></i><span class="mxc">${L.draw({ poly: L.specchio(P), color: 'blu' })}</span></div>
          <div class="tip">Prova davvero: disegna la figura su un foglietto, ritagliala e falla girare.</div>`,
        games: [
          { name: 'La stessa figura, girata', icon: '🔄', make: gen(8, () => L.girata(false)) },
          { name: 'Nello specchio', icon: '🪞', make: gen(8, () => L.allospecchio()) },
          { name: 'Sfida: girata o allo specchio?', icon: '🏆', make: gen(8, () => L.girata(true)) },
        ],
      },
      {
        id: 'sudoku', title: 'Sudoku con le figure', icon: '🐱',
        learn: `<p>Nel <b>sudoku</b> ogni figura deve comparire <b>una volta sola</b>:</p>
          <p>• in ogni <b>riga</b> →<br>• in ogni <b>colonna</b> ↓<br>• in ogni <b>riquadro</b> con il bordo spesso.</p>
          <p>Tocca una casella vuota, poi tocca la figura da metterci.</p>
          <div class="tip">Comincia dalla riga, dalla colonna o dal riquadro dove manca <b>una sola</b> figura.</div>`,
        games: [
          { name: 'Facile: 4×4', icon: '🟢', engine: 'sudoku', make: sud(4, 6, 2) },
          { name: 'Medio: 4×4 con più buchi', icon: '🟡', engine: 'sudoku', make: sud(4, 9, 2) },
          { name: 'Sfida: 6×6', icon: '🏆', engine: 'sudoku', make: sud(6, 18, 1) },
        ],
      },
      {
        id: 'indizi', title: 'Piccoli detective', icon: '🔍',
        learn: `<p>Un detective usa gli <b>indizi</b>: ogni indizio ti fa <b>scartare</b> qualcosa, finché resta una risposta sola.</p>
          <div class="ex"><span>Non è un cerchio. È rossa. È grande.</span></div>
          <p>Attento alle parole piccole: <b>tutti</b>, <b>nessuno</b>, <b>alcuni</b>, <b>non</b>.</p>
          <p>Certe volte la risposta giusta è: <b>non si può sapere</b>! Vuol dire che mancano indizi.</p>
          <div class="tip">Per le gare, scrivi o disegna la fila su un foglio: è il trucco dei detective.</div>`,
        games: [
          { name: 'La figura misteriosa', icon: '❓', make: gen(8, () => L.indizi()) },
          { name: 'La corsa degli animali', icon: '🏁', make: gen(8, i => L.corsa(i < 4 ? 3 : 4)) },
          { name: 'Si può essere sicuri?', icon: '🤔', make: sicuri },
        ],
      },
      {
        id: 'bilance', title: 'Bilance e valori nascosti', icon: '⚖️',
        learn: `<p>Quando la bilancia è <b>in equilibrio</b>, i due piatti pesano uguale.</p>
          <div class="ex"><span>🍎 = 🍓🍓🍓</span><span>🍎🍎 = 🍓🍓🍓 🍓🍓🍓</span></div>
          <p>Nei valori nascosti ogni frutto vale sempre <b>lo stesso numero</b>. Parti dalla riga con due frutti uguali.</p>
          <div class="ex"><span>🍎 + 🍎 = 10 → 🍎 = 5</span><span>🍎 + 🍌 = 8 → 🍌 = 3</span></div>`,
        games: [
          { name: 'La bilancia', icon: '⚖️', make: gen(8, () => L.bilancia()) },
          { name: 'Quanto vale la frutta?', icon: '🍌', make: gen(8, () => L.valori()) },
        ],
      },
    ],
  });
})();
