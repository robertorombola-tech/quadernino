/* pagina d'apertura: il quaderno entra, la stellina salta, poi il logo animato di rombie.
   Stessa animazione della firma delle app sorelle (RomboStory, RomboFood…). Un tocco la salta. */
(function () {
  var a = document.getElementById('avvio'), $ = function (id) { return document.getElementById(id); };
  if (!a) return;
  var pTop = $('rbTop'), pTri = $('rbTri'), pDot = $('rbDot'), mark = $('rbMark'), slit = $('rbSlit'), word = $('rbWord'), clipRect = $('rbClipRect');
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, x, y) { return clamp((t - x) / (y - x)); }
  function outCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function outExpo(x) { return x === 1 ? 1 : 1 - Math.pow(2, -10 * x); }
  function inOut(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function outBack(x, s) { var c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }
  function outBounce(x) { var n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; }
  function lerp(x, y, k) { return x + (y - x) * k; }
  function tf(el, dx, dy, rot, sc, c) { el.setAttribute('transform', 'translate(' + dx.toFixed(2) + ',' + dy.toFixed(2) + ') rotate(' + rot.toFixed(2) + ' ' + c[0] + ' ' + c[1] + ') translate(' + c[0] + ',' + c[1] + ') scale(' + sc.toFixed(4) + ') translate(' + (-c[0]) + ',' + (-c[1]) + ')'); }
  var cTop = [70, 62], cTri = [52, 136], cDot = [119, 145], cMark = [70, 95];
  function render(t) {
    var p = seg(t, 0, 820), ka = outBack(p, 1.4);
    tf(pTop, lerp(46, 0, ka), lerp(-150, 0, ka), lerp(-38, 0, ka), lerp(.7, 1, outCubic(p)), cTop); pTop.style.opacity = clamp(p * 4);
    var b = seg(t, 260, 1060), kb = outBack(b, 1.6);
    tf(pTri, lerp(-150, 0, kb), lerp(40, 0, kb), lerp(70, 0, kb), lerp(.6, 1, outCubic(b)), cTri); pTri.style.opacity = clamp(b * 4);
    var c = seg(t, 820, 1500);
    tf(pDot, 0, lerp(-170, 0, outBounce(c)), 0, c > 0 ? lerp(.5, 1, outCubic(seg(t, 820, 1050))) : .5, cDot); pDot.style.opacity = c > 0 ? 1 : 0;
    var k = seg(t, 1040, 1300); tf(mark, 0, 0, 0, 1 - Math.sin(k * Math.PI) * .045, cMark);
    var half = 86 * outExpo(seg(t, 1350, 1750)) * (1 - inOut(seg(t, 2950, 3400)));
    slit.setAttribute('y1', (95 - half).toFixed(2)); slit.setAttribute('y2', (95 + half).toFixed(2)); slit.style.opacity = half > .5 ? 1 : 0;
    var w = seg(t, 1720, 2950), kw = outExpo(w);
    word.setAttribute('transform', 'translate(' + lerp(-470, 0, kw).toFixed(2) + ',0) skewX(' + lerp(-5, 0, outCubic(w)).toFixed(2) + ')');
    clipRect.setAttribute('x', (inOut(seg(t, 2950, 3400)) > .6 ? lerp(166, -400, seg(t, 3200, 3300)) : 166).toFixed(2));
    word.style.opacity = w > 0 ? 1 : 0;
  }
  // il quaderno arriva ruotando e la stellina fa un saltello
  var logo = $('avvioLogo'), stella = $('avStella'), nome = a.querySelector('.avvio-nome'), t0 = performance.now();
  (function entra(now) {
    if (!a) return;
    var t = now - t0, l = outBack(seg(t, 0, 700), 1.3), n = outCubic(seg(t, 150, 750)), s = seg(t, 650, 1250);
    logo.style.opacity = clamp(seg(t, 0, 300));
    logo.style.transform = 'scale(' + lerp(.6, 1, l).toFixed(3) + ') rotate(' + lerp(-14, 0, l).toFixed(2) + 'deg)';
    stella.setAttribute('transform', 'translate(245 322) scale(' + (1 + Math.sin(s * Math.PI) * .35).toFixed(3) + ') rotate(' + (s * 72).toFixed(1) + ') translate(-245 -322)');
    nome.style.opacity = n; nome.style.transform = 'translateY(' + lerp(8, 0, n).toFixed(2) + 'px)';
    if (t < 1300) requestAnimationFrame(entra);
  })(t0);
  var D = 3600, inizio = 0, ridotto = false;
  try { ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function frame(now) { if (!a) return; var t = now - inizio; render(Math.min(t, D)); if (t < D) requestAnimationFrame(frame); else setTimeout(via, 300); }
  function via() { if (!a) return; var el = a; a = null; el.classList.add('via'); setTimeout(function () { el.remove(); }, 400); }
  function parti() { if (!a) return; if (ridotto) { render(D); setTimeout(via, 1500); return; } inizio = performance.now(); requestAnimationFrame(frame); }
  var pronto = Promise.resolve(); try { pronto = document.fonts.load('800 100px "Plus Jakarta Sans"'); } catch (e) {}
  Promise.race([pronto, new Promise(function (r) { setTimeout(r, 600); })]).then(parti);
  setTimeout(via, 6000);
  a.addEventListener('pointerdown', via);
  if (/[?&](foto|nosplash)\b/.test(location.search)) via();   // schermate per lo store e prove: niente apertura
})();
