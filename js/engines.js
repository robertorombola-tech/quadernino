'use strict';
/* =========================================================
   Motori di gioco
   Ogni motore riceve (root, dati, api) e restituisce una funzione di pulizia.
   api: progress(frazione), cheer(), done(rapporto 0..1, testo)
   ========================================================= */

const Engines = {};

const valOf = o => (o && typeof o === 'object') ? o.value : o;
const labelOf = o => (o && typeof o === 'object') ? (o.label ?? o.value) : o;
const textOf = o => String((o && typeof o === 'object') ? (o.text ?? o.value) : o).replace(/<[^>]+>/g, '');

function speakQ(q) { Voice.speak(q.say ?? q.q, q.lang || 'it-IT'); }

/* ---------- quiz: domande a scelta, numeriche o da riordinare ---------- */
Engines.quiz = function (root, questions, api) {
  let i = 0, first = 0, missed = false, locked = false;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function next() {
    if (i >= questions.length) {
      api.done(first / questions.length, `Giuste al primo tentativo: <b>${first} su ${questions.length}</b>`);
      return;
    }
    api.progress(i / questions.length);
    missed = false; locked = false;
    const q = questions[i];
    root.innerHTML = '';
    const play = U.h('<div class="play"></div>');
    const card = U.h(`<section class="qcard">
        <div class="qhead"><button class="speak" aria-label="Ascolta la domanda">🔊</button><p class="qtext"></p></div>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
        <div class="hint" hidden></div></section>`);
    card.querySelector('.qtext').innerHTML = q.q;
    card.querySelector('.speak').onclick = () => speakQ(q);
    card.addEventListener('click', e => {
      const t = e.target.closest('[data-say]');
      if (t) Voice.speak(t.dataset.say, t.dataset.lang || 'it-IT');
    });
    const ans = U.h('<div class="answers-wrap"></div>');
    play.append(card, ans);
    root.append(play);
    Render[q.type](q, ans, { ok, ko });
    if (Mic.on && !q.noMic) addMic(q, ans);
    if (Store.d.settings.read || q.autoSay) later(() => speakQ(q), 300);
  }

  /* 🎤 rispondi a voce: per le scelte con parole e per i numeri */
  function addMic(q, box) {
    let opts = [];
    if (q.type === 'choice') {
      if (q.style === 'pics') return;
      const btns = [...box.querySelectorAll('.opt')];
      opts = q.options.map((o, k) => ({ b: btns[k], t: Speech.norm(textOf(o)) }))
        .filter(x => x.b && x.t && Speech.norm(x.b.textContent).includes(x.t));
      if (opts.length < 2) return;
    } else if (q.type !== 'num') return;
    const row = U.h(`<div class="microw"><button class="mic small" aria-label="Rispondi a voce"><span aria-hidden="true">🎤</span></button>
      <span class="heard">Puoi anche rispondere a voce</span></div>`);
    const mic = row.querySelector('.mic'), heard = row.querySelector('.heard');
    mic.onclick = async () => {
      if (locked || mic.classList.contains('on')) return;
      mic.classList.add('on'); heard.textContent = 'Ti ascolto…';
      let alts = [];
      try { alts = await Mic.listen(q.lang || 'it-IT'); } catch (e) { heard.textContent = Mic.errorText(e); }
      mic.classList.remove('on');
      if (Mic.blocked) { mic.disabled = true; heard.textContent = 'Qui il microfono non si può usare: tocca la risposta.'; return; }
      if (!row.isConnected || locked) return;
      if (!alts.length) { if (heard.textContent === 'Ti ascolto…') heard.textContent = 'Non ho sentito niente. Riprova!'; return; }
      heard.innerHTML = `Ho sentito: «${U.esc(alts[0])}»`;
      if (q.type === 'num') {
        const n = alts.map(a => Speech.num(a)).find(v => v != null);
        const w = box.querySelector('.numwrap');
        if (n == null || !w) { heard.innerHTML += ' – dimmi un numero!'; return; }
        w.voice(n);
        return;
      }
      // la scelta più lunga contenuta in quello che ho sentito, altrimenti la più somigliante
      let best = null, bs = 0;
      for (const a0 of alts) {
        const a = Speech.norm(a0);
        for (const o of opts) {
          const s = Speech.has(a, o.t) ? 1 + o.t.length / 1000 : Speech.sim(a, o.t);
          if (s > bs) { bs = s; best = o; }
        }
      }
      if (best && bs >= 0.75 && !best.b.disabled) best.b.click();
      else heard.innerHTML += ' – non l\'ho capito. Riprova o tocca la risposta.';
    };
    box.append(row);
  }

  function ok(silent, label) {
    if (locked) return;
    locked = true;
    const q = questions[i];
    if (!missed) first++;
    const bl = root.querySelector('.blank');
    if (bl) {
      bl.textContent = label ?? textOf(q.options ? q.options.find(o => String(valOf(o)) === String(q.answer)) : q.answer);
      bl.classList.add('filled');
      if (bl.textContent.endsWith("'")) bl.classList.add('apo');
    }
    // nei giochi di logica la figura giusta va a riempire la casella con il «?»
    const buco = root.querySelector('.qhole');
    if (buco && q.options) { buco.innerHTML = labelOf(q.options.find(o => String(valOf(o)) === String(q.answer))); buco.classList.add('pieno'); }
    api.progress((i + 1) / questions.length);
    if (!silent) { Sound.play('ok'); api.cheer(); }
    if (q.sayOnOk) Voice.speak(q.sayOnOk, q.lang || 'it-IT');
    i++;
    later(next, q.sayOnOk ? 1400 : 1050);
  }

  function ko(hint) {
    missed = true;
    Sound.play('ko');
    const q = questions[i];
    const h = root.querySelector('.hint');
    const t = hint || q.explain;
    if (t && h) { h.innerHTML = '💡 ' + t; h.hidden = false; }
  }

  next();
  return () => { timers.forEach(clearTimeout); Mic.stop(); };
};

/* ---------- parla: leggi o di' la parola ad alta voce, il telefono ascolta ---------- */
Engines.parla = function (root, items, api, game) {
  let i = 0, first = 0;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function next() {
    Mic.stop();
    if (i >= items.length) {
      api.done(first / items.length, `Dette bene al primo colpo: <b>${first} su ${items.length}</b>`);
      return;
    }
    api.progress(i / items.length);
    const it = items[i], lang = it.lang || game.lang || 'it-IT';
    const prompt = it.q || game.prompt || 'Leggi ad alta voce!';
    const thr = it.thr || (lang.startsWith('en') ? 0.7 : 0.78);
    let tries = 0, missed = false, done = false;
    root.innerHTML = '';
    const el = U.h(`<div class="play"><section class="qcard">
        <div class="qhead"><button class="speak" aria-label="Ascolta la domanda">🔊</button><p class="qtext"></p></div>
        <div class="visual say-show">${it.show}</div>
        <p class="heard big" aria-live="polite"></p>
        <div class="hint" hidden></div></section>
      <div class="talk">
        ${Mic.on
          ? '<button class="mic" aria-label="Tocca e parla"><span aria-hidden="true">🎤</span></button><p class="mic-l">Tocca il microfono e parla</p>'
          : '<p class="mic-l">Leggilo ad alta voce a un grande, poi tocca qui:</p><button class="btn main big self">✅ L\'ho detto!</button>'}
        <div class="talk-row"><button class="btn model">🔊 Ascolta come si dice</button><button class="btn main skip" hidden>Avanti ➜</button></div>
      </div></div>`);
    el.querySelector('.qtext').innerHTML = prompt;
    root.append(el);
    const heard = el.querySelector('.heard'), hint = el.querySelector('.hint');
    el.querySelector('.speak').onclick = () => Voice.speak(prompt);
    el.querySelector('.model').onclick = () => { missed = true; Voice.speak(it.say ?? [].concat(it.target)[0], lang); };
    el.querySelector('.skip').onclick = () => { i++; next(); };

    const success = () => {
      done = true;
      if (!missed) first++;
      heard.classList.add('ok');
      Sound.play('ok'); api.cheer();
      api.progress((i + 1) / items.length);
      if (it.sayOnOk) Voice.speak(it.sayOnOk, lang);
      i++;
      later(next, 1500);
    };
    const fail = () => {
      missed = true; tries++;
      Sound.play('ko');
      if (tries >= 2) {
        hint.innerHTML = '👂 Ascolta bene e ripeti come me.';
        Voice.speak(it.say ?? [].concat(it.target)[0], lang);
        el.querySelector('.skip').hidden = false;
      } else hint.innerHTML = '💡 ' + (it.tip || 'Quasi! Dillo piano e chiaro, vicino al telefono.');
      hint.hidden = false;
    };

    const self = el.querySelector('.self');
    if (self) self.onclick = () => { if (!done) { heard.textContent = '👏 Bravo!'; success(); } };
    const mic = el.querySelector('.mic'), micL = el.querySelector('.mic-l');
    if (mic) mic.onclick = async () => {
      if (done || mic.classList.contains('on')) return;
      mic.classList.add('on'); micL.textContent = 'Ti ascolto…';
      heard.classList.remove('ok'); heard.textContent = '';
      let alts = [], err = null;
      try { alts = await Mic.listen(lang); } catch (e) { err = e; }
      mic.classList.remove('on'); micL.textContent = 'Tocca il microfono e parla';
      if (!el.isConnected || done) return;
      if (Mic.blocked) {
        // niente microfono: stessa parola, ma conferma un grande
        next();
        const l = root.querySelector('.mic-l');
        if (l) l.textContent = 'Qui il microfono non si può usare. Leggilo ad alta voce a un grande, poi tocca qui:';
        return;
      }
      if (!alts.length) { heard.textContent = err ? Mic.errorText(err) : 'Non ho sentito niente. Riprova!'; return; }
      heard.innerHTML = `Ho sentito: «${U.esc(alts[0])}»`;
      if (Speech.score(alts, it.target) >= thr) success(); else fail();
    };
    if (Store.d.settings.read) later(() => Voice.speak(prompt), 300);
  }

  next();
  return () => { timers.forEach(clearTimeout); Mic.stop(); };
};

/* ---------- ricalca: passa con il dito sopra la lettera o la parola grigia ---------- */
Engines.ricalca = function (root, d, api) {
  const items = d.items, hand = d.font !== 'stampato';
  const FONT = hand ? "'Playwrite IT Moderna', 'Segoe Script', cursive" : "'Andika', 'Trebuchet MS', sans-serif";
  let i = 0, sum = 0, cleanup = null;
  const ro = [];

  function next() {
    if (cleanup) cleanup();
    if (i >= items.length) {
      api.done(sum / items.length, `Hai ricalcato <b>${items.length}</b> ${items.length === 1 ? 'scritta' : 'scritte'} ${hand ? 'in corsivo' : 'in stampato'}.`);
      return;
    }
    api.progress(i / items.length);
    const text = items[i];
    let tries = 0;
    root.innerHTML = '';
    const el = U.h(`<div class="rc">
        <div class="qhead"><button class="speak" aria-label="Ascolta">🔊</button>
          <p class="qtext">Ricalca con il dito ${hand ? 'in corsivo' : 'in stampato'}: <b class="keepcase rc-word${hand ? ' hand' : ''}"></b></p></div>
        <div class="rc-sheet"><canvas></canvas></div>
        <div class="hint" hidden></div>
        <div class="rc-tools"><button class="btn again">↺ Ricomincia</button><button class="btn main big fatto">✓ Fatto</button></div></div>`);
    el.querySelector('.rc-word').textContent = text;
    root.append(el);
    el.querySelector('.speak').onclick = () => Voice.speak(text);
    const hint = el.querySelector('.hint');
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    const box = el.querySelector('.rc-sheet');
    let W = 0, H = 0, dpr = 1, size = 0, lw = 0, x0 = 0, base = 0;
    const strokes = [];
    let cur = null;

    const fontAt = s => `${hand ? 400 : 700} ${s}px ${FONT}`;
    const layout = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = box.clientWidth; H = box.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = H * (hand ? .5 : .62);
      ctx.font = fontAt(size);
      const tw = ctx.measureText(text).width;
      if (tw > W * .86) size *= W * .86 / tw;
      ctx.font = fontAt(size);
      x0 = (W - ctx.measureText(text).width) / 2;
      base = H * (hand ? .66 : .72);
      lw = Math.max(9, size * .085);
      paint();
    };
    const guidePath = (c, mode) => {
      c.font = fontAt(size); c.textBaseline = 'alphabetic';
      if (mode === 'zone') { c.lineWidth = size * .2; c.lineJoin = 'round'; c.strokeText(text, x0, base); }
      c.fillText(text, x0, base);
    };
    const lines = c => {
      // righe del quaderno: base e altezza delle lettere piccole
      c.strokeStyle = '#DCE7F5'; c.lineWidth = 2;
      [base, base - size * .42, base - size * .84].forEach(y => { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); });
    };
    const drawStroke = (c, s, width) => {
      c.lineWidth = width; c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      s.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
      if (s.length === 1) c.lineTo(s[0][0] + .1, s[0][1]);
      c.stroke();
    };
    function paint() {
      ctx.clearRect(0, 0, W, H);
      lines(ctx);
      ctx.fillStyle = '#C3D3EC'; guidePath(ctx, 'fill');
      ctx.strokeStyle = getComputedStyle(root).getPropertyValue('--c').trim() || '#E5484D';
      strokes.forEach(s => drawStroke(ctx, s, lw));
    }
    const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture?.(e.pointerId); cur = [pt(e)]; strokes.push(cur); paint(); });
    cv.addEventListener('pointermove', e => { if (cur) { cur.push(pt(e)); paint(); } });
    const up = () => { cur = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    el.querySelector('.again').onclick = () => { strokes.length = 0; hint.hidden = true; paint(); Sound.play('tap'); };

    /* controllo: quanta parte della scritta è coperta e quanto inchiostro è rimasto vicino */
    const check = () => {
      const s = 3, w = Math.ceil(W / s), h = Math.ceil(H / s);
      const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.scale(1 / s, 1 / s); x.fillStyle = x.strokeStyle = '#000'; return x; };
      const g = mk(); guidePath(g, 'fill');
      const z = mk(); guidePath(z, 'zone');
      const kt = mk(); strokes.forEach(st => drawStroke(kt, st, lw));
      const kw = mk(); strokes.forEach(st => drawStroke(kw, st, lw * 2.2));
      const A = c => c.getImageData(0, 0, w, h).data;
      const G = A(g), Z = A(z), KT = A(kt), KW = A(kw);
      let gt = 0, gc = 0, kt0 = 0, kin = 0;
      for (let p = 3; p < G.length; p += 4) {
        if (G[p] > 60) { gt++; if (KW[p] > 60) gc++; }
        if (KT[p] > 60) { kt0++; if (Z[p] > 60) kin++; }
      }
      return { cover: gt ? gc / gt : 0, prec: kt0 ? kin / kt0 : 0 };
    };
    el.querySelector('.fatto').onclick = () => {
      if (!strokes.length) { Sound.play('ko'); return; }
      const { cover, prec } = check();
      if (cover >= .6 && prec >= .62) {
        sum += tries === 0 ? 1 : tries === 1 ? .75 : .5;
        Sound.play('ok'); api.cheer();
        hint.innerHTML = `✨ Bellissimo! Hai ripassato il ${Math.round(cover * 100)}% della scritta.`; hint.hidden = false;
        el.querySelectorAll('button').forEach(b => { b.disabled = true; });
        api.progress((i + 1) / items.length);
        i++;
        setTimeout(next, 1400);
      } else {
        tries++;
        Sound.play('ko');
        hint.innerHTML = cover < .6
          ? '💡 Manca ancora un pezzo: ripassa <b>tutta</b> la scritta grigia, senza staccare troppo il dito.'
          : '💡 Sei uscito un po\' dalla riga: resta sopra la scritta grigia. Tocca ↺ e riprova!';
        hint.hidden = false;
        if (tries >= 3) { sum += .3; i++; setTimeout(next, 1800); hint.innerHTML += ' Passiamo alla prossima.'; }
      }
    };

    const fit = new ResizeObserver(() => { const s2 = strokes.splice(0); layout(); if (s2.length) paint(); });
    ro.push(fit);
    (document.fonts ? document.fonts.load(fontAt(80)).catch(() => {}) : Promise.resolve()).then(() => { if (el.isConnected) { layout(); fit.observe(box); } });
    if (Store.d.settings.read) Voice.speak(`Ricalca: ${text}`);
    cleanup = () => fit.disconnect();
  }

  next();
  return () => { if (cleanup) cleanup(); ro.forEach(r => r.disconnect()); };
};

const Render = {
  choice(q, box, h) {
    const maxLen = Math.max(...q.options.map(o => textOf(o).length));
    const allEmoji = q.options.every(o => /^\p{Extended_Pictographic}/u.test(textOf(o)) && textOf(o).length <= 8);
    let cols = q.cols || (q.options.length === 4 ? 2 : Math.min(q.options.length, 3));
    if (maxLen > 13 && !q.style) cols = 1;
    else if (maxLen > 8 && cols > 2 && q.style !== 'buckets') cols = 2;
    const wrap = U.h(`<div class="answers ${q.style || ''}" style="--cols:${cols}"></div>`);
    q.options.forEach(o => {
      const b = U.h(`<button class="opt${allEmoji ? ' emo' : ''}"></button>`);
      b.innerHTML = labelOf(o);
      b.onclick = () => {
        if (b.disabled) return;
        if (String(valOf(o)) === String(q.answer)) {
          b.classList.add('ok');
          wrap.querySelectorAll('.opt').forEach(x => { x.disabled = true; });
          h.ok();
        } else {
          b.classList.add('ko');
          b.disabled = true;
          h.ko();
        }
      };
      wrap.append(b);
    });
    box.append(wrap);
  },

  num(q, box, h) {
    let v = '', tries = 0, done = false;
    const w = U.h(`<div class="numwrap"><div class="numdisp empty" aria-live="polite">?</div><div class="pad"></div></div>`);
    const disp = w.querySelector('.numdisp'), pad = w.querySelector('.pad');
    const show = () => { disp.textContent = v || '?'; disp.classList.toggle('empty', !v); };
    const press = k => {
      if (done) return;
      Sound.play('tap');
      if (k === '⌫') v = v.slice(0, -1);
      else if (k === '✓') { if (v) check(); return; }
      else if (v.length < 4) v = (v === '0' ? '' : v) + k;
      show();
    };
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].forEach(k => {
      const b = U.h(`<button class="key" aria-label="${k === '⌫' ? 'cancella' : k === '✓' ? 'conferma' : k}">${k}</button>`);
      if (k === '✓') b.classList.add('go');
      if (k === '⌫') b.classList.add('del');
      b.onclick = () => press(k);
      pad.append(b);
    });
    const onKey = e => {
      if (!w.isConnected) { document.removeEventListener('keydown', onKey); return; }
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Enter') press('✓');
    };
    document.addEventListener('keydown', onKey);
    w.voice = n => { if (done) return; v = String(n).slice(0, 4); show(); check(); };
    function check() {
      if (Number(v) === Number(q.answer)) {
        done = true; disp.classList.add('ok'); h.ok(false, String(q.answer));
        return;
      }
      tries++;
      disp.classList.remove('shake'); void disp.offsetWidth; disp.classList.add('shake');
      if (tries >= 2) {
        done = true;
        h.ko(`La risposta giusta è <b>${q.answer}</b>. ${q.explain || ''}`);
        v = String(q.answer); show(); disp.classList.add('reveal');
        setTimeout(() => h.ok(true, String(q.answer)), 2600);
      } else {
        h.ko(q.explain || 'Quasi! Prova ancora.');
        v = ''; show();
      }
    }
    box.append(w);
  },

  /* orologio da regolare: trascina le lancette o usa i tasti + e − */
  clock(q, box, h) {
    const step = q.step || 15;
    let H = q.startH || 12, M = 0, tries = 0, done = false, drag = null;
    const w = U.h(`<div class="clockset">
        <div class="clockwrap">${V.clock(H, M)}</div>
        <div class="clock-ctl">
          <div class="cc hh"><span>🔴 Ore</span><button class="key" data-a="h-1" aria-label="ora indietro">−</button><button class="key" data-a="h1" aria-label="ora avanti">+</button></div>
          <div class="cc mm"><span>🔵 Minuti</span><button class="key" data-a="m-1" aria-label="minuti indietro">−</button><button class="key" data-a="m1" aria-label="minuti avanti">+</button></div>
        </div>
        <button class="btn main big clock-ok">✓ Fatto</button></div>`);
    const svg = w.querySelector('svg');
    const [hh, mh] = svg.querySelectorAll('line[transform]');
    const draw = () => {
      hh.setAttribute('transform', `rotate(${((H % 12) + M / 60) * 30} 100 100)`);
      mh.setAttribute('transform', `rotate(${M * 6} 100 100)`);
    };
    const addH = d => { H = ((H - 1 + d) % 12 + 12) % 12 + 1; };
    const addM = d => {
      M += d * step;
      while (M >= 60) { M -= 60; addH(1); }
      while (M < 0) { M += 60; addH(-1); }
    };
    w.querySelectorAll('[data-a]').forEach(b => {
      b.onclick = () => {
        if (done) return;
        const a = b.dataset.a;
        if (a[0] === 'h') addH(+a.slice(1)); else addM(+a.slice(1));
        Sound.play('tap'); draw();
      };
    });
    const pos = e => {
      const r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 200 - 100, y = (e.clientY - r.top) / r.height * 200 - 100;
      return { d: Math.hypot(x, y), a: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360 };
    };
    const move = (e, jump) => {
      const p = pos(e);
      if (drag === 'm') {
        const nm = Math.round(p.a / 6 / step) * step % 60;
        // l'ora cambia solo se si trascina la lancetta oltre il 12, non con un tocco diretto
        if (!jump && M >= 45 && nm < 15) addH(1);
        else if (!jump && M < 15 && nm >= 45) addH(-1);
        M = nm;
      } else {
        let nh = Math.round(p.a / 30 - M / 60);
        nh = ((nh % 12) + 12) % 12; H = nh === 0 ? 12 : nh;
      }
      draw();
    };
    svg.addEventListener('pointerdown', e => {
      if (done) return;
      const p = pos(e);
      if (p.d > 100) return;
      // vicino al bordo prendo la lancetta lunga, verso il centro quella corta
      drag = p.d > 58 ? 'm' : 'h';
      svg.setPointerCapture?.(e.pointerId);
      move(e, true);
    });
    svg.addEventListener('pointermove', e => { if (drag && !done) move(e, false); });
    const up = () => { if (drag) Sound.play('tap'); drag = null; };
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    w.querySelector('.clock-ok').onclick = () => {
      if (done) return;
      if (H % 12 === q.h % 12 && M === q.m) {
        done = true; w.classList.add('ok'); h.ok();
        return;
      }
      tries++;
      const hint = M !== q.m ? 'Controlla la lancetta lunga blu: è quella dei minuti.' : 'Controlla la lancetta corta rossa: è quella delle ore.';
      if (tries >= 2) {
        done = true;
        H = q.h; M = q.m; draw();
        h.ko(`Ecco come si fa: ${q.answerText || ''}. ${hint}`);
        setTimeout(() => h.ok(true), 2800);
      } else h.ko(hint);
    };
    box.append(w);
  },

  order(q, box, h) {
    const join = q.join ?? ' ';
    const target = q.pieces.join(join);
    const items = q.pieces.map(t => ({ t }));
    let sh, g = 0;
    do { sh = U.shuffle(items); } while (++g < 30 && items.length > 1 && sh.map(x => x.t).join(join) === target);
    const w = U.h('<div class="orderwrap"><div class="tray" aria-label="la tua risposta"></div><div class="pieces"></div></div>');
    const tray = w.querySelector('.tray'), pool = w.querySelector('.pieces');
    const placed = [];
    let done = false;
    sh.forEach(it => {
      const b = U.h('<button class="piece"></button>');
      b.innerHTML = it.t;
      it.b = b;
      b.onclick = () => {
        if (done) return;
        Sound.play('tap');
        if (b.parentElement === pool) { tray.append(b); placed.push(it); }
        else { pool.append(b); placed.splice(placed.indexOf(it), 1); }
        if (placed.length === items.length) check();
      };
      pool.append(b);
    });
    function check() {
      if (placed.map(x => x.t).join(join) === target) {
        done = true; tray.classList.add('ok'); h.ok();
      } else {
        done = true;
        tray.classList.add('shake');
        h.ko(q.explain || 'Non è l\'ordine giusto. Riprova!');
        setTimeout(() => {
          tray.classList.remove('shake');
          placed.splice(0).forEach(x => pool.append(x.b));
          done = false;
        }, 800);
      }
    }
    box.append(w);
  },
};

/* ---------- memory: trova le coppie ---------- */
Engines.memory = function (root, pairs, api, game) {
  const cards = U.shuffle(pairs.flatMap((p, k) => [
    { k, t: p.a, say: p.sayA }, { k, t: p.b, say: p.sayB },
  ]));
  let open = [], found = 0, misses = 0, lock = false;
  const timers = [];
  root.innerHTML = '';
  const info = U.h('<p class="mem-info">Tocca due carte e trova le coppie!</p>');
  const grid = U.h('<div class="memgrid"></div>');
  cards.forEach(c => {
    const b = U.h('<button class="mcard" aria-label="carta coperta"><span class="back">?</span><span class="front"></span></button>');
    b.querySelector('.front').innerHTML = c.t;
    c.b = b;
    b.onclick = () => flip(c);
    grid.append(b);
  });
  root.append(info, grid);
  api.progress(0);
  if (Store.d.settings.read) Voice.speak('Tocca due carte e trova le coppie!');

  function flip(c) {
    if (lock || c.b.classList.contains('up')) return;
    Sound.play('flip');
    c.b.classList.add('up');
    c.b.setAttribute('aria-label', textOf(c.t));
    if (c.say) Voice.speak(c.say, game.lang || 'it-IT');
    open.push(c);
    if (open.length < 2) return;
    lock = true;
    const [x, y] = open;
    if (x.k === y.k) {
      timers.push(setTimeout(() => {
        x.b.classList.add('match'); y.b.classList.add('match');
        Sound.play('ok');
        found++; open = []; lock = false;
        api.progress(found / pairs.length);
        if (found === pairs.length) {
          const P = pairs.length;
          timers.push(setTimeout(() => api.done(misses <= P ? 1 : misses <= P * 2 ? .7 : .4,
            `Hai trovato tutte le coppie sbagliando <b>${misses}</b> ${misses === 1 ? 'volta' : 'volte'}.`), 650));
        }
      }, 380));
    } else {
      misses++;
      timers.push(setTimeout(() => {
        x.b.classList.remove('up'); y.b.classList.remove('up');
        x.b.setAttribute('aria-label', 'carta coperta'); y.b.setAttribute('aria-label', 'carta coperta');
        open = []; lock = false;
      }, 1050));
    }
  }
  return () => timers.forEach(clearTimeout);
};

/* ---------- palloncini: scoppia quello giusto ---------- */
Engines.balloons = function (root, questions, api) {
  let i = 0, first = 0, missed = false, alive = true, raf = 0, last = 0, balloons = [];
  const colors = ['#E5484D', '#2F6FEB', '#30A46C', '#F5A524', '#8E4EC6', '#0EA5B7'];
  root.innerHTML = '';
  const head = U.h('<div class="bq"><button class="speak" aria-label="Ascolta">🔊</button><span class="bqt"></span></div>');
  const field = U.h('<div class="field"></div>');
  root.append(head, field);
  head.querySelector('.speak').onclick = () => questions[i] && speakQ(questions[i]);

  function round() {
    if (!alive) return;
    if (i >= questions.length) {
      alive = false;
      api.done(first / questions.length, `Palloncini giusti al primo colpo: <b>${first} su ${questions.length}</b>`);
      return;
    }
    api.progress(i / questions.length);
    missed = false;
    const q = questions[i];
    head.querySelector('.bqt').innerHTML = q.q;
    if (Store.d.settings.read) speakQ(q);
    spawn(q);
  }

  function spawn(q) {
    field.innerHTML = '';
    balloons = [];
    const vals = U.shuffle(q.options);
    const W = field.clientWidth, H = field.clientHeight;
    const lane = W / vals.length;
    vals.forEach((v, k) => {
      const el = U.h(`<button class="balloon" style="--bc:${colors[(k + i) % colors.length]}" aria-label="${v}"><span>${v}</span></button>`);
      field.append(el);
      const b = { el, v, x: lane * k + lane / 2 - 42, y: H + 20 + k * 30 + Math.random() * H * .35, sp: H / (5.5 + Math.random() * 2.5) };
      el.style.transform = `translate(${b.x}px, ${b.y}px)`;
      el.onclick = () => hit(b, q);
      balloons.push(b);
    });
  }

  function hit(b, q) {
    if (b.popped || !alive) return;
    b.popped = true;
    b.el.classList.add('popped');
    if (String(b.v) === String(q.answer)) {
      Sound.play('pop'); Sound.play('ok');
      if (!missed) first++;
      api.cheer();
      api.progress((i + 1) / questions.length);
      balloons.forEach(x => { x.popped = true; x.el.classList.add('popped'); });
      i++;
      setTimeout(round, 750);
    } else {
      Sound.play('ko');
      missed = true;
    }
  }

  function tick(t) {
    if (!alive) return;
    const dt = Math.min(.05, (t - (last || t)) / 1000);
    last = t;
    const H = field.clientHeight;
    balloons.forEach(b => {
      if (b.popped) return;
      b.y -= b.sp * dt;
      if (b.y < -150) b.y = H + 20;
      b.el.style.transform = `translate(${b.x}px, ${b.y}px)`;
    });
    raf = requestAnimationFrame(tick);
  }

  setTimeout(() => { round(); raf = requestAnimationFrame(tick); }, 60);
  return () => { alive = false; cancelAnimationFrame(raf); };
};

/* ---------- abaco da costruire: tocca + e − ---------- */
Render.abaco = function (q, box, h) {
  const n = q.spikes || (q.answer >= 100 ? 3 : 2);
  const vals = Array(n).fill(0);
  let tries = 0, done = false;
  const w = U.h(`<div class="numwrap"><div class="abaco-box"></div><button class="btn main">✓ Controlla</button></div>`);
  const draw = () => {
    w.querySelector('.abaco-box').innerHTML = V.abaco(vals, true) + `<div class="abaco-num">${Number(vals.join('')) || 0}</div>`;
    w.querySelectorAll('.spike').forEach((sp, i) => sp.querySelectorAll('.pm button').forEach(b => {
      b.onclick = () => {
        if (done) return;
        vals[i] = Math.max(0, Math.min(9, vals[i] + Number(b.dataset.d)));
        Sound.play('tap'); draw();
      };
    }));
  };
  w.querySelector('.btn').onclick = () => {
    if (done) return;
    const v = vals.reduce((a, x) => a * 10 + x, 0);
    if (v === q.answer) { done = true; h.ok(false, String(q.answer)); return; }
    tries++;
    const ab = w.querySelector('.abaco');
    ab.classList.remove('shake'); void ab.offsetWidth; ab.classList.add('shake');
    if (tries >= 2) {
      done = true;
      String(q.answer).padStart(n, '0').split('').forEach((d, i) => { vals[i] = +d; });
      draw();
      h.ko(`Ecco come si fa: ${q.answer}.`);
      setTimeout(() => h.ok(true, String(q.answer)), 2600);
    } else h.ko(q.explain || 'Conta le palline su ogni asta.');
  };
  draw();
  box.append(w);
};

/* ---------- dettato grafico: segui le frecce sui quadretti ---------- */
const DIRS = { r: [1, 0, 0], dr: [1, 1, 45], d: [0, 1, 90], dl: [-1, 1, 135], l: [-1, 0, 180], ul: [-1, -1, 225], u: [0, -1, 270], ur: [1, -1, 315] };
const DIR_WORD = { r: 'a destra', l: 'a sinistra', u: 'in su', d: 'in giù', ur: 'in diagonale su a destra', ul: 'in diagonale su a sinistra', dr: 'in diagonale giù a destra', dl: 'in diagonale giù a sinistra' };
const arrowSVG = k => `<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(${DIRS[k][2]} 12 12)"><path d="M3 12h15" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M13 6l7 6-7 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

function parseProg(prog) {
  return prog.trim().split(/\s+/).map(t => {
    const m = t.match(/^(\d+)(ur|ul|dr|dl|r|l|u|d)$/);
    return { n: +m[1], k: m[2] };
  });
}

Engines.dettato = function (root, d, api) {
  const steps = parseProg(d.prog);
  const total = steps.reduce((a, s) => a + s.n, 0);
  let x = 0, y = 0, minX = 0, minY = 0, maxX = 0, maxY = 0;
  steps.forEach(s => {
    x += DIRS[s.k][0] * s.n; y += DIRS[s.k][1] * s.n;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  });
  const pad = 1, W = Math.max(maxX - minX + 2 * pad, 6), H = Math.max(maxY - minY + 2 * pad, 6);
  const ox = pad - minX + Math.floor((W - (maxX - minX + 2 * pad)) / 2), oy = pad - minY;
  const C = 10;
  let si = 0, done = 0, units = 0, mistakes = 0, finished = false;
  let px = ox, py = oy;
  const pts = [[px, py]];
  const S = Store.d.settings;
  let mode = S.dgMode === 'frecce' ? 'frecce' : 'dito';

  root.innerHTML = '';
  const el = U.h(`<div class="dg">
      <div class="seg dg-mode" role="group" aria-label="Come vuoi disegnare">
        <button class="tool" data-m="dito">☝️ Col dito</button>
        <button class="tool" data-m="frecce">⬆️ Con le frecce</button>
      </div>
      <div class="dg-cards">${steps.map((s, i) => `<div class="dg-card" data-i="${i}"><small>${i + 1}</small><b>${s.n}</b>${arrowSVG(s.k)}</div>`).join('')}</div>
      <div class="dg-main">
        <div class="dg-sheet"><svg class="dg-grid" viewBox="-2 -2 ${W * C + 4} ${H * C + 4}"></svg><div class="hint dg-hint" hidden></div></div>
        <div class="dg-side">
          <div class="dg-pad">${['ul', 'u', 'ur', 'l', 'c', 'r', 'dl', 'd', 'dr'].map(k => k === 'c'
            ? '<div class="dg-now" aria-live="polite"></div>'
            : `<button class="key" data-k="${k}" aria-label="${DIR_WORD[k]}">${arrowSVG(k)}</button>`).join('')}</div>
          <div class="dg-guess"></div>
        </div>
      </div></div>`);
  root.append(el);
  const svg = el.querySelector('.dg-grid');
  let grid = '';
  for (let i = 0; i <= W; i++) grid += `<line x1="${i * C}" y1="0" x2="${i * C}" y2="${H * C}" class="gl"/>`;
  for (let j = 0; j <= H; j++) grid += `<line x1="0" y1="${j * C}" x2="${W * C}" y2="${j * C}" class="gl"/>`;
  svg.innerHTML = `${grid}<polygon class="fillshape" points=""/><polyline class="trace" points=""/>
    <line class="band" visibility="hidden"/>
    <circle cx="${ox * C}" cy="${oy * C}" r="2.6" class="startdot"/><circle class="pen" r="2.2" cx="${ox * C}" cy="${oy * C}"/>`;
  const trace = svg.querySelector('.trace'), pen = svg.querySelector('.pen'), hint = el.querySelector('.hint');
  const band = svg.querySelector('.band');
  const cards = el.querySelectorAll('.dg-card'), now = el.querySelector('.dg-now');

  const refresh = () => {
    trace.setAttribute('points', pts.map(([a, b]) => `${a * C},${b * C}`).join(' '));
    pen.setAttribute('cx', px * C); pen.setAttribute('cy', py * C);
    cards.forEach((c, i) => { c.classList.toggle('done', i < si); c.classList.toggle('cur', i === si); });
    const cur = cards[si];
    if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    now.innerHTML = si < steps.length ? `<b>${steps[si].n - done}</b>${arrowSVG(steps[si].k)}` : '🎉';
    api.progress(units / total * .9);
  };

  const press = k => {
    if (finished) return;
    const s = steps[si];
    if (k === s.k) {
      Sound.play('tap');
      px += DIRS[k][0]; py += DIRS[k][1];
      pts.push([px, py]);
      done++; units++;
      hint.hidden = true;
      if (done === s.n) { si++; done = 0; }
      refresh();
      if (si === steps.length) finish();
    } else {
      mistakes++;
      Sound.play('ko');
      const pd = el.querySelector('.dg-pad');
      pd.classList.remove('shake'); void pd.offsetWidth; pd.classList.add('shake');
      hint.innerHTML = `💡 Guarda l'istruzione <b>${si + 1}</b>: ${s.n - done} ${s.n - done === 1 ? 'quadretto' : 'quadretti'} ${DIR_WORD[s.k]}.`;
      hint.hidden = false;
    }
  };
  el.querySelectorAll('.dg-pad .key').forEach(b => { b.onclick = () => press(b.dataset.k); });
  const keyMap = { ArrowRight: 'r', ArrowLeft: 'l', ArrowUp: 'u', ArrowDown: 'd' };
  const onKey = e => { if (keyMap[e.key]) { e.preventDefault(); press(keyMap[e.key]); } };
  document.addEventListener('keydown', onKey);

  /* col dito: si trascina dalla matita lungo le righe, la linea si aggancia ai quadretti */
  const setMode = m => {
    mode = m;
    el.classList.toggle('dito', m === 'dito');
    el.querySelectorAll('.dg-mode .tool').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    pen.setAttribute('r', m === 'dito' ? 3.4 : 2.2);
    hint.hidden = true;
  };
  el.querySelectorAll('.dg-mode .tool').forEach(b => {
    b.onclick = () => {
      if (b.dataset.m === mode) return;
      S.dgMode = b.dataset.m; Store.save(); Sound.play('tap'); setMode(b.dataset.m);
      if (S.read) Voice.speak(mode === 'dito' ? 'Trascina il dito dalla matita.' : 'Tocca le frecce per muovere la matita.');
    };
  });
  const toGrid = e => {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [q.x / C, q.y / C];
  };
  const angDiff = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  let drag = null;
  const showBand = (g, bad) => {
    if (!g) { band.setAttribute('visibility', 'hidden'); return; }
    band.setAttribute('x1', px * C); band.setAttribute('y1', py * C);
    band.setAttribute('x2', g[0] * C); band.setAttribute('y2', g[1] * C);
    band.setAttribute('visibility', 'visible');
    band.classList.toggle('bad', !!bad);
  };
  // segue il dito: ogni volta che arriva al quadretto vicino, la matita avanza di uno
  const follow = g => {
    let bad = false;
    for (let guard = 0; guard < 40 && !finished; guard++) {
      const dx = g[0] - px, dy = g[1] - py, far = Math.max(Math.abs(dx), Math.abs(dy));
      if (far < .5) { drag.err = false; break; }
      if (far < .72) break;
      const want = steps[si].k, ang = Math.atan2(dy, dx) * 180 / Math.PI;
      const k = angDiff(ang, DIRS[want][2]) < 32 ? want
        : Object.keys(DIRS).reduce((b, c) => angDiff(ang, DIRS[c][2]) < angDiff(ang, DIRS[b][2]) ? c : b);
      if (k !== want) {
        bad = true;
        if (!drag.err) { drag.err = true; press(k); }   // un solo errore per ogni strada sbagliata
        break;
      }
      drag.err = false;
      press(k);
    }
    showBand(finished ? null : g, bad);
  };
  const onDown = e => {
    if (mode !== 'dito' || finished || drag) return;
    const g = toGrid(e);
    const cell = svg.getBoundingClientRect().width / (W * C + 4) * C;
    const reach = Math.max(1.6, 34 / cell);
    if (Math.max(Math.abs(g[0] - px), Math.abs(g[1] - py)) > reach) {
      hint.innerHTML = '☝️ Appoggia il dito sulla <b>matita</b> (il pallino che lampeggia) e trascinalo.';
      hint.hidden = false;
      pen.classList.remove('blink'); void pen.getBBox(); pen.classList.add('blink');
      return;
    }
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    drag = { id: e.pointerId, err: false };
    follow(g);
  };
  const onMove = e => {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    (evs.length ? evs : [e]).forEach(ev => { if (drag) follow(toGrid(ev)); });
  };
  const onUp = e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null; showBand(null);
  };
  svg.addEventListener('pointerdown', onDown);
  svg.addEventListener('pointermove', onMove);
  svg.addEventListener('pointerup', onUp);
  svg.addEventListener('pointercancel', onUp);
  setMode(mode);

  function finish() {
    finished = true;
    drag = null; showBand(null);
    el.querySelector('.dg-mode').hidden = true;
    svg.querySelector('.fillshape').setAttribute('points', pts.map(([a, b]) => `${a * C},${b * C}`).join(' '));
    svg.querySelector('.fillshape').style.fill = d.color || '#FFC83D';
    svg.classList.add('finished');
    Sound.play('ok');
    el.querySelector('.dg-pad').hidden = true;
    const box = el.querySelector('.dg-guess');
    box.innerHTML = '<p class="qtext">Cosa è apparso?</p>';
    const ans = U.h('<div class="answers" style="--cols:1"></div>');
    U.shuffle([d.name, ...U.sample((d.others || []).filter(n => n !== d.name), 2)]).forEach(n => {
      const b = U.h(`<button class="opt">${n}</button>`);
      b.onclick = () => {
        if (b.disabled) return;
        if (n === d.name) {
          b.classList.add('ok');
          ans.querySelectorAll('.opt').forEach(x => { x.disabled = true; });
          Sound.play('ok'); api.cheer(); Voice.speak(n);
          api.progress(1);
          const ratio = mistakes <= 1 ? 1 : mistakes <= 4 ? .7 : .45;
          setTimeout(() => api.done(ratio, `Hai disegnato <b>${d.name.toLowerCase()}</b> con ${mistakes} ${mistakes === 1 ? 'errore' : 'errori'}.`), 1300);
        } else {
          b.classList.add('ko'); b.disabled = true; mistakes++; Sound.play('ko');
        }
      };
      ans.append(b);
    });
    box.append(ans);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (Store.d.settings.read) Voice.speak('Cosa è apparso?');
  }

  refresh();
  if (S.read) Voice.speak(mode === 'dito'
    ? 'Appoggia il dito sul pallino rosso e traccia le linee seguendo le frecce in ordine.'
    : 'Parti dal pallino rosso e segui le frecce in ordine.');
  return () => document.removeEventListener('keydown', onKey);
};

/* ---------- colora i quadretti riga per riga ---------- */
Engines.pixel = function (root, d, api) {
  const rows = d.rows, R = rows.length, Cn = rows[0].length;
  const pal = d.pal;
  const need = rows.reduce((a, r) => a + [...r].filter(c => c !== '.').length, 0);
  let painted = 0, mistakes = 0, sel = Object.keys(pal).find(k => rows.join('').includes(k)), down = false, finished = false;
  const wrongSet = new Set();
  const state = rows.map(r => [...r].map(() => false));

  root.innerHTML = '';
  const el = U.h(`<div class="px">
      <div class="px-help"><span class="px-rowlab"></span><span class="px-runs"></span></div>
      <div class="px-wrap"><div class="px-grid" style="--n:${Cn}"></div></div>
      <div class="px-pal">${Object.entries(pal).filter(([k]) => rows.join('').includes(k)).map(([k, [col, name]]) =>
        `<button data-c="${k}" style="--pc:${col}" aria-label="${name}"><i></i><span>${name}</span></button>`).join('')}</div>
    </div>`);
  root.append(el);
  const grid = el.querySelector('.px-grid');
  for (let r = 0; r < R; r++) {
    grid.insertAdjacentHTML('beforeend', `<span class="px-n">${r + 1}</span>`);
    for (let c = 0; c < Cn; c++) grid.insertAdjacentHTML('beforeend', `<i class="cell" data-r="${r}" data-c="${c}"></i>`);
  }
  grid.style.gridTemplateColumns = `auto repeat(${Cn}, 1fr)`;
  const cellsEls = grid.querySelectorAll('.cell');

  const curRow = () => state.findIndex((row, r) => row.some((v, c) => !v && rows[r][c] !== '.'));
  const showRow = () => {
    const r = curRow();
    grid.querySelectorAll('.px-n').forEach((n, i) => n.classList.toggle('cur', i === r));
    if (r < 0) return;
    const runs = [];
    [...rows[r]].forEach(ch => { if (runs.length && runs[runs.length - 1][0] === ch) runs[runs.length - 1][1]++; else runs.push([ch, 1]); });
    el.querySelector('.px-rowlab').textContent = `Riga ${r + 1}:`;
    el.querySelector('.px-runs').innerHTML = runs.map(([ch, n]) => ch === '.'
      ? `<span class="run empty">${n}</span>` : `<span class="run" style="--pc:${pal[ch][0]}">${n}</span>`).join('');
  };
  const selectColor = k => {
    sel = k;
    el.querySelectorAll('.px-pal button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k));
  };

  const paint = cell => {
    if (!cell || !cell.classList.contains('cell') || finished) return;
    const r = +cell.dataset.r, c = +cell.dataset.c, exp = rows[r][c];
    if (state[r][c]) return;
    if (exp === sel) {
      state[r][c] = true; painted++;
      cell.style.background = pal[exp][0];
      cell.classList.add('on');
      if (painted % 3 === 0) Sound.play('tap');
      showRow();
      api.progress(painted / need);
      if (painted === need) win();
    } else {
      const k = r + ',' + c;
      cell.classList.remove('bad'); void cell.offsetWidth; cell.classList.add('bad');
      if (!wrongSet.has(k)) { wrongSet.add(k); mistakes++; Sound.play('ko'); }
    }
  };

  grid.addEventListener('pointerdown', e => { down = true; grid.setPointerCapture?.(e.pointerId); paint(e.target); });
  grid.addEventListener('pointermove', e => { if (down) paint(document.elementFromPoint(e.clientX, e.clientY)); });
  const up = () => { down = false; };
  grid.addEventListener('pointerup', up);
  grid.addEventListener('pointercancel', up);
  el.querySelectorAll('.px-pal button').forEach(b => { b.onclick = () => { selectColor(b.dataset.c); Sound.play('tap'); }; });

  function win() {
    finished = true;
    grid.classList.add('finished');
    Sound.play('ok'); api.cheer();
    el.querySelector('.px-help').innerHTML = `<b>È ${d.name.toLowerCase()}!</b>`;
    Voice.speak('È ' + d.name.toLowerCase() + '!');
    const ratio = mistakes <= 2 ? 1 : mistakes <= 6 ? .7 : .45;
    setTimeout(() => api.done(ratio, `Hai colorato <b>${d.name.toLowerCase()}</b> sbagliando ${mistakes} ${mistakes === 1 ? 'quadretto' : 'quadretti'}.`), 1600);
  }

  selectColor(sel);
  showRow();
  api.progress(0);
  if (Store.d.settings.read) Voice.speak('Scegli il colore e colora i quadretti, riga per riga.');
  return () => {};
};
