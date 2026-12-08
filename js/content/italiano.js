'use strict';
/* =========================================================
   ITALIANO — classe seconda
   ========================================================= */
(function () {

  const SILLABE = [
    ['🏠', 'ca-sa'], ['🐱', 'gat-to'], ['🍎', 'me-la'], ['🐟', 'pe-sce'], ['🌙', 'lu-na'], ['🍌', 'ba-na-na'],
    ['🦋', 'far-fal-la'], ['🐢', 'tar-ta-ru-ga'], ['⭐', 'stel-la'], ['🌻', 'gi-ra-so-le'], ['📚', 'li-bro'],
    ['🚂', 'tre-no'], ['🍓', 'fra-go-la'], ['🐘', 'e-le-fan-te'], ['☀️', 'so-le'], ['🌳', 'al-be-ro'],
    ['✏️', 'ma-ti-ta'], ['🦁', 'le-o-ne'], ['🐸', 'ra-na'], ['🍕', 'piz-za'], ['🎈', 'pal-lon-ci-no'],
    ['🐰', 'co-ni-glio'], ['🚲', 'bi-ci-clet-ta'], ['🧀', 'for-mag-gio'], ['🐝', 'a-pe'], ['🍐', 'pe-ra'],
    ['🐞', 'coc-ci-nel-la'], ['👑', 're'], ['⛷️', 'sci'], ['3️⃣', 'tre'], ['🔵', 'blu'], ['🦉', 'gu-fo'],
  ];

  const ALFABETO = 'a b c d e f g h i l m n o p q r s t u v z'.split(' ');
  const PAROLE_ABC = ['ape', 'banana', 'cane', 'dado', 'elefante', 'fiore', 'gatto', 'hotel', 'isola', 'luna', 'mela',
    'nave', 'orso', 'pera', 'quadro', 'rana', 'sole', 'topo', 'uva', 'vaso', 'zebra', 'albero', 'barca', 'casa',
    'delfino', 'erba', 'fragola', 'gelato', 'insalata', 'leone', 'matita', 'nuvola', 'oca', 'palla', 'quaderno',
    'rosa', 'scuola', 'treno', 'uovo', 'volpe', 'zaino'];

  /* maiuscolo, minuscolo e corsivo */
  const ALFA_IT = ALFABETO;
  const SOMIGLIANTI = {
    a: 'oed', b: 'dpqh', c: 'eoa', d: 'bqpa', e: 'cao', f: 'tlh', g: 'qpj', h: 'nbk', i: 'ltj', l: 'itf', m: 'nwu',
    n: 'mhu', o: 'aec', p: 'qbd', q: 'pgd', r: 'nvt', s: 'zce', t: 'fli', u: 'nvo', v: 'uyw', z: 'sxn',
  };
  const simili = (l, n) => {
    const out = [...(SOMIGLIANTI[l] || '')].filter(x => ALFA_IT.includes(x) && x !== l);
    const rest = U.shuffle(ALFA_IT.filter(x => x !== l && !out.includes(x)));
    return U.shuffle(out).concat(rest).slice(0, n);
  };
  const PAROLE_SIMILI = [
    ['mela', 'vela', 'tela'], ['cane', 'pane', 'rane'], ['gatto', 'gallo', 'matto'], ['casa', 'cosa', 'rosa'],
    ['sole', 'sale', 'mole'], ['luna', 'lana', 'lupa'], ['topo', 'tipo', 'tubo'], ['mare', 'more', 'muro'],
    ['nonno', 'nonna', 'nanna'], ['palla', 'pala', 'balla'], ['dado', 'dito', 'dodo'], ['fiore', 'fiume', 'fiere'],
    ['libro', 'labbro', 'litro'], ['nave', 'neve', 'nove'], ['pera', 'pere', 'para'], ['bimbo', 'bimba', 'bambù'],
  ];
  const PAROLE_RICALCO = ['mamma', 'papà', 'casa', 'sole', 'luna', 'nonno', 'mela', 'cane', 'gatto', 'scuola', 'amico', 'fiore', 'mare', 'neve', 'uva', 'ciao'];

  subject({
    id: 'italiano', name: 'Italiano', emoji: '📖', color: '#E5484D', soft: '#FDE8E8',
    topics: [

      /* ---------------- SILLABE ---------------- */
      {
        id: 'sillabe', title: 'Le sillabe', icon: '👏',
        learn: `<p>Le parole sono fatte di <b>sillabe</b>: pezzetti che diciamo con un solo colpo di voce.</p>
          <p>Batti le mani mentre dici una parola: ogni battuta è una sillaba!</p>
          <div class="ex"><span>ca - sa</span><span>ma - ti - ta</span><span>tar - ta - ru - ga</span></div>
          <p>Le <b>doppie</b> si dividono sempre a metà:</p>
          <div class="ex"><span>gat - to</span><span>pal - la</span><span>piz - za</span></div>
          <div class="tip">Ci sono parole di una sola sillaba, come <b>re</b>, <b>tre</b>, <b>blu</b>.</div>`,
        games: [
          {
            name: 'Costruisci la parola', icon: '🧩',
            make: () => U.sample(SILLABE.filter(([, w]) => w.includes('-')), 8).map(([e, w]) =>
              Q.order('Metti in ordine le sillabe', w.split('-'), {
                join: '', visual: V.emoji(e), say: 'Metti in ordine le sillabe: ' + w.replace(/-/g, ''),
              })),
          },
          {
            name: 'Quante sillabe?', icon: '👏',
            make: () => U.sample(SILLABE, 10).map(([e, w]) => {
              const n = w.split('-').length;
              return Q.choice('Quante sillabe ha questa parola?', [1, 2, 3, 4], n, {
                visual: `${V.emoji(e)}<div class="word">${w.replace(/-/g, '')}</div>`,
                say: 'Quante sillabe ha la parola ' + w.replace(/-/g, '') + '?',
                explain: 'Batti le mani: ' + w.replace(/-/g, ' - '),
                cols: 4,
              });
            }),
          },
        ],
      },

      /* ---------------- CA CO CU CHI CHE ---------------- */
      {
        id: 'chiche', title: 'CA CO CU CHI CHE', icon: '🔑',
        learn: `<p>La lettera <b>C</b> ha un suono <b>duro</b> con A, O, U:</p>
          <div class="ex"><span>CA - casa</span><span>CO - cono</span><span>CU - cuore</span></div>
          <p>Con E e I, per avere lo stesso suono duro serve l'<b>H</b>, che fa da "muretto":</p>
          <div class="ex"><span>CHE - forchetta</span><span>CHI - chiave</span></div>
          <div class="tip">Ascolta bene: <b>chi</b>ave ha il suono duro, <b>ci</b>polla ha il suono dolce.</div>`,
        games: [{
          name: 'Completa la parola', icon: '✍️',
          make: C.fill([
            { e: '🏠', w: '_sa', a: 'ca' }, { e: '🐶', w: '_ne', a: 'ca' }, { e: '🥕', w: '_rota', a: 'ca' },
            { e: '🚚', w: '_mion', a: 'ca' }, { e: '❤️', w: '_ore', a: 'cu' }, { e: '🧊', w: '_bo', a: 'cu' },
            { e: '🐛', w: 'bru_', a: 'co' }, { e: '🐊', w: '_ccodrillo', a: 'co' }, { e: '🍦', w: '_no', a: 'co' },
            { e: '🔑', w: '_ave', a: 'chi' }, { e: '🎸', w: '_tarra', a: 'chi' }, { e: '🐌', w: '_occiola', a: 'chi' },
            { e: '👀', w: 'oc_', a: 'chi' }, { e: '🍴', w: 'for_tta', a: 'che' }, { e: '🎁', w: 'pac_tto', a: 'che' },
            { e: '⛵', w: 'bar_', a: 'che', x: 'Una barca, tante bar<b>che</b>!' },
            { e: '🍑', w: 'pes_', a: 'che', x: 'Una pesca, due pes<b>che</b>!' },
          ], ['ca', 'co', 'cu', 'chi', 'che'], 'Con E e I, per il suono duro serve la H: <b>CHE</b>, <b>CHI</b>.'),
        }],
      },

      /* ---------------- GA GO GU GHI GHE ---------------- */
      {
        id: 'ghighe', title: 'GA GO GU GHI GHE', icon: '🍝',
        learn: `<p>Anche la <b>G</b> ha un suono <b>duro</b> con A, O, U:</p>
          <div class="ex"><span>GA - gatto</span><span>GO - gomitolo</span><span>GU - gufo</span></div>
          <p>Con E e I serve l'<b>H</b> per tenere il suono duro:</p>
          <div class="ex"><span>GHE - spaghetti</span><span>GHI - funghi</span></div>
          <div class="tip">Senza H il suono diventa dolce: <b>ge</b>lato, <b>gi</b>raffa.</div>`,
        games: [{
          name: 'Completa la parola', icon: '✍️',
          make: C.fill([
            { e: '🐱', w: '_tto', a: 'ga' }, { e: '🐔', w: '_llina', a: 'ga' }, { e: '🦵', w: '_mba', a: 'ga' },
            { e: '🧶', w: '_mitolo', a: 'go' }, { e: '🏞️', w: 'la_', a: 'go' }, { e: '🦉', w: '_fo', a: 'gu' },
            { e: '🧊', w: '_accio', a: 'ghi' }, { e: '🍄', w: 'fun_', a: 'ghi', x: 'Un fungo, tanti fun<b>ghi</b>!' },
            { e: '🍝', w: 'spa_tti', a: 'ghe' }, { e: '🐆', w: '_pardo', a: 'ghe' }, { e: '📏', w: 'ri_llo', a: 'ghe' },
            { e: '🌼', w: 'mar_rita', a: 'ghe' }, { e: '🥬', w: 'lattu_', a: 'ga' }, { e: '🎨', w: 'ri_', a: 'ga', x: 'Si dice ri<b>ga</b>: una linea dritta.' },
          ], ['ga', 'go', 'gu', 'ghi', 'ghe'], 'Con E e I, per il suono duro serve la H: <b>GHE</b>, <b>GHI</b>.'),
        }],
      },

      /* ---------------- CE CI GE GI ---------------- */
      {
        id: 'cigi', title: 'CIA CIO CIU GIA GIO GIU', icon: '🍒',
        learn: `<p>Con <b>E</b> e <b>I</b>, le lettere C e G hanno un suono <b>dolce</b>:</p>
          <div class="ex"><span>CE - cena</span><span>CI - cipolla</span><span>GE - gelato</span><span>GI - giraffa</span></div>
          <p>Per avere il suono dolce con A, O, U aggiungiamo una <b>I</b>:</p>
          <div class="ex"><span>CIA - ciao</span><span>CIO - cioccolato</span><span>CIU - ciuffo</span></div>
          <div class="ex"><span>GIA - giacca</span><span>GIO - giostra</span><span>GIU - giungla</span></div>`,
        games: [{
          name: 'Completa la parola', icon: '✍️',
          make: C.fill([
            { e: '🍒', w: '_liegia', a: 'ci' }, { e: '🧅', w: '_polla', a: 'ci' }, { e: '🦌', w: '_rvo', a: 'ce' },
            { e: '🍽️', w: '_na', a: 'ce' }, { e: '🍦', w: '_lato', a: 'ge' }, { e: '🦒', w: '_raffa', a: 'gi' },
            { e: '🌻', w: '_rasole', a: 'gi' }, { e: '🎠', w: '_stra', a: 'gio' }, { e: '🍩', w: '_mbella', a: 'cia' },
            { e: '🍫', w: '_ccolato', a: 'cio' }, { e: '🌴', w: '_ngla', a: 'giu' }, { e: '💋', w: 'ba_', a: 'cio' },
            { e: '🍊', w: 'aran_', a: 'cia' }, { e: '🧳', w: 'vali_', a: 'gia' }, { e: '🧀', w: 'formag_', a: 'gio' },
            { e: '🧥', w: '_cca', a: 'gia' }, { e: '👋', w: '_o', a: 'cia' },
          ], ['ce', 'ci', 'cia', 'cio', 'ciu', 'ge', 'gi', 'gia', 'gio', 'giu'], 'Ascolta il suono: è dolce. Con A, O, U serve la <b>I</b>.'),
        }],
      },

      /* ---------------- GN e GLI ---------------- */
      {
        id: 'gngli', title: 'GN e GLI', icon: '🕷️',
        learn: `<p><b>GN</b> è un suono speciale fatto da due lettere:</p>
          <div class="ex"><span>ragno</span><span>bagno</span><span>montagna</span><span>cigno</span></div>
          <p><b>GLI</b> è un altro suono speciale:</p>
          <div class="ex"><span>foglia</span><span>coniglio</span><span>famiglia</span><span>biglietto</span></div>
          <div class="tip">Attenzione: <b>Italia</b> e <b>olio</b> si scrivono con LI, senza la G!</div>`,
        games: [{
          name: 'Completa la parola', icon: '✍️',
          make: C.fill([
            { e: '🕷️', w: 'ra_o', a: 'gn', o: ['gn', 'n', 'ni'] }, { e: '🛁', w: 'ba_o', a: 'gn', o: ['gn', 'n', 'ni'] },
            { e: '🦢', w: 'ci_o', a: 'gn', o: ['gn', 'n', 'ni'] }, { e: '🏔️', w: 'monta_a', a: 'gn', o: ['gn', 'n', 'ni'] },
            { e: '💭', w: 'so_o', a: 'gn', o: ['gn', 'n', 'ni'] }, { e: '🪵', w: 'le_a', a: 'gn', o: ['gn', 'n', 'ni'] },
            { e: '🍃', w: 'fo_a', a: 'gli', o: ['gli', 'li', 'gl'] }, { e: '🧄', w: 'a_o', a: 'gli', o: ['gli', 'li', 'gl'] },
            { e: '🐰', w: 'coni_o', a: 'gli', o: ['gli', 'li', 'gl'] }, { e: '🍾', w: 'botti_a', a: 'gli', o: ['gli', 'li', 'gl'] },
            { e: '🎟️', w: 'bi_etto', a: 'gli', o: ['gli', 'li', 'gl'] }, { e: '👨‍👩‍👧', w: 'fami_a', a: 'gli', o: ['gli', 'li', 'gl'] },
            { e: '🥱', w: 'sbadi_o', a: 'gli', o: ['gli', 'li', 'gl'] },
            { e: '🇮🇹', w: 'Ita_a', a: 'li', o: ['gli', 'li', 'gl'], x: '<b>Italia</b> si scrive con LI: è un\'eccezione!' },
          ], [], 'Ascolta bene il suono e ripeti la parola piano piano.'),
        }],
      },

      /* ---------------- SC ---------------- */
      {
        id: 'sc', title: 'SCA SCO SCU SCE SCI', icon: '🐟',
        learn: `<p>Con la <b>S</b> davanti, la C fa suoni nuovi.</p>
          <p>Suono <b>dolce</b> (come in pesce):</p>
          <div class="ex"><span>SCE - pesce</span><span>SCI - scimmia</span></div>
          <p>Suono <b>duro</b>:</p>
          <div class="ex"><span>SCA - scarpa</span><span>SCO - bosco</span><span>SCU - scuola</span><span>SCHE - scheletro</span><span>SCHI - schiuma</span></div>`,
        games: [{
          name: 'Completa la parola', icon: '✍️',
          make: C.fill([
            { e: '👟', w: '_rpa', a: 'sca' }, { e: '🐿️', w: '_iattolo', a: 'sco' }, { e: '🏫', w: '_ola', a: 'scu' },
            { e: '🐟', w: 'pe_', a: 'sce' }, { e: '🐒', w: '_mmia', a: 'sci' }, { e: '💀', w: '_letro', a: 'sche' },
            { e: '🧼', w: '_uma', a: 'schi' }, { e: '💿', w: 'di_', a: 'sco' }, { e: '🌲', w: 'bo_', a: 'sco' },
            { e: '😷', w: 'ma_rina', a: 'sche' }, { e: '⛷️', w: '_atore', a: 'sci' }, { e: '🛋️', w: 'cu_no', a: 'sci' },
          ], ['sca', 'sco', 'scu', 'sce', 'sci', 'sche', 'schi'], 'Ascolta: il suono è dolce (SCE, SCI) o duro (SCA, SCO, SCU, SCHE, SCHI)?'),
        }],
      },

      /* ---------------- QU CU CQU ---------------- */
      {
        id: 'qu', title: 'QU, CU e CQU', icon: '💧',
        learn: `<p>Il suono <b>QU</b> si scrive quasi sempre con la Q:</p>
          <div class="ex"><span>quadro</span><span>quaderno</span><span>squalo</span><span>quattro</span></div>
          <p>Alcune parole però vogliono la <b>CU</b>:</p>
          <div class="ex"><span>cuore</span><span>cuoco</span><span>scuola</span></div>
          <p>E alcune la <b>CQU</b>:</p>
          <div class="ex"><span>acqua</span><span>acquario</span><span>acquazzone</span></div>
          <div class="tip">Queste parole bisogna impararle a memoria: leggile tante volte!</div>`,
        games: [{
          name: 'Completa la parola', icon: '✍️',
          make: C.fill([
            { e: '🖼️', w: '_adro', a: 'qu' }, { e: '📓', w: '_aderno', a: 'qu' }, { e: '4️⃣', w: '_attro', a: 'qu' },
            { e: '🦈', w: 's_alo', a: 'qu' }, { e: '🦅', w: 'a_ila', a: 'qu', x: '<b>Aquila</b> si scrive con QU: da ricordare!' },
            { e: '🟥', w: '_adrato', a: 'qu' }, { e: '❤️', w: '_ore', a: 'cu' }, { e: '👨‍🍳', w: '_oco', a: 'cu' },
            { e: '🏫', w: 's_ola', a: 'cu' }, { e: '💧', w: 'a_a', a: 'cqu' }, { e: '🐠', w: 'a_ario', a: 'cqu' },
            { e: '🌧️', w: 'a_azzone', a: 'cqu' },
          ], ['qu', 'cu', 'cqu'], 'Questa parola va ricordata: rileggila con attenzione.'),
        }],
      },

      /* ---------------- DOPPIE ---------------- */
      {
        id: 'doppie', title: 'Le doppie', icon: '⚽',
        learn: `<p>Alcune parole hanno due lettere uguali vicine: sono le <b>doppie</b>.</p>
          <p>Quando le dici, la voce si ferma un attimo e "spinge" di più:</p>
          <div class="ex"><span>palla</span><span>nonno</span><span>gatto</span><span>pizza</span></div>
          <p>Attenzione: una doppia può cambiare il significato della parola!</p>
          <div class="ex"><span>pala ≠ palla</span><span>sete ≠ sette</span><span>pena ≠ penna</span></div>`,
        games: [{
          name: 'Ascolta e scegli', icon: '👂',
          make: C.gap('Ascolta e scegli la parola giusta', [
            { s: 'Gioco con la _.', a: 'palla', o: ['palla', 'pala'], e: '⚽' },
            { s: 'Mangio il _ arrosto.', a: 'pollo', o: ['pollo', 'polo'], e: '🍗' },
            { s: 'Ho _ anni.', a: 'sette', o: ['sette', 'sete'], e: '7️⃣' },
            { s: 'Ho tanta _, voglio bere.', a: 'sete', o: ['sete', 'sette'], e: '🥤' },
            { s: 'Scrivo con la _.', a: 'penna', o: ['penna', 'pena'], e: '🖊️' },
            { s: 'Il _ racconta una storia.', a: 'nonno', o: ['nonno', 'nono'], e: '👴' },
            { s: 'Di _ guardo le stelle.', a: 'notte', o: ['notte', 'note'], e: '🌙' },
            { s: 'Metto il _ in testa.', a: 'cappello', o: ['cappello', 'capello'], e: '🎩' },
            { s: 'Il _ dorme sul divano.', a: 'gatto', o: ['gatto', 'gato'], e: '🐱' },
            { s: 'Abito in una _ gialla.', a: 'casa', o: ['casa', 'cassa'], e: '🏠' },
            { s: 'Bevo il _ caldo.', a: 'latte', o: ['latte', 'late'], e: '🥛' },
            { s: 'La _ vola sul fiore.', a: 'farfalla', o: ['farfalla', 'farfala'], e: '🦋' },
            { s: 'Il pomodoro è _.', a: 'rosso', o: ['rosso', 'roso'], e: '🍅' },
            { s: 'Il cavallo tira il _.', a: 'carro', o: ['carro', 'caro'], e: '🐴' },
          ], { sayFull: true, explain: () => 'Ascolta di nuovo: senti la voce che si ferma sulla doppia?' }),
        }],
      },

      /* ---------------- MP MB ---------------- */
      {
        id: 'mpmb', title: 'M prima di P e B', icon: '☂️',
        learn: `<p>Prima delle lettere <b>P</b> e <b>B</b> si scrive sempre la <b>M</b>, mai la N!</p>
          <div class="ex"><span>ca<b>m</b>po</span><span>ba<b>m</b>bino</span><span>o<b>m</b>brello</span><span>la<b>m</b>pada</span></div>
          <div class="tip">Trucco: <b>M</b>, <b>P</b> e <b>B</b> sono tre amiche che si dicono chiudendo le labbra.</div>
          <p>Davanti alle altre lettere va bene la N: ca<b>n</b>to, pa<b>n</b>da, de<b>n</b>te.</p>`,
        games: [{
          name: 'M o N?', icon: '✍️',
          make: C.fill([
            { e: '🌾', w: 'ca_po', a: 'm' }, { e: '👦', w: 'ba_bino', a: 'm' }, { e: '💡', w: 'la_pada', a: 'm' },
            { e: '☂️', w: 'o_brello', a: 'm' }, { e: '🦵', w: 'ga_ba', a: 'm' }, { e: '🥁', w: 'ta_buro', a: 'm' },
            { e: '🎂', w: 'co_pleanno', a: 'm' }, { e: '🧑‍🚒', w: 'po_piere', a: 'm' }, { e: '🐾', w: 'za_pa', a: 'm' },
            { e: '🚑', w: 'a_bulanza', a: 'm' }, { e: '🎤', w: 'ca_to', a: 'n' }, { e: '🐼', w: 'pa_da', a: 'n' },
            { e: '🦷', w: 'de_te', a: 'n' }, { e: '🕯️', w: 'ca_dela', a: 'n' }, { e: '⛰️', w: 'mo_te', a: 'n' },
          ], ['m', 'n'], 'Guarda la lettera dopo: se è <b>P</b> o <b>B</b> ci vuole la <b>M</b>.'),
        }],
      },

      /* ---------------- ACCENTO ---------------- */
      {
        id: 'accento', title: 'L\'accento', icon: '☕',
        learn: `<p>Quando la voce "batte" sull'<b>ultima lettera</b> di una parola, sopra quella vocale mettiamo l'<b>accento</b>.</p>
          <div class="ex"><span>città</span><span>caffè</span><span>perché</span><span>lunedì</span><span>più</span></div>
          <div class="tip">L'accento è una piccola stanghetta sopra la vocale: à è ì ò ù.</div>`,
        games: [{
          name: 'Quale è scritta bene?', icon: '🔍',
          make: () => U.sample([
            ['🏙️', 'città', 'citta'], ['☕', 'caffè', 'caffe'], ['❓', 'perché', 'perche'], ['📅', 'lunedì', 'lunedi'],
            ['➕', 'più', 'piu'], ['🔥', 'falò', 'falo'], ['👶', 'bebè', 'bebe'], ['📺', 'tivù', 'tivu'],
            ['📋', 'menù', 'menu'], ['🎉', 'venerdì', 'venerdi'], ['🐦', 'colibrì', 'colibri'], ['🎒', 'gioventù', 'gioventu'],
          ], 10).map(([e, a, b]) => Q.choice('Quale parola è scritta bene?', U.shuffle([a, b]), a, {
            visual: V.emoji(e), say: 'Quale parola è scritta bene? ' + a, explain: 'La voce batte sull\'ultima lettera: ci vuole l\'accento!',
          })),
        }],
      },

      /* ---------------- APOSTROFO ---------------- */
      {
        id: 'apostrofo', title: 'L\'apostrofo', icon: '🐝',
        learn: `<p>Quando una parola finisce con una vocale e la parola dopo comincia con una vocale, a volte la prima vocale "cade". Al suo posto mettiamo l'<b>apostrofo</b>.</p>
          <div class="ex"><span>lo albero → l'albero</span><span>la ape → l'ape</span></div>
          <p>Con <b>una</b> si mette l'apostrofo, con <b>un</b> no:</p>
          <div class="ex"><span>un'amica</span><span>un amico</span></div>
          <div class="tip">Anche <b>c'è</b> ha l'apostrofo: vuol dire "ci è".</div>`,
        games: [{
          name: 'Quale è scritto bene?', icon: '🔍',
          make: () => U.sample([
            ['🌳', "l'albero", 'lo albero'], ['🐝', "l'ape", 'la ape'], ['🐻', "l'orso", 'lo orso'], ['🍇', "l'uva", 'la uva'],
            ['✈️', "l'aereo", 'lo aereo'], ['🏝️', "l'isola", 'la isola'], ['☂️', "l'ombrello", 'lo ombrello'],
            ['👭', "un'amica", 'un amica'], ['👬', 'un amico', "un'amico"], ['🐝', "un'ape", 'un ape'],
            ['🐻', 'un orso', "un'orso"], ['🐘', "l'elefante", 'lo elefante'], ['🍎', 'la mela', "l'mela"], ['🌈', "l'arcobaleno", 'lo arcobaleno'],
          ], 10).map(([e, a, b]) => Q.choice('Quale è scritto bene?', U.shuffle([a, b]), a, {
            visual: V.emoji(e), say: 'Quale è scritto bene?',
            explain: a.startsWith('un ') ? 'Con <b>un</b> (maschile) non si mette l\'apostrofo.' : 'Due vocali vicine: la prima cade e arriva l\'apostrofo.',
          })),
        }],
      },

      /* ---------------- È / E, HA / A ---------------- */
      {
        id: 'eha', title: 'È o E? HA o A?', icon: '🤔',
        learn: `<p><b>è</b> con l'accento è il verbo essere. Prova a cambiarlo con <b>era</b>: se la frase ha senso, ci vuole l'accento!</p>
          <div class="ex"><span>Il cane è bianco (era bianco)</span><span>mamma e papà</span></div>
          <p><b>ha</b> con l'H è il verbo avere. Prova a cambiarlo con <b>aveva</b>:</p>
          <div class="ex"><span>Luca ha un gatto (aveva)</span><span>Vado a scuola</span></div>
          <div class="tip">Lo stesso vale per <b>ho</b>/<b>o</b>, <b>hai</b>/<b>ai</b>, <b>hanno</b>/<b>anno</b>.</div>`,
        games: [{
          name: 'Scegli la parola giusta', icon: '✍️',
          make: C.gap('Completa la frase', [
            { s: 'Il cane _ bianco.', a: 'è', o: ['è', 'e'] }, { s: 'Mamma _ papà.', a: 'e', o: ['è', 'e'] },
            { s: 'Il sole _ caldo.', a: 'è', o: ['è', 'e'] }, { s: 'Pane _ marmellata.', a: 'e', o: ['è', 'e'] },
            { s: 'La pizza _ buona.', a: 'è', o: ['è', 'e'] }, { s: 'Penne _ matite.', a: 'e', o: ['è', 'e'] },
            { s: 'Il libro _ nello zaino.', a: 'è', o: ['è', 'e'] }, { s: 'Luca _ un gatto.', a: 'ha', o: ['ha', 'a'] },
            { s: 'Vado _ scuola.', a: 'a', o: ['ha', 'a'] }, { s: 'Marta _ fame.', a: 'ha', o: ['ha', 'a'] },
            { s: 'Gioco _ calcio.', a: 'a', o: ['ha', 'a'] }, { s: 'Il nonno _ gli occhiali.', a: 'ha', o: ['ha', 'a'] },
            { s: 'Telefono _ Luca.', a: 'a', o: ['ha', 'a'] }, { s: 'Sara _ sette anni.', a: 'ha', o: ['ha', 'a'] },
            { s: 'Io _ un cane.', a: 'ho', o: ['ho', 'o'] }, { s: 'Vuoi il pane _ la pasta?', a: 'o', o: ['ho', 'o'] },
            { s: 'Loro _ una palla.', a: 'hanno', o: ['hanno', 'anno'] }, { s: 'Ogni _ festeggio il compleanno.', a: 'anno', o: ['hanno', 'anno'] },
            { s: 'Tu _ una bici nuova?', a: 'hai', o: ['hai', 'ai'] }, { s: 'Do i biscotti _ bambini.', a: 'ai', o: ['hai', 'ai'] },
          ], {
            explain: it => ({
              'è': 'Puoi dire "era"? Allora ci vuole <b>è</b> con l\'accento.',
              'e': 'Qui unisce due cose: si scrive <b>e</b> senza accento.',
              ha: 'Puoi dire "aveva"? Allora ci vuole l\'H: <b>ha</b>.',
              a: 'Qui non è il verbo avere: si scrive <b>a</b> senza H.',
              ho: 'È il verbo avere (io ho): ci vuole l\'H.', o: 'Qui vuol dire "oppure": niente H.',
              hanno: 'È il verbo avere (loro hanno): ci vuole l\'H.', anno: 'Qui è l\'anno del calendario: niente H.',
              hai: 'È il verbo avere (tu hai): ci vuole l\'H.', ai: 'Qui vuol dire "a i": niente H.',
            }[it.a]),
          }),
        }],
      },

      /* ---------------- C'È / CI SONO ---------------- */
      {
        id: 'cesono', title: 'C\'è e ci sono', icon: '🌼',
        learn: `<p>Usiamo <b>c'è</b> per <b>una</b> cosa sola:</p>
          <div class="ex"><span>Nel prato c'è un fiore.</span></div>
          <p>Usiamo <b>ci sono</b> per <b>tante</b> cose:</p>
          <div class="ex"><span>Nel prato ci sono tre fiori.</span></div>
          <div class="tip">Al passato diventano <b>c'era</b> e <b>c'erano</b>.</div>`,
        games: [{
          name: 'Completa la frase', icon: '✍️',
          make: C.gap('Completa la frase', [
            { s: 'Nel prato _ un fiore.', a: "c'è", e: '🌼' }, { s: 'Nel cielo _ le nuvole.', a: 'ci sono', e: '☁️' },
            { s: 'Sul tavolo _ una torta.', a: "c'è", e: '🎂' }, { s: 'Nel mare _ tanti pesci.', a: 'ci sono', e: '🐟' },
            { s: 'In classe _ la maestra.', a: "c'è", e: '👩‍🏫' }, { s: 'Nel cassetto _ due matite.', a: 'ci sono', e: '✏️' },
            { s: 'Nella stalla _ una mucca.', a: "c'è", e: '🐮' }, { s: 'In cortile _ i bambini.', a: 'ci sono', e: '🧒' },
            { s: 'Nello zaino _ il quaderno.', a: "c'è", e: '🎒' }, { s: 'Sull\'albero _ tre uccellini.', a: 'ci sono', e: '🐦' },
            { s: 'Nel frigo _ il latte.', a: "c'è", e: '🥛' }, { s: 'Nel cesto _ cinque mele.', a: 'ci sono', e: '🍎' },
          ], { options: ["c'è", 'ci sono'], explain: it => it.a === "c'è" ? 'È <b>una</b> cosa sola: <b>c\'è</b>.' : 'Sono <b>tante</b> cose: <b>ci sono</b>.' }),
        }],
      },

      /* ---------------- NOMI ---------------- */
      {
        id: 'nomi', title: 'I nomi', icon: '🏷️',
        learn: `<p>I <b>nomi</b> sono le parole che usiamo per chiamare persone, animali e cose.</p>
          <div class="ex"><span>👩‍🏫 maestra</span><span>🐴 cavallo</span><span>🪑 sedia</span></div>
          <p>I nomi <b>comuni</b> indicano qualcosa in generale e si scrivono con la lettera minuscola: <i>cane, città, fiume</i>.</p>
          <p>I nomi <b>propri</b> indicano proprio quella persona, quell'animale o quel posto, e si scrivono con la <b>Maiuscola</b>: <i>Fido, Roma, Po</i>.</p>`,
        games: [
          {
            name: 'Comune o proprio?', icon: '🏷️',
            make: C.sort('Questo nome è comune o proprio?', [{ id: 'C', t: 'comune', e: '👥' }, { id: 'P', t: 'proprio', e: '⭐' }], [
              { t: 'Roma', g: 'P' }, { t: 'cane', g: 'C' }, { t: 'Marco', g: 'P' }, { t: 'città', g: 'C' }, { t: 'Fido', g: 'P' },
              { t: 'fiume', g: 'C' }, { t: 'Po', g: 'P' }, { t: 'Italia', g: 'P' }, { t: 'maestra', g: 'C' }, { t: 'Giulia', g: 'P' },
              { t: 'mare', g: 'C' }, { t: 'Milano', g: 'P' }, { t: 'gatto', g: 'C' }, { t: 'Alpi', g: 'P' }, { t: 'montagna', g: 'C' },
              { t: 'bambina', g: 'C' }, { t: 'Sardegna', g: 'P' }, { t: 'nonno', g: 'C' }, { t: 'Tevere', g: 'P' },
            ].map(x => Object.assign(x, { x: x.g === 'P' ? 'È il nome di proprio quella persona, quell\'animale o quel posto.' : 'È un nome che vale per tanti: è comune.' }))),
          },
          {
            name: 'Persona, animale o cosa?', icon: '🧸',
            make: C.sort('È una persona, un animale o una cosa?', [{ id: 'P', t: 'persona', e: '🧑' }, { id: 'A', t: 'animale', e: '🐾' }, { id: 'C', t: 'cosa', e: '🧸' }], [
              { e: '👩‍🏫', t: 'maestra', g: 'P' }, { e: '🐴', t: 'cavallo', g: 'A' }, { e: '🪑', t: 'sedia', g: 'C' },
              { e: '🧑‍🚒', t: 'pompiere', g: 'P' }, { e: '🐧', t: 'pinguino', g: 'A' }, { e: '⚽', t: 'pallone', g: 'C' },
              { e: '👶', t: 'neonato', g: 'P' }, { e: '🦉', t: 'gufo', g: 'A' }, { e: '🚗', t: 'auto', g: 'C' },
              { e: '👵', t: 'nonna', g: 'P' }, { e: '🐬', t: 'delfino', g: 'A' }, { e: '📱', t: 'telefono', g: 'C' },
              { e: '🐞', t: 'coccinella', g: 'A' }, { e: '🎒', t: 'zaino', g: 'C' }, { e: '🧑‍⚕️', t: 'dottore', g: 'P' },
            ]),
          },
        ],
      },

      /* ---------------- GENERE E NUMERO ---------------- */
      {
        id: 'genere', title: 'Maschile, femminile, plurale', icon: '👫',
        learn: `<p>I nomi possono essere <b>maschili</b> o <b>femminili</b>. Trucco: prova a metterci davanti <b>il</b> o <b>la</b>.</p>
          <div class="ex"><span>il gatto</span><span>la sedia</span><span>il fiore</span><span>la chiave</span></div>
          <p>I nomi possono essere <b>singolari</b> (uno solo) o <b>plurali</b> (più di uno).</p>
          <div class="ex"><span>gatto → gatti</span><span>casa → case</span><span>fiore → fiori</span></div>`,
        games: [
          {
            name: 'Maschile o femminile?', icon: '👫',
            make: C.sort('Questo nome è maschile o femminile?', [{ id: 'M', t: 'maschile', e: '👦' }, { id: 'F', t: 'femminile', e: '👧' }], [
              { e: '🐱', t: 'gatto', g: 'M' }, { e: '🪑', t: 'sedia', g: 'F' }, { e: '📕', t: 'libro', g: 'M' }, { e: '🍎', t: 'mela', g: 'F' },
              { e: '🪟', t: 'finestra', g: 'F' }, { e: '🐶', t: 'cane', g: 'M' }, { e: '🐔', t: 'gallina', g: 'F' }, { e: '☀️', t: 'sole', g: 'M' },
              { e: '🌙', t: 'luna', g: 'F' }, { e: '🌸', t: 'fiore', g: 'M' }, { e: '🔑', t: 'chiave', g: 'F' }, { e: '🎒', t: 'zaino', g: 'M' },
              { e: '🏫', t: 'scuola', g: 'F' }, { e: '🐟', t: 'pesce', g: 'M' }, { e: '🚢', t: 'nave', g: 'F' }, { e: '🌳', t: 'albero', g: 'M' },
              { e: '🦋', t: 'farfalla', g: 'F' },
            ].map(x => Object.assign(x, { x: x.g === 'M' ? 'Si dice <b>il</b> ' + x.t + ': è maschile.' : 'Si dice <b>la</b> ' + x.t + ': è femminile.' }))),
          },
          {
            name: 'Singolare o plurale?', icon: '🔢',
            make: C.sort('Questo nome è singolare o plurale?', [{ id: 'S', t: 'singolare', e: '☝️' }, { id: 'P', t: 'plurale', e: '🖐️' }], [
              { t: 'gatti', g: 'P' }, { t: 'casa', g: 'S' }, { t: 'fiori', g: 'P' }, { t: 'libro', g: 'S' }, { t: 'mele', g: 'P' },
              { t: 'matita', g: 'S' }, { t: 'bambini', g: 'P' }, { t: 'sedie', g: 'P' }, { t: 'sole', g: 'S' }, { t: 'pesci', g: 'P' },
              { t: 'stella', g: 'S' }, { t: 'uova', g: 'P' }, { t: 'zaino', g: 'S' }, { t: 'foglie', g: 'P' }, { t: 'chiavi', g: 'P' },
              { t: 'cane', g: 'S' },
            ].map(x => Object.assign(x, { x: x.g === 'S' ? 'Indica una cosa sola: è singolare.' : 'Indica più cose: è plurale.' }))),
          },
        ],
      },

      /* ---------------- ARTICOLI ---------------- */
      {
        id: 'articoli', title: 'Gli articoli', icon: '🔤',
        learn: `<p>Gli <b>articoli</b> sono parole piccole che stanno davanti ai nomi.</p>
          <p>Articoli <b>determinativi</b> (indicano una cosa precisa):</p>
          <div class="ex"><span>il cane</span><span>lo zaino</span><span>la casa</span><span>l'albero</span></div>
          <div class="ex"><span>i cani</span><span>gli zaini</span><span>le case</span></div>
          <p>Articoli <b>indeterminativi</b> (una cosa qualunque):</p>
          <div class="ex"><span>un cane</span><span>uno zaino</span><span>una casa</span><span>un'ape</span></div>
          <div class="tip"><b>lo</b> e <b>uno</b> vanno davanti a parole che iniziano con <b>S + consonante</b>, <b>Z</b> e <b>GN</b>.</div>`,
        games: [
          {
            name: 'Il, lo, la, i, gli, le', icon: '🔤',
            make: () => U.sample([
              ['🐶', 'cane', 'il'], ['🎒', 'zaino', 'lo'], ['🏠', 'casa', 'la'], ['🌳', 'albero', "l'"], ['☀️', 'sole', 'il'],
              ['🐿️', 'scoiattolo', 'lo'], ['🧙', 'gnomo', 'lo'], ['🍎', 'mela', 'la'], ['🐝', 'ape', "l'"], ['🌸', 'fiori', 'i'],
              ['🌳', 'alberi', 'gli'], ['🎒', 'zaini', 'gli'], ['🍎', 'mele', 'le'], ['📚', 'libri', 'i'], ['⭐', 'stelle', 'le'],
              ['🐻', 'orsi', 'gli'], ['👭', 'amica', "l'"], ['🪞', 'specchio', 'lo'], ['🥚', 'uova', 'le'],
            ], 10).map(([e, w, a]) => {
              const plur = ['i', 'gli', 'le'].includes(a);
              return Q.choice('Scegli l\'articolo giusto', plur ? U.shuffle(['i', 'gli', 'le']) : U.opts(a, ['il', 'lo', 'la', "l'"], 3), a, {
                visual: `${V.emoji(e)}<div class="word"><span class="blank">?</span><span class="w2">${w}</span></div>`,
                say: 'Scegli l\'articolo giusto per: ' + w, cols: 3,
                explain: plur ? 'È plurale: scegli fra i, gli, le.' : 'Prova a dirlo ad alta voce: quale suona bene?',
              });
            }),
          },
          {
            name: 'Un, uno, una, un\'', icon: '🔤',
            make: () => U.sample([
              ['🐶', 'cane', 'un'], ['🎒', 'zaino', 'uno'], ['🏠', 'casa', 'una'], ['👭', 'amica', "un'"], ['🌳', 'albero', 'un'],
              ['🐿️', 'scoiattolo', 'uno'], ['🍎', 'mela', 'una'], ['🐝', 'ape', "un'"], ['🐻', 'orso', 'un'], ['🧙', 'gnomo', 'uno'],
              ['⭐', 'stella', 'una'], ['🏝️', 'isola', "un'"], ['📕', 'libro', 'un'], ['🪞', 'specchio', 'uno'], ['🦆', 'anatra', "un'"],
            ], 10).map(([e, w, a]) => Q.choice('Scegli l\'articolo giusto', U.shuffle(['un', 'uno', 'una', "un'"]), a, {
              visual: `${V.emoji(e)}<div class="word"><span class="blank">?</span><span class="w2">${w}</span></div>`,
              say: 'Scegli l\'articolo giusto per: ' + w, cols: 4,
              explain: "Ricorda: <b>un'</b> con l'apostrofo solo per le parole femminili che iniziano con una vocale.",
            })),
          },
        ],
      },

      /* ---------------- AGGETTIVI ---------------- */
      {
        id: 'aggettivi', title: 'Gli aggettivi', icon: '🎨',
        learn: `<p>Gli <b>aggettivi qualificativi</b> ci dicono <b>com'è</b> una persona, un animale o una cosa.</p>
          <div class="ex"><span>il gatto <b>nero</b></span><span>una mela <b>dolce</b></span><span>la giraffa <b>alta</b></span></div>
          <p>Molti aggettivi hanno un <b>contrario</b>:</p>
          <div class="ex"><span>grande ↔ piccolo</span><span>caldo ↔ freddo</span><span>felice ↔ triste</span></div>`,
        games: [
          {
            name: 'Trova l\'aggettivo', icon: '🔍',
            make: C.pickWord('Quale parola dice COM\'È?', [
              ['Il gatto nero dorme.', 'nero'], ['Ho una maglia rossa.', 'rossa'], ['La giraffa è alta.', 'alta'],
              ['Il leone feroce ruggisce.', 'feroce'], ['Mangio una mela dolce.', 'dolce'], ['La casa grande ha un giardino.', 'grande'],
              ['Il cane piccolo abbaia.', 'piccolo'], ['Ho un libro nuovo.', 'nuovo'], ['La lumaca lenta cammina.', 'lenta'],
              ['Il bambino felice ride.', 'felice'], ['Bevo una cioccolata calda.', 'calda'], ['Il cielo è azzurro.', 'azzurro'],
              ['La strega cattiva vola.', 'cattiva'], ['Il gelato freddo cola.', 'freddo'],
            ]),
          },
          {
            name: 'Memory dei contrari', icon: '🃏', engine: 'memory',
            make: () => U.sample([['alto', 'basso'], ['grande', 'piccolo'], ['caldo', 'freddo'], ['felice', 'triste'], ['veloce', 'lento'],
              ['pieno', 'vuoto'], ['aperto', 'chiuso'], ['lungo', 'corto'], ['pulito', 'sporco'], ['dolce', 'amaro'], ['nuovo', 'vecchio'],
              ['buono', 'cattivo']], 6).map(([a, b]) => ({ a, b, sayA: a, sayB: b })),
          },
        ],
      },

      /* ---------------- VERBI ---------------- */
      {
        id: 'verbi', title: 'I verbi', icon: '🏃',
        learn: `<p>I <b>verbi</b> sono le parole che dicono <b>cosa si fa</b> (un'azione) o cosa succede.</p>
          <div class="ex"><span>corre</span><span>mangia</span><span>dorme</span><span>canta</span><span>piove</span></div>
          <p>Il verbo ci dice anche <b>quando</b> succede una cosa:</p>
          <div class="ex"><span>⏪ ieri ho giocato (passato)</span><span>▶️ oggi gioco (presente)</span><span>⏩ domani giocherò (futuro)</span></div>`,
        games: [
          {
            name: 'Trova l\'azione', icon: '🔍',
            make: C.pickWord('Quale parola dice COSA SI FA?', [
              ['Il bambino corre nel parco.', 'corre'], ['La mamma cucina la pasta.', 'cucina'], ['Il gatto dorme sul divano.', 'dorme'],
              ['Io leggo un libro.', 'leggo'], ['Gli uccelli volano.', 'volano'], ['Marta canta una canzone.', 'canta'],
              ['Il cane mangia la pappa.', 'mangia'], ['Noi giochiamo in cortile.', 'giochiamo'], ['Il papà guida la macchina.', 'guida'],
              ['La rana salta nello stagno.', 'salta'], ['Tu disegni un fiore.', 'disegni'], ['Il pesce nuota nel mare.', 'nuota'],
              ['La nonna scrive una lettera.', 'scrive'], ['I bambini ridono.', 'ridono'],
            ]),
          },
          {
            name: 'Passato, presente o futuro?', icon: '⏳',
            make: C.sort('Quando succede?', [{ id: 'pa', t: 'passato', e: '⏪' }, { id: 'pr', t: 'presente', e: '▶️' }, { id: 'fu', t: 'futuro', e: '⏩' }], [
              { t: 'Ieri ho giocato a calcio.', g: 'pa' }, { t: 'Adesso mangio la merenda.', g: 'pr' }, { t: 'Domani andrò al mare.', g: 'fu' },
              { t: 'L\'estate scorsa ho nuotato.', g: 'pa' }, { t: 'Oggi piove.', g: 'pr' }, { t: 'L\'anno prossimo farò la terza.', g: 'fu' },
              { t: 'Ieri sera ho visto un film.', g: 'pa' }, { t: 'Ora leggo un libro.', g: 'pr' }, { t: 'Sabato andremo al parco.', g: 'fu' },
              { t: 'Stamattina ho fatto colazione.', g: 'pa' }, { t: 'In questo momento scrivo.', g: 'pr' }, { t: 'Più tardi giocherò con Luca.', g: 'fu' },
            ]),
          },
        ],
      },

      /* ---------------- ORDINE ALFABETICO ---------------- */
      {
        id: 'alfabeto', title: 'L\'ordine alfabetico', icon: '🔠',
        learn: `<p>L'alfabeto italiano ha <b>21 lettere</b>:</p>
          <div class="abc">${ALFABETO.map(l => `<span>${l}</span>`).join('')}</div>
          <p style="margin-top:12px">Ci sono anche 5 lettere straniere: <b>j k w x y</b>.</p>
          <p>Mettere le parole in <b>ordine alfabetico</b> vuol dire ordinarle come le lettere dell'alfabeto, guardando la prima lettera.</p>
          <div class="ex"><span>ape</span><span>cane</span><span>gatto</span><span>sole</span></div>`,
        games: [
          {
            name: 'Metti in ordine le parole', icon: '📚',
            make: () => Array.from({ length: 6 }, () => {
              const pickW = [];
              const used = new Set();
              U.shuffle(PAROLE_ABC).forEach(w => { if (pickW.length < 4 && !used.has(w[0])) { used.add(w[0]); pickW.push(w); } });
              pickW.sort((a, b) => ALFABETO.indexOf(a[0]) - ALFABETO.indexOf(b[0]));
              return Q.order('Metti le parole in ordine alfabetico', pickW, {
                visual: `<div class="abc">${ALFABETO.map(l => `<span>${l}</span>`).join('')}</div>`,
                explain: 'Guarda la prima lettera di ogni parola e cercala nell\'alfabeto.',
              });
            }),
          },
          {
            name: 'Che lettera viene dopo?', icon: '🔤',
            make: () => U.gen(10, () => {
              const after = Math.random() < .6;
              const i = after ? U.rnd(0, ALFABETO.length - 2) : U.rnd(1, ALFABETO.length - 1);
              const ans = ALFABETO[after ? i + 1 : i - 1];
              return Q.choice(`Che lettera viene ${after ? 'dopo' : 'prima di'} <b>${ALFABETO[i].toUpperCase()}</b>?`,
                U.opts(ans, ALFABETO.slice(Math.max(0, i - 3), i + 4).filter(l => l !== ALFABETO[i]), 3).map(l => ({ value: l, label: l.toUpperCase() })), ans, {
                  say: `Che lettera viene ${after ? 'dopo la' : 'prima della'} ${ALFABETO[i]}?`,
                  visual: `<div class="abc">${ALFABETO.map(l => `<span>${l}</span>`).join('')}</div>`,
                  cols: 3, key: ALFABETO[i] + after,
                });
            }),
          },
        ],
      },

      /* ---------------- I QUATTRO CARATTERI ---------------- */
      {
        id: 'caratteri', title: 'Minuscolo e corsivo', icon: '✍️',
        learn: `<p>Ogni lettera si può scrivere in <b>quattro modi</b>:</p>
          <div class="car4 keepcase"><div><b>A</b><small>stampato maiuscolo</small></div><div><b>a</b><small>stampato minuscolo</small></div>
            <div><b class="hand">A</b><small>corsivo maiuscolo</small></div><div><b class="hand">a</b><small>corsivo minuscolo</small></div></div>
          <p>Il <b>maiuscolo</b> si usa all'inizio della frase e per i nomi propri: <span class="keepcase">Marco, Roma</span>.</p>
          <p>Nel <b>corsivo</b> le lettere di una parola sono tutte <b>legate</b>: la penna non si stacca dal foglio.</p>
          <p>Tocca una lettera per sentirla:</p>
          <div class="car-grid keepcase">${ALFA_IT.map(l => `<button data-say="${l}"><b>${l.toUpperCase()} ${l}</b><span class="hand">${l.toUpperCase()} ${l}</span></button>`).join('')}</div>
          <div class="tip">Attenzione alle lettere che si somigliano: <span class="keepcase"><b>b d p q</b></span>, <span class="keepcase"><b>m n</b></span>, <span class="keepcase"><b>a o</b></span>.</div>`,
        games: [
          {
            name: 'Dal maiuscolo al minuscolo', icon: '🔡',
            make: () => U.sample(ALFA_IT, 10).map(l => Q.choice(`Qual è la lettera <b class="keepcase">${l.toUpperCase()}</b> in stampato minuscolo?`,
              U.shuffle([l, ...simili(l, 3)]).map(x => ({ value: x, label: `<span class="keepcase letter">${x}</span>`, text: x })), l, {
                visual: `<div class="bignum keepcase">${l.toUpperCase()}</div>`, cols: 4, noMic: true,
                explain: `La ${l.toUpperCase()} maiuscola in minuscolo si scrive «${l}».`,
              })),
          },
          {
            name: 'Dal minuscolo al maiuscolo', icon: '🔠',
            make: () => U.sample(ALFA_IT, 10).map(l => Q.choice('Qual è questa lettera in stampato maiuscolo?',
              U.shuffle([l, ...simili(l, 3)]).map(x => ({ value: x, label: `<span class="keepcase letter">${x.toUpperCase()}</span>`, text: x })), l, {
                visual: `<div class="bignum keepcase">${l}</div>`, cols: 4, noMic: true,
                explain: `La «${l}» minuscola in maiuscolo si scrive ${l.toUpperCase()}.`,
              })),
          },
          {
            name: 'Leggi le lettere in corsivo', icon: '✒️',
            make: () => U.sample(ALFA_IT, 10).map(l => {
              const up = Math.random() < .4;
              return Q.choice(`Che lettera è questa in corsivo ${up ? 'maiuscolo' : 'minuscolo'}?`,
                U.shuffle([l, ...simili(l, 3)]).map(x => ({ value: x, label: `<span class="keepcase letter">${up ? x.toUpperCase() : x}</span>`, text: x })), l, {
                  visual: `<div class="bignum keepcase hand">${up ? l.toUpperCase() : l}</div>`, cols: 4, noMic: true,
                  explain: 'Nel quaderno guarda bene la forma: ha una pancia? Ha una gamba lunga in alto o in basso?',
                });
            }),
          },
          {
            name: 'Leggi la parola in corsivo', icon: '📝',
            make: () => U.sample(PAROLE_SIMILI, 8).map(grp => {
              const w = U.pick(grp);
              return Q.choice('Che parola c\'è scritta in corsivo?', U.shuffle(grp).map(x => ({ value: x, label: `<span class="keepcase">${x}</span>`, text: x })), w, {
                visual: `<div class="word keepcase hand big-hand">${w}</div>`, cols: 3, sayOnOk: w,
                explain: 'Leggi una lettera alla volta, seguendo il filo del corsivo da sinistra a destra.',
              });
            }),
          },
          {
            name: 'Memory: stampato e corsivo', icon: '🃏', engine: 'memory',
            make: () => U.sample(PAROLE_SIMILI.map(g => g[0]), 6).map(w => ({ a: `<span class="keepcase">${w}</span>`, b: `<span class="keepcase hand">${w}</span>`, sayA: w, sayB: w })),
          },
          {
            name: 'Memory: maiuscolo e minuscolo', icon: '🎴', engine: 'memory',
            make: () => U.sample(ALFA_IT, 6).map(l => ({ a: `<span class="keepcase letter">${l.toUpperCase()}</span>`, b: `<span class="keepcase letter">${l}</span>`, sayA: l, sayB: l })),
          },
          {
            name: 'Ricalca le lettere in corsivo', icon: '✍️', engine: 'ricalca',
            make: () => ({ font: 'corsivo', items: U.sample(ALFA_IT, 5).map(l => (Math.random() < .3 ? l.toUpperCase() + l : l + l + l)) }),
          },
          {
            name: 'Ricalca le parole in corsivo', icon: '🖊️', engine: 'ricalca',
            make: () => ({ font: 'corsivo', items: U.sample(PAROLE_RICALCO, 4) }),
          },
          {
            name: 'Ricalca lo stampato minuscolo', icon: '✏️', engine: 'ricalca',
            make: () => ({ font: 'stampato', items: U.sample(PAROLE_RICALCO, 4) }),
          },
        ],
      },

      /* ---------------- FRASI E PUNTEGGIATURA ---------------- */
      {
        id: 'frasi', title: 'Frasi e punteggiatura', icon: '❗',
        learn: `<p>Una <b>frase</b> è un gruppo di parole messe in ordine che ha un senso. Inizia con la <b>Maiuscola</b> e finisce con un segno:</p>
          <div class="ex"><span>. punto</span><span>? punto interrogativo</span><span>! punto esclamativo</span></div>
          <p>Il <b>punto</b> chiude una frase che racconta. Il <b>punto interrogativo</b> chiude una domanda. Il <b>punto esclamativo</b> mostra emozioni: gioia, sorpresa, paura!</p>`,
        games: [
          {
            name: 'Riordina la frase', icon: '🧩',
            make: C.sequences('Metti in ordine le parole per fare una frase', [
              'Il gatto beve il latte.', 'La mamma prepara la torta.', 'Il sole splende nel cielo.', 'Luca gioca con la palla.',
              'Il cane rosicchia un osso.', 'Gli uccellini cantano sugli alberi.', 'La maestra legge una storia.', 'Il nonno pianta i pomodori.',
              'Domani andiamo al mare.', 'Il pesce rosso nuota.', 'Sara disegna una farfalla.', 'Io mangio una mela rossa.',
            ].map(s => s.split(' ')), 7),
          },
          {
            name: 'Che segno ci vuole?', icon: '❓',
            make: () => U.sample([
              ['Come ti chiami', '?'], ['Che bella giornata', '!'], ['Oggi piove', '.'], ['Dove vai', '?'], ['Evviva, abbiamo vinto', '!'],
              ['Il cane abbaia', '.'], ['Quanti anni hai', '?'], ['Che paura', '!'], ['Mi piace il gelato', '.'], ['Vuoi giocare con me', '?'],
              ['Attento', '!'], ['La nonna fa la torta', '.'],
            ], 10).map(([s, a]) => Q.choice('Che segno metti alla fine?', [
              { value: '.', label: '<span class="sym">.</span><small>punto</small>' },
              { value: '?', label: '<span class="sym">?</span><small>domanda</small>' },
              { value: '!', label: '<span class="sym">!</span><small>emozione</small>' },
            ], a, {
              visual: `<div class="sentence">${s}<span class="blank">?</span></div>`, say: 'Che segno metti alla fine? ' + s, cols: 3,
              explain: { '.': 'È una frase che racconta: ci vuole il punto.', '?': 'È una domanda!', '!': 'Questa frase mostra un\'emozione forte!' }[a],
            })),
          },
        ],
      },

      /* ---------------- COMPRENSIONE ---------------- */
      {
        id: 'leggo', title: 'Leggo e capisco', icon: '📗',
        learn: `<p>Quando leggi un racconto, fai così:</p>
          <p>1. Leggi tutto con calma, anche due volte.</p>
          <p>2. Cerca <b>chi</b> sono i personaggi, <b>dove</b> e <b>quando</b> succede la storia.</p>
          <p>3. Leggi la domanda e torna a cercare la risposta nel testo.</p>
          <div class="tip">Puoi toccare 🔊 per ascoltare il racconto.</div>`,
        games: [{
          name: 'Leggi il racconto', icon: '📗',
          make: () => U.sample(STORIE, 3).flatMap(st => st.q.map(([q, a, o]) => Q.choice(q, U.shuffle([a, ...o]), a, {
            visual: `<div class="story"><h3>${st.t}</h3>${st.p}</div><button class="btn readstory" data-say="${U.esc(st.t + '. ' + st.p)}">🔊 Ascolta il racconto</button>`,
            cols: 1, explain: 'Rileggi il racconto: la risposta è scritta lì!',
          }))),
        }],
      },

      /* ---------------- LEGGERE AD ALTA VOCE (microfono) ---------------- */
      {
        id: 'avoce', title: 'Leggo ad alta voce', icon: '🎤',
        learn: `<p>Leggere ad alta voce ti aiuta a leggere meglio!</p>
          <p>Tocca il <b>🎤 microfono</b>, leggi la parola o la frase e il quaderno ti ascolta.</p>
          <p>Leggi <b>piano</b> e <b>chiaro</b>, una sillaba dopo l'altra: <span class="ex">chi-ta-rra</span></p>
          <div class="tip">Se non sai come si legge, tocca 🔊 «Ascolta come si dice» e ripeti.</div>
          ${Mic.ok ? '' : '<div class="tip">Su questo dispositivo il microfono non funziona: leggi a un grande e tocca «L\'ho detto!».</div>'}`,
        games: [
          {
            name: 'Parole difficili', icon: '🗣️', engine: 'parla', prompt: 'Leggi questa parola ad alta voce!',
            make: () => U.sample(PAROLE_VOCE, 10).map(([w, e]) => ({ show: `<div class="say-e">${e}</div><div class="say-w">${w}</div>`, target: w, say: w })),
          },
          {
            name: 'Leggi la frase', icon: '📢', engine: 'parla', prompt: 'Leggi la frase ad alta voce!',
            make: () => U.sample(FRASI_VOCE, 6).map(f => ({ show: `<div class="say-f">${f}</div>`, target: f, say: f, thr: 0.72 })),
          },
          {
            name: 'Dillo a voce: chi è?', icon: '🖼️', engine: 'parla', prompt: 'Come si chiama? Dillo a voce!',
            make: () => U.sample(PAROLE_VOCE, 8).map(([w, e]) => ({ show: `<div class="say-e">${e}</div>`, target: [w, w.replace(/^(il|lo|la|l'|i|gli|le|un|uno|una) ?/, '')], say: w, q: 'Come si chiama? Dillo a voce!' })),
          },
        ],
      },
    ],
  });

  const PAROLE_VOCE = [
    ['chitarra', '🎸'], ['chiave', '🔑'], ['chiocciola', '🐌'], ['ghiro', '🐿️'], ['funghi', '🍄'], ['ghiaccio', '🧊'],
    ['gnomo', '🧙'], ['ragno', '🕷️'], ['castagna', '🌰'], ['foglia', '🍃'], ['coniglio', '🐰'], ['bottiglia', '🍾'],
    ['sciarpa', '🧣'], ['pesce', '🐟'], ['scuola', '🏫'], ['scimmia', '🐒'], ['quaderno', '📓'], ['acqua', '💧'],
    ['ciliegia', '🍒'], ['giraffa', '🦒'], ['gelato', '🍦'], ['cuoco', '🧑‍🍳'], ['scheletro', '💀'], ['maglione', '🧶'],
    ['occhiali', '👓'], ['orecchio', '👂'], ['formaggio', '🧀'], ['farfalla', '🦋'], ['cammello', '🐫'], ['coccodrillo', '🐊'],
  ];
  const FRASI_VOCE = [
    'Il gatto dorme sul divano.', 'La mamma prepara la cena.', 'Oggi il cielo è azzurro.', 'Il cane gioca con la palla.',
    'Luca mangia una mela rossa.', 'La maestra legge una storia.', 'Domani andiamo al parco.', 'Il pesce nuota nel mare.',
    'La chiocciola è molto lenta.', 'Lo gnomo vive nel bosco.', 'In autunno cadono le foglie.', 'Mi piace la cioccolata calda.',
    'Il coniglio mangia la carota.', 'Nonna fa i biscotti buoni.', 'La giraffa ha il collo lungo.', 'A scuola scrivo sul quaderno.',
  ];

  const STORIE = [
    {
      t: 'Il compleanno di Lia',
      p: 'Oggi è il compleanno di Lia. Compie otto anni. La mamma ha preparato una torta al cioccolato. Gli amici portano tanti regali. Lia è molto felice e spegne le candeline.',
      q: [['Quanti anni compie Lia?', 'otto', ['sette', 'nove']], ['Com\'è la torta?', 'al cioccolato', ['alla frutta', 'alla crema']], ['Come si sente Lia?', 'felice', ['triste', 'arrabbiata']]],
    },
    {
      t: 'Il gatto Briciola',
      p: 'Briciola è un gatto grigio. Vive in una casa con il giardino. Di giorno dorme sul divano. Di notte esce a caccia di topi. Il suo cibo preferito è il pesce.',
      q: [['Di che colore è Briciola?', 'grigio', ['nero', 'bianco']], ['Dove dorme di giorno?', 'sul divano', ['sul letto', 'in giardino']], ['Qual è il suo cibo preferito?', 'il pesce', ['la carne', 'il latte']]],
    },
    {
      t: 'Al mare',
      p: 'D\'estate Tommaso va al mare con il nonno. Insieme costruiscono un grande castello di sabbia. Poi fanno il bagno e cercano le conchiglie. Tommaso ne trova sei!',
      q: [['Con chi va al mare Tommaso?', 'con il nonno', ['con il papà', 'con la sorella']], ['Che cosa costruiscono?', 'un castello di sabbia', ['una barca', 'un aquilone']], ['Quante conchiglie trova Tommaso?', 'sei', ['tre', 'dieci']]],
    },
    {
      t: 'La gita nel bosco',
      p: 'La classe seconda va in gita nel bosco. La maestra Anna mostra ai bambini un albero altissimo. Su un ramo c\'è uno scoiattolo che mangia una nocciola. Al ritorno inizia a piovere e tutti aprono l\'ombrello.',
      q: [['Dove va la classe?', 'nel bosco', ['al museo', 'al mare']], ['Che cosa mangia lo scoiattolo?', 'una nocciola', ['una mela', 'un fungo']], ['Che cosa succede al ritorno?', 'inizia a piovere', ['inizia a nevicare', 'esce il sole']]],
    },
    {
      t: 'La gallina Rosina',
      p: 'Nella fattoria vive la gallina Rosina. Ogni mattina fa un uovo. Un giorno dall\'uovo nasce un pulcino giallo. Rosina lo chiama Fiocco e gli insegna a beccare i chicchi di mais.',
      q: [['Dove vive Rosina?', 'nella fattoria', ['nel bosco', 'in città']], ['Di che colore è il pulcino?', 'giallo', ['nero', 'marrone']], ['Come si chiama il pulcino?', 'Fiocco', ['Rosina', 'Pallino']]],
    },
    {
      t: 'Il pupazzo di neve',
      p: 'È inverno e fuori nevica. Marco e Giulia escono a giocare. Fanno un pupazzo di neve con una carota per naso. Poi tornano a casa e bevono una cioccolata calda.',
      q: [['In che stagione siamo?', 'inverno', ['estate', 'primavera']], ['Che cosa usano per il naso del pupazzo?', 'una carota', ['un bottone', 'un sasso']], ['Che cosa bevono alla fine?', 'una cioccolata calda', ['un succo di frutta', 'un tè freddo']]],
    },
  ];
})();
