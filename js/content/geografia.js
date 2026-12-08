'use strict';
/* =========================================================
   GEOGRAFIA — classe seconda: lo spazio e gli ambienti
   ========================================================= */

/* generatori usati anche dal Coding */
const Geo = {
  /* griglia con coniglio e carota: quale percorso è giusto? */
  percorsi(n = 8) {
    const S = 5;
    const AR = { r: '→', l: '←', u: '↑', d: '↓' }, MV = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] };
    return U.gen(n, () => {
      let sx, sy, tx, ty;
      do { sx = U.rnd(0, S - 1); sy = U.rnd(0, S - 1); tx = U.rnd(0, S - 1); ty = U.rnd(0, S - 1); }
      while (Math.abs(tx - sx) + Math.abs(ty - sy) < 2 || Math.abs(tx - sx) + Math.abs(ty - sy) > 6);
      const path = [...Array(Math.abs(tx - sx)).fill(tx > sx ? 'r' : 'l'), ...Array(Math.abs(ty - sy)).fill(ty > sy ? 'd' : 'u')];
      const dest = p => p.reduce(([x, y], k) => [x + MV[k][0], y + MV[k][1]], [sx, sy]);
      const opts = new Map([[path.join(''), path]]);
      let g = 0;
      while (opts.size < 3 && g++ < 200) {
        const p = path.slice();
        const t = U.rnd(0, 2);
        if (t === 0) p[U.rnd(0, p.length - 1)] = U.pick(['r', 'l', 'u', 'd']);
        else if (t === 1) p.splice(U.rnd(0, p.length - 1), 1);
        else p.splice(U.rnd(0, p.length), 0, U.pick(['r', 'l', 'u', 'd']));
        const [x, y] = dest(p);
        if (p.length && (x !== tx || y !== ty)) opts.set(p.join(''), p);
      }
      let grid = '<table class="grid-map" aria-label="griglia">';
      for (let y = 0; y < S; y++) {
        grid += '<tr>';
        for (let x = 0; x < S; x++) grid += `<td>${x === sx && y === sy ? '🐰' : x === tx && y === ty ? '🥕' : ''}</td>`;
        grid += '</tr>';
      }
      grid += '</table>';
      return Q.choice('Quale percorso porta il coniglio alla carota?', U.shuffle([...opts.values()]).map(p => ({ value: p.join(''), label: `<span class="arrows">${p.map(k => AR[k]).join(' ')}</span>`, text: p.map(k => AR[k]).join(' ') })), path.join(''), {
        visual: grid, cols: 1, key: `${sx}${sy}${tx}${ty}`,
        explain: 'Prova a seguire le frecce con il dito, casella per casella, partendo dal coniglio.',
      });
    });
  },
};

(function () {
  const R = U.rnd;

  const REFS = [['📦', 'alla scatola'], ['🪑', 'alla sedia'], ['🌳', "all'albero"], ['🛏️', 'al letto'], ['🚗', "all'automobile"]];
  const SUBS = [['🐱', 'il gatto'], ['🐶', 'il cane'], ['⚽', 'il pallone'], ['🐰', 'il coniglio'], ['🧸', "l'orsetto"], ['🐦', "l'uccellino"]];
  const REL = [['sopra', 'p-sopra'], ['sotto', 'p-sotto'], ['a destra', 'p-destra'], ['a sinistra', 'p-sinistra']];

  const spaziale = () => U.mix([
    [3, () => {
      const [re, rt] = U.pick(REFS), [se, st] = U.pick(SUBS), [rel, cls] = U.pick(REL);
      return Q.choice(`Dove si trova ${st} rispetto ${rt}?`, REL.map(r => r[0]), rel, {
        visual: `<div class="scene"><span class="ref">${re}</span><span class="sub ${cls}">${se}</span></div>`,
        explain: 'Guarda dal tuo punto di vista: la destra è dalla parte della mano con cui di solito si saluta il maestro... prova ad alzare la mano destra!',
        cols: 2,
      });
    }],
    [1, () => {
      const [se, st] = U.pick(SUBS.slice(0, 4)), inside = Math.random() < .5;
      return Q.choice(`${st.charAt(0).toUpperCase() + st.slice(1)} è dentro o fuori dal recinto?`, ['dentro', 'fuori'], inside ? 'dentro' : 'fuori', {
        visual: `<div class="scene"><div class="recinto"></div><span class="sub ${inside ? 'in' : U.pick(['out1', 'out2'])}">${se}</span></div>`,
      });
    }],
    [1, () => {
      const [a, b] = U.sample(SUBS, 2), [re, rt] = U.pick(REFS);
      return Q.choice(`Chi è più vicino ${rt}?`, [{ value: a[1], label: a[0], text: a[1] }, { value: b[1], label: b[0], text: b[1] }], a[1], {
        visual: `<div class="scene far"><span class="ref">${re}</span><span class="sub near">${a[0]}</span><span class="sub farr">${b[0]}</span></div>`,
      });
    }],
  ]);

  const reticolo = () => {
    const COLS = ['A', 'B', 'C', 'D'], N = 4;
    const things = U.sample(['🍎', '⭐', '🐸', '🚗', '🎈', '🐟', '🍄', '⚽'], 3);
    const cells = U.sample(Array.from({ length: N * N }, (_, i) => i), 3);
    const name = i => COLS[i % N] + (N - Math.floor(i / N));
    let t = '<table class="grid-map"><tr><th></th></tr>';
    t = '<table class="grid-map">';
    for (let r = 0; r < N; r++) {
      t += `<tr><th>${N - r}</th>`;
      for (let c = 0; c < N; c++) { const k = cells.indexOf(r * N + c); t += `<td>${k >= 0 ? things[k] : ''}</td>`; }
      t += '</tr>';
    }
    t += `<tr><th></th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></table>`;
    const k = R(0, 2);
    if (Math.random() < .55) {
      const ans = name(cells[k]);
      const all = Array.from({ length: N * N }, (_, i) => name(i));
      const swap = ans[0] && COLS.includes(ans[0]) ? COLS[N - +ans[1]] + (N - COLS.indexOf(ans[0])) : '';
      return Q.choice(`In quale casella si trova ${things[k]}?`, U.shuffle([ans, ...U.sample(all.filter(x => x !== ans && x !== swap), 2), ...(swap && swap !== ans ? [swap] : U.sample(all.filter(x => x !== ans), 1))]).slice(0, 4).filter((v, i, a) => a.indexOf(v) === i), ans, {
        visual: t, say: 'In quale casella si trova?', cols: 2, key: t + ans,
        explain: 'Prima guarda la lettera in basso (la colonna), poi il numero a sinistra (la riga).',
      });
    }
    const ans = things[k];
    return Q.choice(`Che cosa c'è nella casella <b>${name(cells[k])}</b>?`, U.shuffle(things), ans, {
      visual: t, cols: 3, key: t + 'w' + k,
      explain: 'Trova la colonna con la lettera, poi sali fino al numero della riga.',
    });
  };

  subject({
    id: 'geografia', name: 'Geografia', emoji: '🗺️', color: '#0E9FB0', soft: '#DDF4F7',
    topics: [
      {
        id: 'spazio', title: 'Sopra, sotto, destra, sinistra', icon: '🧭',
        learn: `<p>Per dire <b>dove</b> si trova una cosa usiamo gli <b>indicatori spaziali</b>:</p>
          <div class="ex"><span>sopra / sotto</span><span>davanti / dietro</span><span>a destra / a sinistra</span><span>dentro / fuori</span><span>vicino / lontano</span></div>
          <div class="tip">Destra e sinistra dipendono dal <b>punto di vista</b>: se ti giri, cambiano!</div>`,
        games: [{ name: 'Dove si trova?', icon: '🧭', make: () => U.gen(10, spaziale) }],
      },
      {
        id: 'reticolo', title: 'Il reticolo', icon: '🔲',
        learn: `<p>Il <b>reticolo</b> è una griglia fatta di righe e colonne. Ogni casella ha un nome formato da una <b>lettera</b> e un <b>numero</b>.</p>
          <p>Per trovare la casella <b>B3</b>: cerca la colonna <b>B</b> in basso, poi sali fino alla riga <b>3</b>.</p>
          <div class="tip">Si dice sempre prima la lettera, poi il numero, come nella battaglia navale!</div>`,
        games: [{ name: 'Trova la casella', icon: '🔲', make: () => U.gen(8, reticolo) }],
      },
      {
        id: 'percorsi', title: 'I percorsi', icon: '🐰',
        learn: `<p>Un <b>percorso</b> è la strada che si fa per andare da un posto a un altro.</p>
          <p>Possiamo descriverlo con le frecce:</p>
          <div class="ex"><span>→ un passo a destra</span><span>← un passo a sinistra</span><span>↑ un passo in su</span><span>↓ un passo in giù</span></div>`,
        games: [{ name: 'Guida il coniglio', icon: '🥕', make: () => Geo.percorsi() }],
      },
      {
        id: 'ambienti', title: 'Gli ambienti', icon: '🏔️',
        learn: `<p>Ci sono tanti <b>ambienti</b> diversi:</p>
          <div class="ex"><span>🏖️ mare</span><span>🏔️ montagna</span><span>⛰️ collina</span><span>🌾 pianura</span><span>🏞️ lago</span><span>🌊 fiume</span><span>🏙️ città</span></div>
          <p>La <b>montagna</b> ha cime alte, a volte con la neve. La <b>collina</b> è più bassa e arrotondata. La <b>pianura</b> è piatta. Il <b>lago</b> è acqua dolce ferma, il <b>fiume</b> è acqua dolce che scorre verso il mare.</p>`,
        games: [{
          name: 'Che ambiente è?', icon: '🏔️',
          make: () => {
            const A = { mare: '🏖️', montagna: '🏔️', collina: '⛰️', pianura: '🌾', lago: '🏞️', fiume: '🌊', città: '🏙️' };
            return U.sample([
              ['Ci sono le onde, la spiaggia e il sale.', 'mare'], ['Ci sono cime alte con la neve.', 'montagna'],
              ['Ci sono rilievi bassi e arrotondati, con le vigne.', 'collina'], ['Il terreno è piatto, con grandi campi coltivati.', 'pianura'],
              ['È acqua dolce ferma, circondata dalla terra.', 'lago'], ['È acqua dolce che scorre dalla sorgente fino alla foce.', 'fiume'],
              ['Ci sono strade, palazzi, negozi e semafori.', 'città'], ['Ci sono il faro, il porto e le barche dei pescatori.', 'mare'],
              ['Ci sono la funivia, le baite e le piste da sci.', 'montagna'], ['Ci sono il trattore e grandi campi di grano.', 'pianura'],
              ['Lo stambecco e la marmotta vivono qui.', 'montagna'], ['Il granchio e la medusa vivono qui.', 'mare'],
            ], 10).map(([s, a]) => Q.choice(s, U.opts(a, Object.keys(A), 4).map(x => ({ value: x, label: `<span class="be">${A[x]}</span><span class="bt">${x}</span>`, text: x })), a, { style: 'buckets', cols: 2, say: 'Che ambiente è? ' + s }));
          },
        }],
      },
      {
        id: 'naturale', title: 'Naturale o artificiale?', icon: '🌉',
        learn: `<p>Gli elementi <b>naturali</b> esistono in natura: nessuno li ha costruiti.</p>
          <div class="ex"><span>🏔️ montagna</span><span>🌊 mare</span><span>🌳 albero</span></div>
          <p>Gli elementi <b>artificiali</b> (o antropici) sono costruiti dalle persone.</p>
          <div class="ex"><span>🏠 casa</span><span>🌉 ponte</span><span>🛣️ strada</span></div>`,
        games: [{
          name: 'Chi l\'ha fatto?', icon: '🌉',
          make: C.sort('È un elemento naturale o artificiale?', [{ id: 'N', t: 'naturale', e: '🌿' }, { id: 'A', t: 'artificiale', e: '🏗️' }], [
            { e: '🌳', t: 'albero', g: 'N' }, { e: '🏠', t: 'casa', g: 'A' }, { e: '🏔️', t: 'montagna', g: 'N' }, { e: '🌉', t: 'ponte', g: 'A' },
            { e: '🌊', t: 'mare', g: 'N' }, { e: '🛣️', t: 'autostrada', g: 'A' }, { e: '🌋', t: 'vulcano', g: 'N' }, { e: '🚦', t: 'semaforo', g: 'A' },
            { e: '🏞️', t: 'fiume', g: 'N' }, { e: '⛪', t: 'chiesa', g: 'A' }, { e: '🏝️', t: 'isola', g: 'N' }, { e: '🚉', t: 'stazione', g: 'A' },
            { e: '🪨', t: 'roccia', g: 'N' }, { e: '🎡', t: 'ruota panoramica', g: 'A' },
          ]),
        }],
      },
      {
        id: 'spazivissuti', title: 'Gli spazi della casa e della scuola', icon: '🏫',
        learn: `<p>Ogni spazio ha una sua <b>funzione</b>: serve per fare qualcosa.</p>
          <div class="ex"><span>🍳 cucina: per cucinare</span><span>🛏️ camera: per dormire</span><span>🛁 bagno: per lavarsi</span><span>🛋️ soggiorno: per stare insieme</span></div>
          <div class="ex"><span>📚 aula</span><span>🏀 palestra</span><span>🍝 mensa</span><span>📖 biblioteca</span><span>🌳 cortile</span></div>`,
        games: [{
          name: 'A cosa serve?', icon: '🏫',
          make: C.list([
            ['Dove si cucina?', 'cucina', ['cucina', 'bagno', 'camera da letto'], '🍳'], ['Dove si dorme?', 'camera da letto', ['camera da letto', 'cucina', 'soggiorno'], '🛏️'],
            ['Dove ci si lava?', 'bagno', ['bagno', 'soggiorno', 'cucina'], '🛁'], ['Dove si guarda la TV con la famiglia?', 'soggiorno', ['soggiorno', 'bagno', 'garage'], '🛋️'],
            ['Dove si mette l\'automobile?', 'garage', ['garage', 'camera da letto', 'cucina'], '🚗'],
            ['A scuola, dove si fa ginnastica?', 'palestra', ['palestra', 'mensa', 'biblioteca'], '🏀'], ['A scuola, dove si pranza?', 'mensa', ['mensa', 'palestra', 'aula'], '🍝'],
            ['A scuola, dove si prendono i libri in prestito?', 'biblioteca', ['biblioteca', 'cortile', 'mensa'], '📖'],
            ['A scuola, dove si fa lezione?', 'aula', ['aula', 'palestra', 'cortile'], '✏️'], ['A scuola, dove si gioca all\'aperto durante la ricreazione?', 'cortile', ['cortile', 'biblioteca', 'aula'], '🌳'],
          ], 10, { cols: 1 }),
        }],
      },
    ],
  });
})();
