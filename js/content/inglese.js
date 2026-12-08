'use strict';
/* =========================================================
   INGLESE — classe seconda
   Ogni argomento ha tre giochi: guarda e scegli, ascolta e trova, memory.
   ========================================================= */
(function () {
  const EN = 'en-GB';

  /* vocaboli: [parola inglese, immagine, italiano] — l'immagine può essere un colore (#...) */
  const TOPICS = [
    { id: 'colours', title: 'Colours', icon: '🎨', q: 'What colour is it?', it: 'i colori', words: [
      ['red', '#E5484D', 'rosso'], ['blue', '#2F6FEB', 'blu'], ['yellow', '#FFD23F', 'giallo'], ['green', '#30A46C', 'verde'],
      ['orange', '#F97316', 'arancione'], ['purple', '#8E4EC6', 'viola'], ['pink', '#F79AC0', 'rosa'], ['black', '#1A1A1A', 'nero'],
      ['white', '#FFFFFF', 'bianco'], ['brown', '#8B5A2B', 'marrone'], ['grey', '#9CA3AF', 'grigio']] },
    { id: 'numbers', title: 'Numbers', icon: '🔢', q: 'What number is it?', it: 'i numeri', words: [
      ['one', '1'], ['two', '2'], ['three', '3'], ['four', '4'], ['five', '5'], ['six', '6'], ['seven', '7'], ['eight', '8'], ['nine', '9'], ['ten', '10'],
      ['eleven', '11'], ['twelve', '12'], ['thirteen', '13'], ['fourteen', '14'], ['fifteen', '15'], ['sixteen', '16'], ['seventeen', '17'], ['eighteen', '18'], ['nineteen', '19'], ['twenty', '20']] },
    { id: 'animals', title: 'Animals', icon: '🐶', q: 'What animal is it?', it: 'gli animali', words: [
      ['cat', '🐱', 'gatto'], ['dog', '🐶', 'cane'], ['fish', '🐟', 'pesce'], ['bird', '🐦', 'uccello'], ['horse', '🐴', 'cavallo'], ['cow', '🐮', 'mucca'],
      ['pig', '🐷', 'maiale'], ['rabbit', '🐰', 'coniglio'], ['lion', '🦁', 'leone'], ['elephant', '🐘', 'elefante'], ['monkey', '🐒', 'scimmia'],
      ['frog', '🐸', 'rana'], ['duck', '🦆', 'anatra'], ['sheep', '🐑', 'pecora'], ['mouse', '🐭', 'topo'], ['tiger', '🐯', 'tigre'], ['bear', '🐻', 'orso']] },
    { id: 'food', title: 'Food', icon: '🍎', q: 'What is it?', it: 'il cibo', words: [
      ['apple', '🍎', 'mela'], ['banana', '🍌', 'banana'], ['bread', '🍞', 'pane'], ['milk', '🥛', 'latte'], ['cheese', '🧀', 'formaggio'],
      ['egg', '🥚', 'uovo'], ['pizza', '🍕', 'pizza'], ['cake', '🎂', 'torta'], ['orange', '🍊', 'arancia'], ['water', '💧', 'acqua'],
      ['ice cream', '🍦', 'gelato'], ['carrot', '🥕', 'carota'], ['strawberry', '🍓', 'fragola'], ['chicken', '🍗', 'pollo'], ['pasta', '🍝', 'pasta']] },
    { id: 'family', title: 'My family', icon: '👨‍👩‍👧', q: 'Who is it?', it: 'la famiglia', words: [
      ['mum', '👩', 'mamma'], ['dad', '👨', 'papà'], ['brother', '👦', 'fratello'], ['sister', '👧', 'sorella'],
      ['grandma', '👵', 'nonna'], ['grandpa', '👴', 'nonno'], ['baby', '👶', 'neonato']] },
    { id: 'school', title: 'At school', icon: '🎒', q: 'What is it?', it: 'la scuola', words: [
      ['pen', '🖊️', 'penna'], ['pencil', '✏️', 'matita'], ['book', '📕', 'libro'], ['ruler', '📏', 'righello'], ['scissors', '✂️', 'forbici'],
      ['schoolbag', '🎒', 'zaino'], ['crayon', '🖍️', 'pastello'], ['notebook', '📓', 'quaderno'], ['teacher', '🧑‍🏫', 'insegnante'], ['desk', '🪑', 'banco']] },
    { id: 'body', title: 'My body', icon: '👂', q: 'What is it?', it: 'il corpo', words: [
      ['eye', '👁️', 'occhio'], ['ear', '👂', 'orecchio'], ['nose', '👃', 'naso'], ['mouth', '👄', 'bocca'], ['hand', '✋', 'mano'],
      ['foot', '🦶', 'piede'], ['leg', '🦵', 'gamba'], ['arm', '💪', 'braccio'], ['tooth', '🦷', 'dente']] },
    { id: 'weather', title: 'Weather', icon: '🌦️', q: "What's the weather like?", it: 'il tempo', words: [
      ["it's sunny", '☀️', 'c\'è il sole'], ["it's rainy", '🌧️', 'piove'], ["it's cloudy", '☁️', 'è nuvoloso'], ["it's snowy", '❄️', 'nevica'],
      ["it's windy", '🌬️', 'c\'è vento'], ["it's hot", '🥵', 'fa caldo'], ["it's cold", '🥶', 'fa freddo']] },
    { id: 'greetings', title: 'Hello!', icon: '👋', q: 'What do you say?', it: 'i saluti', words: [
      ['hello', '👋', 'ciao (incontrando)'], ['goodbye', '🚪', 'arrivederci'], ['good morning', '🌅', 'buongiorno'], ['good night', '🌙', 'buonanotte'],
      ['thank you', '🎁', 'grazie'], ['please', '🙏', 'per favore'], ['sorry', '😔', 'scusa']] },
  ];

  const pic = (img, big = true) => img.startsWith('#')
    ? `<div class="swatch" style="background:${img}${big ? '' : ';width:56px;height:56px'}"></div>`
    : /^\d+$/.test(img) ? `<div class="${big ? 'bignum' : 'word'}">${img}</div>` : (big ? V.emoji(img) : img);

  const optPic = img => img.startsWith('#')
    ? `<span class="sw" style="background:${img};width:58px;height:58px;border-radius:50%;border:3px solid #1D2B53;display:block"></span>`
    : img;

  subject({
    id: 'inglese', name: 'Inglese', emoji: '🇬🇧', color: '#8E4EC6', soft: '#F1E8FB',
    topics: TOPICS.map(t => ({
      id: t.id, title: t.title, icon: t.icon,
      learn: `<p>Impariamo ${t.it} in inglese! Tocca una carta per sentire come si dice.</p>
        <div class="vocab">${t.words.map(([w, img, it]) => `<button data-say="${w}" data-lang="${EN}">
          ${img.startsWith('#') ? `<span class="sw" style="background:${img}"></span>` : `<span class="ve">${img}</span>`}
          <span class="vw">${w}</span>${it ? `<span class="vi">${it}</span>` : ''}</button>`).join('')}</div>`,
      games: [
        {
          name: 'Guarda e scegli', icon: '👀',
          make: () => U.sample(t.words, Math.min(10, t.words.length)).map(([w, img]) =>
            Q.choice(t.q, U.opts(w, t.words.map(x => x[0]), 3), w, {
              visual: pic(img), lang: EN, say: t.q, sayOnOk: w, cols: 1,
              explain: 'Tocca 🔊 nella pagina «Impara» per ripassare le parole.',
            })),
        },
        {
          name: 'Ascolta e trova', icon: '👂',
          make: () => U.sample(t.words, Math.min(10, t.words.length)).map(([w, img]) => {
            const others = U.sample(t.words.filter(x => x[0] !== w), 3);
            return Q.choice('Ascolta e tocca l\'immagine giusta', U.shuffle([[w, img], ...others]).map(([ww, ii]) => ({ value: ww, label: optPic(ii), text: ww })), w, {
              visual: `<button class="listen" data-say="${w}" data-lang="${EN}" aria-label="Ascolta di nuovo">🔊</button>`,
              say: w, lang: EN, autoSay: true, cols: 2, style: 'pics',
              explain: 'Tocca il grande altoparlante per ascoltare di nuovo.',
            });
          }),
        },
        {
          name: 'Memory', icon: '🃏', engine: 'memory', lang: EN,
          make: () => U.sample(t.words, 6).map(([w, img]) => ({ a: img.startsWith('#') ? optPic(img) : /^\d+$/.test(img) ? `<span class="me">${img}</span>` : `<span class="me">${img}</span>`, b: w, sayA: w, sayB: w })),
        },
        {
          name: 'Say it! Dillo tu', icon: '🎤', engine: 'parla', lang: EN, prompt: 'Come si dice in inglese? Dillo al microfono!',
          make: () => U.sample(t.words, Math.min(8, t.words.length)).map(([w, img]) => ({
            show: pic(img), target: [w, w.replace(/^it's /, 'it is '), w.replace(/^(a|the) /, '')], say: w, sayOnOk: w,
          })),
        },
      ],
    })),
  });
})();
