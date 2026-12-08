'use strict';
/* =========================================================
   CODING — dettati grafici e pixel art
   Codice: numero + direzione (r destra, l sinistra, u su, d giù,
   ur/ul/dr/dl diagonali). Ogni disegno torna al pallino di partenza.
   ========================================================= */
(function () {

  /* disegni originali di Quadernino */
  const FACILE = [
    { name: 'La lettera F', prog: '1r 2u 2r 1u 2l 1u 3r 1u 4l 5d', color: '#FFD9A0' },
    { name: 'La piramide a gradini', prog: '8r 2u 1l 2u 2l 2u 2l 2d 2l 2d 1l 2d', color: '#F6E3B4' },
    { name: 'Il camion', prog: '9r 3u 3l 2u 6l 5d', color: '#A9D6F5' },
    { name: 'La lettera U', prog: '5d 4r 5u 1l 4d 2l 4u 1l', color: '#FFD9A0' },
    { name: 'Il cappello a cilindro', prog: '8r 1u 2l 4u 4l 4d 2l 1d', color: '#C9D6EA' },
    { name: 'La bandiera', prog: '1r 3u 4r 3u 5l 6d', color: '#F5B7B1' },
    { name: 'La sedia', prog: '1r 2u 2r 2d 1r 3u 3l 3u 1l 6d', color: '#F7C9A6' },
    { name: 'Il tavolo', prog: '1r 3u 4r 3d 1r 4u 6l 4d', color: '#F7C9A6' },
  ];

  const MEDIO = [
    { name: 'Il trenino', prog: '11r 3u 2l 2u 1l 2d 4l 3u 4l 6d', color: '#F5B7B1' },
    { name: 'Il castello', prog: '4r 2u 2r 2d 4r 8u 1l 1d 1l 1u 1l 3d 1l 1u 2l 1d 1l 3u 1l 1d 1l 1u 1l 8d', color: '#F6E3B4' },
    { name: 'Il cactus', prog: '2r 4u 3r 4u 1l 3d 2l 4u 2l 5d 2l 3u 1l 4d 3r 3d', color: '#9BE3B5' },
    { name: 'La chiave', prog: '4r 1d 7r 3d 1l 2u 1l 1d 1l 1u 4l 2d 4l 4u', color: '#FFD9A0' },
    { name: 'Il letto', prog: '1r 1u 7r 1d 1r 4u 1l 1d 7l 3u 1l 6d', color: '#A9D6F5' },
    { name: 'La macchina fotografica', prog: '9r 5u 2l 2u 3l 2d 2l 1u 1l 1d 1l 5d', color: '#C9D6EA' },
  ];

  const DIFFICILE = [
    { name: 'La casetta col camino', prog: '6r 4u 1r 2ul 2u 1l 1d 1ul 4dl 1r 4d', color: '#F5B7B1' },
    { name: 'La barca a vela', prog: '6r 2ur 4l 1u 4r 4ul 1u 1l 6d 5l 2dr', color: '#A9D6F5' },
    { name: 'Il diamante', prog: '4r 2dr 4dl 4ul 2ur', color: '#A9D6F5' },
    { name: 'La freccia', prog: '5r 2u 4dr 4dl 2u 5l 4u', color: '#FFD9A0' },
    { name: 'Il pesce', prog: '2ur 2r 3dr 3dl 2l 2ul 1l 2dl 6u 2dr 1r', color: '#A9D6F5' },
    { name: 'Il razzo', prog: '2dr 6d 2dr 3l 1u 2l 1d 3l 2ur 6u 2ur', color: '#F5B7B1' },
    { name: 'La tenda', prog: '4r 1ur 1dr 4r 5ul 5dl', color: '#9BE3B5' },
    { name: 'La coppa', prog: '4r 1u 1l 2u 3ur 3u 8l 3d 3dr 2d 1l 1d', color: '#FFD9A0' },
  ];

  const SFIDA = [
    { name: 'Il gatto', prog: '9r 4u 1l 3d 2l 5u 1l 6u 2dl 2ul 6d 1l 6d', color: '#F6E3B4' },
    { name: 'Il dinosauro', prog: '2r 3u 4r 3d 2r 8u 2ur 2r 2u 4l 2dl 2d 6l 2d 3dl 3r 3d', color: '#9BE3B5' },
    { name: 'Il palazzo delle fiabe', prog: '5r 2u 1ur 1dr 2d 5r 7u 2ul 2dl 2d 1l 1u 2l 1d 1l 2u 2ul 2dl 7d', color: '#C9D6EA' },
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

  /* la sfida grande: il gufo sul ramo (disegno originale) */
  const GUFO = {
    name: 'Il gufo',
    rows: [
      '..M..........M..',
      '..MM........MM..',
      '..MMMMMMMMMMMM..',
      '.MMBBBBMMBBBBMM.',
      '.MBNNBBMMBBNNBM.',
      '.MBNNBBMMBBNNBM.',
      '.MMBBBBOOBBBBMM.',
      '.MMMMMMOOMMMMMM.',
      '.MMCCCCCCCCCCMM.',
      '.MMCCMCCCCMCCMM.',
      '.MMCCCCCCCCCCMM.',
      '.MMCCMCCCCMCCMM.',
      '..MMCCCCCCCCMM..',
      '...MMMMMMMMMM...',
      '....OO....OO....',
      'GGGGGGGGGGGGGGGG',
    ],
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
          { name: 'Sfida: il gufo 16×16', icon: '🦉', engine: 'pixel', make: () => Object.assign({ pal: PAL }, GUFO) },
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
