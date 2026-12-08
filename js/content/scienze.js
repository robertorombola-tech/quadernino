'use strict';
/* =========================================================
   SCIENZE — classe seconda
   ========================================================= */
(function () {

  const SENSI = [
    { id: 'vista', t: 'vista', e: '👁️' }, { id: 'udito', t: 'udito', e: '👂' }, { id: 'olfatto', t: 'olfatto', e: '👃' },
    { id: 'gusto', t: 'gusto', e: '👅' }, { id: 'tatto', t: 'tatto', e: '✋' },
  ];

  /* pianta con una parte evidenziata */
  const pianta = hl => {
    const c = p => p === hl ? '#FFC83D' : null;
    return `<svg viewBox="0 0 220 230" width="220" height="230" role="img" aria-label="pianta">
      <rect x="0" y="170" width="220" height="60" fill="#C08552"/>
      <g stroke="#1D2B53" stroke-width="3" fill="none" stroke-linecap="round">
        <path d="M110 172 L95 205 M110 172 L118 212 M110 172 L135 200 M95 205 L85 215 M118 212 L128 222" stroke="${c('radice') || '#7A4A2A'}" stroke-width="${hl === 'radice' ? 6 : 4}"/>
      </g>
      <path d="M110 172 L110 70" stroke="${c('fusto') || '#2E8B3E'}" stroke-width="${hl === 'fusto' ? 11 : 8}" stroke-linecap="round"/>
      <path d="M110 130 C 80 110, 50 125, 45 140 C 70 150, 95 145, 110 130 Z" fill="${c('foglie') || '#5CC26E'}" stroke="#1D2B53" stroke-width="3"/>
      <path d="M110 110 C 140 90, 170 102, 178 116 C 152 128, 128 124, 110 110 Z" fill="${c('foglie') || '#5CC26E'}" stroke="#1D2B53" stroke-width="3"/>
      <g stroke="#1D2B53" stroke-width="3">
        ${[0, 72, 144, 216, 288].map(a => `<ellipse cx="110" cy="45" rx="13" ry="22" transform="rotate(${a} 110 62)" fill="${c('fiore') || '#F79AC0'}"/>`).join('')}
        <circle cx="110" cy="62" r="11" fill="#FFD23F"/>
      </g>
      <circle cx="162" cy="152" r="13" fill="${c('frutto') || '#E5484D'}" stroke="#1D2B53" stroke-width="3"/>
      <path d="M150 140 Q 140 128 128 126" stroke="#2E8B3E" stroke-width="3" fill="none"/>
      ${hl ? '<text x="200" y="20" font-size="28">👉</text>' : ''}
    </svg>`;
  };

  subject({
    id: 'scienze', name: 'Scienze', emoji: '🔬', color: '#30A46C', soft: '#E3F5EA',
    topics: [
      {
        id: 'viventi', title: 'Viventi e non viventi', icon: '🌱',
        learn: `<p>Gli esseri <b>viventi</b> nascono, crescono, si nutrono, respirano, si riproducono e muoiono.</p>
          <div class="ex"><span>🐶 animali</span><span>🌳 piante</span><span>👧 persone</span><span>🍄 funghi</span></div>
          <p>Le cose <b>non viventi</b> non fanno queste cose: un sasso non cresce e non mangia!</p>
          <div class="ex"><span>🪨 sasso</span><span>🚗 auto</span><span>💧 acqua</span><span>🧸 orsacchiotto</span></div>`,
        games: [{
          name: 'Vivente o non vivente?', icon: '🌱',
          make: C.sort('È un essere vivente o non vivente?', [{ id: 'V', t: 'vivente', e: '🌱' }, { id: 'N', t: 'non vivente', e: '🪨' }], [
            { e: '🐶', t: 'cane', g: 'V' }, { e: '🌳', t: 'albero', g: 'V' }, { e: '🪨', t: 'sasso', g: 'N' }, { e: '🚗', t: 'automobile', g: 'N' },
            { e: '🌻', t: 'girasole', g: 'V' }, { e: '🐟', t: 'pesce', g: 'V' }, { e: '📱', t: 'telefono', g: 'N' }, { e: '🍄', t: 'fungo', g: 'V' },
            { e: '👧', t: 'bambina', g: 'V' }, { e: '🧸', t: 'orsacchiotto', g: 'N' }, { e: '⚽', t: 'pallone', g: 'N' }, { e: '🐞', t: 'coccinella', g: 'V' },
            { e: '🌵', t: 'cactus', g: 'V' }, { e: '☁️', t: 'nuvola', g: 'N' }, { e: '🔥', t: 'fuoco', g: 'N' }, { e: '🤖', t: 'robot', g: 'N', x: 'Il robot si muove, ma non nasce, non cresce e non mangia: non è vivente.' },
          ]),
        }],
      },
      {
        id: 'sensi', title: 'I cinque sensi', icon: '👃',
        learn: `<p>Conosciamo il mondo con i <b>cinque sensi</b>:</p>
          <div class="ex"><span>👁️ vista: con gli occhi</span><span>👂 udito: con le orecchie</span><span>👃 olfatto: con il naso</span><span>👅 gusto: con la lingua</span><span>✋ tatto: con la pelle</span></div>
          <p>Con il gusto sentiamo il <b>dolce</b>, il <b>salato</b>, l'<b>amaro</b> e l'<b>aspro</b>. Con il tatto sentiamo se una cosa è liscia, ruvida, calda o fredda.</p>`,
        games: [{
          name: 'Quale senso usi?', icon: '👃',
          make: C.sort('Quale senso usi?', SENSI, [
            { e: '🌸', t: 'il profumo del fiore', g: 'olfatto' }, { e: '🔔', t: 'il suono della campanella', g: 'udito' },
            { e: '🌈', t: "i colori dell'arcobaleno", g: 'vista' }, { e: '🍋', t: 'il sapore aspro del limone', g: 'gusto' },
            { e: '🐈', t: 'il pelo morbido del gatto', g: 'tatto' }, { e: '🎵', t: 'la musica', g: 'udito' },
            { e: '🧊', t: 'il ghiaccio freddo', g: 'tatto' }, { e: '🍦', t: 'il gelato dolce', g: 'gusto' },
            { e: '⭐', t: 'le stelle nel cielo', g: 'vista' }, { e: '🍕', t: "l'odore della pizza", g: 'olfatto' },
            { e: '🐦', t: 'il canto degli uccellini', g: 'udito' }, { e: '🌵', t: 'le spine del cactus', g: 'tatto' },
            { e: '🧂', t: 'il salato delle patatine', g: 'gusto' }, { e: '📖', t: 'le figure di un libro', g: 'vista' },
          ], 10, { cols: 3 }),
        }],
      },
      {
        id: 'piante', title: 'Le piante', icon: '🌻',
        learn: `<p>Le parti della pianta sono:</p>
          <div class="ex"><span>radice</span><span>fusto</span><span>foglie</span><span>fiore</span><span>frutto</span></div>
          <p>La <b>radice</b> tiene la pianta nel terreno e assorbe l'acqua. Il <b>fusto</b> porta l'acqua (la linfa) a tutta la pianta. Le <b>foglie</b> usano la luce del sole per fare il cibo della pianta. Dal <b>fiore</b> nasce il <b>frutto</b>, che contiene i <b>semi</b>.</p>
          <div class="tip">Per vivere una pianta ha bisogno di <b>acqua</b>, <b>luce</b>, <b>aria</b> e <b>terra</b>.</div>`,
        games: [
          {
            name: 'Le parti della pianta', icon: '🌿',
            make: () => U.shuffle([
              ...['radice', 'fusto', 'foglie', 'fiore', 'frutto'].map(p => Q.choice('Come si chiama la parte colorata di giallo?', ['radice', 'fusto', 'foglie', 'fiore', 'frutto'], p, { visual: pianta(p), cols: 3 })),
              ...U.sample([
                ['Quale parte assorbe l\'acqua dal terreno?', 'radice'], ['Quale parte contiene i semi?', 'frutto'],
                ['Quale parte porta la linfa a tutta la pianta?', 'fusto'], ['Quale parte usa la luce del sole per fare il cibo?', 'foglie'],
                ['Da quale parte nasce il frutto?', 'fiore'], ['Quale parte tiene la pianta ferma nel terreno?', 'radice'],
              ], 4).map(([q, a]) => Q.choice(q, ['radice', 'fusto', 'foglie', 'fiore', 'frutto'], a, { visual: pianta(null), cols: 3 })),
            ]),
          },
          {
            name: 'Di cosa ha bisogno?', icon: '💧',
            make: C.sort('Serve alla pianta per vivere?', [{ id: 'S', t: 'serve', e: '👍' }, { id: 'N', t: 'non serve', e: '👎' }], [
              { e: '💧', t: 'acqua', g: 'S' }, { e: '☀️', t: 'luce', g: 'S' }, { e: '🌬️', t: 'aria', g: 'S' }, { e: '🟫', t: 'terra', g: 'S' },
              { e: '🍫', t: 'cioccolato', g: 'N' }, { e: '📺', t: 'televisione', g: 'N' }, { e: '🧸', t: 'giocattoli', g: 'N' }, { e: '🥤', t: 'aranciata', g: 'N' },
            ], 8),
          },
        ],
      },
      {
        id: 'animali', title: 'Gli animali', icon: '🦁',
        learn: `<p>Gli animali si possono dividere in base a <b>cosa mangiano</b>:</p>
          <div class="ex"><span>🌿 erbivori: mangiano piante</span><span>🥩 carnivori: mangiano altri animali</span><span>🍽️ onnivori: mangiano di tutto</span></div>
          <p>E in base a <b>come nascono</b>:</p>
          <div class="ex"><span>🥚 ovipari: nascono dalle uova</span><span>🍼 vivipari: nascono dalla pancia della mamma</span></div>`,
        games: [
          {
            name: 'Cosa mangia?', icon: '🥕',
            make: C.sort('Questo animale è...', [{ id: 'E', t: 'erbivoro', e: '🌿' }, { id: 'C', t: 'carnivoro', e: '🥩' }, { id: 'O', t: 'onnivoro', e: '🍽️' }], [
              { e: '🐄', t: 'mucca', g: 'E' }, { e: '🦁', t: 'leone', g: 'C' }, { e: '🐻', t: 'orso', g: 'O' }, { e: '🐰', t: 'coniglio', g: 'E' },
              { e: '🐺', t: 'lupo', g: 'C' }, { e: '🐷', t: 'maiale', g: 'O' }, { e: '🦒', t: 'giraffa', g: 'E' }, { e: '🦈', t: 'squalo', g: 'C' },
              { e: '🐴', t: 'cavallo', g: 'E' }, { e: '🐯', t: 'tigre', g: 'C' }, { e: '🐔', t: 'gallina', g: 'O' }, { e: '🐘', t: 'elefante', g: 'E' },
              { e: '🐑', t: 'pecora', g: 'E' }, { e: '🦅', t: 'aquila', g: 'C' }, { e: '🐒', t: 'scimmia', g: 'O' },
            ]),
          },
          {
            name: 'Come nasce?', icon: '🥚',
            make: C.sort('Questo animale è...', [{ id: 'O', t: 'oviparo', e: '🥚' }, { id: 'V', t: 'viviparo', e: '🍼' }], [
              { e: '🐔', t: 'gallina', g: 'O' }, { e: '🐶', t: 'cane', g: 'V' }, { e: '🐢', t: 'tartaruga', g: 'O' }, { e: '🐱', t: 'gatto', g: 'V' },
              { e: '🐬', t: 'delfino', g: 'V' }, { e: '🐦', t: 'uccellino', g: 'O' }, { e: '🐮', t: 'mucca', g: 'V' }, { e: '🐸', t: 'rana', g: 'O' },
              { e: '🐊', t: 'coccodrillo', g: 'O' }, { e: '🐘', t: 'elefante', g: 'V' }, { e: '🦋', t: 'farfalla', g: 'O' }, { e: '🐰', t: 'coniglio', g: 'V' },
              { e: '🐍', t: 'serpente', g: 'O' }, { e: '🐳', t: 'balena', g: 'V', x: 'La balena vive nel mare, ma i suoi piccoli nascono dalla pancia della mamma!' },
            ]),
          },
        ],
      },
      {
        id: 'acqua', title: 'L\'acqua', icon: '💧',
        learn: `<p>L'acqua si può trovare in tre <b>stati</b>:</p>
          <div class="ex"><span>🧊 solido: il ghiaccio</span><span>💧 liquido: l'acqua</span><span>♨️ gassoso: il vapore</span></div>
          <p>Il ghiaccio, se si scalda, si <b>scioglie</b>. L'acqua, se si scalda molto, <b>evapora</b>. L'acqua, se diventa molto fredda, <b>ghiaccia</b>.</p>
          <p><b>Il ciclo dell'acqua:</b> il sole scalda il mare, il vapore sale in cielo, si formano le nuvole, poi piove e l'acqua torna al mare.</p>`,
        games: [
          {
            name: 'Solido, liquido o gassoso?', icon: '🧊',
            make: C.list([
              ['Il ghiaccio è acqua allo stato...', 'solido', ['solido', 'liquido', 'gassoso'], '🧊'],
              ['L\'acqua del rubinetto è allo stato...', 'liquido', ['solido', 'liquido', 'gassoso'], '🚰'],
              ['Il vapore della pentola è acqua allo stato...', 'gassoso', ['solido', 'liquido', 'gassoso'], '♨️'],
              ['La neve è acqua allo stato...', 'solido', ['solido', 'liquido', 'gassoso'], '❄️'],
              ['La pioggia è acqua allo stato...', 'liquido', ['solido', 'liquido', 'gassoso'], '🌧️'],
              ['Cosa succede al ghiaccio se lo lasci al sole?', 'si scioglie', ['si scioglie', 'diventa più duro', 'resta uguale'], '☀️'],
              ['Cosa succede all\'acqua nel freezer?', 'ghiaccia', ['ghiaccia', 'evapora', 'diventa calda'], '🥶'],
              ['Cosa succede all\'acqua che bolle in pentola?', 'evapora', ['evapora', 'ghiaccia', 'diventa sabbia'], '🍲'],
              ['Le nuvole sono fatte di...', 'goccioline d\'acqua', ['goccioline d\'acqua', 'cotone', 'fumo'], '☁️'],
            ], 8),
          },
          {
            name: 'Il ciclo dell\'acqua', icon: '🔄',
            make: () => Array.from({ length: 4 }, () => Q.order('Metti in ordine il ciclo dell\'acqua', ['☀️ il sole scalda il mare', '♨️ il vapore sale', '☁️ si formano le nuvole', '🌧️ piove'], {
              explain: 'Prima il sole scalda l\'acqua, poi il vapore sale e forma le nuvole, infine piove.',
            })),
          },
        ],
      },
      {
        id: 'materiali', title: 'I materiali', icon: '🪵',
        learn: `<p>Gli oggetti sono fatti di <b>materiali</b> diversi:</p>
          <div class="ex"><span>🪵 legno</span><span>🧴 plastica</span><span>🔩 metallo</span><span>🥛 vetro</span><span>📄 carta</span><span>🧶 stoffa</span></div>
          <p>Ogni materiale ha le sue caratteristiche: il vetro è trasparente e fragile, il metallo è duro, la stoffa è morbida, la carta si strappa facilmente.</p>`,
        games: [{
          name: 'Di che materiale è?', icon: '🔍',
          make: C.sort('Di che materiale è?', [
            { id: 'legno', t: 'legno', e: '🪵' }, { id: 'plastica', t: 'plastica', e: '🧴' }, { id: 'metallo', t: 'metallo', e: '🔩' },
            { id: 'vetro', t: 'vetro', e: '🥛' }, { id: 'carta', t: 'carta', e: '📄' }, { id: 'stoffa', t: 'stoffa', e: '🧶' },
          ], [
            { e: '🪑', t: 'la sedia di legno', g: 'legno' }, { e: '🥄', t: 'il cucchiaio', g: 'metallo' }, { e: '🪟', t: 'la finestra', g: 'vetro' },
            { e: '📰', t: 'il giornale', g: 'carta' }, { e: '👕', t: 'la maglietta', g: 'stoffa' }, { e: '🔑', t: 'la chiave', g: 'metallo' },
            { e: '✏️', t: 'la matita', g: 'legno' }, { e: '📦', t: 'la scatola di cartone', g: 'carta' }, { e: '🪣', t: 'il secchiello', g: 'plastica' },
            { e: '🧦', t: 'il calzino', g: 'stoffa' }, { e: '🍾', t: 'la bottiglia di vetro', g: 'vetro' }, { e: '🧴', t: 'il flacone dello shampoo', g: 'plastica' },
          ], 10, { cols: 3 }),
        }],
      },
      {
        id: 'differenziata', title: 'La raccolta differenziata', icon: '♻️',
        learn: `<p>Per proteggere l'ambiente separiamo i rifiuti: è la <b>raccolta differenziata</b>.</p>
          <div class="ex"><span>📄 carta</span><span>🧴 plastica</span><span>🍾 vetro</span><span>🍌 umido (organico)</span></div>
          <p>Così i materiali si possono <b>riciclare</b>: da una bottiglia di plastica può nascere una maglietta!</p>
          <div class="tip">Ogni comune ha le sue regole: chiedi ai grandi come si fa dove abiti.</div>`,
        games: [
          {
            name: 'Nel bidone giusto', icon: '♻️',
            make: C.sort('In quale bidone va?', [
              { id: 'C', t: 'carta', e: '📄' }, { id: 'P', t: 'plastica', e: '🧴' }, { id: 'V', t: 'vetro', e: '🍾' }, { id: 'U', t: 'umido', e: '🍌' },
            ], [
              { e: '🍌', t: 'buccia di banana', g: 'U' }, { e: '📰', t: 'giornale', g: 'C' }, { e: '🍾', t: 'bottiglia di vetro', g: 'V' },
              { e: '🧴', t: 'flacone di plastica', g: 'P' }, { e: '🍎', t: 'torsolo di mela', g: 'U' }, { e: '📦', t: 'scatola di cartone', g: 'C' },
              { e: '🥤', t: 'bicchiere di plastica', g: 'P' }, { e: '🫙', t: 'barattolo di vetro', g: 'V' }, { e: '🥚', t: 'gusci d\'uovo', g: 'U' },
              { e: '📓', t: 'quaderno vecchio', g: 'C' }, { e: '🛍️', t: 'sacchetto di plastica', g: 'P' }, { e: '🍂', t: 'foglie secche', g: 'U' },
            ]),
          },
          {
            name: 'Ricicla con il memory', icon: '🃏', engine: 'memory',
            /* una coppia per bidone: carta, plastica, vetro, umido, più due materiali */
            make: () => [
              ['umido', ['🍌', '🍎', '🥚']], ['carta', ['📰', '📦', '📓']], ['vetro', ['🍾', '🫙']], ['plastica', ['🧴', '🥤', '🛍️']],
              ['metallo', ['🥫', '🔑']], ['legno', ['🪑', '🪵']],
            ].map(([t, es]) => ({ a: `<span class="me">${U.pick(es)}</span>`, b: t, sayB: t })),
          },
        ],
      },
    ],
  });
})();
