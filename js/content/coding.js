'use strict';
/* =========================================================
   CODING — dettati grafici e pixel art
   Codice: numero + direzione (r destra, l sinistra, u su, d giù,
   ur/ul/dr/dl diagonali). Ogni disegno torna al pallino di partenza.
   ========================================================= */
(function () {

  const FACILE = [
    { name: 'Le scale', prog: '6r 6u 2l 2d 2l 2d 2l 2d', color: '#9BE3B5' },
    { name: 'La lettera T', prog: '2r 4u 2r 2u 6l 2d 2r 4d', color: '#9BE3B5' },
    { name: 'La croce', prog: '2r 2u 2r 2u 2l 2u 2l 2d 2l 2d 2r 2d', color: '#9BE3B5' },
    { name: 'La casa a blocchi', prog: '6r 4u 1l 1u 1l 1u 2l 1d 1l 1d 1l 4d', color: '#9BE3B5' },
    { name: 'La torre del castello', prog: '4r 3d 3r 6d 10l 6u 3r 3u', color: '#C9D6EA' },
    { name: 'La lettera L', prog: '4r 1u 3l 4u 1l 5d', color: '#FFD9A0' },
    { name: 'La lettera E', prog: '4r 1u 3l 1u 2r 1u 2l 1u 3r 1u 4l 5d', color: '#FFD9A0' },
    { name: 'La lettera H', prog: '1r 2u 2r 2d 1r 5u 1l 2d 2l 2u 1l 5d', color: '#FFD9A0' },
  ];

  const MEDIO = [
    { name: 'Il fungo', prog: '2r 3u 3r 2u 1l 1u 1l 1u 4l 1d 1l 1d 1l 2d 3r 3d', color: '#F7C9A6' },
    { name: 'Il cagnolino', prog: '1r 2u 4r 2d 1r 4u 2r 2u 1l 1u 1l 1d 1l 1d 5l 1u 1l 2d 1r 4d', color: '#F6E3B4' },
    { name: 'Il castello', prog: '4r 2u 1r 2d 4r 7u 1l 1d 1l 1u 1l 1d 1l 1u 1l 1d 1l 1u 1l 1d 1l 1u 1l 7d', color: '#F6E3B4' },
    { name: 'Il robot', prog: '1r 2u 3r 2d 1r 5u 1r 2d 1r 3u 3l 4u 1l 1u 1l 1d 1l 4d 3l 3d 1r 2u 1r 5d', color: '#C9D6EA' },
  ];

  const DIFFICILE = [
    { name: 'La casetta', prog: '2r 3u 2r 3d 2r 4u 1r 4ul 4dl 1r 4d', color: '#F5B7B1' },
    { name: 'Il pesce', prog: '2ur 2dr 3ur 3ul 2dl 2ul 6d', color: '#A9D6F5' },
    { name: 'Il cuore', prog: '4ur 1u 2ul 1l 1dl 1ul 1l 2dl 1d 4dr', color: '#F5B7B1' },
    { name: 'La barca a vela', prog: '6r 2ur 4l 1u 3r 4ul 5d 5l 2dr', color: '#A9D6F5' },
    { name: 'Il razzo', prog: '4r 2dr 2u 2ul 4u 2ul 2dl 4d 2dl 2d 2ur', color: '#F5B7B1' },
    { name: "L'albero di Natale", prog: '2r 2u 3r 2ul 1r 2ul 1r 2ul 2dl 1r 2dl 1r 2dl 3r 2d', color: '#9BE3B5' },
    { name: "L'abete", prog: '4dr 2l 4dr 5l 3d 2l 3u 5l 4ur 2l 4ur', color: '#9BE3B5' },
    { name: 'Il rombo', prog: '3ur 3dr 3dl 3ul', color: '#FFD9A0' },
  ];

  const SFIDA = [
    { name: 'Il razzo spaziale', prog: '2dr 4d 2dr 3d 2ul 1d 4l 1u 2dl 3u 2ur 4u 2ur', color: '#C9D6EA' },
    { name: 'Il gattino', prog: '1dr 2r 1ur 4d 2dr 4d 1r 4u 1ur 1r 1dr 5d 1dl 9l 1ul 5u 1ur 5u', color: '#F6E3B4' },
    {
      name: 'Lo scoiattolo', color: '#F2B37A',
      prog: '10r 1u 1r 1u 1r 2u 1r 2u 1l 2u 1l 4u 1r 1u 1r 1d 2r 1u 1r 4u 1l 2u 1l 1u 5l 1d 2l 1d 1l 2d ' +
        '1l 4d 1r 2d 1r 1d 1r 1d 1l 1u 1l 1u 2l 3u 1l 1u 1r 4u 1l 1u 1l 2d 1l 1d 2l 1d 1l 1d 1l 3d ' +
        '1l 1d 1r 1d 3r 1d 1l 1d 1l 2d 1r 1u 1r 4d 1r 1d 1l 1d',
    },
  ];

  const ALL_NAMES = [...FACILE, ...MEDIO, ...DIFFICILE, ...SFIDA].map(d => d.name);

  /* sceglie un disegno diverso dall'ultimo */
  const picker = list => {
    let last = null;
    return () => {
      let d;
      do { d = U.pick(list); } while (list.length > 1 && d === last);
      last = d;
      return Object.assign({ others: ALL_NAMES }, d);
    };
  };

  /* ---------- pixel art ---------- */
  const PAL = {
    R: ['#E5484D', 'rosso'], O: ['#F28C28', 'arancione'], Y: ['#F5C518', 'giallo'], C: ['#FBEFB0', 'giallo chiaro'],
    G: ['#30A46C', 'verde'], A: ['#5BB8F5', 'azzurro'], M: ['#8B4A2B', 'marrone'], N: ['#1D1D1D', 'nero'],
    B: ['#FFFFFF', 'bianco'], P: ['#F79AC0', 'rosa'],
  };

  const PIXEL = [
    { name: 'Il cuore', rows: ['.RRR.RRR.', 'RRBRRRRRR', 'RBRRRRRRR', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..', '...RRR...', '....R....'] },
    { name: 'La fragola', rows: ['...GGG...', '..GGGGG..', '.RRRRRRR.', 'RRYRRRYRR', 'RRRRRRRRR', 'RYRRRYRRR', '.RRRRRRR.', '.RRYRRRR.', '..RRRRR..', '...RRR...'] },
    { name: 'Il fungo', rows: ['...RRRR...', '..RRBRRR..', '.RRRRRRBR.', 'RBRRRRRRRR', 'RRRRRBRRRR', '...CCCC...', '...CCCC...', '...CCCC...', '..CCCCCC..'] },
    { name: 'Il pesce rosso', rows: ['.....OOO....', '...OOOOOO..O', '..ONOOOOOOOO', '.OOOOOOOOOO.', '..OOOOOOOOOO', '...OOOOOO..O', '.....OOO....'] },
    { name: 'La casa', rows: ['....RR....', '...RRRR...', '..RRRRRR..', '.RRRRRRRR.', 'RRRRRRRRRR', '.CCCCCCCC.', '.CAACCMMC.', '.CAACCMMC.', '.CCCCCMMC.', 'GGGGGGGGGG'] },
    { name: "L'albero di Natale", rows: ['....Y....', '...GGG...', '..GRGGG..', '...GGG...', '..GGGYG..', '.GGGGGGG.', '..GGRGG..', '.GGGGGGG.', 'GGGGGGGRG', '...MMM...'] },
    { name: 'Il maialino', rows: ['.P.....P.', 'PPPPPPPPP', 'PNPPPPPNP', 'PPPPPPPPP', 'PPRRRRRPP', 'PPRNRNRPP', 'PPRRRRRPP', '.PPPPPPP.'] },
  ];

  /* lo scoiattolo dei dettati: righe scritte come "quanti quadretti, di che colore" */
  const runs = s => s.split(' ').map(t => { const n = parseInt(t, 10); return t.slice(String(n).length).repeat(n); }).join('');
  const SCOIATTOLO = {
    name: 'Lo scoiattolo',
    rows: [
      '13. 5O 2.', '6. 1O 4. 4O 1Y 3O 1.', '6. 2O 2. 3O 2Y 3C 1Y 1.', '5. 1O 1M 1O 2. 2O 2Y 1C 3Y 1C 1Y',
      '3. 2O 2M 1O 1. 3O 1Y 1C 2Y 3C 1Y', '2. 4O 1M 1O 1. 2O 3Y 2C 1Y 3C', '1. 3O 1C 1Y 1O 2. 2O 1Y 1C 1Y 4C 1Y 1C',
      '1. 1O 1B 1N 2Y 1O 1M 1. 2O 2Y 3C 1. 2C 1.', '1. 1Y 2N 1C 1Y 1O 1M 2. 2O 2Y 1C 5.', '1N 3C 1Y 2O 1M 2. 3O 2Y 5.',
      '1. 2C 1Y 4O 2M 1. 3O 1Y 5.', '4. 3O 4M 1. 2O 1Y 5.', '3. 3O 6M 2O 2Y 4.', '2. 4O 1C 1Y 1O 4M 2O 1Y 4.',
      '2. 1O 1. 2C 1Y 3O 4M 1O 2Y 3.', '4. 2C 1Y 4O 3M 2O 1Y 3.', '4. 2C 5O 3M 2O 4.', '4. 2C 5O 3M 2O 4.',
      '5. 2C 2O 4M 2O 5.', '4. 9M 1O 6.',
    ].map(runs),
  };

  const HOW = `<p>Il <b>dettato grafico</b> è un piccolo programma: tu sei il robot che lo esegue!</p>
    <p>1. Parti dal <b>pallino rosso</b>.</p>
    <p>2. Segui le istruzioni <b>in ordine</b>: 1, 2, 3...</p>
    <p>3. Il <b>numero</b> dice quanti quadretti, la <b>freccia</b> dice dove andare.</p>
    <div class="ex"><span>3 → = 3 quadretti a destra</span><span>2 ↑ = 2 quadretti in su</span></div>
    <p>4. La freccia storta ↗ vuol dire <b>in diagonale</b>: da un angolo all'altro del quadretto.</p>
    <p>5. Alla fine torni al pallino: il disegno è chiuso! Che cosa sarà?</p>
    <div class="tip">Appoggia il dito sulla matita e trascinalo lungo le righe dei quadretti. Se preferisci, scegli «Con le frecce»: ogni tocco è un quadretto.</div>`;

  subject({
    id: 'coding', name: 'Coding', emoji: '🤖', color: '#D6409F', soft: '#FCE5F2',
    topics: [
      {
        id: 'dettati', title: 'Dettati grafici', icon: '✏️',
        learn: HOW,
        games: [
          { name: 'Facile: solo frecce dritte', icon: '🟢', engine: 'dettato', make: picker(FACILE) },
          { name: 'Medio: disegni più lunghi', icon: '🟡', engine: 'dettato', make: picker(MEDIO) },
          { name: 'Difficile: anche diagonali', icon: '🔴', engine: 'dettato', make: picker(DIFFICILE) },
          { name: 'Sfida: per veri campioni', icon: '🏆', engine: 'dettato', make: picker(SFIDA) },
        ],
      },
      {
        id: 'pixel', title: 'Colora i quadretti', icon: '🎨',
        learn: `<p>Il disegno è nascosto nei quadretti: coloralo <b>riga per riga</b>, da sinistra a destra.</p>
          <p>Ogni numero dice <b>quanti quadretti</b> colorare con quel colore. I numeri nei quadretti tratteggiati sono quadretti da lasciare <b>vuoti</b>.</p>
          <div class="ex"><span>3 rossi, 2 vuoti, 1 verde</span></div>
          <div class="tip">Scegli il colore in basso, poi tocca i quadretti. Puoi anche trascinare il dito!</div>`,
        games: [
          { name: 'Disegni da colorare', icon: '🎨', engine: 'pixel', make: (() => { const p = picker(PIXEL); return () => Object.assign(p(), { pal: PAL }); })() },
          { name: 'Sfida: lo scoiattolo 20×20', icon: '🐿️', engine: 'pixel', make: () => Object.assign({ pal: PAL }, SCOIATTOLO) },
        ],
      },
      {
        id: 'percorsi-robot', title: 'Il robot e i percorsi', icon: '🤖',
        learn: `<p>Un <b>programma</b> è una lista di istruzioni in ordine. Il robot fa esattamente quello che c'è scritto, né più né meno!</p>
          <div class="ex"><span>→ → ↑ = 2 passi a destra, 1 in su</span></div>
          <p>Se sbagli un'istruzione, il robot arriva nel posto sbagliato: è un <b>bug</b>! Trovarlo e correggerlo si chiama <b>debug</b>.</p>`,
        games: [{ name: 'Guida il coniglio alla carota', icon: '🥕', make: () => Geo.percorsi() }],
      },
    ],
  });
})();
