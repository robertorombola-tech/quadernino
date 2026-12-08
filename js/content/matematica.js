'use strict';
/* =========================================================
   MATEMATICA — classe seconda
   Le domande sono generate ogni volta in modo diverso.
   ========================================================= */
(function () {
  const R = U.rnd;

  const SYM = [
    { value: '<', label: '<span class="sym">&lt;</span><small>minore</small>' },
    { value: '>', label: '<span class="sym">&gt;</span><small>maggiore</small>' },
    { value: '=', label: '<span class="sym">=</span><small>uguale</small>' },
  ];

  const tableRow = t => Array.from({ length: 10 }, (_, i) => t * (i + 1)).join(', ');

  const tabQ = t => {
    const b = R(1, 10);
    const [x, y] = Math.random() < .5 ? [t, b] : [b, t];
    return Q.num(`Quanto fa <b>${x} × ${y}</b>?`, x * y, {
      visual: `<div class="bigop">${x} × ${y} = <span class="blank">?</span></div>`,
      say: `Quanto fa ${x} per ${y}?`,
      explain: `La tabellina del ${t}: ${tableRow(t)}.`,
    });
  };

  const tabBalloon = () => {
    const x = R(2, 10), y = R(2, 10), ans = x * y;
    const cand = [x * (y + 1), x * (y - 1), (x + 1) * y, (x - 1) * y, x + y, ans + 10, ans - 1].filter(v => v > 0 && v !== ans);
    return { q: `${x} × ${y}`, say: `${x} per ${y}`, answer: ans, options: U.shuffle([ans, ...U.sample([...new Set(cand)], 3)]), key: x + 'x' + y };
  };

  const addQ = carry => {
    let a, b, g = 0;
    do {
      a = R(10, 89);
      b = R(1, 9) + (Math.random() < .75 ? R(1, 8) * 10 : 0);
    } while (++g < 500 && (a + b > 99 || ((a % 10 + b % 10 >= 10) !== carry)));
    return Q.num(`Quanto fa <b>${a} + ${b}</b>?`, a + b, {
      visual: V.column(a, b, '+'), say: `Quanto fa ${a} più ${b}?`,
      explain: carry ? 'Somma prima le unità. Se arrivi a 10 o più, porta 1 decina nella colonna delle decine: è il riporto!' : 'Somma prima le unità, poi le decine.',
    });
  };

  const subQ = borrow => {
    let a, b, g = 0;
    do {
      a = R(20, 99);
      b = R(2, a - 2);
    } while (++g < 500 && (((a % 10) < (b % 10)) !== borrow));
    return Q.num(`Quanto fa <b>${a} − ${b}</b>?`, a - b, {
      visual: V.column(a, b, '−'), say: `Quanto fa ${a} meno ${b}?`,
      explain: borrow ? 'Le unità di sopra sono poche: prendi in prestito 1 decina (10 unità) dalla colonna delle decine.' : 'Togli prima le unità, poi le decine.',
    });
  };

  const smallOp = () => {
    const plus = Math.random() < .5;
    const a = R(2, 10), b = R(2, 10);
    return plus
      ? Q.num(`Quanto fa <b>${a} + ${b}</b>?`, a + b, { visual: `<div class="bigop">${a} + ${b} = <span class="blank">?</span></div>`, say: `${a} più ${b}` })
      : Q.num(`Quanto fa <b>${a + b} − ${b}</b>?`, a, { visual: `<div class="bigop">${a + b} − ${b} = <span class="blank">?</span></div>`, say: `${a + b} meno ${b}` });
  };

  /* ---------- problemi ---------- */
  const COSE = [
    { n: 'figurine', e: '🃏', f: 1 }, { n: 'biglie', e: '🔵', f: 1 }, { n: 'caramelle', e: '🍬', f: 1 }, { n: 'matite', e: '✏️', f: 1 },
    { n: 'mele', e: '🍎', f: 1 }, { n: 'conchiglie', e: '🐚', f: 1 }, { n: 'palloncini', e: '🎈', f: 0 }, { n: 'libri', e: '📚', f: 0 },
    { n: 'pastelli', e: '🖍️', f: 0 }, { n: 'biscotti', e: '🍪', f: 0 }, { n: 'fiori', e: '🌸', f: 0 }, { n: 'adesivi', e: '⭐', f: 0 },
  ];
  const NOMI = ['Luca', 'Sara', 'Marco', 'Giulia', 'Ahmed', 'Sofia', 'Matteo', 'Aurora', 'Leo', 'Emma', 'Chen', 'Pietro', 'Nina', 'Omar'];

  const problema = () => {
    const c = U.pick(COSE), [N, N2] = U.sample(NOMI, 2);
    const Qn = c.f ? 'Quante' : 'Quanti', alt = c.f ? 'altre' : 'altri', lo = c.f ? 'le' : 'li';
    const vis = `<div class="big-emoji">${c.e}</div>`;
    return U.mix([
      [3, () => { const a = R(5, 60), b = R(3, 35); return Q.num(`${N} ha ${a} ${c.n}. Ne riceve ${alt} ${b}. ${Qn} ${c.n} ha adesso?`, a + b, { visual: vis, explain: `Le ${c.n} aumentano: è un'addizione. ${a} + ${b}` }); }],
      [3, () => { const a = R(12, 70), b = R(3, a - 3); return Q.num(`${N} ha ${a} ${c.n}. Ne regala ${b} a ${N2}. ${Qn} ${c.n} restano a ${N}?`, a - b, { visual: vis, explain: `Le ${c.n} diminuiscono: è una sottrazione. ${a} − ${b}` }); }],
      [2, () => { const a = R(10, 60), b = R(3, a - 4); return Q.num(`Nel cestino ci sono ${a} ${c.n}. ${N} ne prende ${b}. ${Qn} ${c.n} rimangono nel cestino?`, a - b, { visual: vis, explain: `Togliamo quelle prese: ${a} − ${b}` }); }],
      [2, () => { const a = R(15, 60), b = R(5, a - 3); return Q.num(`${N} ha ${a} ${c.n}, ${N2} ne ha ${b}. ${Qn} ${c.n} ha ${N} più di ${N2}?`, a - b, { visual: vis, explain: `Per trovare la differenza si fa una sottrazione: ${a} − ${b}` }); }],
      [2, () => { const k = R(2, 5), p = R(2, 10); return Q.num(`${N} compra ${k} scatole. In ogni scatola ci sono ${p} ${c.n}. ${Qn} ${c.n} ha in tutto?`, k * p, { visual: V.groups(k, Math.min(p, 10), c.e), explain: `Tante scatole uguali: è una moltiplicazione. ${k} × ${p}` }); }],
      [2, () => { const k = R(2, 5), p = R(2, 6); return Q.num(`${N} ha ${k * p} ${c.n} e ${lo} divide in parti uguali fra ${k} amici. ${Qn} ${c.n} riceve ogni amico?`, p, { visual: vis, explain: `Dividere in parti uguali: ${k * p} : ${k}. Pensa: ${k} × ? = ${k * p}` }); }],
      [1, () => { const a = R(10, 30), b = R(5, 20), d = R(3, 9); return Q.num(`Sul pullman ci sono ${a} bambini. Alla fermata ne salgono ${b} e ne scendono ${d}. Quanti bambini ci sono ora sul pullman?`, a + b - d, { visual: '<div class="big-emoji">🚌</div>', explain: `Prima aggiungi chi sale (${a} + ${b}), poi togli chi scende (− ${d}).` }); }],
    ]);
  };

  /* ---------- orologio ---------- */
  const oraTxt = (h, m) => {
    const base = h === 1 ? "L'una" : `Le ${h}`;
    return base + ({ 0: '', 15: ' e un quarto', 30: ' e mezza', 45: ' e tre quarti' }[m] ?? ` e ${m}`);
  };
  const DURATE = { 30: "mezz'ora", 60: '1 ora', 90: "1 ora e mezza", 120: '2 ore', 150: '2 ore e mezza', 180: '3 ore', 240: '4 ore' };
  const clockMini = (h, m) => `<span class="mini-clock">${V.clock(h, m)}</span>`;
  const qMetti = (step, quarti) => {
    const h = R(1, 12);
    const m = step === 5 ? R(0, 11) * 5 : (quarti ? U.pick([0, 15, 30, 45]) : U.pick([0, 30]));
    const t = oraTxt(h, m);
    return { type: 'clock', q: `Metti le lancette: <b>${t}</b>`, say: `Metti le lancette: ${t}`, h, m, step, answerText: `${t} (${oraDig(h, m)})`, key: h + ':' + m, explain: 'Prima la lancetta lunga blu dei minuti, poi la corta rossa delle ore.' };
  };
  const oraDig = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

  /* ---------- euro ---------- */
  const randMoney = (max = 100) => {
    const vals = [1, 2, 5, 10, 20, 50];
    const list = [];
    let sum = 0;
    const n = R(2, 5);
    for (let i = 0; i < n; i++) {
      const ok = vals.filter(v => sum + v <= max);
      if (!ok.length) break;
      const v = U.pick(ok);
      list.push(v); sum += v;
    }
    list.sort((a, b) => b - a);
    return { list, sum };
  };

  const SHAPES = ['quadrato', 'rettangolo', 'triangolo', 'cerchio', 'rombo'];
  const LATI = { quadrato: 4, rettangolo: 4, triangolo: 3, cerchio: 0, rombo: 4 };
  const COL = ['#FF9F1C', '#2F6FEB', '#30A46C', '#E5484D', '#8E4EC6', '#FFC83D'];

  subject({
    id: 'matematica', name: 'Matematica', emoji: '🔢', color: '#2F6FEB', soft: '#E4EDFE',
    topics: [

      {
        id: 'decine', title: 'Decine e unità', icon: '🧱',
        learn: `<p>Quando abbiamo <b>10 unità</b>, le leghiamo insieme e formiamo <b>1 decina</b>.</p>
          <div class="ex"><span>10 unità = 1 decina</span><span>10 decine = 1 centinaio (100)</span></div>
          <p>Nel numero <b>47</b>:</p>
          <div class="ex"><span>4 decine = 40</span><span>7 unità = 7</span><span>40 + 7 = 47</span></div>
          <div class="tip">La cifra a <b>sinistra</b> sono le decine (da), quella a <b>destra</b> le unità (u).</div>`,
        games: [
          {
            name: 'Che numero è?', icon: '🧱',
            make: () => U.gen(8, () => { const n = R(11, 99); return Q.num('Che numero è?', n, { visual: V.blocks(Math.floor(n / 10), n % 10), explain: 'Conta le barrette (decine) e poi i quadretti (unità).' }); }),
          },
          {
            name: 'Decine e unità', icon: '🔟',
            make: () => U.gen(10, () => U.mix([
              [1, () => { const n = R(10, 99); return Q.num(`Quante <b>decine</b> ci sono nel numero ${n}?`, Math.floor(n / 10), { visual: `<div class="bignum">${n}</div>`, explain: 'Le decine sono la cifra a sinistra.' }); }],
              [1, () => { const n = R(10, 99); return Q.num(`Quante <b>unità</b> ci sono nel numero ${n}?`, n % 10, { visual: `<div class="bignum">${n}</div>`, explain: 'Le unità sono la cifra a destra.' }); }],
              [1, () => { const d = R(1, 9), u = R(0, 9); return Q.num(`${d} decine e ${u} unità: che numero è?`, d * 10 + u, { explain: `${d} decine fanno ${d * 10}, poi aggiungi ${u}.` }); }],
              [1, () => {
                let n; do { n = R(12, 98); } while (Math.floor(n / 10) === n % 10 || n % 10 === 0);
                const useD = Math.random() < .5, c = useD ? Math.floor(n / 10) : n % 10;
                return Q.choice(`Nel numero <b>${n}</b>, la cifra <b>${c}</b> vale...`, [`${c} unità`, `${c} decine`], useD ? `${c} decine` : `${c} unità`, { visual: `<div class="bignum">${n}</div>`, explain: 'A sinistra le decine, a destra le unità.' });
              }],
              [.4, () => Q.num('10 decine formano il numero...', 100, { visual: V.blocks(10, 0), explain: '10 decine = 100, cioè 1 centinaio!', key: 'cento' })],
            ])),
          },
        ],
      },

      {
        id: 'regoli', title: 'I regoli colorati', icon: '🌈',
        learn: `<p>I <b>regoli</b> sono bastoncini colorati: ogni colore vale un numero. Più il regolo è lungo, più vale!</p>
          <p>Tocca un regolo per sentire il suo nome:</p>
          <div class="rodstairs">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<button class="rodline" data-say="Il regolo ${ROD_NAME[v]} vale ${v}"><b>${v}</b>${V.rod(v, ' marks')}<span>${ROD_NAME[v]}</span></button>`).join('')}</div>
          <div class="tip">Due regoli messi uno dopo l'altro formano un <b>treno</b>: rosso + verde chiaro = 2 + 3 = 5, lungo come il giallo!</div>`,
        games: [
          {
            name: 'Conosci i regoli', icon: '🌈',
            make: () => U.gen(10, () => U.mix([
              [1, () => { const v = R(1, 10); return Q.choice('Quanto vale questo regolo?', U.numOpts(v, 4, 2, 1, 10), v, { visual: V.rod(v), explain: `È il regolo ${ROD_NAME[v]}: vale ${v}.`, key: 'v' + v }); }],
              [1, () => {
                const v = R(1, 10);
                return Q.choice(`Qual è il regolo che vale <b>${v}</b>?`, U.numOpts(v, 3, 3, 1, 10).map(x => ({ value: x, label: V.rod(x, ' mini'), text: String(x) })), v, {
                  cols: 1, explain: `Il ${v} è il regolo ${ROD_NAME[v]}.`, key: 'c' + v,
                });
              }],
              [.7, () => { const v = R(1, 10); return Q.choice(`Di che colore è il regolo che vale <b>${v}</b>?`, U.opts(ROD_NAME[v], ROD_NAME.slice(1), 3), ROD_NAME[v], { cols: 3, explain: `Guarda la scala dei regoli nella pagina «Impara».`, key: 'n' + v }); }],
            ])),
          },
          {
            name: 'Treni e regoli mancanti', icon: '🚂',
            make: () => U.gen(8, () => U.mix([
              [1, () => {
                const a = R(1, 9), b = R(1, 10 - a);
                return Q.num('Quanto è lungo questo treno di regoli?', a + b, { visual: `<div class="rods"><div class="rrow">${V.rod(a)}${V.rod(b)}</div></div>`, explain: `${ROD_NAME[a]} (${a}) + ${ROD_NAME[b]} (${b})`, key: a + '+' + b });
              }],
              [1.3, () => {
                const n = U.pick([10, 10, 10, 7, 8, 9, 6]), a = R(1, n - 1);
                return Q.choice('Quale regolo manca per arrivare lungo come quello di sopra?', U.numOpts(n - a, 3, 3, 1, 10).map(x => ({ value: x, label: V.rod(x, ' mini'), text: String(x) })), n - a, {
                  visual: `<div class="rods"><div class="rrow">${V.rod(n)}</div><div class="rrow">${V.rod(a)}<span class="rod gap" style="--v:${n - a}"></span></div></div>`,
                  cols: 1, explain: `${a} + ? = ${n}. Manca ${n - a}.`, key: n + '-' + a,
                });
              }],
            ])),
          },
        ],
      },

      {
        id: 'abaco', title: 'L\'abaco', icon: '🧮',
        learn: `<p>L'<b>abaco</b> ha delle aste. Ogni asta ha un valore diverso:</p>
          <div class="ex"><span>u = unità</span><span>da = decine</span><span>h = centinaia</span></div>
          <p>Su ogni asta si mettono al massimo <b>9 palline</b>. Con 10 palline si fa un cambio: si tolgono e se ne mette 1 sull'asta a sinistra!</p>
          ${V.abaco([3, 5])}
          <p style="text-align:center"><b>3 decine e 5 unità = 35</b></p>`,
        games: [
          {
            name: 'Leggi l\'abaco', icon: '👀',
            make: () => U.gen(8, () => {
              const big = Math.random() < .25, n = big ? R(100, 999) : R(10, 99);
              const vals = String(n).split('').map(Number);
              return Q.num('Che numero c\'è sull\'abaco?', n, { visual: V.abaco(vals), explain: `${big ? `${vals[0]} centinaia, ${vals[1]} decine e ${vals[2]} unità` : `${vals[0]} decine e ${vals[1]} unità`}.` });
            }),
          },
          {
            name: 'Costruisci il numero', icon: '🧮',
            make: () => U.gen(6, () => {
              const big = Math.random() < .3, n = big ? R(100, 999) : R(10, 99);
              return { type: 'abaco', q: `Metti le palline per fare il numero <b>${n}</b>`, say: `Metti le palline per fare il numero ${n}`, answer: n, spikes: big ? 3 : 2, visual: `<div class="bignum">${n}</div>`, explain: 'A destra le unità, poi le decine, poi le centinaia.' };
            }),
          },
        ],
      },

      {
        id: 'lineanumeri', title: 'La linea dei numeri', icon: '🐸',
        learn: `<p>Sulla <b>linea dei numeri</b> i numeri stanno in fila, dal più piccolo al più grande.</p>
          <p>Per fare un'<b>addizione</b> fai dei salti in avanti (verso destra). Per una <b>sottrazione</b> fai salti indietro (verso sinistra).</p>
          ${V.numline(4, 3, 0, 20)}
          <p style="text-align:center"><b>4 + 3 = 7</b>: parto da 4 e faccio 3 salti avanti.</p>`,
        games: [{
          name: 'Salta sulla linea', icon: '🐸',
          make: () => U.gen(8, () => {
            const plus = Math.random() < .55;
            const a = plus ? R(0, 14) : R(5, 20), b = plus ? R(1, Math.min(9, 20 - a)) : R(1, Math.min(9, a));
            const end = plus ? a + b : a - b;
            return Q.num(plus ? `La rana parte da <b>${a}</b> e fa ${b} salti avanti. Dove arriva?` : `La rana parte da <b>${a}</b> e fa ${b} salti indietro. Dove arriva?`, end, {
              visual: V.numline(a, plus ? b : -b, 0, 20), say: `La rana parte da ${a} e fa ${b} salti ${plus ? 'avanti' : 'indietro'}. Dove arriva?`,
              explain: `${a} ${plus ? '+' : '−'} ${b} = ${end}`,
            });
          }),
        }],
      },

      {
        id: 'numeri', title: 'I numeri fino a 100', icon: '💯',
        learn: `<p>I numeri vanno in fila, uno dopo l'altro: ognuno è 1 in più di quello prima.</p>
          <div class="ex"><span>prima di 30 → 29</span><span>dopo 39 → 40</span></div>
          <p>Possiamo anche contare <b>a salti</b>:</p>
          <div class="ex"><span>di 2: 2, 4, 6, 8</span><span>di 5: 5, 10, 15, 20</span><span>di 10: 10, 20, 30</span></div>`,
        games: [{
          name: 'Prima, dopo e numeri mancanti', icon: '🔢',
          make: () => U.gen(10, () => U.mix([
            [1, () => { const n = R(1, 99); return Q.num(`Che numero viene <b>dopo</b> ${n}?`, n + 1, { visual: `<div class="bigop">${n} → <span class="blank">?</span></div>`, explain: 'Il numero dopo è 1 in più: aggiungi 1.' }); }],
            [1, () => { const n = R(2, 100); return Q.num(`Che numero viene <b>prima</b> di ${n}?`, n - 1, { visual: `<div class="bigop"><span class="blank">?</span> ← ${n}</div>`, explain: 'Il numero prima è 1 in meno: togli 1.' }); }],
            [2, () => {
              const step = U.pick([1, 2, 2, 5, 10]), start = step === 10 ? R(0, 5) * 1 + 10 * R(0, 1) : R(0, 100 - step * 5);
              const seq = Array.from({ length: 5 }, (_, i) => start + i * step), miss = R(1, 4);
              const shown = seq.map((v, i) => i === miss ? '<span class="blank">?</span>' : v).join(', ');
              return Q.num('Che numero manca?', seq[miss], { visual: `<div class="sentence" style="font-size:clamp(26px,7vw,40px)">${shown}</div>`, explain: `Conta a salti di ${step}.` });
            }],
          ])),
        }],
      },

      {
        id: 'confronto', title: 'Maggiore, minore, uguale', icon: '🐊',
        learn: `<p>Per confrontare due numeri usiamo i segni:</p>
          <div class="ex"><span>&gt; maggiore</span><span>&lt; minore</span><span>= uguale</span></div>
          <div class="tip">🐊 Il segno è come la bocca di un coccodrillo affamato: si apre sempre verso il numero <b>più grande</b>!</div>
          <div class="ex"><span>45 &gt; 23</span><span>18 &lt; 81</span><span>50 = 50</span></div>
          <p>Guarda prima le <b>decine</b>. Se sono uguali, guarda le <b>unità</b>.</p>`,
        games: [{
          name: 'Metti il segno giusto', icon: '🐊',
          make: () => U.gen(10, () => {
            const a = R(1, 99);
            let b = U.mix([[.15, () => a], [1, () => R(1, 99)], [.6, () => (a % 10) * 10 + Math.floor(a / 10) || a + 1], [.6, () => Math.max(1, a + U.pick([-2, -1, 1, 2, 10, -10]))]]);
            const ans = a < b ? '<' : a > b ? '>' : '=';
            return Q.choice('Metti il segno giusto', SYM, ans, {
              visual: `<div class="bigop">${a} <span class="blank">?</span> ${b}</div>`,
              say: `Confronta ${a} e ${b}`, cols: 3,
              explain: 'Guarda prima le decine: chi ne ha di più è maggiore. Se sono uguali, guarda le unità.',
            });
          }),
        }],
      },

      {
        id: 'paridispari', title: 'Pari e dispari', icon: '👯',
        learn: `<p>Un numero è <b>pari</b> se puoi dividerlo in coppie senza avanzi. È <b>dispari</b> se avanza uno.</p>
          <div class="ex"><span>👟👟 👟👟 = 4 pari</span><span>👟👟 👟 = 3 dispari</span></div>
          <div class="tip">Guarda l'<b>ultima cifra</b>: se è 0, 2, 4, 6, 8 il numero è pari. Se è 1, 3, 5, 7, 9 è dispari.</div>`,
        games: [{
          name: 'Pari o dispari?', icon: '👯',
          make: () => U.gen(10, () => {
            const n = R(1, 100);
            return Q.choice('Questo numero è pari o dispari?', [
              { value: 'P', label: '<span class="be">👯</span><span class="bt">pari</span>', text: 'pari' },
              { value: 'D', label: '<span class="be">🕺</span><span class="bt">dispari</span>', text: 'dispari' },
            ], n % 2 ? 'D' : 'P', {
              visual: `<div class="bignum">${n}</div>`, style: 'buckets', cols: 2, say: `Il numero ${n} è pari o dispari?`,
              explain: `Guarda l'ultima cifra: ${n % 10}.`,
            });
          }),
        }],
      },

      {
        id: 'ordinare', title: 'Mettere in ordine i numeri', icon: '📶',
        learn: `<p>Ordine <b>crescente</b>: dal più piccolo al più grande.</p>
          <div class="ex"><span>3 → 15 → 42 → 70</span></div>
          <p>Ordine <b>decrescente</b>: dal più grande al più piccolo.</p>
          <div class="ex"><span>70 → 42 → 15 → 3</span></div>`,
        games: [{
          name: 'Metti in fila i numeri', icon: '📶',
          make: () => Array.from({ length: 6 }, () => {
            const k = U.pick([4, 5]), set = new Set();
            while (set.size < k) set.add(R(1, 99));
            const arr = [...set].sort((a, b) => a - b);
            const desc = Math.random() < .35;
            if (desc) arr.reverse();
            return Q.order(desc ? 'Metti in ordine dal più <b>grande</b> al più <b>piccolo</b>' : 'Metti in ordine dal più <b>piccolo</b> al più <b>grande</b>', arr.map(String), {
              explain: 'Confronta le decine dei numeri. Se sono uguali, guarda le unità.',
            });
          }),
        }],
      },

      {
        id: 'addizioni', title: 'Le addizioni', icon: '➕',
        learn: `<p>Fare un'<b>addizione</b> vuol dire mettere insieme, aggiungere.</p>
          <div class="ex"><span>23 + 14 = 37</span></div>
          <p>In <b>colonna</b>: metti le unità sotto le unità e le decine sotto le decine. Si parte sempre dalle <b>unità</b>!</p>
          <div class="tip"><b>Il riporto:</b> se le unità fanno 10 o più, scrivi le unità e porta 1 decina nella colonna accanto. Esempio: 28 + 15 → 8 + 5 = 13, scrivo 3 e porto 1.</div>`,
        games: [
          { name: 'Addizioni in colonna', icon: '➕', make: () => [smallOp(), smallOp(), ...U.gen(4, () => addQ(false)), ...U.gen(4, () => addQ(true))] },
          {
            name: 'Palloncini delle addizioni', icon: '🎈', engine: 'balloons',
            make: () => U.gen(10, () => {
              const a = R(2, 12), b = R(2, 10), ans = a + b;
              return { q: `${a} + ${b}`, say: `${a} più ${b}`, answer: ans, options: U.numOpts(ans, 4, 4, 1), key: a + '+' + b };
            }),
          },
        ],
      },

      {
        id: 'sottrazioni', title: 'Le sottrazioni', icon: '➖',
        learn: `<p>Fare una <b>sottrazione</b> vuol dire togliere, oppure trovare quanto manca o la differenza.</p>
          <div class="ex"><span>48 − 15 = 33</span></div>
          <p>In <b>colonna</b> si parte dalle <b>unità</b>.</p>
          <div class="tip"><b>Il prestito:</b> se sopra ci sono meno unità di quelle da togliere, prendi in prestito 1 decina: diventa 10 unità! Esempio: 42 − 17 → 12 − 7 = 5, poi 3 − 1 = 2. Risultato: 25.</div>`,
        games: [{ name: 'Sottrazioni in colonna', icon: '➖', make: () => [smallOp(), smallOp(), ...U.gen(4, () => subQ(false)), ...U.gen(4, () => subQ(true))] }],
      },

      {
        id: 'moltiplicazione', title: 'La moltiplicazione', icon: '✖️',
        learn: `<p>La <b>moltiplicazione</b> è un modo veloce per fare un'addizione di numeri uguali.</p>
          <div class="ex"><span>🍎🍎🍎 + 🍎🍎🍎 = 3 + 3 = 2 × 3 = 6</span></div>
          <p>Si legge "2 <b>per</b> 3". Il segno è ×.</p>
          <div class="tip">Se cambi l'ordine dei numeri il risultato non cambia: 2 × 3 = 3 × 2.</div>`,
        games: [{
          name: 'Gruppi e schieramenti', icon: '🍎',
          make: () => U.gen(8, () => U.mix([
            [2, () => {
              const n = R(2, 5), p = R(2, 5), e = U.pick(['🍎', '⚽', '🌸', '🐟', '⭐', '🍪', '🐞']);
              return Q.num(`Ci sono <b>${n} gruppi da ${p}</b>. Quanti sono in tutto?`, n * p, { visual: V.groups(n, p, e), explain: `${Array(n).fill(p).join(' + ')} = ${n} × ${p}` });
            }],
            [1, () => {
              const n = R(2, 5), p = R(2, 6), sum = Array(n).fill(p).join(' + ');
              const opts = [...new Set([`${n} × ${p}`, `${n} + ${p}`, `${n + 1} × ${p}`, `${n} × ${p + 1}`])].slice(0, 3);
              return Q.choice(`Quale moltiplicazione è uguale a <b>${sum}</b>?`, U.shuffle(opts), `${n} × ${p}`, { say: `Quale moltiplicazione è uguale a ${sum.replace(/\+/g, 'più')}?`, explain: `Conta quante volte c'è il ${p}: ${n} volte. Quindi ${n} × ${p}.`, cols: 3 });
            }],
          ])),
        }],
      },

      {
        id: 'tabelline', title: 'Le tabelline', icon: '🧮',
        learn: `<p>Le <b>tabelline</b> si imparano un po' alla volta, ripetendole come una filastrocca.</p>
          <p>Tocca una casella della tavola pitagorica per sentire il risultato:</p>
          <div class="pita"></div>`,
        onLearn(el) {
          const box = el.querySelector('.pita');
          let html = '<button class="h">×</button>';
          for (let c = 1; c <= 10; c++) html += `<button class="h" data-r="0" data-c="${c}">${c}</button>`;
          for (let r = 1; r <= 10; r++) {
            html += `<button class="h" data-r="${r}" data-c="0">${r}</button>`;
            for (let c = 1; c <= 10; c++) html += `<button data-r="${r}" data-c="${c}">${r * c}</button>`;
          }
          box.innerHTML = html;
          box.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b || b.dataset.r === undefined) return;
            const r = +b.dataset.r, c = +b.dataset.c;
            box.querySelectorAll('button').forEach(x => {
              x.classList.toggle('hl', !x.classList.contains('h') && ((r && +x.dataset.r === r) || (c && +x.dataset.c === c)));
              x.classList.toggle('sel', x === b && !!r && !!c);
            });
            if (r && c) Voice.speak(`${r} per ${c}, ${r * c}`);
            else Voice.speak(`La tabellina del ${r || c}: ${tableRow(r || c)}`);
          });
        },
        games: [
          { name: 'Tabelline del 2, 3, 4, 5', icon: '🧮', make: () => U.gen(10, () => tabQ(U.pick([2, 3, 4, 5]))) },
          { name: 'Tabelline del 6, 7, 8, 9, 10', icon: '🧮', make: () => U.gen(10, () => tabQ(U.pick([6, 7, 8, 9, 10]))) },
          { name: 'Palloncini delle tabelline', icon: '🎈', engine: 'balloons', make: () => U.gen(10, tabBalloon) },
          {
            name: 'Memory delle tabelline', icon: '🃏', engine: 'memory',
            make: () => {
              const out = [], used = new Set();
              while (out.length < 6) {
                const x = R(2, 9), y = R(2, 9);
                if (used.has(x * y)) continue;
                used.add(x * y);
                out.push({ a: `${x} × ${y}`, b: String(x * y), sayA: `${x} per ${y}`, sayB: String(x * y) });
              }
              return out;
            },
          },
        ],
      },

      {
        id: 'doppio', title: 'Doppio, triplo e metà', icon: '✌️',
        learn: `<p>Il <b>doppio</b> di un numero è 2 volte quel numero: il doppio di 4 è 4 + 4 = 8.</p>
          <p>Il <b>triplo</b> è 3 volte: il triplo di 4 è 4 + 4 + 4 = 12.</p>
          <p>La <b>metà</b> è quando dividi in 2 parti uguali: la metà di 8 è 4.</p>
          <div class="ex"><span>doppio di 5 = 10</span><span>metà di 10 = 5</span></div>`,
        games: [{
          name: 'Doppio, triplo o metà?', icon: '✌️',
          make: () => U.gen(10, () => U.mix([
            [2, () => { const n = R(2, 25); return Q.num(`Qual è il <b>doppio</b> di ${n}?`, n * 2, { explain: `Il doppio è ${n} + ${n}.` }); }],
            [2, () => { const n = R(1, 25) * 2; return Q.num(`Qual è la <b>metà</b> di ${n}?`, n / 2, { explain: `Cerca il numero che sommato a se stesso fa ${n}.` }); }],
            [1, () => { const n = R(2, 10); return Q.num(`Qual è il <b>triplo</b> di ${n}?`, n * 3, { explain: `Il triplo è ${n} + ${n} + ${n}.` }); }],
          ])),
        }],
      },

      {
        id: 'divisione', title: 'La divisione', icon: '🍬',
        learn: `<p>Fare una <b>divisione</b> vuol dire distribuire in <b>parti uguali</b>.</p>
          <div class="ex"><span>6 🍬 fra 2 bambini = 3 a testa</span><span>6 : 2 = 3</span></div>
          <p>Si legge "6 <b>diviso</b> 2". Il segno è <b>:</b></p>
          <div class="tip">Trucco: per fare 12 : 3, pensa alla tabellina del 3. 3 × <b>4</b> = 12, quindi 12 : 3 = 4.</div>`,
        games: [{
          name: 'Dividi in parti uguali', icon: '🍬',
          make: () => U.gen(8, () => {
            const k = R(2, 5), per = R(2, 5), tot = k * per, e = U.pick(['🍬', '🍪', '🍓', '⚽', '🖍️', '🌸']);
            return Math.random() < .7
              ? Q.num(`Dividi <b>${tot}</b> ${e} in parti uguali fra <b>${k}</b> bambini. Quanti ne riceve ognuno?`, per, {
                visual: `<div class="emorow">${e.repeat(tot)}</div><div class="kids">${'🧒'.repeat(k)}</div>`,
                say: `Dividi ${tot} in parti uguali fra ${k} bambini. Quanti ne riceve ognuno?`,
                explain: `${tot} : ${k} = ? Pensa: ${k} × ? = ${tot}.`,
              })
              : Q.num(`Hai <b>${tot}</b> ${e}. Quanti gruppi da <b>${per}</b> puoi fare?`, k, {
                visual: `<div class="emorow">${e.repeat(tot)}</div>`,
                say: `Hai ${tot} oggetti. Quanti gruppi da ${per} puoi fare?`,
                explain: `${tot} : ${per} = ? Pensa: ? × ${per} = ${tot}.`,
              });
          }),
        }],
      },

      {
        id: 'problemi', title: 'I problemi', icon: '🧠',
        learn: `<p>Per risolvere un <b>problema</b>:</p>
          <p>1. Leggi bene il testo, anche due volte.</p>
          <p>2. Trova i <b>dati</b> (i numeri) e la <b>domanda</b>.</p>
          <p>3. Scegli l'operazione:</p>
          <div class="ex"><span>riceve, arrivano, in tutto → +</span><span>regala, mangia, restano → −</span><span>tante scatole uguali → ×</span><span>parti uguali → :</span></div>`,
        games: [{ name: 'Risolvi il problema', icon: '🧠', make: () => U.gen(8, problema) }],
      },

      {
        id: 'orologio', title: 'L\'orologio', icon: '🕒',
        learn: `<p>L'orologio ha due lancette:</p>
          <div class="ex"><span>🔴 corta = le ore</span><span>🔵 lunga = i minuti</span></div>
          <p>Quando la lancetta lunga è sul <b>12</b>, è l'ora esatta: "sono le 3".</p>
          <p>Quando è sul <b>6</b>, è passata mezz'ora: "sono le 3 e mezza".</p>
          <p>Sul <b>3</b> è "e un quarto", sul <b>9</b> è "e tre quarti".</p>
          <div class="tip">Un'ora ha 60 minuti. Mezz'ora sono 30 minuti, un quarto d'ora 15 minuti.</div>
          <p>Per la lancetta lunga ogni numero vale <b>5 minuti</b>: sull'1 sono 5 minuti, sul 2 sono 10, sul 4 sono 20…</p>
          <div class="ex"><span>3:00 = le 3</span><span>3:30 = le 3 e mezza</span><span>3:15 = le 3 e un quarto</span></div>
          <p>Nell'orologio <b>digitale</b> prima ci sono le ore, poi i due punti, poi i minuti.</p>`,
        games: [{
          name: 'Che ore sono?', icon: '🕒',
          make: () => U.gen(8, () => {
            const h = R(1, 12), m = Math.random() < .7 ? U.pick([0, 30]) : U.pick([15, 45]);
            const ans = oraTxt(h, m);
            const nx = h % 12 + 1, pv = (h + 10) % 12 + 1;
            const cand = [[nx, m], [pv, m], [h, (m + 30) % 60], [h, m === 0 ? 15 : 0]];
            if (m === 30 && h !== 6) cand.push([6, (h * 5) % 60]);
            const opts = [...new Set(cand.map(([a, b]) => oraTxt(a, b)))].filter(x => x !== ans);
            return Q.choice('Che ore sono?', U.shuffle([ans, ...U.sample(opts, 3)]).map(t => {
              const [hh, mm] = [...cand, [h, m]].find(([a, b]) => oraTxt(a, b) === t);
              return { value: t, label: `${t}<small>${oraDig(hh, mm)}</small>` };
            }), ans, {
              visual: V.clock(h, m), cols: 2,
              explain: 'Guarda prima la lancetta corta rossa (le ore), poi quella lunga blu (i minuti).',
            });
          }),
        },
        {
          name: 'Metti le lancette', icon: '👆',
          make: () => U.gen(6, () => qMetti(15, Math.random() < .5)),
        },
        {
          name: 'Orologio digitale', icon: '📟',
          make: () => U.gen(8, () => {
            const h = R(1, 12), m = U.pick([0, 15, 30, 45]);
            const cands = [[h % 12 + 1, m], [h, (m + 30) % 60], [(h + 10) % 12 + 1, m], [m === 0 ? 12 : m / 5, h * 5 % 60]];
            const wrong = U.sample([...new Map(cands.map(c => [oraDig(...c), c])).values()]
              .filter(([a, b]) => !(a === h && b === m) && a >= 1 && a <= 12), 2);
            if (Math.random() < .5) {
              return Q.choice('Quale orologio digitale segna la stessa ora?', U.shuffle([[h, m], ...wrong]).map(([a, b]) => ({ value: oraDig(a, b), label: `<span class="digital">${oraDig(a, b)}</span>`, text: oraDig(a, b) })), oraDig(h, m), {
                visual: V.clock(h, m), cols: 3, key: 'd' + h + ':' + m,
                explain: 'La lancetta corta dice le ore (prima dei due punti), la lunga dice i minuti (dopo i due punti).',
              });
            }
            return Q.choice('Quale orologio segna questa ora?', U.shuffle([[h, m], ...wrong]).map(([a, b]) => ({ value: oraDig(a, b), label: clockMini(a, b), text: oraDig(a, b) })), oraDig(h, m), {
              visual: `<div class="digital big">${oraDig(h, m)}</div>`, cols: 3, key: 'a' + h + ':' + m, noMic: true,
              explain: `${oraDig(h, m)} si legge «${oraTxt(h, m).toLowerCase()}».`,
            });
          }),
        },
        {
          name: 'Quanto tempo passa?', icon: '⏳',
          make: () => U.gen(6, () => {
            const h1 = R(1, 9), m1 = U.pick([0, 30]), dur = U.pick([30, 60, 90, 120, 180]);
            const tot = h1 * 60 + m1 + dur, h2 = Math.floor(tot / 60) % 12 || 12, m2 = tot % 60;
            const ans = DURATE[dur];
            const opts = U.shuffle([ans, ...U.sample(Object.values(DURATE).filter(x => x !== ans), 2)]);
            return Q.choice('Quanto tempo è passato tra il primo e il secondo orologio?', opts, ans, {
              visual: `<div class="twoclocks"><div>${V.clock(h1, m1)}<small>inizio</small></div><span class="arrow-r">➜</span><div>${V.clock(h2, m2)}<small>fine</small></div></div>`,
              cols: 3, key: `${h1}:${m1}+${dur}`,
              explain: `Conta le ore intere che passa la lancetta corta, poi guarda se c'è una mezz'ora in più. Dalle ${oraDig(h1, m1)} alle ${oraDig(h2, m2)} passa ${ans}.`,
            });
          }),
        },
        {
          name: 'Sfida: i 5 minuti', icon: '🏆',
          make: () => U.gen(8, k => {
            if (k % 2 === 0) return qMetti(5);
            const h = R(1, 12), m = R(1, 11) * 5;
            const cand = [[h, m], [h, (m + 5) % 60], [h, (m + 55) % 60], [h % 12 + 1, m], [h, (60 - m) % 60 || 5]];
            const opts = [...new Map(cand.map(c => [oraDig(...c), c])).values()].filter(([a, b]) => !(a === h && b === m));
            return Q.choice('Che ore sono?', U.shuffle([[h, m], ...U.sample(opts, 3)]).map(([a, b]) => ({ value: oraDig(a, b), label: `<span class="digital">${oraDig(a, b)}</span>`, text: oraDig(a, b) })), oraDig(h, m), {
              visual: V.clock(h, m), cols: 2, key: 'c' + h + ':' + m,
              explain: 'Conta di 5 in 5 i numeri che ha superato la lancetta lunga: 5, 10, 15…',
            });
          }),
        }],
      },

      {
        id: 'euro', title: 'Gli euro', icon: '💶',
        learn: `<p>In Italia usiamo l'<b>euro</b> (€).</p>
          <p>Ci sono le <b>monete</b> e le <b>banconote</b>:</p>
          ${V.money([1, 2, 5, 10, 20, 50])}
          <p style="margin-top:12px">Per contare i soldi, parti dalle banconote più grandi e poi aggiungi le monete.</p>
          <div class="ex"><span>20 € + 5 € + 2 € = 27 €</span></div>`,
        games: [
          {
            name: 'Quanti euro ci sono?', icon: '💶',
            make: () => U.gen(8, () => { const { list, sum } = randMoney(); return Q.num('Quanti euro ci sono in tutto?', sum, { visual: V.money(list), explain: 'Parti dalla banconota più grande e aggiungi le altre una alla volta.', key: list.join('-') }); }),
          },
          {
            name: 'Bastano i soldi?', icon: '🛒',
            make: () => U.gen(8, () => {
              const items = [['🍦', 'un gelato'], ['📕', 'un libro'], ['⚽', 'un pallone'], ['🧸', 'un orsetto'], ['🎨', 'i colori'], ['🪁', 'un aquilone']];
              const [e, n] = U.pick(items);
              const { list, sum } = randMoney(60);
              const price = Math.max(1, sum + U.pick([-8, -5, -3, -1, 0, 1, 2, 4, 7]));
              const ans = sum >= price ? 'Sì' : 'No';
              return Q.choice(`${e} ${n.charAt(0).toUpperCase() + n.slice(1)} costa <b>${price} €</b>. Hai questi soldi: bastano?`, ['Sì', 'No'], ans, {
                visual: V.money(list), cols: 2, say: `${n} costa ${price} euro. Hai questi soldi: bastano?`,
                explain: `Hai ${sum} €. ${sum >= price ? `${sum} è uguale o più di ${price}: bastano!` : `${sum} è meno di ${price}: non bastano.`}`,
                key: list.join('-') + price,
              });
            }),
          },
        ],
      },

      {
        id: 'figure', title: 'Le figure geometriche', icon: '🔺',
        learn: `<p>Ecco le figure piane più importanti:</p>
          <div class="ex"><span>■ quadrato: 4 lati uguali</span><span>▬ rettangolo: 4 lati, uguali a due a due</span><span>▲ triangolo: 3 lati</span><span>● cerchio: nessun lato</span><span>◆ rombo: 4 lati uguali, "in punta"</span></div>
          <div class="tip">Gli angoli sono le "punte" dove si incontrano i lati.</div>`,
        games: [{
          name: 'Riconosci le figure', icon: '🔺',
          make: () => U.gen(8, () => {
            const s = U.pick(SHAPES), col = U.pick(COL);
            return Math.random() < .7
              ? Q.choice('Come si chiama questa figura?', U.opts(s, SHAPES, 4), s, { visual: V.shape(s, col), cols: 2, key: 'n' + s + col })
              : Q.num(`Quanti lati ha il <b>${s}</b>?`, LATI[s], { visual: V.shape(s, col), explain: s === 'cerchio' ? 'Il cerchio non ha lati: scrivi 0.' : 'Conta i lati con il dito, uno alla volta.', key: 'l' + s });
          }),
        }],
      },

      {
        id: 'linee', title: 'Le linee', icon: '〰️',
        learn: `<p>Le linee possono essere:</p>
          <div class="ex"><span>retta</span><span>curva</span><span>spezzata</span><span>mista</span></div>
          <p>Una linea <b>chiusa</b> non ha inizio né fine e divide il foglio in due parti: la <b>regione interna</b> (dentro) e la <b>regione esterna</b> (fuori). La linea è il <b>confine</b>.</p>
          <p>Una linea <b>aperta</b> ha un inizio e una fine.</p>`,
        games: [{
          name: 'Che linea è?', icon: '〰️',
          make: () => U.gen(8, () => U.mix([
            [2, () => { const k = U.pick(['retta', 'curva', 'spezzata', 'mista']); return Q.choice('Che linea è?', ['retta', 'curva', 'spezzata', 'mista'], k, { visual: V.line(k), cols: 2 }); }],
            [1, () => { const k = U.pick(['aperta', 'chiusa']); return Q.choice('Questa linea è aperta o chiusa?', ['aperta', 'chiusa'], k, { visual: V.line(k), explain: 'Segui la linea con il dito: se torni al punto di partenza è chiusa.' }); }],
            [1.5, () => {
              const inside = Math.random() < .5;
              return Q.choice('Il pallino rosso è dentro o fuori dalla linea chiusa?', [
                { value: 'in', label: 'dentro<small>regione interna</small>', text: 'dentro' },
                { value: 'out', label: 'fuori<small>regione esterna</small>', text: 'fuori' },
              ], inside ? 'in' : 'out', { visual: V.region(inside), cols: 2 });
            }],
          ])),
        }],
      },
    ],
  });
})();
