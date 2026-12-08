'use strict';
/* =========================================================
   STORIA — classe seconda: il tempo
   ========================================================= */
(function () {
  const GIORNI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const STAGIONI = ['primavera', 'estate', 'autunno', 'inverno'];
  const ST_E = { primavera: '🌸', estate: '☀️', autunno: '🍂', inverno: '❄️' };
  /* mesi "sicuri" per stagione (evitiamo marzo, giugno, settembre, dicembre che sono a cavallo) */
  const MESE_ST = { gennaio: 'inverno', febbraio: 'inverno', aprile: 'primavera', maggio: 'primavera', luglio: 'estate', agosto: 'estate', ottobre: 'autunno', novembre: 'autunno' };
  const R = U.rnd;
  const art = g => g === 'domenica' ? 'la' : 'il';
  const del = g => g === 'domenica' ? 'della' : 'del';
  const cyc = (arr, i) => arr[(i % arr.length + arr.length) % arr.length];

  subject({
    id: 'storia', name: 'Storia', emoji: '⏳', color: '#E39B12', soft: '#FFF1D6',
    topics: [
      {
        id: 'sequenze', title: 'Prima, adesso, dopo', icon: '🐣',
        learn: `<p>Le cose succedono una dopo l'altra, in <b>successione</b>.</p>
          <div class="ex"><span>prima 🥚</span><span>adesso 🐣</span><span>dopo 🐔</span></div>
          <p>Per raccontare bene un fatto usiamo le parole del tempo: <b>prima</b>, <b>poi</b>, <b>dopo</b>, <b>infine</b>.</p>
          <div class="tip">Alcune cose succedono nello stesso momento: sono <b>contemporanee</b>. Mentre io leggo, il gatto dorme.</div>`,
        games: [{
          name: 'Metti in ordine la storia', icon: '🐣',
          make: C.sequences('Metti in ordine: cosa viene prima e cosa dopo?', [
            ['🥚 uovo', '🐣 pulcino', '🐔 gallina'],
            ['🌱 seme', '🌿 piantina', '🌳 albero'],
            ['🛏️ mi sveglio', '🪥 mi lavo i denti', '🎒 vado a scuola'],
            ['🥚 uovo', '🐛 bruco', '🦋 farfalla'],
            ['👶 neonato', '🧒 bambino', '🧑 ragazzo', '👨 adulto', '👴 anziano'],
            ['☁️ nuvole', '🌧️ pioggia', '🌈 arcobaleno'],
            ['🧱 mattoni', '🏗️ cantiere', '🏠 casa'],
            ['🥣 preparo l\'impasto', '🔥 inforno', '🎂 mangio la torta'],
            ['🧦 metto i calzini', '👟 metto le scarpe', '🚶 esco'],
            ['🌸 fiore', '🍏 mela piccola', '🍎 mela matura'],
            ['✉️ scrivo la lettera', '📮 la spedisco', '📬 arriva al nonno'],
          ], 6),
        }],
      },
      {
        id: 'giorno', title: 'Le parti del giorno', icon: '🌅',
        learn: `<p>Il giorno si divide in parti:</p>
          <div class="ex"><span>🌅 mattina</span><span>☀️ pomeriggio</span><span>🌇 sera</span><span>🌙 notte</span></div>
          <p>Un giorno intero dura <b>24 ore</b>: comprende il dì (quando c'è luce) e la notte (quando è buio).</p>`,
        games: [
          {
            name: 'Quando succede?', icon: '🌅',
            make: C.sort('In quale parte del giorno?', [
              { id: 'm', t: 'mattina', e: '🌅' }, { id: 'p', t: 'pomeriggio', e: '☀️' }, { id: 's', t: 'sera', e: '🌇' }, { id: 'n', t: 'notte', e: '🌙' },
            ], [
              { e: '⏰', t: 'Suona la sveglia e faccio colazione.', g: 'm' }, { e: '🏫', t: 'Entro a scuola.', g: 'm' },
              { e: '📚', t: 'Dopo pranzo faccio i compiti.', g: 'p' }, { e: '🍪', t: 'Faccio merenda dopo la scuola.', g: 'p' },
              { e: '🍽️', t: 'Ceno con la famiglia.', g: 's' }, { e: '🌇', t: 'Il sole tramonta.', g: 's' },
              { e: '😴', t: 'Dormo nel mio letto.', g: 'n' }, { e: '⭐', t: 'Si vedono la luna e le stelle.', g: 'n' },
              { e: '🌄', t: 'Il sole sorge.', g: 'm' }, { e: '🦉', t: 'Il gufo è sveglio e va a caccia.', g: 'n' },
            ]),
          },
          {
            name: 'In ordine', icon: '🔄',
            make: () => Array.from({ length: 4 }, () => {
              const parti = ['🌅 mattina', '☀️ pomeriggio', '🌇 sera', '🌙 notte'];
              const s = R(0, 3);
              return Q.order(`Metti in ordine, partendo da: <b>${parti[s].slice(3)}</b>`, [0, 1, 2, 3].map(i => cyc(parti, s + i)));
            }),
          },
        ],
      },
      {
        id: 'settimana', title: 'I giorni della settimana', icon: '📅',
        learn: `<p>La <b>settimana</b> ha <b>7 giorni</b>:</p>
          <div class="ex">${GIORNI.map(g => `<span>${g}</span>`).join('')}</div>
          <p>Dopo la domenica ricomincia il lunedì: la settimana è un <b>ciclo</b>!</p>
          <div class="ex"><span>ieri ⏪</span><span>oggi ▶️</span><span>domani ⏩</span></div>`,
        games: [{
          name: 'Ieri, oggi e domani', icon: '📅',
          make: () => U.gen(10, () => U.mix([
            [1, () => { const i = R(0, 6), a = cyc(GIORNI, i + 1); return Q.choice(`Che giorno viene dopo ${art(GIORNI[i])} <b>${GIORNI[i]}</b>?`, U.opts(a, GIORNI, 3), a, { explain: `Ripeti i giorni in ordine: ${GIORNI.join(', ')}.` }); }],
            [1, () => { const i = R(0, 6), a = cyc(GIORNI, i - 1); return Q.choice(`Che giorno viene prima ${del(GIORNI[i])} <b>${GIORNI[i]}</b>?`, U.opts(a, GIORNI, 3), a, { explain: `Ripeti i giorni in ordine: ${GIORNI.join(', ')}.` }); }],
            [1.5, () => {
              const i = R(0, 6), w = U.pick([['ieri', -1, 'era'], ['domani', 1, 'sarà'], ['dopodomani', 2, 'sarà']]);
              const a = cyc(GIORNI, i + w[1]);
              return Q.choice(`Oggi è <b>${GIORNI[i]}</b>. Che giorno ${w[2]} <b>${w[0]}</b>?`, U.opts(a, GIORNI, 3), a, { explain: w[0] === 'ieri' ? 'Ieri è il giorno prima di oggi.' : w[0] === 'domani' ? 'Domani è il giorno dopo oggi.' : 'Dopodomani è due giorni dopo oggi.' });
            }],
            [.8, () => { const s = R(0, 6); return Q.order('Metti in ordine i giorni', [0, 1, 2, 3].map(k => cyc(GIORNI, s + k)), { key: 'o' + s }); }],
          ])),
        }],
      },
      {
        id: 'mesi', title: 'I mesi e le stagioni', icon: '🍂',
        learn: `<p>L'<b>anno</b> ha <b>12 mesi</b> e <b>4 stagioni</b>.</p>
          <div class="ex"><span>🌸 primavera</span><span>☀️ estate</span><span>🍂 autunno</span><span>❄️ inverno</span></div>
          <p>Ogni stagione dura circa tre mesi:</p>
          <div class="ex"><span>❄️ dicembre, gennaio, febbraio</span><span>🌸 marzo, aprile, maggio</span><span>☀️ giugno, luglio, agosto</span><span>🍂 settembre, ottobre, novembre</span></div>
          <div class="tip">Le stagioni cambiano più o meno il giorno 21 di marzo, giugno, settembre e dicembre.</div>`,
        games: [
          {
            name: 'I mesi dell\'anno', icon: '📆',
            make: () => U.gen(10, () => U.mix([
              [1, () => { const i = R(0, 11), a = cyc(MESI, i + 1); return Q.choice(`Che mese viene dopo <b>${MESI[i]}</b>?`, U.opts(a, MESI, 3), a); }],
              [1, () => { const i = R(0, 11), a = cyc(MESI, i - 1); return Q.choice(`Che mese viene prima di <b>${MESI[i]}</b>?`, U.opts(a, MESI, 3), a); }],
              [.4, () => Q.num('Quanti mesi ha un anno?', 12, { key: 'm12' })],
              [.4, () => Q.num('Quanti giorni ha una settimana?', 7, { key: 'g7' })],
              [.4, () => Q.choice('Qual è il primo mese dell\'anno?', ['gennaio', 'marzo', 'settembre'], 'gennaio', { key: 'pm' })],
              [.4, () => Q.choice('Qual è l\'ultimo mese dell\'anno?', ['novembre', 'dicembre', 'gennaio'], 'dicembre', { key: 'um' })],
              [.8, () => { const s = R(0, 11); return Q.order('Metti in ordine i mesi', [0, 1, 2, 3].map(k => cyc(MESI, s + k)), { key: 'o' + s }); }],
            ])),
          },
          {
            name: 'Le stagioni', icon: '🍂',
            make: () => U.shuffle([
              ...U.sample([
                ['🍂', 'Cadono le foglie dagli alberi.', 'autunno'], ['⛄', 'Si fa il pupazzo di neve.', 'inverno'],
                ['🌷', 'Sbocciano i fiori sui prati.', 'primavera'], ['🏖️', 'Fa molto caldo e si va al mare.', 'estate'],
                ['🍇', 'Si raccoglie l\'uva: è la vendemmia.', 'autunno'], ['🐦', 'Le rondini tornano dal loro viaggio.', 'primavera'],
                ['🍉', 'Si mangia l\'anguria fresca.', 'estate'], ['🧣', 'Si mettono sciarpa e guanti.', 'inverno'],
                ['🌰', 'Si raccolgono le castagne.', 'autunno'], ['🐻', 'L\'orso va in letargo.', 'inverno'],
              ], 6).map(([e, s, a]) => Q.choice(s, STAGIONI.map(x => ({ value: x, label: `<span class="be">${ST_E[x]}</span><span class="bt">${x}</span>`, text: x })), a, { visual: V.emoji(e), style: 'buckets', cols: 2, say: 'In quale stagione? ' + s })),
              ...U.sample(Object.keys(MESE_ST), 3).map(m => Q.choice(`In quale stagione si trova il mese di <b>${m}</b>?`, STAGIONI.map(x => ({ value: x, label: `<span class="be">${ST_E[x]}</span><span class="bt">${x}</span>`, text: x })), MESE_ST[m], { style: 'buckets', cols: 2 })),
              (() => { const s = R(0, 3); return Q.order(`Metti in ordine le stagioni, partendo da: <b>${STAGIONI[s]}</b>`, [0, 1, 2, 3].map(k => cyc(STAGIONI, s + k))); })(),
            ]),
          },
        ],
      },
      {
        id: 'fonti', title: 'Le fonti della storia', icon: '📜',
        learn: `<p>Per scoprire il passato usiamo le <b>fonti</b>: tutte le cose che ci raccontano com'era prima.</p>
          <div class="ex"><span>📜 scritte: diari, lettere, pagelle</span><span>🗣️ orali: i racconti dei nonni</span><span>🧸 materiali: oggetti e giocattoli</span><span>📷 visive: foto, disegni, video</span></div>
          <div class="tip">Anche tu hai una storia! Le tue foto da piccolo e i tuoi vecchi giocattoli sono fonti della tua storia personale.</div>`,
        games: [{
          name: 'Che fonte è?', icon: '📜',
          make: C.sort('Che tipo di fonte è?', [
            { id: 'S', t: 'scritta', e: '📜' }, { id: 'O', t: 'orale', e: '🗣️' }, { id: 'M', t: 'materiale', e: '🧸' }, { id: 'V', t: 'visiva', e: '📷' },
          ], [
            { e: '📔', t: 'il diario della mamma', g: 'S' }, { e: '📷', t: 'una foto di quando eri piccolo', g: 'V' },
            { e: '🧸', t: 'il giocattolo del nonno', g: 'M' }, { e: '👵', t: 'il racconto della nonna', g: 'O' },
            { e: '✉️', t: 'una vecchia lettera', g: 'S' }, { e: '🖼️', t: 'un quadro antico', g: 'V' },
            { e: '🏺', t: 'un vaso antico', g: 'M' }, { e: '📄', t: 'la pagella del papà', g: 'S' },
            { e: '🎥', t: 'il video del tuo compleanno', g: 'V' }, { e: '🎤', t: 'l\'intervista al nonno', g: 'O' },
            { e: '🪙', t: 'una moneta antica', g: 'M' }, { e: '🎵', t: 'la canzone che ti cantava la mamma', g: 'O' },
          ]),
        }],
      },
    ],
  });
})();
