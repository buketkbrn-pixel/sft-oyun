/* 🌟 SÜPER MACERA — "S.F.T HISTORY" sinematik hikâye modu (macera.js)
   Köydeki / şehirdeki 🌟 ışınlanma noktasından başlar (V) → çöl.
   1) Çöldeki taş: karakter çölde gezer, parlayan taşı bulur; Gölge taşı elinden kapar.
   2) Yuva (biz yokken): Gölge taşı tapınaktaki yuvaya takar, yer yarılır, dev canavar çıkar.
   3) Pusu: yürürken canavar bizi bulur; sinematik dövüş; karakter bir anda taramalıyı çıkarıp bitirir.
      Canavar spor saçar → "S.F.T HISTORY" reklam kartı → kontrol bize geçer.
   4) Bozulma: karakter S.F.T boyutları arasında kayar; sporlar dev ağaca sarılır, ağaç peşimize düşer.
      4 boyutta dövüş (Neon, Ters, Gri, Kızıl); bazı boyutlarda Neon Koşucu, Gri Şövalye, Kızıl Büyücü yardım eder.
   5) Çarpık boyut: boyut karışımı dostlar; 6 yardım görevi; uzun zaman geçer.
   6) Spor taşa bulaşır → devasalar ötesi canavar; minik canavarlar doğurur, bizi savaş alanına ışınlar, dostlar gelir.
      Kızıl Büyücü orijinalleri çağırır: insanlar, canavarlar, İskelet Kral, uzaylılar; 200 m Meta iner. Büyük savaş.
      Yenilmeye başlayınca Meta bizi avucuna alıp canavarın göğsündeki açıklıktan içeri fırlatır.
   7) İçeride: bekçilerle dövüş, taşı zorlayarak sök → final.
   Arkada gerilim müziği (WebAudio ile anlık üretilir, dosya yok). Ara sahneler Space / Enter / ⏭ ile geçilir.
   İnsanlara hiçbir saldırı yok: düşmanlar yalnızca canavarlar ve spor yaratıkları; dost insanlar yere düşer, kalkar. */
(function (G) {
'use strict';
if (!G || !G.THREE || window.__mac) return;
const THREE = G.THREE, V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2;
const $ = id => document.getElementById(id);
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const adT = s => { try { return G.adT ? G.adT(s) : s; } catch (e) { return s; } };
const snd = (n, o) => { try { G.play(n, o); } catch (e) {} };
const DX = () => G.AREAS.desert.cx, DZ = () => G.AREAS.desert.cz;
const TV = Array.from({ length: 12 }, () => new V3());
const INS = { on: false, c: null };   // 🫀 canavarın içi (gökyüzündeki ayrı zemin)
function gnd(x, z) { if (INS.on && INS.c && Math.hypot(x - INS.c.x, z - INS.c.z) < 46) return FL; let y = 0; try { y = G.groundAt(x, z, -1e9); } catch (e) {} return isFinite(y) ? y : 0; }
const W = (x, z, y) => new V3(DX() + x, y == null ? gnd(DX() + x, DZ() + z) : y, DZ() + z);
const ang = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const wrapA = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
const MS = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75 }, o || {}));
const MB = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
const ADD = (c, o) => MB(c, Object.assign({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }, o || {}));
function mk(geo, mat, x, y, z, par) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (par) par.add(m); return m; }
let _glowT = null;
function glowTex() { if (_glowT) return _glowT; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); _glowT = new THREE.CanvasTexture(c); return _glowT; }
function glow(color, size, par, op) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: op == null ? 1 : op })); s.scale.set(size, size, 1); if (par) par.add(s); return s; }
function noShadow(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); return o; }

/* =========================================================================================
   🎬 arayüz: sinema bantları, alt yazı, başlık kartı, hedef, boss barı, görev listesi, QTE, menü
   ========================================================================================= */
document.head.insertAdjacentHTML('beforeend', `<style id="macCss">
#macUI{position:fixed;inset:0;pointer-events:none;z-index:70;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}
#macUI .bar{position:absolute;left:0;right:0;height:0;background:#000;transition:height .8s cubic-bezier(.2,.7,.2,1);z-index:3}
#macUI .bar.t{top:0}#macUI .bar.b{bottom:0}
body.macCine #macUI .bar{height:11vh}
body.macCine > *:not(canvas):not(#macUI):not(#fade):not(#pause):not(#loadScr):not(script):not(style){display:none!important}
#macCap{position:absolute;left:50%;bottom:calc(11vh + 14px);transform:translateX(-50%);color:#fff;font-size:clamp(15px,2.3vw,25px);font-weight:600;letter-spacing:.02em;text-shadow:0 2px 8px #000,0 0 2px #000;opacity:0;transition:opacity .45s;text-align:center;max-width:84vw;z-index:4}
#macTitle{position:absolute;left:0;right:0;top:38%;text-align:center;color:#fff;opacity:0;transition:opacity 1s;z-index:5;text-shadow:0 4px 18px #000}
#macTitle .k{font-size:clamp(13px,1.8vw,18px);letter-spacing:.5em;color:#ffd98a;font-weight:700}
#macTitle .t{font-size:clamp(28px,6vw,66px);font-weight:900;letter-spacing:.06em;margin-top:6px}
#macSft{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;z-index:6;background:radial-gradient(ellipse at center,rgba(0,0,0,.35),rgba(0,0,0,.85))}
#macSft.on{display:flex;animation:macIn .6s ease both}
#macSft .s{font-size:clamp(64px,16vw,190px);font-weight:900;letter-spacing:.12em;background:linear-gradient(180deg,#ffffff 0%,#cfd6e6 42%,#7d8799 55%,#f1f4fa 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 24px rgba(120,255,140,.45));animation:macZoom 5.2s ease-out both;position:relative}
#macSft .h{font-size:clamp(22px,5vw,58px);font-weight:900;letter-spacing:.7em;color:#ff3b3b;text-shadow:0 0 24px rgba(255,40,40,.8);margin-top:-.15em;padding-left:.7em;animation:macSlide 1.2s .9s cubic-bezier(.2,.8,.2,1) both}
#macSft .sub{margin-top:18px;color:#cfe;letter-spacing:.35em;font-size:clamp(11px,1.6vw,16px);opacity:.85;animation:macIn 1s 1.8s both}
#macSft .fl{position:absolute;top:0;bottom:0;width:30%;left:-40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-20deg);animation:macFlare 2.4s 1.2s ease-in-out both}
@keyframes macIn{from{opacity:0}to{opacity:1}}
@keyframes macZoom{from{transform:scale(1.25);opacity:0;letter-spacing:.5em}to{transform:scale(1);opacity:1;letter-spacing:.12em}}
@keyframes macSlide{from{transform:translateX(60px);opacity:0}to{transform:none;opacity:1}}
@keyframes macFlare{from{left:-40%}to{left:120%}}
#macSkip{position:absolute;right:14px;bottom:calc(11vh + 12px);pointer-events:auto;display:none;background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:18px;padding:7px 14px;font-size:14px;z-index:7;cursor:pointer}
body.macCine #macSkip{display:block}
#macObj{position:absolute;top:62px;left:50%;transform:translateX(-50%);background:rgba(10,12,22,.66);color:#ffe9a8;padding:6px 16px;border-radius:16px;font-size:15px;font-weight:600;display:none;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis;border:1px solid rgba(255,220,140,.25)}
#macBoss{position:absolute;top:98px;left:50%;transform:translateX(-50%);width:min(540px,74vw);display:none}
#macBoss .nm{color:#fff;text-align:center;font-weight:800;font-size:14px;text-shadow:0 1px 4px #000;margin-bottom:3px}
#macBoss .tr{height:11px;background:rgba(0,0,0,.6);border-radius:7px;overflow:hidden;border:1px solid rgba(255,255,255,.25)}
#macBoss .fl{height:100%;width:100%;background:linear-gradient(90deg,#b4ff6a,#2ecc71);transition:width .15s}
#macQ{position:absolute;top:140px;left:12px;background:rgba(10,12,22,.62);color:#fff;padding:9px 13px;border-radius:13px;font-size:13px;display:none;max-width:280px;line-height:1.55;border:1px solid rgba(180,140,255,.3)}
#macQ b{color:#ffd98a}#macQ .ok{color:#7dff9a;text-decoration:line-through;opacity:.75}
#macQTE{position:absolute;left:50%;bottom:16vh;transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:10px;pointer-events:auto;z-index:8}
#macQTE.on{display:flex}
#macQTE .tr{width:min(420px,70vw);height:18px;background:rgba(0,0,0,.6);border:2px solid #7df9ff;border-radius:10px;overflow:hidden}
#macQTE .fl{height:100%;width:0;background:linear-gradient(90deg,#39f3ff,#ffffff)}
#macQTE button{font-size:22px;font-weight:900;padding:14px 34px;border-radius:40px;border:0;background:linear-gradient(180deg,#7df9ff,#1aa6c9);color:#032;box-shadow:0 0 24px rgba(125,249,255,.7);cursor:pointer}
#macQTE .hint{color:#fff;font-weight:700;text-shadow:0 2px 6px #000}
#macMenu{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;pointer-events:auto;background:linear-gradient(180deg,rgba(18,14,34,.96),rgba(8,8,16,.96));border:1px solid rgba(255,217,138,.45);border-radius:18px;padding:18px 20px;color:#fff;min-width:min(340px,88vw);text-align:center;z-index:9;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#macMenu h3{margin:2px 0 4px;font-size:22px;color:#ffd98a}#macMenu p{margin:0 0 12px;font-size:13px;opacity:.8}
#macMenu button{display:block;width:100%;margin:7px 0;padding:11px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-size:15px;font-weight:700;cursor:pointer}
#macMenu button.p{background:linear-gradient(180deg,#ffcf5a,#e08a1a);color:#2a1400;border:0}
#macGl{position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(0deg,rgba(255,0,90,.16) 0 2px,transparent 2px 5px),repeating-linear-gradient(90deg,rgba(0,255,255,.07) 0 1px,transparent 1px 7px);mix-blend-mode:screen;z-index:2}
#macFl{position:absolute;inset:0;background:#fff;opacity:0;z-index:2}
#macBk{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .7s;z-index:2}
#macToast{position:absolute;top:30%;left:50%;transform:translateX(-50%);color:#fff;font-weight:800;font-size:clamp(16px,2.6vw,26px);text-shadow:0 2px 10px #000;opacity:0;transition:opacity .4s;text-align:center;z-index:4}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="macUI"><div class="bar t"></div><div class="bar b"></div><div id="macBk"></div><div id="macFl"></div><div id="macGl"></div>
<div id="macTitle"><div class="k"></div><div class="t"></div></div><div id="macCap"></div><div id="macToast"></div>
<div id="macSft"><div class="fl"></div><div class="s">S.F.T</div><div class="h">HISTORY</div><div class="sub"></div></div>
<button id="macSkip">⏭ ${adT('Geç')}</button><div id="macObj"></div><div id="macBoss"><div class="nm"></div><div class="tr"><div class="fl"></div></div></div><div id="macQ"></div>
<div id="macQTE"><div class="hint"></div><div class="tr"><div class="fl"></div></div><button>💪 ${adT('ÇEK!')}</button></div>
<div id="macMenu"></div></div>`);
const UI = { capT: 0, toastT: 0, titleT: 0, fl: 0, gl: 0 };
function cap(t, d) { const e = $('macCap'); e.textContent = t ? adT(t) : ''; e.style.opacity = t ? 1 : 0; UI.capT = t ? (d || 3) : 0; }
function toast(t, d) { const e = $('macToast'); e.textContent = adT(t); e.style.opacity = 1; UI.toastT = d || 2.2; }
function title(k, t, d) { const e = $('macTitle'); e.querySelector('.k').textContent = adT(k || ''); e.querySelector('.t').textContent = adT(t || ''); e.style.opacity = 1; UI.titleT = d || 3; }
function sftCard(sub, on) { const e = $('macSft'); if (on === false) { e.classList.remove('on'); return; } e.querySelector('.sub').textContent = adT(sub || ''); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function flash(k) { UI.fl = Math.max(UI.fl, k == null ? 1 : k); }
function black(on) { $('macBk').style.opacity = on ? 1 : 0; }
function obj(t) { const e = $('macObj'); if (!t) { e.style.display = 'none'; return; } e.textContent = adT(t); e.style.display = 'block'; }
function boss(name, k) { const e = $('macBoss'); if (name == null) { e.style.display = 'none'; return; } e.style.display = 'block'; e.querySelector('.nm').textContent = adT(name); e.querySelector('.fl').style.width = (clamp(k, 0, 1) * 100).toFixed(1) + '%'; }
function uiTick(dt) {
  if (UI.capT > 0 && (UI.capT -= dt) <= 0) $('macCap').style.opacity = 0;
  if (UI.toastT > 0 && (UI.toastT -= dt) <= 0) $('macToast').style.opacity = 0;
  if (UI.titleT > 0 && (UI.titleT -= dt) <= 0) $('macTitle').style.opacity = 0;
  UI.fl = Math.max(0, UI.fl - dt * 1.6); $('macFl').style.opacity = UI.fl.toFixed(3);
  $('macGl').style.opacity = clamp(UI.gl, 0, 1).toFixed(3);
}

/* =========================================================================================
   🎻 gerilim müziği: drone + pad + ostinato + davul + "BRAAM" vuruşları (WebAudio ile anlık üretilir)
   ========================================================================================= */
const MU = { ctx: null, out: null, mood: 'off', cfg: null, nt: 0, st: 0, iv: null, osc: [], pad: [], chR: 0, want: null };
const MOODS = {
  calm:   { bpm: 72,  dr: .30, pad: .18, pul: 0,   kick: 0,  hat: 0,   sn: 0,  hb: 0 },
  myst:   { bpm: 84,  dr: .38, pad: .24, pul: .12, kick: 0,  hat: 0,   sn: 0,  hb: .45 },
  tense:  { bpm: 100, dr: .42, pad: .24, pul: .24, kick: .45, hat: .1, sn: 0,  hb: .8 },
  action: { bpm: 132, dr: .38, pad: .18, pul: .28, kick: .85, hat: .3, sn: .55, hb: 0, oct: 1 },
  epic:   { bpm: 120, dr: .44, pad: .32, pul: .28, kick: 1,  hat: .3,  sn: .7, hb: 0, oct: 1, brass: 1 },
  sad:    { bpm: 66,  dr: .22, pad: .28, pul: .07, kick: 0,  hat: 0,   sn: 0,  hb: 0 },
  wonder: { bpm: 92,  dr: .18, pad: .26, pul: .16, kick: .2, hat: .14, sn: 0,  hb: 0, oct: 1, maj: 1 },
};
const CHM = [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -4, 0, 3], [-5, -1, 2, 7]], CHJ = [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 0, 4, 7], [7, 11, 14, 19]];
function muInit() {
  if (MU.ctx) return true; const AU = G.AU; if (!AU || !AU.ctx || !AU.out || AU.ctx.state !== 'running') return false;
  try {
    const c = MU.ctx = AU.ctx; MU.out = c.createGain(); MU.out.gain.value = 0; MU.out.connect(AU.out);
    MU.drF = c.createBiquadFilter(); MU.drF.type = 'lowpass'; MU.drF.frequency.value = 240; MU.drF.Q.value = 4; MU.drG = c.createGain(); MU.drG.gain.value = 0; MU.drF.connect(MU.drG); MU.drG.connect(MU.out);
    for (const [f, d] of [[36.71, -7], [36.71, 8], [55.0, 0], [73.42, 4]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(MU.drF); o.start(); MU.osc.push(o); }
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .06; lg.gain.value = 140; lfo.connect(lg); lg.connect(MU.drF.frequency); lfo.start(); MU.osc.push(lfo);
    MU.padF = c.createBiquadFilter(); MU.padF.type = 'lowpass'; MU.padF.frequency.value = 760; MU.padG = c.createGain(); MU.padG.gain.value = 0; MU.padF.connect(MU.padG); MU.padG.connect(MU.out);
    for (let i = 0; i < 4; i++) { const a = c.createOscillator(), b = c.createOscillator(); a.type = b.type = 'sawtooth'; b.detune.value = 11; a.detune.value = -6; a.frequency.value = b.frequency.value = 146.83; a.connect(MU.padF); b.connect(MU.padF); a.start(); b.start(); MU.pad.push([a, b]); MU.osc.push(a, b); }
    MU.iv = setInterval(muSched, 40); return true;
  } catch (e) { MU.ctx = null; return false; }
}
function mood(m) {
  MU.want = m; if (!muInit()) return; MU.mood = m; const c = MU.ctx, t = c.currentTime, M = MOODS[m]; if (M) MU.cfg = M;
  MU.out.gain.setTargetAtTime(m === 'off' ? 0 : .62, t, m === 'off' ? .9 : .6);
  if (M) { MU.drG.gain.setTargetAtTime(M.dr * .3, t, 1.2); MU.padG.gain.setTargetAtTime(M.pad * .1, t, 1.4); }
}
function muKill() { mood('off'); const M = MU; setTimeout(() => { if (MU.mood !== 'off' || !M.ctx) return; try { clearInterval(M.iv); for (const o of M.osc) { try { o.stop(); } catch (e) {} } M.out.disconnect(); } catch (e) {} MU.ctx = null; MU.osc = []; MU.pad = []; MU.iv = null; }, 3500); }
function muSched() {
  const c = MU.ctx, M = MU.cfg; if (!c || !M || MU.mood === 'off' || c.state !== 'running') return;
  const sp = 60 / M.bpm / 4; if (MU.nt < c.currentTime) MU.nt = c.currentTime + .05;
  while (MU.nt < c.currentTime + .2) { muStep(MU.st, MU.nt, M, sp); MU.nt += sp; MU.st++; }
}
function muStep(s, t, M, sp) {
  const i = s % 16, bar = Math.floor(s / 16);
  if (i === 0 && bar % 2 === 0) { const C = (M.maj ? CHJ : CHM)[Math.floor(bar / 2) % 4]; MU.chR = C[0]; MU.pad.forEach((p, k) => { const f = 146.83 * Math.pow(2, C[k] / 12); for (const o of p) o.frequency.setTargetAtTime(f, t, .35); }); }
  if (M.pul && (M.oct || i % 2 === 0)) { const seq = M.maj ? [0, 7, 12, 7, 4, 7, 12, 16, 0, 7, 12, 7, 4, 9, 12, 14] : [0, 0, 12, 0, 3, 0, 12, 0, 1, 0, 12, 3, 0, 0, 7, 0]; pluck(73.42 * Math.pow(2, (seq[i] + MU.chR) / 12), t, sp * .9, M.pul * (i % 4 === 0 ? 1 : .55)); }
  if (M.kick && (i === 0 || i === 8 || (M.oct && (i === 6 || i === 11)))) kick(t, M.kick);
  if (M.hb && (i === 0 || i === 3)) kick(t, M.hb * (i ? .55 : .8), 46);
  if (M.hat && i % 2 === 1) hat(t, M.hat * (i % 4 === 3 ? 1 : .6));
  if (M.sn && (i === 4 || i === 12)) snare(t, M.sn);
  if (M.brass && i === 0 && bar % 4 === 0) braam(t, .32);
}
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); }
function pluck(f, t, d, v) { const c = MU.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f * 9, t); fl.frequency.exponentialRampToValueAtTime(f * 1.5, t + d); fl.Q.value = 6; env(g, t, .004, .16 * v, d); o.connect(fl); fl.connect(g); g.connect(MU.out); o.start(t); o.stop(t + d + .05); }
function kick(t, v, f0) { const c = MU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(f0 || 42, t + .14); env(g, t, .003, .9 * v, .32); o.connect(g); g.connect(MU.out); o.start(t); o.stop(t + .4); }
function noiseSrc() { const c = MU.ctx, n = c.createBufferSource(); n.buffer = G.AU.noise; return n; }
function hat(t, v) { const c = MU.ctx, n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'highpass'; f.frequency.value = 7200; env(g, t, .002, .13 * v, .05); n.connect(f); f.connect(g); g.connect(MU.out); n.start(t, Math.random()); n.stop(t + .08); }
function snare(t, v) { const c = MU.ctx, n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .8; env(g, t, .002, .42 * v, .17); n.connect(f); f.connect(g); g.connect(MU.out); n.start(t, Math.random()); n.stop(t + .25); const o = c.createOscillator(), g2 = c.createGain(); o.frequency.value = 190; env(g2, t, .002, .3 * v, .09); o.connect(g2); g2.connect(MU.out); o.start(t); o.stop(t + .15); }
function braam(t, v) {   // 🎺 sinematik "BRAAM"
  const c = MU.ctx; if (!c) return; t = t || c.currentTime; v = v == null ? .6 : v; const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.Q.value = 5; f.frequency.setValueAtTime(160, t); f.frequency.exponentialRampToValueAtTime(1700, t + .35); f.frequency.exponentialRampToValueAtTime(260, t + 3); env(g, t, .08, .34 * v, 3.2); f.connect(g); g.connect(MU.out);
  for (const [hz, dt] of [[36.71, 0], [36.71, 12], [55, -6], [73.42, 5], [87.31, -4]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + 3.5); }
  kick(t, v * 1.2, 34);
}
function riser(d, v) { const c = MU.ctx; if (!c) return; const t = c.currentTime, n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); n.loop = true; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(250, t); f.frequency.exponentialRampToValueAtTime(5200, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22 * (v || 1), t + d); g.gain.linearRampToValueAtTime(0, t + d + .08); n.connect(f); f.connect(g); g.connect(MU.out); n.start(t); n.stop(t + d + .1);
  const o = c.createOscillator(), g2 = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + d); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(.05 * (v || 1), t + d); g2.gain.linearRampToValueAtTime(0, t + d + .05); o.connect(g2); g2.connect(MU.out); o.start(t); o.stop(t + d + .1); }
const hitBoom = v => { if (MU.ctx) braam(0, v == null ? .8 : v); };

/* =========================================================================================
   ✨ efektler: parçacık sistemleri (spor, kıvılcım, büyü), şok halkaları, ışık sütunları
   ========================================================================================= */
function mkPS(n, size) {
  const P = { n, i: 0, pos: new Float32Array(n * 3), col: new Float32Array(n * 3), v: new Float32Array(n * 3), b: new Float32Array(n * 3), life: new Float32Array(n), max: new Float32Array(n), gr: new Float32Array(n), dr: new Float32Array(n), live: 0 };
  for (let i = 0; i < n; i++) P.pos[i * 3 + 1] = -1e5;
  const g = new THREE.BufferGeometry(); P.pa = new THREE.BufferAttribute(P.pos, 3); P.ca = new THREE.BufferAttribute(P.col, 3); g.setAttribute('position', P.pa); g.setAttribute('color', P.ca);
  P.pts = new THREE.Points(g, new THREE.PointsMaterial({ size, map: glowTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false, fog: false }));
  P.pts.frustumCulled = false; P.pts.renderOrder = 5; return P;
}
const PS = mkPS(2400, .55), PB = mkPS(900, 4.5);
function emit(P, x, y, z, vx, vy, vz, life, col, gr, dr) {
  const i = P.i; P.i = (P.i + 1) % P.n;
  P.pos[i * 3] = x; P.pos[i * 3 + 1] = y; P.pos[i * 3 + 2] = z; P.v[i * 3] = vx; P.v[i * 3 + 1] = vy; P.v[i * 3 + 2] = vz;
  P.b[i * 3] = ((col >> 16) & 255) / 255; P.b[i * 3 + 1] = ((col >> 8) & 255) / 255; P.b[i * 3 + 2] = (col & 255) / 255; P.life[i] = P.max[i] = life; P.gr[i] = gr || 0; P.dr[i] = dr == null ? .6 : dr; P.live = 2;
}
function psTick(P, dt) {
  if (!P.pts.parent) G.scene.add(P.pts); if (P.live <= 0) return; let any = false;
  for (let i = 0; i < P.n; i++) {
    if (P.life[i] <= 0) continue; any = true; const l = (P.life[i] -= dt), j = i * 3;
    if (l <= 0) { P.pos[j + 1] = -1e5; P.col[j] = P.col[j + 1] = P.col[j + 2] = 0; continue; }
    const k = Math.max(0, 1 - P.dr[i] * dt); P.v[j] *= k; P.v[j + 1] = P.v[j + 1] * k - P.gr[i] * dt; P.v[j + 2] *= k;
    P.pos[j] += P.v[j] * dt; P.pos[j + 1] += P.v[j + 1] * dt; P.pos[j + 2] += P.v[j + 2] * dt;
    const a = Math.min(1, l / P.max[i] * 1.6) * Math.min(1, (P.max[i] - l) * 6 + .2); P.col[j] = P.b[j] * a; P.col[j + 1] = P.b[j + 1] * a; P.col[j + 2] = P.b[j + 2] * a;
  }
  if (!any) P.live--; P.pa.needsUpdate = true; P.ca.needsUpdate = true;
}
const SPC = [0x9dff4a, 0x6dff7a, 0xd4ff5a, 0x4affb0];
function spores(x, y, z, n, spread, up, big) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random() * spread; if (big) emit(PB, x + Math.cos(a) * r, y + Math.random() * spread * .3, z + Math.sin(a) * r, Math.cos(a) * rnd(2, 9), rnd(.5, 1) * up, Math.sin(a) * rnd(2, 9), rnd(3, 6), pick(SPC), -.4, .35); else emit(PS, x + Math.cos(a) * r, y + Math.random() * .6, z + Math.sin(a) * r, Math.cos(a) * rnd(.3, 2.2), rnd(.4, 1) * up, Math.sin(a) * rnd(.3, 2.2), rnd(1.6, 3.6), pick(SPC), -.15, .5); } }
function sparks(p, n, col, sp) { for (let i = 0; i < n; i++) emit(PS, p.x, p.y, p.z, rnd(-1, 1) * (sp || 6), rnd(0, 1) * (sp || 6), rnd(-1, 1) * (sp || 6), rnd(.25, .6), col || 0xffd27a, 9, 1.5); }
function dust(x, y, z, n, s, col) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; try { G.spawnDust(x + Math.cos(a) * s * .3, y, z + Math.sin(a) * s * .3, s * .3, 1.5 + s * .2, Math.cos(a) * s * 1.6, Math.sin(a) * s * 1.6, col || 0xd9b98a); } catch (e) { return; } } }
const RINGS = [];
function ring(p, r0, r1, col, d, y) { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48).rotateX(-PI / 2), ADD(col || 0xffffff, { opacity: .9, side: THREE.DoubleSide })); m.position.set(p.x, (y != null ? y : p.y) + .15, p.z); m.renderOrder = 4; G.scene.add(m); RINGS.push({ m, t: 0, d: d || .7, r0, r1 }); }
function ringTick(dt) { for (let i = RINGS.length - 1; i >= 0; i--) { const R = RINGS[i]; R.t += dt; const k = R.t / R.d; if (k >= 1) { G.scene.remove(R.m); R.m.geometry.dispose(); R.m.material.dispose(); RINGS.splice(i, 1); continue; } const s = lerp(R.r0, R.r1, ss(k)); R.m.scale.set(s, 1, s); R.m.material.opacity = .9 * (1 - k); } }
function beamMesh(col, r, h, op) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16, 1, true).translate(0, h / 2, 0), ADD(col, { opacity: op == null ? .35 : op, side: THREE.DoubleSide })); m.renderOrder = 3; return m; }
function line(a, b, col, w, life) { const d = TV[0].subVectors(b, a), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 6, 1, true).translate(0, .5, 0).rotateX(PI / 2), ADD(col, { opacity: .95 })); m.position.copy(a); m.scale.set(1, 1, L); m.lookAt(b); G.scene.add(m); LINES.push({ m, t: life || .12, l: life || .12 }); return m; }
const LINES = [];
function lineTick(dt) { for (let i = LINES.length - 1; i >= 0; i--) { const L = LINES[i]; L.t -= dt; L.m.material.opacity = Math.max(0, L.t / L.l); if (L.t <= 0) { G.scene.remove(L.m); L.m.geometry.dispose(); L.m.material.dispose(); LINES.splice(i, 1); } } }
function tracer(a, b) { try { G.spawnTracer(a.clone(), b.clone()); } catch (e) { line(a, b, 0xffe08a, .03, .06); } }

/* 🌀 boyutlar: tuval filtresi + sis rengi + boyuta özel yüzen şekiller */
const DIMS = [
  { id: 'col', n: 'Çöl', f: '' },
  { id: 'neon', n: 'Neon Boyut', f: 'hue-rotate(255deg) saturate(2.3) contrast(1.18) brightness(1.06)', c: [0x00f0ff, 0xff2bd6, 0x8a5cff] },
  { id: 'ters', n: 'Ters Boyut', f: 'invert(1) hue-rotate(180deg) contrast(1.1)', c: [0xffffff, 0x222222, 0x88ffee] },
  { id: 'gri', n: 'Gri Boyut', f: 'grayscale(1) contrast(1.45) brightness(.95)', c: [0xdddddd, 0x555555, 0x999999] },
  { id: 'kizil', n: 'Kızıl Boyut', f: 'sepia(1) saturate(5.5) hue-rotate(-38deg) contrast(1.22) brightness(.86)', c: [0xff3b2f, 0xff9a2e, 0x7a0a0a] },
  { id: 'carpik', n: 'Çarpık Boyut', f: null, c: [0x7df9ff, 0xff6bd6, 0xffe14a, 0x9dff6a] },
];
const DM = { cur: 0, glitch: 0, gT: 0, hue: 0, props: {}, shift: 0 };
function canvasEl() { return G.renderer && G.renderer.domElement; }
function dimFilter() {
  const c = canvasEl(); if (!c) return; let f = DIMS[DM.cur].f;
  if (DIMS[DM.cur].id === 'carpik') f = `hue-rotate(${DM.hue.toFixed(0)}deg) saturate(1.75) contrast(1.12)`;
  if (DM.glitch > 0 && Math.random() < .55) f = (pick(DIMS.slice(1, 5)).f || '') + (Math.random() < .3 ? ' blur(1px)' : '');
  c.style.filter = f || ''; c.style.transform = DM.glitch > 0 && Math.random() < .35 ? `translate(${rnd(-9, 9).toFixed(1)}px,${rnd(-4, 4).toFixed(1)}px) skewX(${rnd(-3, 3).toFixed(1)}deg)` : '';
}
function dimProps(i, on) {
  const D = DIMS[i]; if (!D.c) return; let g = DM.props[i];
  if (!g && on) {
    g = DM.props[i] = new THREE.Group(); const cx = DX(), cz = DZ();
    const geos = [new THREE.OctahedronGeometry(1, 0), new THREE.TorusGeometry(1, .12, 6, 24), new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.TetrahedronGeometry(1.2, 0), new THREE.IcosahedronGeometry(1, 0)];
    for (let k = 0; k < (i === 5 ? 46 : 30); k++) { const a = Math.random() * TAU, r = rnd(25, 190), s = rnd(1.5, i === 5 ? 9 : 6); const m = mk(pick(geos), MB(pick(D.c), { wireframe: Math.random() < .5, transparent: true, opacity: .85, fog: false }), cx + Math.cos(a) * r, rnd(6, 60), cz + Math.sin(a) * r, g); m.scale.setScalar(s); m.userData.sp = rnd(-.8, .8); m.userData.y0 = m.position.y; m.userData.ph = Math.random() * TAU; }
    if (i === 5) for (let k = 0; k < 9; k++) {   // 🏝️ yüzen adalar
      const a = Math.random() * TAU, r = rnd(60, 170), isl = new THREE.Group(); isl.position.set(cx + Math.cos(a) * r, rnd(30, 75), cz + Math.sin(a) * r);
      mk(new THREE.ConeGeometry(rnd(7, 13), rnd(9, 16), 7).rotateX(PI), MS(0x5a4a6a, { flatShading: true }), 0, -6, 0, isl); mk(new THREE.CylinderGeometry(rnd(7, 13), rnd(7, 13), 1.4, 7), MS(pick([0x7dff9a, 0xff8ad6, 0x7df9ff, 0xffe14a]), { flatShading: true }), 0, .5, 0, isl);
      isl.userData.sp = rnd(-.1, .1); isl.userData.y0 = isl.position.y; isl.userData.ph = Math.random() * TAU; g.add(isl);
    }
    noShadow(g);
  }
  if (g) { if (on && !g.parent) G.scene.add(g); if (!on && g.parent) G.scene.remove(g); }
}
function dimSet(i) { const was = DM.cur; DM.cur = i; for (const k in DM.props) dimProps(+k, +k === i); dimProps(i, true); dimFilter(); if (was !== i) { snd('zap', { gain: .7 }); flash(.35); } }
function dimTick(dt) {
  if (DIMS[DM.cur].id === 'carpik') DM.hue = (DM.hue + dt * 22 * (DM.hueK || 1)) % 360;
  if (DM.glitch > 0) { DM.glitch -= dt; UI.gl = .5 + Math.random() * .5; if (Math.random() < dt * 6) snd('zap', { gain: .25 }); } else UI.gl = Math.max(0, UI.gl - dt * 2);
  DM.gT -= dt; if (DM.gT <= 0 || DM.glitch > 0) { DM.gT = .12; dimFilter(); }
  const g = DM.props[DM.cur]; if (g && g.parent) for (const m of g.children) { m.rotation.y += m.userData.sp * dt; m.rotation.x += m.userData.sp * dt * .5; m.position.y = m.userData.y0 + Math.sin(G.elapsed * .6 + m.userData.ph) * 2; }
}
function dimReset() { DM.glitch = 0; DM.cur = 0; for (const k in DM.props) dimProps(+k, false); const c = canvasEl(); if (c) { c.style.filter = ''; c.style.transform = ''; } UI.gl = 0; }

/* =========================================================================================
   🧍 oyuncular: çöp adamlar (Gölge, dostlar, insanlar, iskeletler, uzaylılar), taş, tapınak
   ========================================================================================= */
const ACT = [];
function wrapRig(r, opt) {
  opt = opt || {}; const g = new THREE.Group(); g.add(r.stick); if (!opt.shadow) noShadow(r.stick); G.scene.add(g); if (opt.s) g.scale.setScalar(opt.s);
  const A = { r, g, pos: g.position, h: 0, spd: 0, run: false, gun: false, rifle: false, arms: null, down: false, air: false, vy: 0, punchT: -1, side: 1, kickT: 0, s: opt.s || 1, extra: [] };
  ACT.push(A); return A;
}
function stick(body, head, opt) { return wrapRig(G.createStickman(body, head == null ? 0xf4f4f4 : head), opt); }
function actTick(A, dt) {
  if (!A.g.parent) return; A.g.rotation.y = A.h;
  if (A.punchT >= 0) { A.punchT += dt; A.r.punch = { t: A.punchT, side: A.side }; if (A.punchT > .34) { A.punchT = -1; A.r.punch = null; } } else A.r.punch = null;
  if (A.kickT > 0) A.kickT = Math.max(0, A.kickT - dt); A.r.kickT = A.kickT;
  try { G.animateStick(A.r, dt, { speed: A.spd, running: A.run, airborne: A.air, vy: A.vy, down: A.down, gun: A.gun, rifle: A.rifle, aimPitch: A.aim || 0, arms: A.arms }); } catch (e) {}
  if (A.post) A.post(A, dt);
}
function actPunch(A) { if (A.punchT < 0) { A.punchT = 0; A.side = -A.side; } }
function actDel(A) { if (A.g.parent) A.g.parent.remove(A.g); const i = ACT.indexOf(A); if (i >= 0) ACT.splice(i, 1); try { const k = G.STK.indexOf(A.r); if (k >= 0) G.STK.splice(k, 1); } catch (e) {} }
function walkTo(A, x, z, spd, dt, stop) { const dx = x - A.pos.x, dz = z - A.pos.z, d = Math.hypot(dx, dz); if (d < (stop || .15)) { A.spd = 0; A.run = false; return true; } const v = Math.min(spd, d / dt); A.pos.x += dx / d * v * dt; A.pos.z += dz / d * v * dt; A.h = Math.atan2(dx, dz); A.spd = spd; A.run = spd > 4.2; A.pos.y = gnd(A.pos.x, A.pos.z); return false; }
function handOf(A, out) { return A.r.armR.el.localToWorld(out.set(0, -.36, .02)); }
// aksesuarlar
function hat(A, kind, col) {
  const L = A.r.look, H = A.r.head;
  if (kind === 'hood') { const m = mk(new THREE.ConeGeometry(.27, .62, 12, 1, true), MS(0x14080c, { side: THREE.DoubleSide, roughness: 1 }), 0, .4, -.03, L); m.rotation.x = -.18; for (const x of [-.06, .06]) mk(new THREE.SphereGeometry(.03, 8, 6), MB(0xff2020, { toneMapped: false }), x, .03, .155, H); }
  else if (kind === 'wizard') { mk(new THREE.ConeGeometry(.26, .75, 14), MS(col || 0x7a1010), 0, .62, 0, L).rotation.z = .12; mk(new THREE.CylinderGeometry(.36, .36, .03, 20), MS(col || 0x7a1010), 0, .27, 0, L); mk(new THREE.ConeGeometry(.12, .34, 10), MS(0xf2f2f2), 0, .07, .13, L).rotation.x = PI + .25; }
  else if (kind === 'cube') { const m = mk(new THREE.BoxGeometry(.24, .24, .24), MB(col || 0xff2bd6, { toneMapped: false }), 0, .5, 0, L); m.rotation.set(.5, .5, 0); A.spin = m; }
  else if (kind === 'halo') { const m = mk(new THREE.TorusGeometry(.2, .025, 6, 24), MB(col || 0x7dfff1, { toneMapped: false }), 0, .52, 0, L); m.rotation.x = PI / 2; }
  else if (kind === 'visor') mk(new THREE.BoxGeometry(.3, .07, .08), MB(col || 0x00f0ff, { toneMapped: false }), 0, .3, .14, L);
  else if (kind === 'helm') { mk(new THREE.SphereGeometry(.2, 14, 8, 0, TAU, 0, PI / 2), MS(col || 0x8a8f99, { metalness: .7, roughness: .35 }), 0, .27, 0, L); mk(new THREE.BoxGeometry(.03, .2, .05), MS(0x444444), 0, .3, .18, L); }
  else if (kind === 'army') mk(new THREE.SphereGeometry(.2, 12, 8, 0, TAU, 0, PI / 2), MS(col || 0x4b5a2a, { roughness: .9 }), 0, .27, 0, L);
  else if (kind === 'crown') { const c = new THREE.Group(); c.position.y = .43; L.add(c); mk(new THREE.CylinderGeometry(.2, .2, .1, 16, 1, true), MS(0xffc83a, { metalness: .8, roughness: .3, side: THREE.DoubleSide }), 0, 0, 0, c); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mk(new THREE.ConeGeometry(.04, .14, 6), MS(0xffc83a, { metalness: .8, roughness: .3 }), Math.cos(a) * .19, .1, Math.sin(a) * .19, c); } mk(new THREE.SphereGeometry(.035, 8, 6), MB(0xff2040, { toneMapped: false }), 0, .02, .2, c); }
  else if (kind === 'crack') for (let i = 0; i < 4; i++) { const m = mk(new THREE.BoxGeometry(.012, .14, .01), MB(0x111111), rnd(-.08, .08), .26 + rnd(-.06, .06), .165, L); m.rotation.z = rnd(-1, 1); }
  else if (kind === 'alien') { H.scale.set(1.45, 1.6, 1.35); for (const x of [-.07, .07]) { const e = mk(new THREE.SphereGeometry(.055, 10, 8), MB(0x050505), x, .02, .14, H); e.scale.set(1, 1.5, .5); } mk(new THREE.CylinderGeometry(.008, .008, .2), MS(0x6dff8e), 0, .55, 0, L); mk(new THREE.SphereGeometry(.035, 8, 6), MB(0xb6ff3a, { toneMapped: false }), 0, .66, 0, L); }
}
function cape(A, col, len) { const m = mk(new THREE.PlaneGeometry(.42, len || .8, 1, 4).translate(0, -(len || .8) / 2, 0), MS(col || 0x5a0d14, { side: THREE.DoubleSide, roughness: 1 }), 0, .55, -.1, A.r.torso); m.rotation.x = .12; A.cape = m; }
function held(A, kind, col) {
  const h = new THREE.Group(); h.position.set(0, -.34, .03); A.r.armR.el.add(h);
  if (kind === 'sword') { mk(new THREE.BoxGeometry(.05, .9, .015), MS(col || 0xdfe6ee, { metalness: .9, roughness: .2 }), 0, 0, .45, h).rotation.x = PI / 2; mk(new THREE.BoxGeometry(.2, .03, .04), MS(0x8a6a2a), 0, 0, .02, h); }
  else if (kind === 'staff') { mk(new THREE.CylinderGeometry(.025, .03, 1.5, 8), MS(0x5a3a1a), 0, .25, 0, h); const o = mk(new THREE.SphereGeometry(.09, 12, 10), MB(col || 0xff5a2a, { toneMapped: false }), 0, 1, 0, h); glow(col || 0xff5a2a, .7, o); A.orb = o; }
  else if (kind === 'gun') { mk(new THREE.BoxGeometry(.07, .1, .55), MS(0x2a2d33, { metalness: .6, roughness: .4 }), 0, -.02, .2, h); }
  else if (kind === 'ray') { mk(new THREE.BoxGeometry(.06, .08, .3), MS(0xd0d6e0, { metalness: .8, roughness: .2 }), 0, 0, .12, h); mk(new THREE.SphereGeometry(.04, 8, 6), MB(0x7dff5a, { toneMapped: false }), 0, 0, .29, h); }
  A.held = h; return h;
}
function shards(A, cols) { A.sh = []; for (let i = 0; i < 3; i++) { const m = mk(new THREE.BoxGeometry(.09, .09, .09), MB(cols[i % cols.length], { toneMapped: false }), 0, 1.4, 0, A.g); A.sh.push(m); } }
function shardTick(A, t) { if (!A.sh) return; A.sh.forEach((m, i) => { const a = t * 1.8 + i * TAU / 3; m.position.set(Math.cos(a) * .55, 1.3 + Math.sin(t * 2 + i) * .25, Math.sin(a) * .55); m.rotation.x += .05; m.rotation.y += .07; }); }
function mkStone(col) {
  const g = new THREE.Group(), c = col || 0x39f3ff, m = mk(new THREE.OctahedronGeometry(.22, 0), MS(c, { emissive: c, emissiveIntensity: 2.2, metalness: .2, roughness: .15, toneMapped: false }), 0, 0, 0, g);
  m.scale.set(1, 1.6, 1); g.userData.core = m; g.userData.glow = glow(c, 1.6, g, .9); G.scene.add(g); return g;
}
function stoneColor(S, c) { S.userData.core.material.color.setHex(c); S.userData.core.material.emissive.setHex(c); S.userData.glow.material.color.setHex(c); }
function mkMarker(col) { const g = new THREE.Group(); g.add(beamMesh(col, .55, 60, .28)); const d = mk(new THREE.OctahedronGeometry(.6, 0), MB(col, { toneMapped: false }), 0, 3.2, 0, g); g.userData.d = d; glow(col, 3, d, .8); G.scene.add(g); return g; }
function mkTemple(p) {
  const g = new THREE.Group(); g.position.copy(p); const st = MS(0xb69c74, { roughness: 1, flatShading: true }), st2 = MS(0x8f7a5a, { roughness: 1, flatShading: true });
  mk(new THREE.CylinderGeometry(10, 11, 1.2, 12), st, 0, .3, 0, g); mk(new THREE.CylinderGeometry(6.5, 7, .9, 12), st2, 0, 1.3, 0, g);
  for (let i = 0; i < 3; i++) mk(new THREE.BoxGeometry(3.4, .45, 1.1), st2, 0, .22 + i * .5, 11.4 - i * 1.05, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, h = [7, 4.2, 8, 2.6, 6.4, 3.3, 7.6, 5][i]; const c = mk(new THREE.CylinderGeometry(.7, .8, h, 8), st, Math.cos(a) * 8.6, .9 + h / 2, Math.sin(a) * 8.6, g); c.rotation.z = rnd(-.06, .06); if (h > 5) mk(new THREE.BoxGeometry(2, .6, 2), st2, Math.cos(a) * 8.6, .9 + h + .3, Math.sin(a) * 8.6, g); }
  const alt = mk(new THREE.BoxGeometry(2.6, 1.6, 2.6), st2, 0, 2.55, 0, g); void alt;
  const sock = mk(new THREE.TorusGeometry(.42, .1, 8, 20), MS(0x3a3226, { emissive: 0x39f3ff, emissiveIntensity: 0 }), 0, 3.38, 0, g); sock.rotation.x = PI / 2;
  const rc = document.createElement('canvas'); rc.width = 512; rc.height = 64; const x = rc.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 64); x.fillStyle = '#fff'; x.font = 'bold 44px serif'; const R = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'; for (let i = 0; i < 18; i++) x.fillText(R[i % R.length], i * 28 + 4, 48);
  const tx = new THREE.CanvasTexture(rc); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1);
  const runes = mk(new THREE.RingGeometry(4.2, 5.6, 64, 1).rotateX(-PI / 2), ADD(0x39f3ff, { map: tx, opacity: 0, side: THREE.DoubleSide }), 0, 1.8, 0, g); runes.renderOrder = 4;
  const cr = new THREE.Group(); g.add(cr); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(-.2, .2), L = rnd(9, 22); const c = mk(new THREE.BoxGeometry(.35, .05, L), ADD(0x9dff4a, { opacity: 0 }), Math.sin(a) * (L / 2 + 6), .35, Math.cos(a) * (L / 2 + 6), cr); c.rotation.y = a; }
  noShadow(g); G.scene.add(g); return { g, sock, runes, cracks: cr, top: new V3(p.x, p.y + 3.42, p.z) };
}

/* =========================================================================================
   🐲 canavar (çöl canavarı / bekçi / dost canavar): prosedürel iskelet + poz
   ========================================================================================= */
const BEASTS = [];
function mkBeast(o) {
  o = Object.assign({ s: 1, body: 0x6a4a74, spike: 0x8dff5a, eye: 0x9dff4a }, o || {});
  const g = new THREE.Group(), J = {}, skin = MS(o.body, { roughness: .9, flatShading: true, emissive: 0x000000 }), dark = MS(new THREE.Color(o.body).multiplyScalar(.55).getHex(), { roughness: .95, flatShading: true, emissive: 0x000000 });
  const spk = MS(o.spike, { emissive: o.spike, emissiveIntensity: .8, flatShading: true }), eye = MB(o.eye, { toneMapped: false }), bone = MS(0xe9e2cf, { roughness: .6 });
  J.root = new THREE.Group(); J.root.scale.setScalar(o.s); g.add(J.root);
  J.hips = new THREE.Group(); J.hips.position.y = 3.1; J.root.add(J.hips); mk(new THREE.SphereGeometry(1.1, 10, 8), skin, 0, 0, -.25, J.hips).scale.set(1.15, .95, 1.25);
  J.chest = new THREE.Group(); J.chest.position.set(0, .55, .25); J.hips.add(J.chest); mk(new THREE.SphereGeometry(1.5, 12, 9), skin, 0, 1.05, .15, J.chest).scale.set(1.18, 1.05, 1);
  for (let i = 0; i < 6; i++) { const c = mk(new THREE.ConeGeometry(.28 - i * .025, 1.1 - i * .08, 5), spk, rnd(-.15, .15), 2.1 - i * .42, -.95 - i * .12, J.chest); c.rotation.x = -.9 - i * .1; }
  J.head = new THREE.Group(); J.head.position.set(0, 1.95, 1.25); J.chest.add(J.head); mk(new THREE.SphereGeometry(.78, 10, 8), dark, 0, 0, .2, J.head).scale.set(1, .82, 1.3);
  mk(new THREE.BoxGeometry(1.25, .22, .5), dark, 0, .38, .55, J.head);
  for (const sx of [-1, 1]) { const hn = mk(new THREE.ConeGeometry(.17, 1.3, 6), bone, sx * .5, .7, .05, J.head); hn.rotation.set(-.7, 0, -sx * .55); const e = mk(new THREE.SphereGeometry(.12, 8, 6), eye, sx * .33, .14, .98, J.head); glow(o.eye, .55, e, .9); }
  J.jaw = new THREE.Group(); J.jaw.position.set(0, -.28, .35); J.head.add(J.jaw); mk(new THREE.BoxGeometry(.95, .22, 1.05), dark, 0, -.05, .45, J.jaw);
  for (let i = 0; i < 5; i++) mk(new THREE.ConeGeometry(.05, .2, 4), bone, -.36 + i * .18, .1, .92, J.jaw);
  J.arm = []; for (const sx of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sx * 1.55, 1.45, .45); J.chest.add(sh); mk(new THREE.SphereGeometry(.55, 8, 6), skin, 0, 0, 0, sh);
    mk(new THREE.CylinderGeometry(.42, .32, 1.9, 8).translate(0, -.95, 0), skin, 0, 0, 0, sh); const el = new THREE.Group(); el.position.y = -1.9; sh.add(el);
    mk(new THREE.CylinderGeometry(.33, .26, 1.8, 8).translate(0, -.9, 0), dark, 0, 0, 0, el); mk(new THREE.SphereGeometry(.45, 8, 6), dark, 0, -1.85, 0, el);
    for (let k = 0; k < 3; k++) { const c = mk(new THREE.ConeGeometry(.08, .6, 5), bone, (k - 1) * .22, -2.3, .18, el); c.rotation.x = PI - .4; }
    J.arm.push({ sh, el, sx });
  }
  J.leg = []; for (const sx of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(sx * .78, -.2, -.1); J.hips.add(hip); mk(new THREE.CylinderGeometry(.5, .38, 1.7, 8).translate(0, -.85, 0), skin, 0, 0, 0, hip);
    const kn = new THREE.Group(); kn.position.y = -1.7; hip.add(kn); mk(new THREE.CylinderGeometry(.37, .3, 1.5, 8).translate(0, -.75, 0), dark, 0, 0, 0, kn); mk(new THREE.BoxGeometry(.62, .3, 1), dark, 0, -1.5, .22, kn);
    J.leg.push({ hip, kn, sx });
  }
  J.tail = []; let par = J.hips; for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set(0, i ? 0 : -.1, i ? -.75 : -1.2); par.add(t); mk(new THREE.SphereGeometry(.42 - i * .07, 8, 6), i % 2 ? dark : skin, 0, 0, -.35, t); J.tail.push(t); par = t; }
  g.traverse(m => { if (m.isMesh) { m.castShadow = o.s > .7; m.receiveShadow = false; } });
  const B = { g, J, s: o.s, skin, dark, spk, eye, P: { ph: 0, wk: 0, roar: 0, swL: 0, swR: 0, slam: 0, stag: 0, die: 0, crouch: 0, leapY: 0, hurt: 0 }, flash: 0, H: 6.5 * o.s };
  G.scene.add(g); BEASTS.push(B); return B;
}
function swingV(k) { return k <= 0 ? 0 : k < .55 ? -2.5 * ss(k / .55) : -2.5 + 3.5 * ss((k - .55) / .45); }
function beastPose(B, dt, t) {
  const J = B.J, P = B.P, w = P.wk, ph = P.ph, br = Math.sin(t * 2.2) * .04;
  J.hips.position.y = 3.1 - .14 * Math.abs(Math.sin(ph)) * w - P.crouch * .75 - P.die * 2.1 + P.leapY;
  J.hips.rotation.x = -P.die * 1.25 + P.stag * -.15; J.hips.rotation.z = Math.sin(ph) * .05 * w;
  J.leg.forEach((L, i) => { const q = ph + i * PI; L.hip.rotation.x = Math.sin(q) * .6 * w - .18 - P.crouch * .7 + P.die * 1.1; L.kn.rotation.x = .38 + Math.max(0, Math.sin(q + 1.3)) * .75 * w + P.crouch * 1.1 + P.die * .4; });
  J.chest.rotation.x = .32 + br - P.roar * .5 + P.slam * .55 - P.stag * .45 - P.die * .2; J.chest.rotation.y = Math.sin(ph * .5) * .08 * w;
  J.head.rotation.x = -.15 - P.roar * .45 + P.die * .4 + P.hurt * .3; J.jaw.rotation.x = .1 + P.roar * .75 + Math.max(0, Math.sin(t * 1.7)) * .05;
  J.arm.forEach((A, i) => { const sw = i ? P.swR : P.swL, sl = P.slam; A.sh.rotation.x = .15 - Math.sin(ph + i * PI) * .5 * w + swingV(sw) + (sl > 0 ? swingV(sl) : 0) - P.roar * .4 + P.die * -.8; A.sh.rotation.z = A.sx * (.25 + P.roar * .5 + (sw > 0 && sw < .55 ? .3 : 0)); A.el.rotation.x = -.35 - (sw > 0 ? .4 : 0) - P.roar * .3; });
  J.tail.forEach((T, i) => { T.rotation.y = Math.sin(t * 1.6 + i * .7) * .18 * (1 - P.die); T.rotation.x = .12 + P.die * -.1; });
  const f = B.flash = Math.max(0, B.flash - dt * 7); B.skin.emissive.setRGB(f * .45, f * .12, f * .08); B.dark.emissive.setRGB(f * .35, f * .1, f * .06);
}

/* =========================================================================================
   🌳 spor ağacı: kökleri bacak, dalları kol; uykuda sıradan kuru ağaç gibi durur
   ========================================================================================= */
function mkTree() {
  const g = new THREE.Group(), J = {}, bark = MS(0x4a3426, { roughness: 1, flatShading: true, emissive: 0x000000 }), leaf = MS(0x6b5a44, { roughness: 1, flatShading: true, emissive: 0x000000 });
  const vein = MS(0x223018, { emissive: 0x9dff4a, emissiveIntensity: 0, roughness: .8 }), eye = MB(0xd6ff5a, { toneMapped: false, transparent: true, opacity: 0 });
  J.root = new THREE.Group(); g.add(J.root); J.body = new THREE.Group(); J.body.position.y = 4.2; J.root.add(J.body);
  mk(new THREE.CylinderGeometry(1.45, 2.6, 14, 9, 4).translate(0, 7, 0), bark, 0, 0, 0, J.body);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; const v = mk(new THREE.BoxGeometry(.22, 12, .22), vein, Math.cos(a) * 2.05, 6.5, Math.sin(a) * 2.05, J.body); v.rotation.z = Math.cos(a) * .08; v.rotation.x = -Math.sin(a) * .08; }
  J.crown = new THREE.Group(); J.crown.position.y = 14.2; J.body.add(J.crown); J.leaves = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = rnd(1.5, 4); const m = mk(new THREE.IcosahedronGeometry(rnd(2.3, 3.6), 0), leaf, Math.cos(a) * r, rnd(-.5, 3.5), Math.sin(a) * r, J.crown); J.leaves.push(m); }
  J.face = new THREE.Group(); J.face.position.set(0, 10.2, 1.75); J.body.add(J.face); J.eyes = [];
  for (const sx of [-1, 1]) { const e = mk(new THREE.BoxGeometry(.95, .28, .25), eye, sx * .62, .4, 0, J.face); e.rotation.z = sx * -.25; J.eyes.push(e); }
  J.mouth = mk(new THREE.BoxGeometry(1.5, .1, .3), MB(0x0a1206), 0, -.75, .05, J.face);
  J.arm = []; for (const sx of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sx * 1.5, 11.2, 0); J.body.add(sh); mk(new THREE.CylinderGeometry(.62, .45, 6, 7).translate(0, -3, 0), bark, 0, 0, 0, sh);
    const el = new THREE.Group(); el.position.y = -6; sh.add(el); mk(new THREE.CylinderGeometry(.45, .2, 5.5, 7).translate(0, -2.75, 0), bark, 0, 0, 0, el);
    for (let k = 0; k < 4; k++) { const c = mk(new THREE.ConeGeometry(.16, 2.2, 5), bark, (k - 1.5) * .35, -5.8, .3, el); c.rotation.x = PI - .3 + rnd(-.2, .2); c.rotation.z = (k - 1.5) * .25; }
    sh.rotation.z = sx * 2.3; J.arm.push({ sh, el, sx });
  }
  J.leg = []; for (let i = 0; i < 4; i++) {
    const a = (i + .5) / 4 * TAU, hip = new THREE.Group(); hip.position.set(Math.sin(a) * 1.7, .6, Math.cos(a) * 1.7); hip.rotation.y = a; J.body.add(hip);
    mk(new THREE.CylinderGeometry(.75, .55, 4.2, 7).translate(0, -2.1, 0), bark, 0, 0, 0, hip); const kn = new THREE.Group(); kn.position.y = -4.2; hip.add(kn); mk(new THREE.CylinderGeometry(.55, .18, 3.4, 7).translate(0, -1.7, 0), bark, 0, 0, 0, kn);
    J.leg.push({ hip, kn, a });
  }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } });
  const T = { g, J, bark, leaf, vein, eye, P: { ph: 0, wk: 0, wake: 0, swL: 0, swR: 0, slam: 0, stag: 0, die: 0, roar: 0 }, flash: 0, inf: 0 };
  G.scene.add(g); return T;
}
function treePose(T, dt, t) {
  const J = T.J, P = T.P, w = P.wk, ph = P.ph, wk = P.wake;
  J.root.position.y = lerp(-4.6, 0, ss(wk)) - P.die * 2; J.body.rotation.x = P.die * 1.35 - P.stag * .2 + P.slam * .3; J.body.rotation.z = Math.sin(ph) * .05 * w + Math.sin(t * .7) * .015;
  J.leg.forEach((L, i) => { const q = ph + i * PI * .5 * 2; L.hip.rotation.x = lerp(1.35, .55, ss(wk)) + Math.sin(q) * .35 * w; L.kn.rotation.x = lerp(.35, -.55, ss(wk)) + Math.max(0, Math.sin(q + 1)) * .5 * w; });
  J.arm.forEach((A, i) => { const sw = i ? P.swR : P.swL; A.sh.rotation.z = A.sx * lerp(2.3, 1.15, ss(wk)) + A.sx * (P.roar * .6); A.sh.rotation.x = Math.sin(t * .9 + i) * .1 + swingV(sw) * .75 + (P.slam > 0 ? swingV(P.slam) * .8 : 0); A.el.rotation.x = -.3 - (sw > 0 ? .5 : 0); });
  J.crown.rotation.y = Math.sin(t * .4) * .08; J.crown.rotation.z = Math.sin(t * 1.3) * .03 * (1 + w);
  const inf = T.inf; T.vein.emissiveIntensity = inf * (1.6 + Math.sin(t * 3) * .5); T.eye.opacity = clamp((wk - .3) * 2, 0, 1); J.mouth.scale.y = 1 + P.roar * 8;
  T.leaf.color.setHex(inf > .5 ? 0x2f4a1e : 0x6b5a44); T.leaf.emissive.setHex(inf > .5 ? 0x3a6a10 : 0); T.leaf.emissiveIntensity = inf * .6;
  const f = T.flash = Math.max(0, T.flash - dt * 7); T.bark.emissive.setRGB(f * .45, f * .15, f * .05);
}

/* =========================================================================================
   👹 devasalar ötesi canavar (~260 m): yerden yükselir, göğsünde açıklık (taş orada parlar)
   ========================================================================================= */
function mkColossus() {
  const g = new THREE.Group(), J = {}, skin = MS(0x1d1a24, { roughness: .95, flatShading: true }), crust = MS(0x2f3b22, { roughness: 1, flatShading: true }), vein = MS(0x22301a, { emissive: 0x7dff5a, emissiveIntensity: 1.3 }), eye = MB(0xc8ff6a, { toneMapped: false, fog: false });
  J.body = new THREE.Group(); g.add(J.body);
  mk(new THREE.SphereGeometry(60, 16, 12), skin, 0, 130, 0, J.body).scale.set(1, 1.35, .78);
  mk(new THREE.CylinderGeometry(52, 82, 90, 14, 3), crust, 0, 40, 0, J.body);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = mk(new THREE.ConeGeometry(9, 70, 7), crust, Math.cos(a) * 80, 12, Math.sin(a) * 80, J.body); c.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); }
  for (let i = 0; i < 14; i++) { const a = rnd(-1.2, 1.2), y = rnd(70, 200); const v = mk(new THREE.BoxGeometry(2.2, rnd(40, 80), 2.2), vein, Math.sin(a) * 58, y, Math.cos(a) * 44, J.body); v.rotation.z = rnd(-.5, .5); v.rotation.y = a; }
  J.hole = new THREE.Group(); J.hole.position.set(0, 138, 46); J.body.add(J.hole);
  mk(new THREE.TorusGeometry(15, 3.6, 10, 28), vein, 0, 0, 0, J.hole); mk(new THREE.CircleGeometry(15, 28), MB(0x061004), 0, 0, -.5, J.hole);
  J.holeGlow = glow(0x7dff5a, 34, J.hole, .7); J.holeGlow.position.z = -2; J.stone = glow(0x39f3ff, 9, J.hole, 1); J.stone.position.z = -1;
  J.arm = []; for (const sx of [-1, 1]) {
    mk(new THREE.SphereGeometry(27, 12, 9), skin, sx * 62, 196, 0, J.body); const sh = new THREE.Group(); sh.position.set(sx * 72, 198, 0); J.body.add(sh);
    mk(new THREE.CylinderGeometry(16, 13, 82, 10).translate(0, -41, 0), skin, 0, 0, 0, sh); const el = new THREE.Group(); el.position.y = -82; sh.add(el);
    mk(new THREE.CylinderGeometry(13, 10, 76, 10).translate(0, -38, 0), crust, 0, 0, 0, el); mk(new THREE.SphereGeometry(17, 10, 8), skin, 0, -80, 0, el);
    for (let k = 0; k < 4; k++) { const c = mk(new THREE.ConeGeometry(4, 30, 6), MS(0xd8d0bc, { roughness: .6 }), (k - 1.5) * 8, -98, 8, el); c.rotation.x = PI - .35; }
    sh.rotation.z = sx * .32; J.arm.push({ sh, el, sx });
  }
  J.head = new THREE.Group(); J.head.position.set(0, 232, 8); J.body.add(J.head); mk(new THREE.SphereGeometry(31, 14, 10), skin, 0, 0, 0, J.head).scale.set(1, .9, 1.12);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .42, c = mk(new THREE.ConeGeometry(6, 58, 7), MS(0xd8d0bc, { roughness: .6, flatShading: true }), Math.sin(a) * 26, 22, -Math.cos(a) * 6, J.head); c.rotation.set(-.55, 0, -a * 1.1); }
  J.eyes = []; for (let i = 0; i < 5; i++) { const a = (i - 2) * .32, e = mk(new THREE.SphereGeometry(i === 2 ? 5 : 3.4, 10, 8), eye, Math.sin(a) * 27, (i === 2 ? 6 : 2) - Math.abs(i - 2) * 2, Math.cos(a) * 30, J.head); glow(0xc8ff6a, i === 2 ? 22 : 14, e, .8); J.eyes.push(e); }
  mk(new THREE.BoxGeometry(26, 6, 10), MB(0x061004), 0, -14, 28, J.head);
  J.vents = []; for (let i = 0; i < 8; i++) { const a = PI + (i - 3.5) * .28, y = 120 + (i % 3) * 35; const v = mk(new THREE.CylinderGeometry(5, 7, 20, 8), crust, Math.sin(a) * 50, y, Math.cos(a) * 40, J.body); v.rotation.x = -.6; mk(new THREE.CircleGeometry(4.6, 10), vein, 0, 10.1, 0, v).rotation.x = -PI / 2; J.vents.push(v); }
  J.sacs = []; for (let i = 0; i < 7; i++) { const a = (i - 3) * .32, y = rnd(70, 180); const s = mk(new THREE.SphereGeometry(rnd(7, 10), 10, 8), vein, Math.sin(a) * 60, y, Math.cos(a) * 44, J.body); J.sacs.push(s); }
  noShadow(g); g.traverse(m => { if (m.isMesh && m.material && m.material.isMeshStandardMaterial) m.material.fog = true; });
  G.scene.add(g); return { g, J, skin, vein, eye, rise: 0, P: { roar: 0, swing: 0 } };
}
function colPose(C, dt, t) {
  const J = C.J; J.body.position.y = lerp(-275, 0, ss(C.rise)); const b = 1 + Math.sin(t * .8) * .012; J.body.scale.set(b, 1 + Math.sin(t * .8 + 1) * .01, b);
  J.arm.forEach((A, i) => { A.sh.rotation.x = Math.sin(t * .35 + i * 2) * .12 - C.P.roar * .5 + (i === 0 ? -C.P.swing * 1.4 : 0); A.sh.rotation.z = A.sx * (.32 + C.P.roar * .55); A.el.rotation.x = -.4 - Math.sin(t * .5 + i) * .1; });
  J.head.rotation.x = Math.sin(t * .3) * .05 - C.P.roar * .45; J.head.rotation.y = Math.sin(t * .21) * .15;
  C.vein.emissiveIntensity = 1.1 + Math.sin(t * 2.4) * .35 + C.P.roar * 1.5; J.holeGlow.material.opacity = .55 + Math.sin(t * 3) * .2; J.stone.material.opacity = .8 + Math.sin(t * 5) * .2;
  J.sacs.forEach((s, i) => { const k = 1 + Math.max(0, Math.sin(t * 1.3 + i * 1.7)) * .18; s.scale.setScalar(k); });
}

/* 👾 minik spor canavarı */
const MIN = {};
function mkMinion(s) {
  if (!MIN.body) { MIN.body = new THREE.IcosahedronGeometry(.58, 0); MIN.leg = new THREE.CylinderGeometry(.06, .035, .7, 5).translate(0, -.35, 0); MIN.spot = new THREE.SphereGeometry(.12, 6, 5); MIN.eyeG = new THREE.SphereGeometry(.08, 6, 5); MIN.mat = MS(0x2b3a1e, { flatShading: true, roughness: .9, emissive: 0x000000 }); MIN.gl = MB(0x9dff4a, { toneMapped: false }); MIN.ey = MB(0xffe14a, { toneMapped: false }); MIN.lm = MS(0x1a2412, { roughness: 1 }); }
  const g = new THREE.Group(), b = new THREE.Group(); b.position.y = .72; g.add(b); const mat = MIN.mat.clone(); mk(MIN.body, mat, 0, 0, 0, b).scale.set(1, .85, 1.15);
  for (let i = 0; i < 3; i++) mk(MIN.spot, MIN.gl, rnd(-.35, .35), rnd(.1, .4), rnd(-.4, .2), b); for (const x of [-.17, .17]) mk(MIN.eyeG, MIN.ey, x, .12, .55, b);
  const legs = []; for (let i = 0; i < 4; i++) { const l = new THREE.Group(); l.position.set(i < 2 ? -.35 : .35, -.1, i % 2 ? -.3 : .3); b.add(l); mk(MIN.leg, MIN.lm, 0, 0, 0, l); l.rotation.z = (i < 2 ? -1 : 1) * .5; legs.push(l); }
  g.scale.setScalar(s || 1); G.scene.add(g); return { g, b, legs, mat };
}
function minPose(m, ph, w, dt) { m.b.position.y = .72 + Math.abs(Math.sin(ph * 2)) * .12 * w; m.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph * 2 + (i % 2 ? PI : 0) + (i < 2 ? 0 : PI)) * .7 * w; }); }


/* 🫀 canavarın içi: göğüs açıklığından girilen organik oda (gökyüzünde ayrı bir zemin) */
const FL = 900;
function mkInside(c) {
  const g = new THREE.Group(); g.position.set(c.x, FL, c.z);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#2a0a12'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { x.strokeStyle = Math.random() < .5 ? 'rgba(140,255,90,.55)' : 'rgba(255,70,90,.4)'; x.lineWidth = rnd(1, 4); x.beginPath(); let px = Math.random() * 256, py = Math.random() * 256; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += rnd(-40, 40); py += rnd(-40, 40); x.lineTo(px, py); } x.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 3);
  const wall = MS(0x6a2030, { map: tx, emissive: 0x3a0812, emissiveMap: tx, emissiveIntensity: 1.2, side: THREE.BackSide, roughness: .6 });
  mk(new THREE.SphereGeometry(44, 36, 22), wall, 0, 0, 0, g);
  const fm = MS(0x4a1420, { map: tx, emissive: 0x2a0610, emissiveMap: tx, emissiveIntensity: 1, roughness: .7 }); mk(new THREE.CircleGeometry(44, 40).rotateX(-PI / 2), fm, 0, 0, 0, g);
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU, r = rnd(30, 39), h = rnd(25, 44); if (Math.sin(a) > .55) continue; const c2 = mk(new THREE.CylinderGeometry(rnd(1.2, 2.2), rnd(2.5, 4), h, 8, 4).translate(0, h / 2, 0), MS(0x5a1a28, { emissive: 0x2a0610, roughness: .5, flatShading: true }), Math.cos(a) * r, 0, Math.sin(a) * r, g); c2.rotation.z = rnd(-.2, .2); }
  for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, r = rnd(10, 36); mk(new THREE.SphereGeometry(rnd(.5, 1.2), 8, 6), MB(0x9dff4a, { toneMapped: false }), Math.cos(a) * r, rnd(.3, 18), Math.sin(a) * r, g); }
  const heart = new THREE.Group(); heart.position.set(0, 0, -20); g.add(heart);
  mk(new THREE.CylinderGeometry(3, 4.5, 3, 10), MS(0x3a0a14, { roughness: .5 }), 0, 1.5, 0, heart);
  const org = mk(new THREE.SphereGeometry(4, 18, 14), MS(0x8a1a2a, { emissive: 0x5a0a18, emissiveIntensity: 1, roughness: .35 }), 0, 6.2, 0, heart);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, v = mk(new THREE.CylinderGeometry(.35, .6, 22, 6).translate(0, 11, 0), MS(0x22301a, { emissive: 0x7dff5a, emissiveIntensity: 1.1 }), Math.cos(a) * 3, 4, Math.sin(a) * 3, heart); v.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }
  noShadow(g); G.scene.add(g);
  return { g, heart, org, top: new V3(c.x, FL + 6.4, c.z - 20 + 3.6) };
}

/* =========================================================================================
   ⚔️ dövüş: vurulabilir düşmanlar, ordu birimleri (dostlar yere düşer, kalkar; ölmez), mermiler
   ========================================================================================= */
const EN = [], UN = [], PR = [], TG = [];
function enemy(o) { o.alive = true; o.hp = o.hpMax; o.hitT = 0; EN.push(o); return o; }
function dmgE(e, d, dir) { if (!e.alive || e.inv) return; e.hp -= d; e.hitT = .15; if (e.onHit) try { e.onHit(d, dir); } catch (x) {} if (e.hp <= 0) { e.hp = 0; e.alive = false; if (e.onDie) try { e.onDie(); } catch (x) { console.warn(x); } } }
function tgBuild() { TG.length = 0; for (const e of EN) if (e.alive && !e.inv && e.g && e.g.parent && e.g.visible !== false) TG.push(e.tg || (e.tg = { id: e, p: e.pos, h: e.ht, r: e.r, hit: (d, dir) => dmgE(e, d * (e.dk || 1), dir || TV[9].set(0, 0, 1)) })); }
function rayCyl(o, d, cx, cz, y0, y1, r) {
  const ox = o.x - cx, oz = o.z - cz, a = d.x * d.x + d.z * d.z; if (a < 1e-8) return null; const b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - r * r, D = b * b - 4 * a * c; if (D < 0) return null;
  const q = Math.sqrt(D); let t = (-b - q) / (2 * a); if (t < 0) t = (-b + q) / (2 * a); if (t < 0) return null; const y = o.y + d.y * t; return y < y0 || y > y1 ? null : t;
}
function macRay(o, d, best, dmg) {
  let bt = null, be = null; for (const e of TG) { const E = e.id, t = rayCyl(o, d, E.pos.x, E.pos.z, E.pos.y + (E.y0 || 0), E.pos.y + E.ht, E.r); if (t !== null && t < best && (bt === null || t < bt)) { bt = t; be = E; } }
  if (be) { dmgE(be, dmg * (be.dk || 1), TV[8].set(d.x, 0, d.z).normalize()); sparks(TV[7].copy(o).addScaledVector(d, bt), 6, 0x9dff4a, 4); } return bt;
}
function macPunch(dir) {
  const P = G.player.position, gs = Math.max(1, G.giantS || 1);
  for (const T of TG) { const e = T.id, dx = e.pos.x - P.x, dz = e.pos.z - P.z, d = Math.hypot(dx, dz); if (d - e.r > 2.4 * gs) continue; if (P.y < e.pos.y - 2.5 || P.y > e.pos.y + e.ht + 1.5) continue; if (d > e.r + .4 && (dx * dir.x + dz * dir.z) / d < .3) continue;
    dmgE(e, 15 * (G.ADM && G.ADM.superPunch ? 4 : 1) * (e.dk || 1), dir); sparks(TV[6].set(P.x + dir.x * 1.2, P.y + 1.3, P.z + dir.z * 1.2), 8, 0xffffff, 5); snd('hit', { gain: .5 }); G.shake = Math.max(G.shake, .18); }
}
function hurt(d, from) {
  if (!MC.on || MC.inv > 0 || G.dead || CS.L || MC.qte) return; const P = G.player.position, dir = new V3(P.x - from.x, 0, P.z - from.z); if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1); dir.normalize();
  if (G.shielding) d *= .3; if (G.hp - d <= 2) { fail(); return; } try { G.damagePlayer(d, dir); } catch (e) {} MC.inv = .4;
}
function proj(o) { const s = o.size || .35; o.m = mk(new THREE.SphereGeometry(s, 8, 6), MB(o.col || 0x9dff4a, { toneMapped: false }), o.p.x, o.p.y, o.p.z); glow(o.col || 0x9dff4a, s * 5, o.m, .8); G.scene.add(o.m); o.life = o.life || 7; o.ar = o.ar || 2; PR.push(o); return o; }
function prTick(dt) {
  for (let i = PR.length - 1; i >= 0; i--) {
    const q = PR[i]; q.life -= dt; q.v.y -= (q.g || 0) * dt; q.p.addScaledVector(q.v, dt); q.m.position.copy(q.p); if (Math.random() < .6) emit(q.big ? PB : PS, q.p.x, q.p.y, q.p.z, 0, 0, 0, q.big ? 1.2 : .5, q.col || 0x9dff4a, 0, 0);
    let hit = false; const gy = gnd(q.p.x, q.p.z);
    if (q.team === 'en') { const P = G.player.position; if (TV[5].set(P.x, P.y + 1, P.z).distanceTo(q.p) < q.r + .6) hit = true; if (!hit) for (const u of UN) if (u.team === 'al' && !u.down && TV[5].set(u.pos.x, u.pos.y + 1, u.pos.z).distanceTo(q.p) < q.r + 1) { hit = true; break; } }
    else for (const T of TG) { const e = T.id; if (Math.hypot(e.pos.x - q.p.x, e.pos.z - q.p.z) < e.r + q.r && q.p.y > e.pos.y - .5 && q.p.y < e.pos.y + e.ht + .5) { hit = true; break; } }
    if (q.p.y <= gy || hit || q.life <= 0) { if (q.p.y < gy) q.p.y = gy; explode(q); G.scene.remove(q.m); PR.splice(i, 1); }
  }
}
function explode(q) {
  const p = q.p;
  if (q.team === 'en') { const P = G.player.position; if (Math.hypot(P.x - p.x, P.z - p.z) < q.ar && Math.abs(P.y - p.y) < q.ar + 1.5) hurt(q.dmg, p); for (const u of UN) if (u.team === 'al' && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < q.ar + .5) uHurt(u, q.dmg); }
  else for (const T of TG) { const e = T.id; if (Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < q.ar + e.r) dmgE(e, q.dmg, TV[4].set(e.pos.x - p.x, 0, e.pos.z - p.z).normalize()); }
  sparks(p, 14, q.col || 0x9dff4a, 7); if (q.big) { ring(p, 1, q.ar * 1.3, q.col || 0x9dff4a, .6); dust(p.x, p.y, p.z, 5, 3); snd('boom', { at: p, gain: .55 }); } if (q.onHit) try { q.onHit(p); } catch (e) {}
}
// ordu birimi: { team: 'al' | 'en', kind, A (çöp adam) | B (canavar) | m (minik), pos, spd, rng, dmg, rate, wpn }
function unit(o) { o.hpMax = o.hpMax || 60; o.hp = o.hpMax; o.cd = rnd(0, 1); o.rt = rnd(0, .5); o.down = 0; o.oa = Math.random() * TAU; o.h = o.h || 0; UN.push(o); return o; }
function uHurt(u, d) { if (u.down > 0 || u.inv) return; u.hp -= d; if (u.B) u.B.flash = 1; if (u.hp <= 0) { u.down = rnd(4, 7); u.hp = u.hpMax; if (u.A) { u.A.down = true; u.A.gun = u.A.rifle = false; } } }
function nearEnemy(p, maxD, minOnly) { let b = null, bd = maxD; for (const T of TG) { const e = T.id; if (minOnly && !e.min) continue; const d = Math.hypot(e.pos.x - p.x, e.pos.z - p.z) - e.r; if (d < bd) { bd = d; b = e; } } if (!b && minOnly) return nearEnemy(p, maxD, false); return b; }
function uDel(u) { const i = UN.indexOf(u); if (i >= 0) UN.splice(i, 1); if (u.A && u.keepA) { u.A.g.visible = false; u.A.down = false; u.A.gun = u.A.rifle = false; } else if (u.A) actDel(u.A); if (u.B && u.B.g.parent) u.B.g.parent.remove(u.B.g); if (u.g && u.g.parent) u.g.parent.remove(u.g); }
function allyTick(u, dt, t) {
  const A = u.A, B = u.B;
  if (u.down > 0) { u.down -= dt; if (A) { A.down = true; A.spd = 0; } if (B) { B.P.crouch = lerp(B.P.crouch, 1, 1 - Math.exp(-6 * dt)); B.P.wk = 0; } if (u.down <= 0) { if (A) A.down = false; } return; }
  if (B) B.P.crouch = lerp(B.P.crouch, 0, 1 - Math.exp(-4 * dt));
  u.rt -= dt; if (u.rt <= 0) { u.rt = rnd(.4, .8); u.tgt = nearEnemy(u.pos, u.sight || 150, u.wpn !== 'big'); }
  let T = u.tgt; if (T && (!T.alive || !T.g.parent)) T = u.tgt = null;
  if (u.fly) { u.pos.y = lerp(u.pos.y, gnd(u.pos.x, u.pos.z) + (u.alt || 24), 1 - Math.exp(-dt)); }
  if (!T) { if (A) { A.gun = A.rifle = false; } const H = u.home; if (H && Math.hypot(H.x - u.pos.x, H.z - u.pos.z) > 4) mv(u, H.x, H.z, u.spd * .6, dt); else idle(u); return; }
  const d = Math.hypot(T.pos.x - u.pos.x, T.pos.z - u.pos.z) - T.r, rng = u.rng;
  if (d > rng) { const tx = T.pos.x + Math.cos(u.oa) * (T.r + rng * .7), tz = T.pos.z + Math.sin(u.oa) * (T.r + rng * .7); mv(u, tx, tz, u.spd, dt); if (A && u.wpn === 'gun' && d < rng * 2.2) { A.gun = A.rifle = true; } else if (A) A.gun = A.rifle = false; }
  else { idle(u); u.h = Math.atan2(T.pos.x - u.pos.x, T.pos.z - u.pos.z); if (A) { A.h = u.h; A.gun = A.rifle = u.wpn === 'gun' || u.wpn === 'ray'; A.rifle = u.wpn === 'gun'; } if (B) B.g.rotation.y = u.h; if (u.g && !u.m) u.g.rotation.y = u.h;
    u.cd -= dt; if (u.cd <= 0) { u.cd = u.rate * rnd(.8, 1.2); attack(u, T); } }
}
function mv(u, x, z, spd, dt) {
  const dx = x - u.pos.x, dz = z - u.pos.z, d = Math.hypot(dx, dz); if (d < .3) { idle(u); return; } const v = Math.min(spd, d / dt);
  u.pos.x += dx / d * v * dt; u.pos.z += dz / d * v * dt; if (!u.fly) u.pos.y = gnd(u.pos.x, u.pos.z); u.h = Math.atan2(dx, dz);
  if (u.A) { u.A.h = u.h; u.A.spd = spd; u.A.run = spd > 4.2; } if (u.B) { u.B.g.rotation.y = u.h; u.B.P.wk = Math.min(1, u.B.P.wk + dt * 3); u.B.P.ph += dt * spd * 1.2 / u.B.s; } if (u.m) { u.g.rotation.y = u.h; u.ph = (u.ph || 0) + dt * spd * 2.4; u.wk = 1; } else if (u.g && !u.B) { if (!u.fly) u.g.rotation.y = u.h; u.ph = (u.ph || 0) + dt * spd * .9 / (u.sc || 1); u.wk = Math.min(1, (u.wk || 0) + dt * 4); }
}
function idle(u) { if (u.A) { u.A.spd = 0; u.A.run = false; } if (u.B) u.B.P.wk = Math.max(0, u.B.P.wk - .1); if (u.m || u.g) u.wk = Math.max(0, (u.wk || 0) - .1); }
function muzzle(u, out) { if (u.A) { handOf(u.A, out); return out.addScaledVector(TV[3].set(Math.sin(u.h), 0, Math.cos(u.h)), .5 * u.A.s); } return out.copy(u.pos).setY(u.pos.y + (u.fly ? -1 : 2)); }
function attack(u, T) {
  const tp = TV[2].copy(T.pos).setY(T.pos.y + Math.min(T.ht, 3) * .5), dir = TV[1].set(T.pos.x - u.pos.x, 0, T.pos.z - u.pos.z).normalize(); const near = Math.hypot(u.pos.x - G.player.position.x, u.pos.z - G.player.position.z) < 60;
  if (u.wpn === 'gun') { const a = muzzle(u, new V3()); for (let i = 0; i < 2; i++) tracer(a, TV[0].copy(tp).add(TV[4].set(rnd(-.3, .3), rnd(-.3, .3), rnd(-.3, .3)))); dmgE(T, u.dmg, dir); if (near && Math.random() < .5) snd('rifle', { at: u.pos, gain: .18, range: 70 }); }
  else if (u.wpn === 'ray' || u.wpn === 'ufo') { const a = muzzle(u, new V3()); line(a, tp.clone(), u.wpn === 'ufo' ? 0x7dff5a : 0xb6ff3a, u.wpn === 'ufo' ? .45 : .07, .16); dmgE(T, u.dmg, dir); sparks(tp, 5, 0xb6ff3a, 4); if (near) snd('laser', { at: u.pos, gain: .2 }); }
  else if (u.wpn === 'magic') { const a = muzzle(u, new V3()); a.y += .6; const v = tp.clone().sub(a); const tt = Math.max(.35, v.length() / 26); proj({ p: a, v: v.divideScalar(tt).add(TV[5].set(0, 4.9 * tt, 0)), g: 9.8, r: .6, ar: 2.6, dmg: u.dmg, team: 'al', col: u.col || 0xff6a2a, size: .32 }); if (u.A) u.A.arms = { R: [-2.6, .1, -.1], k: 18 }; setTimeout(() => { if (u.A) u.A.arms = null; }, 300); }
  else if (u.wpn === 'eyes') { const m = u.am, e = m.eyes[2] || m.eyes[0]; const a = e.getWorldPosition(new V3()); line(a, tp.clone(), u.am && u.sc > 1.8 ? 0xff2e63 : 0xffa000, .12 * (u.sc || 1), .2); dmgE(T, u.dmg, dir); sparks(tp, 8, 0xffa000, 5); u.at = .6; if (near) snd('laser', { at: u.pos, gain: .25 }); }
  else if (u.wpn === 'fire') { const D = u.D, a = D.head.getWorldPosition(new V3()); u.at = .9; for (let i = 0; i < 3; i++) { const q = tp.clone().add(TV[5].set(rnd(-2, 2), 0, rnd(-2, 2))), v = q.sub(a), tt = Math.max(.4, v.length() / 30); proj({ p: a.clone(), v: v.divideScalar(tt).add(TV[6].set(0, 4.9 * tt, 0)), g: 9.8, r: .8, ar: 3.2, dmg: u.dmg, team: 'al', col: 0xff7a2a, size: .7 }); } line(a, tp.clone(), 0xff9a2e, .5, .25); if (near) snd('boom', { at: u.pos, gain: .35 }); }
  else if (u.wpn === 'claw') { u.at = .5; if (u.B) { if (Math.random() < .5) u.B.P.swL = .01; else u.B.P.swR = .01; } setTimeout(() => { if (T.alive) { dmgE(T, u.dmg, dir); sparks(tp, 8, 0xffffff, 5); } }, 350); }
  else if (u.wpn === 'big') { if (u.A) { actPunch(u.A); } setTimeout(() => { for (const X of TG) { const e = X.id; if (e.min && Math.hypot(e.pos.x - T.pos.x, e.pos.z - T.pos.z) < 4.5) dmgE(e, u.dmg, dir); } ring(T.pos, 1, 6, 0xffe1a0, .45); dust(T.pos.x, T.pos.y, T.pos.z, 5, 2.5); if (near) snd('slam', { at: T.pos, gain: .5 }); }, 160); }
  else { if (u.A) actPunch(u.A); dmgE(T, u.dmg, dir); sparks(tp, 6, 0xffffff, 4); if (near && Math.random() < .4) snd(u.wpn === 'sword' ? 'swing' : 'punch', { at: u.pos, gain: .3 }); }
}
function minTick(u, dt, t) {
  // hedef: oyuncu (savaştaysa) ya da en yakın ayaktaki dost
  u.rt -= dt; if (u.drop) { u.drop.t += dt; const k = Math.min(1, u.drop.t / u.drop.d); u.pos.lerpVectors(u.drop.a, u.drop.b, k); u.pos.y += Math.sin(k * PI) * u.drop.h; u.g.rotation.x += dt * 6; if (k >= 1) { u.drop = null; u.g.rotation.x = 0; u.pos.y = gnd(u.pos.x, u.pos.z); dust(u.pos.x, u.pos.y, u.pos.z, 4, 1.6, 0x9dff4a); } minPose(u, u.ph || 0, 0, dt); return; }
  if (u.rt <= 0) { u.rt = rnd(.35, .7); let best = null, bd = u.sight || 90; const P = G.player.position; if (MC.plTgt) { const d = Math.hypot(P.x - u.pos.x, P.z - u.pos.z); if (d < bd) { bd = d; best = 'pl'; } }
    for (const a of UN) if (a.team === 'al' && !a.down && !a.fly) { const d = Math.hypot(a.pos.x - u.pos.x, a.pos.z - u.pos.z); if (d < bd) { bd = d; best = a; } } u.tgt = best; }
  const T = u.tgt; let tx, tz, tr = 1.5;
  if (T === 'pl') { tx = G.player.position.x; tz = G.player.position.z; } else if (T && !T.down) { tx = T.pos.x; tz = T.pos.z; tr = T.B ? 2.6 * T.B.s / .6 : T.king ? 3 : T.kind === 'alien' ? 2.4 * (T.sc || 1) : T.kind === 'mon' ? 1.8 : 1.4; } else if (MC.rally) { tx = MC.rally.x + Math.cos(u.oa) * 10; tz = MC.rally.z + Math.sin(u.oa) * 10; } else { idle(u); minPose(u, u.ph || 0, 0, dt); return; }
  const d = Math.hypot(tx - u.pos.x, tz - u.pos.z);
  if (d > tr) mv(u, tx, tz, u.spd, dt); else { idle(u); u.h = Math.atan2(tx - u.pos.x, tz - u.pos.z); u.g.rotation.y = u.h; u.cd -= dt; if (u.cd <= 0 && T) { u.cd = 1.15 * rnd(.8, 1.3); u.b.position.z = .35; setTimeout(() => { u.b.position.z = 0; }, 140); if (T === 'pl') hurt(u.dmg, u.pos); else uHurt(T, u.dmg + 2); } }
  minPose(u, u.ph || 0, u.wk || 0, dt);
}
function spawnMinion(x, z, o) {
  o = o || {}; const s = o.s || rnd(1, 1.5), m = mkMinion(s); const u = unit({ team: 'en', kind: 'min', g: m.g, b: m.b, legs: m.legs, mat: m.mat, m, pos: m.g.position, spd: rnd(3.4, 4.8), dmg: o.dmg || 5, hpMax: o.hp || 30, sight: o.sight || 95 });
  u.min = true; u.r = .65 * s; u.ht = 1.4 * s; u.dk = 1; m.g.position.set(x, gnd(x, z), z);
  if (o.from) { u.drop = { a: o.from.clone(), b: m.g.position.clone(), t: 0, d: o.dd || rnd(1.6, 2.6), h: o.dh || 25 }; m.g.position.copy(o.from); }
  enemy(u); u.onHit = () => { u.mat.emissive.setScalar(.9); setTimeout(() => u.mat.emissive.setScalar(0), 90); };
  u.onDie = () => { spores(u.pos.x, u.pos.y + .8, u.pos.z, 26, .8, 3); snd('squash', { at: u.pos, gain: .35 }); MC.kills++; u.dying = .35; };
  return u;
}

/* =========================================================================================
   🎥 oyuncu kontrolü (ara sahnede karakteri hikâye oynatır) + kamera + ara sahne motoru
   ========================================================================================= */
const PC = { on: false, pos: new V3(), h: 0, spd: 0, run: false, air: false, vy: 0, down: false, gun: false, rifle: false, arms: null, punchT: -1, side: 1, kickT: 0, fk: 0, y: null, vis: true, aim: 0 };
function pcReset() { Object.assign(PC, { spd: 0, run: false, air: false, vy: 0, down: false, gun: false, rifle: false, arms: null, punchT: -1, kickT: 0, fk: 0, y: null, vis: true, aim: 0 }); }
function pcTake() { PC.on = true; PC.pos.copy(G.player.position); PC.h = G.facing; pcReset(); }
function pcApply() { if (!PC.on) return; const P = G.player.position; P.copy(PC.pos); P.y = PC.y != null ? PC.y : gnd(P.x, P.z); G.facing = PC.h; G.vel.set(0, 0, 0); G.vy = 0; G.onGround = !PC.air; G.charHolder.visible = PC.vis; }
function pcWalk(x, z, spd, dt, stop) { const dx = x - PC.pos.x, dz = z - PC.pos.z, d = Math.hypot(dx, dz); if (d < (stop || .2)) { PC.spd = 0; PC.run = false; return true; } const v = Math.min(spd, d / Math.max(dt, 1e-4)); PC.pos.x += dx / d * v * dt; PC.pos.z += dz / d * v * dt; PC.h = Math.atan2(dx, dz); PC.spd = spd; PC.run = spd > 4.2; return false; }
function pcPunch() { PC.punchT = 0; PC.side = -PC.side; snd('punch', { gain: .7 }); }
function pose(rig, dt) {
  if (PC.punchT >= 0) { PC.punchT += dt; rig.punch = { t: PC.punchT, side: PC.side }; if (PC.punchT > .34) PC.punchT = -1; } else rig.punch = null;
  if (PC.kickT > 0) PC.kickT = Math.max(0, PC.kickT - dt); rig.kickT = PC.kickT;
  G.animateStick(rig, dt, { speed: PC.spd, running: PC.run, airborne: PC.air, vy: PC.vy, down: PC.down, gun: PC.gun, rifle: PC.rifle, aimPitch: PC.aim, arms: PC.arms });
  if (PC.fk > 0) { const r = rig, k = PC.fk; r.legR.hip.rotation.x = -1.5 * k; r.legR.kn.rotation.x = .04; r.legL.hip.rotation.x = .45 * k; r.legL.kn.rotation.x = 1.75 * k; r.torso.rotation.x = -.38 * k; r.armL.sh.rotation.set(-.5, 0, 1.25 * k); r.armR.sh.rotation.set(.55, 0, -1.1 * k); }
  try { G.INV.holders.rifle.visible = !!PC.rifle; } catch (e) {}
}
const CAM = { on: false, p: new V3(), l: new V3() }, look = new V3();
const fwd = (h, d) => TV[10].set(Math.sin(h) * (d == null ? 1 : d), 0, Math.cos(h) * (d == null ? 1 : d));
function GH(x, z, h) { const p = W(x, z); p.y += h || 0; return p; }   // çöl merkezine göre nokta (zemin + h)
function camSet(p, l) { CAM.on = true; CAM.p.copy(p); CAM.l.copy(l); }
function camLerp(p0, p1, l0, l1, k) { CAM.on = true; CAM.p.lerpVectors(p0, p1, ss(k)); CAM.l.lerpVectors(l0, l1, ss(k)); }
function camBehind(p, h, dist, up, side, lookUp) { const f = fwd(h), r = TV[9].set(Math.cos(h), 0, -Math.sin(h)); CAM.on = true; CAM.p.set(p.x - f.x * dist + r.x * (side || 0), p.y + up, p.z - f.z * dist + r.z * (side || 0)); CAM.l.set(p.x + f.x * 4, p.y + (lookUp == null ? 1.2 : lookUp), p.z + f.z * 4); }
function camOrbit(c, r, h, a, ly) { CAM.on = true; CAM.p.set(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r); CAM.l.set(c.x, c.y + (ly == null ? 1.2 : ly), c.z); }
function cam(camera) { if (!CAM.on) return false; camera.position.copy(CAM.p); const g = gnd(CAM.p.x, CAM.p.z) + .5; if (camera.position.y < g) camera.position.y = g; look.copy(CAM.l); return true; }
const CS = { L: null, i: 0, t: 0, done: null };
function setCine(on) {
  document.body.classList.toggle('macCine', !!on); if (on) { pcTake(); G.RACE_LOCK = true; try { G.clearInputs(); } catch (e) {} }
  else { PC.on = false; CAM.on = false; G.RACE_LOCK = false; cap(''); try { G.clearInputs(); } catch (e) {} try { G.charHolder.visible = true; } catch (e) {} }
}
function cine(steps, done) { CS.L = steps; CS.i = -1; CS.done = done; CS.t = 0; setCine(true); nextStep(); }
function nextStep() { CS.i++; CS.t = 0; const s = CS.L && CS.L[CS.i]; if (!s) { const d = CS.done; CS.L = null; CS.done = null; setCine(false); if (d) d(); return; } if (s.cap) cap(s.cap, s.capD || Math.min(s.d || 4, 4.5)); if (s.s) try { s.s(); } catch (e) { console.warn('mac step', e); } }
function csTick(dt) {
  const s = CS.L && CS.L[CS.i]; if (!s) return; CS.t += dt; const k = s.d ? clamp(CS.t / s.d, 0, 1) : 0;
  try { if (s.u) s.u(k, CS.t, dt); if (s.cam) s.cam(k, CS.t); } catch (e) { console.warn('mac step', e); }
  if (s.until ? s.until() : CS.t >= s.d) { try { if (s.e) s.e(); } catch (e) { console.warn('mac step', e); } nextStep(); }
}
function csSkip() {
  let guard = 0; while (CS.L && guard++ < 200) {
    const s = CS.L[CS.i]; if (s && s.until && !s.skip) return; if (s) { try { if (s.u) s.u(1, s.d || 0, 0); if (s.e) s.e(); } catch (e) { console.warn(e); } }
    CS.i++; const n = CS.L[CS.i]; if (!n) { const d = CS.done; CS.L = null; CS.done = null; setCine(false); cap(''); $('macTitle').style.opacity = 0; if (d) d(); return; }
    CS.t = 0; if (n.s) try { n.s(); } catch (e) { console.warn(e); }
  }
}
document.head.insertAdjacentHTML('beforeend', '<style>body.macCine #macObj,body.macCine #macBoss,body.macCine #macQ{display:none!important}</style>');
$('macSkip').addEventListener('click', e => { e.stopPropagation(); if (!(G.elapsed < (MC.skipBlock || 0))) csSkip(); });

/* =========================================================================================
   📖 HİKÂYE
   ========================================================================================= */
const MC = { on: false, cp: 0, seg: null, inv: 0, kills: 0, plTgt: false, rally: null, qte: null, menu: false, tele: false, far: 0, fog: null, failing: false };
const S = { own: [] };
let SV = { cp: 0, done: false }; try { SV = Object.assign(SV, JSON.parse(localStorage.getItem('sftMacera') || '{}')); } catch (e) {}
function save() { try { localStorage.setItem('sftMacera', JSON.stringify(SV)); } catch (e) {} }
function checkpoint(n) { MC.cp = n; SV.cp = n; save(); }
function own(o) { S.own.push(o); if (o && o.isObject3D && !o.parent) G.scene.add(o); return o; }
const LATER = [];
function later(sec, fn) { LATER.push({ t: sec, fn }); }
function laterTick(dt) { for (let i = LATER.length - 1; i >= 0; i--) { const L = LATER[i]; L.t -= dt; if (L.t <= 0) { LATER.splice(i, 1); try { L.fn(); } catch (e) { console.warn('mac later', e); } } } }
function seg(name, o) { if (MC.seg && MC.seg.end) try { MC.seg.end(); } catch (e) {} MC.seg = Object.assign({ name, t: 0 }, o); if (o.start) o.start(); }
function cleanAll() {
  metaGone(); LATER.length = 0; CS.L = null; setCine(false); MC.seg = null; MC.qte = null; $('macQTE').classList.remove('on'); MC.plTgt = false; MC.rally = null; MC.far = 0; MC.fog = null;
  for (const u of UN.slice()) uDel(u); UN.length = 0; for (const e of EN) if (e.g && e.g.parent && e.kind !== 'min') e.g.parent.remove(e.g); EN.length = 0; TG.length = 0;
  for (const q of PR) G.scene.remove(q.m); PR.length = 0; for (const A of ACT.slice()) actDel(A);
  for (const o of S.own) { try { if (o.isObject3D) { if (o.parent) o.parent.remove(o); } else if (o.g && o.g.parent) o.g.parent.remove(o.g); } catch (e) {} } S.own = [];
  for (const k of Object.keys(S)) if (k !== 'own') delete S[k];
  INS.on = false; INS.c = null; dimReset(); obj(null); boss(null); $('macQ').style.display = 'none'; sftCard(null, false); black(false);
  metaGone(); try { G.charHolder.visible = true; G.INV.holders.rifle.visible = false; } catch (e) {} bodyCol(null);
}
function metaGone() { try { const MK = window.__meka && __meka.MK; if (S.meta && MK && MK.list.includes(S.meta)) __meka.removeMech(S.meta); if (MK && MC.botWas !== undefined) { MK.bot = MC.botWas; MC.botWas = undefined; } } catch (e) {} S.meta = null; }
function fail() {
  if (MC.failing) return; MC.failing = true; black(true); toast('💀 Yenildin — tekrar dene!', 2); snd('fall', { gain: .6 });
  setTimeout(() => { try { G.hp = G.HPMAX; G.dead = false; } catch (e) {} black(false); MC.failing = false; MC.inv = 2; if (MC.seg && MC.seg.retry) try { MC.seg.retry(); } catch (e) { console.warn(e); } }, 1300);
}
const BODY = { c: null };
function bodyCol(hex) { try { const m = G.playerRig.bodyMat; if (BODY.c == null) BODY.c = m.color.getHex(); if (hex == null) { m.color.setHex(BODY.c); BODY.c = null; } else m.color.setHex(hex); } catch (e) {} }
function pDist(p) { const P = G.player.position; return Math.hypot(P.x - p.x, P.z - p.z); }
function pcLerp(a, b, k, spd) { PC.pos.lerpVectors(a, b, k); if (a.distanceToSquared(b) > .01) PC.h = Math.atan2(b.x - a.x, b.z - a.z); PC.spd = k < 1 ? spd : 0; PC.run = spd > 4.2 && k < 1; }
function hold(o, A) { S.holdO = o; S.holdA = A || null; }   // taş kimin elinde (A yoksa oyuncu)
function warn(p, r, dur, cb, col) { const m = new THREE.Mesh(new THREE.RingGeometry(r * .82, r, 40).rotateX(-PI / 2), ADD(col || 0xff2a2a, { opacity: .7, side: THREE.DoubleSide })); m.position.set(p.x, p.y + .2, p.z); m.renderOrder = 4; own(m); const d = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-PI / 2), ADD(col || 0xff2a2a, { opacity: .15, side: THREE.DoubleSide })); m.add(d); S.warns = S.warns || []; S.warns.push({ m, t: 0, dur, cb, p: p.clone(), r }); }
function warnTick(dt) { const L = S.warns; if (!L) return; for (let i = L.length - 1; i >= 0; i--) { const w = L[i]; w.t += dt; const k = w.t / w.dur; w.m.material.opacity = .4 + .4 * Math.abs(Math.sin(w.t * 10)); w.m.scale.setScalar(.6 + .4 * Math.min(1, k * 1.5)); if (k >= 1) { if (w.m.parent) w.m.parent.remove(w.m); L.splice(i, 1); try { w.cb && w.cb(w.p, w.r); } catch (e) { console.warn(e); } } } }
function spikes(p, r, h, col, life) { const g = new THREE.Group(); g.position.copy(p); for (let i = 0; i < 6; i++) { const a = Math.random() * TAU, d = Math.random() * r * .7; const c = mk(new THREE.ConeGeometry(r * .22, h * rnd(.6, 1), 6), MS(col || 0x4a3426, { flatShading: true, roughness: 1, emissive: 0x2a5010, emissiveIntensity: .5 }), Math.cos(a) * d, 0, Math.sin(a) * d, g); c.rotation.set(rnd(-.3, .3), 0, rnd(-.3, .3)); } own(g); S.spk = S.spk || []; S.spk.push({ g, t: 0, life: life || 1.3, h }); dust(p.x, p.y, p.z, 6, r * .8); snd('stomp', { at: p, gain: .7 }); return g; }
function spikeTick(dt) { const L = S.spk; if (!L) return; for (let i = L.length - 1; i >= 0; i--) { const s = L[i]; s.t += dt; const up = Math.min(1, s.t / .16), dn = Math.max(0, (s.t - s.life) / .4); s.g.scale.y = Math.max(.01, up * (1 - dn)); s.g.position.y = s.g.userData.y0 == null ? (s.g.userData.y0 = s.g.position.y) : s.g.position.y; if (dn >= 1) { if (s.g.parent) s.g.parent.remove(s.g); L.splice(i, 1); } } }

/* ---------- 1) ÇÖLDEKİ TAŞ ---------- */
function ch1() {
  cleanAll(); checkpoint(0); mood('calm');
  const p0 = W(4, 136), w1 = W(13, 119), rs = W(24, 104), stand = W(21.6, 106.4), vS = W(-6, 126), vE = W(-34, 84), tp = W(-95, -135);
  S.rock = own(mk(new THREE.DodecahedronGeometry(1.5, 0), MS(0x9a7a56, { flatShading: true, roughness: 1 }), rs.x, rs.y + .6, rs.z));
  S.stone = own(mkStone()); S.stone.position.set(rs.x, rs.y + 2.3, rs.z); S.pil = own(beamMesh(0x7df9ff, .35, 45, .22)); S.pil.position.copy(rs);
  S.vil = stick(0x2a0f14, 0x1a1a1a); hat(S.vil, 'hood'); cape(S.vil, 0x3a0a10, .95); S.vil.g.visible = false;
  S.tmp = mkTemple(tp); own(S.tmp.g); S.beast = mkBeast({ s: 1 }); own(S.beast.g); S.beast.g.visible = false;
  const knock = new V3();
  cine([
    { d: 5, s: () => { PC.pos.copy(p0); PC.h = PI; title('SÜPER MACERA', 'Bölüm 1 · Çöldeki Taş', 4.6); riser(4.6, .5); }, cam: k => camLerp(GH(-40, 185, 22), GH(-6, 146, 3.2), GH(16, 112, 2), GH(4, 136, 1.3), k) },
    { d: 7, cap: 'Çölde tek başına bir gezinti…', u: k => pcLerp(p0, w1, k, 2.6), cam: k => { const p = PC.pos; camSet(TV[0].set(p.x + 6.5 - k * 2, p.y + 2.2, p.z + 3), TV[1].set(p.x, p.y + 1.3, p.z)); } },
    { d: 3.4, cap: 'Bu ışık da ne?', s: () => { snd('magic', { gain: .6 }); mood('myst'); }, u: k => { PC.spd = 0; PC.h = lerp(PI, ang(w1, rs), ss(k * 1.5)); }, cam: k => { const p = PC.pos, h = ang(p, rs); camBehind(p, h, 3.2 - k, 1.8, .8, 1.4); CAM.l.lerp(TV[2].copy(rs).setY(rs.y + 2.2), .7); } },
    { d: 4.4, u: k => pcLerp(w1, stand, k, 1.9), cam: k => camLerp(GH(30, 112, 2.6), GH(27, 108, 2.2), TV[3].copy(PC.pos).setY(PC.pos.y + 1.2), TV[4].copy(rs).setY(rs.y + 2), k) },
    { d: 3.6, cap: 'Parlayan bir taş…', u: (k) => { PC.h = ang(stand, rs); PC.arms = { R: [-1.5 + k * .2, .1, -.3], L: [0, 0, 0], k: 8 }; if (k > .45 && S.holdO !== S.stone) { hold(S.stone); snd('ding', { gain: .7 }); sparks(S.stone.position, 20, 0x7df9ff, 3); S.pil.visible = false; } }, cam: k => camOrbit(TV[5].copy(stand), 3.4, 1.6, ang(stand, rs) + 2.2 + k * .6, 1.2) },
    { d: 3.2, s: () => { mood('tense'); S.vil.g.visible = true; S.vil.pos.copy(vS); }, u: (k, t, dt) => { PC.arms = { R: [-2.4, .1, -.4], L: [-.3, 0, -.2], k: 6 }; walkTo(S.vil, stand.x - Math.sin(PC.h) * 1.3, stand.z - Math.cos(PC.h) * 1.3, 2.6, dt, .3); }, cam: k => { const f = fwd(PC.h + 1.15); camSet(TV[0].set(stand.x + f.x * 4.6, stand.y + 1.8, stand.z + f.z * 4.6), TV[1].set(stand.x - Math.sin(PC.h) * 1.5, stand.y + 1.4, stand.z - Math.cos(PC.h) * 1.5)); } },
    { d: 1.8, cap: 'Gölge!', s: () => { knock.copy(stand).addScaledVector(fwd(PC.h), 2.2); snd('swing', { gain: .8 }); }, u: (k, t, dt) => { const V = S.vil; V.h = ang(V.pos, stand); if (k < .45) { V.pos.lerp(TV[6].copy(stand).addScaledVector(fwd(PC.h), -.9), .25); V.spd = 6; V.run = true; } else { if (S.holdA !== V) { hold(S.stone, V); actPunch(V); snd('hit', { gain: .9 }); G.shake = .6; PC.down = true; dust(stand.x, stand.y, stand.z, 6, 1.6); } PC.arms = null; PC.pos.lerpVectors(stand, knock, ss((k - .45) / .55)); V.spd = 0; } }, cam: k => camOrbit(TV[5].copy(stand), 4.2, 1.2, PC.h + 1.4, 1) },
    { d: 3.6, u: (k, t, dt) => { const V = S.vil; walkTo(V, vE.x, vE.z, 7.5, dt, .5); if (k > .82 && V.g.visible) { V.g.visible = false; for (let i = 0; i < 40; i++) emit(PS, V.pos.x, V.pos.y + rnd(0, 2), V.pos.z, rnd(-2, 2), rnd(0, 2), rnd(-2, 2), rnd(.8, 1.6), 0x3a1030, -.2, .8); snd('magic', { gain: .4 }); } if (k > .7) PC.down = false; },
      e: () => { S.vil.g.visible = false; PC.down = false; }, cam: k => { const p = PC.pos; camSet(TV[0].set(p.x + 1.5, p.y + .6, p.z + 2.5), TV[1].lerpVectors(TV[2].copy(S.vil.pos).setY(S.vil.pos.y + 1), TV[3].copy(vE).setY(vE.y + 1), k * .5)); } },
  ], ch1b);
}
function ch1b() {
  const tp = S.tmp.g.position, bot = W(-95, -121), top = W(-95, -133.6, tp.y + 1.75), bp = W(-95, -110), V = S.vil; let beams = [];
  cine([
    { d: 2.2, s: () => { black(true); title('', 'Bu sırada… eski tapınakta', 2.2); }, e: () => { black(false); V.g.visible = true; V.pos.copy(bot); hold(S.stone, V); } },
    { d: 6, u: (k, t, dt) => { V.pos.lerpVectors(bot, top, k); V.pos.y = lerp(bot.y, top.y, ss(k * 1.25)); V.h = PI; V.spd = 2.4; }, e: () => { V.spd = 0; }, cam: k => camOrbit(TV[0].copy(tp), 24 - k * 6, 9 - k * 3, .5 + k * 1.1, 2) },
    { d: 3.8, u: k => { V.spd = 0; V.arms = { R: [-3 * Math.min(1, k * 2), 0, -.2], L: [-3 * Math.min(1, k * 2), 0, -.2], k: 7 }; if (k > .62) { if (S.holdA) { hold(null); snd('magic', { gain: .9 }); } S.stone.position.lerp(S.tmp.top, .25); S.tmp.sock.material.emissiveIntensity = (k - .62) * 6; } },
      e: () => { hold(null); S.stone.position.copy(S.tmp.top); S.tmp.sock.material.emissiveIntensity = 2.4; V.arms = null; }, cam: k => camSet(TV[0].set(tp.x + 3.2, tp.y + 3.3, tp.z + 4.6), TV[1].set(tp.x, tp.y + 3, tp.z)) },
    { d: 4.6, s: () => { riser(4.6, .8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = own(beamMesh(0x9dff4a, .5, 70, 0)); b.position.set(tp.x + Math.cos(a) * 8.6, tp.y, tp.z + Math.sin(a) * 8.6); beams.push(b); } },
      u: (k, t) => { S.tmp.runes.material.opacity = k; S.tmp.runes.rotation.y += .01; S.tmp.cracks.children.forEach(c => { c.material.opacity = clamp(k * 1.6 - .3, 0, 1); }); beams.forEach((b, i) => { b.material.opacity = clamp(k * 2 - i * .12, 0, .5); }); G.shake = Math.max(G.shake, .15 + k * .4); for (let i = 0; i < 6; i++) { const a = t * 3 + i, r = 6 + Math.random() * 9; emit(PS, tp.x + Math.cos(a) * r, tp.y + rnd(0, 6), tp.z + Math.sin(a) * r, -Math.sin(a) * 6, rnd(1, 4), Math.cos(a) * 6, 1.4, 0xd9b98a, 0, .4); } },
      cam: k => camLerp(GH(-70, -98, 14), GH(-75, -104, 9), TV[2].copy(tp).setY(tp.y + 2), TV[3].copy(tp).setY(tp.y + 4), k) },
    { d: 6.2, cap: 'Uyandı…', s: () => { hitBoom(.9); const B = S.beast; B.g.visible = true; B.g.position.set(bp.x, bp.y - 9, bp.z); B.g.rotation.y = PI * .15; snd('slam', { gain: 1 }); snd('monster', { gain: 1 }); dust(bp.x, bp.y, bp.z, 14, 5); ring(bp, 2, 30, 0x9dff4a, 1.2); },
      u: (k, t) => { const B = S.beast; B.g.position.y = lerp(bp.y - 9, bp.y, ss(k * 1.4)); B.P.roar = k > .55 ? Math.min(1, (k - .55) * 4) : 0; G.shake = Math.max(G.shake, .5 * (1 - k)); if (Math.random() < .5) dust(bp.x + rnd(-4, 4), bp.y, bp.z + rnd(-4, 4), 2, 3); V.arms = k > .6 ? { R: [-2.8, .3, -.3], L: [-2.8, -.3, -.3], k: 6 } : null; V.pos.lerp(TV[4].copy(top).add(TV[5].set(0, 0, -2)), .02); if (k > .55 && k < .58) snd('monster', { gain: 1 }); },
      cam: k => camLerp(GH(-88, -92, 1.2), GH(-86, -95, 1.6), TV[2].copy(bp).setY(bp.y + 2), TV[3].copy(bp).setY(bp.y + 6.5), k) },
    { d: 3.8, s: () => { snd('monster', { gain: .8 }); S.portal = own(glow(0x5a1a7a, .1)); S.portal.position.copy(V.pos).setY(V.pos.y + 1.2); }, u: k => { const B = S.beast; B.P.roar = Math.max(0, 1 - k * 2); B.g.rotation.y = lerp(PI * .15, ang(bp, W(0, 45)), ss(k)); S.portal.scale.setScalar(.1 + Math.sin(k * PI) * 4); V.g.scale.setScalar(Math.max(.01, 1 - ss((k - .4) * 2))); },
      e: () => { V.g.visible = false; S.portal.visible = false; }, cam: k => camOrbit(TV[0].copy(bp), 16, 5, 2.6 + k * .4, 4) },
  ], segG1);
}
function segG1() {
  mood('myst'); const m = W(0, 45); S.mk1 = own(mkMarker(0xffd98a)); S.mk1.position.copy(m);
  seg('iz', { start() { obj('🎯 Gölge’nin izini sür: ışığa yürü'); }, tick(dt) { if (pDist(m) < 11) { S.mk1.visible = false; obj(null); ch2(); } } });
}

/* ---------- 3) PUSU + SİNEMATİK DÖVÜŞ + TARAMALI ---------- */
function ch2() {
  MC.seg = null; mood('tense'); const B = S.beast, pp = G.player.position.clone(), h = ang(pp, W(-30, -60)), f = fwd(h).clone(), r = new V3(Math.cos(h), 0, -Math.sin(h));
  pp.y = gnd(pp.x, pp.z); const bp = pp.clone().addScaledVector(f, 11); bp.y = gnd(bp.x, bp.z); const lp = pp.clone().addScaledVector(f, 70); lp.y = gnd(lp.x, lp.z) + 30;
  const side = pp.clone().addScaledVector(r, 4.2), front = bp.clone().addScaledVector(f, -2.6), back = new V3(), b2 = bp.clone().addScaledVector(f, 3.2);
  const muzz = new V3(), chest = () => TV[7].copy(B.g.position).setY(B.g.position.y + 4.6);
  B.g.visible = true; B.g.position.copy(lp); B.g.rotation.y = h + PI; Object.assign(B.P, { roar: 0, die: 0, stag: 0, slam: 0, swL: 0, swR: 0, wk: 0 });
  cine([
    { d: 2.2, s: () => { PC.pos.copy(pp); PC.h = h; }, u: (k, t) => { if (Math.sin(t * 9) > .9) { G.shake = Math.max(G.shake, .35); snd('stomp', { gain: .4 }); } }, cam: k => camBehind(pp, h, 5.5 - k, 2.2, 1.2, 2) },
    { d: 2.2, u: k => { B.g.position.lerpVectors(lp, bp, ss(k)); B.g.position.y += Math.sin(k * PI) * 14 * (1 - k); B.P.crouch = k > .85 ? (k - .85) * 6 : 0; }, e: () => { B.g.position.copy(bp); B.P.crouch = 0; dust(bp.x, bp.y, bp.z, 14, 4); ring(bp, 1, 16, 0xffe1b0, .7); snd('slam', { gain: 1 }); G.shake = .9; }, cam: k => camSet(TV[0].copy(pp).addScaledVector(r, 14).addScaledVector(f, 4).setY(pp.y + 4), TV[1].lerpVectors(lp, bp, k).setY(lerp(lp.y, bp.y + 3, k))) },
    { d: 2.6, s: () => { hitBoom(.8); snd('monster', { gain: 1 }); }, u: k => { B.P.roar = Math.sin(Math.min(1, k * 1.3) * PI); PC.arms = { R: [-1.5, .25, -2], L: [-1.5, -.25, -2], k: 10 }; }, e: () => { B.P.roar = 0; }, cam: k => camBehind(pp, h, 3.2, .7, 1.1, 4.5) },
    // a) hücum + yana kaçış
    { d: 1.5, s: () => { PC.arms = null; mood('action'); }, u: (k, t, dt) => { B.g.position.lerpVectors(bp, TV[0].copy(pp).addScaledVector(f, 2.5), ss(k)); B.P.wk = 1; B.P.ph += dt * 9; if (k > .25) { const q = ss((k - .25) / .5); PC.pos.lerpVectors(pp, side, q); PC.y = gnd(PC.pos.x, PC.pos.z) + Math.sin(q * PI) * 1.7; PC.air = q < 1; } }, e: () => { PC.y = null; PC.air = false; B.P.wk = 0; snd('land', { gain: .7 }); }, cam: k => camSet(TV[0].copy(pp).addScaledVector(r, -9).addScaledVector(f, 3).setY(pp.y + 2.4), TV[1].copy(pp).addScaledVector(f, 3).setY(pp.y + 2)) },
    // b) üç yumruk
    { d: 1.5, s: () => { back.copy(B.g.position); }, u: (k, t, dt) => { const bpos = B.g.position, tgt = TV[0].copy(bpos).addScaledVector(TV[1].subVectors(PC.pos, bpos).setY(0).normalize(), 2.4); if (k < .3) pcLerp(side, tgt, k / .3, 6); else { PC.spd = 0; PC.h = ang(PC.pos, bpos); for (const q of [.35, .6, .85]) if (k >= q && (B.hq || 0) < q) { B.hq = q; pcPunch(); B.flash = 1; B.P.hurt = 1; sparks(TV[2].copy(PC.pos).addScaledVector(fwd(PC.h), 1).setY(PC.pos.y + 1.6), 10, 0xffffff, 6); snd('hit', { gain: .8 }); G.shake = .3; } } B.P.hurt *= .9; B.g.rotation.y = ang(bpos, PC.pos); }, e: () => { B.hq = 0; B.P.hurt = 0; }, cam: k => { const m = TV[0].lerpVectors(PC.pos, B.g.position, .5); camOrbit(m, 8, 2.5, h + 1.9 + k * .4, 2); } },
    // c) pençe → geri savrulma
    { d: 1.5, s: () => { back.copy(PC.pos).addScaledVector(TV[1].subVectors(PC.pos, B.g.position).setY(0).normalize(), 4.5); S.k0 = PC.pos.clone(); }, u: k => { B.P.swR = k * 1.15; if (k > .55) { if (!PC.down) { PC.down = true; snd('hit', { gain: 1 }); G.shake = .7; dust(PC.pos.x, PC.pos.y, PC.pos.z, 5, 1.5); } PC.pos.lerpVectors(S.k0, back, ss((k - .55) / .3)); } }, e: () => { B.P.swR = 0; PC.down = false; }, cam: k => camOrbit(TV[0].lerpVectors(PC.pos, B.g.position, .4), 10, 3, h - 1.6, 2.4) },
    // d) uçan tekme
    { d: 1.5, s: () => { S.k0 = PC.pos.clone(); }, u: k => { const tgt = TV[0].copy(B.g.position).addScaledVector(TV[1].subVectors(S.k0, B.g.position).setY(0).normalize(), 1.6); PC.h = ang(PC.pos, B.g.position); if (k < .35) { pcLerp(S.k0, TV[2].lerpVectors(S.k0, tgt, .45), k / .35, 7); } else { const q = ss((k - .35) / .4); PC.pos.lerpVectors(TV[2].lerpVectors(S.k0, tgt, .45), tgt, q); PC.y = gnd(PC.pos.x, PC.pos.z) + Math.sin(q * PI) * 2.6 + q * 1.2; PC.air = true; PC.fk = Math.min(1, q * 3); PC.spd = 0; if (q > .95 && !B.kicked) { B.kicked = true; B.P.stag = 1; B.flash = 1; sparks(chest(), 18, 0xffe08a, 7); snd('kick', { gain: 1 }); snd('hit', { gain: .9 }); G.shake = .6; } } B.P.stag *= .97; }, e: () => { B.kicked = false; PC.fk = 0; PC.air = false; PC.y = null; B.g.position.addScaledVector(f, 1.5); }, cam: k => camSet(TV[0].copy(B.g.position).addScaledVector(r, 7).addScaledVector(f, -6).setY(B.g.position.y + 2.5), TV[1].lerpVectors(PC.pos, B.g.position, .5).setY(PC.pos.y + 2)) },
    // e) iki kolla yere vuruş, oyuncu şok dalgasının üstünden atlar
    { d: 1.9, s: () => { S.k0 = PC.pos.clone(); B.P.stag = 0; }, u: k => { B.P.slam = k * 1.1; if (k > .72 && !B.sl) { B.sl = true; const p = TV[0].copy(B.g.position).addScaledVector(TV[1].subVectors(S.k0, B.g.position).setY(0).normalize(), 3); ring(p, 1, 18, 0xffe1b0, .8); dust(p.x, p.y, p.z, 14, 4); snd('slam', { gain: 1 }); G.shake = 1; } if (k > .68 && k < .98) { const q = (k - .68) / .3; PC.y = gnd(PC.pos.x, PC.pos.z) + Math.sin(q * PI) * 2.2; PC.air = true; } else { PC.y = null; PC.air = false; } PC.h = ang(PC.pos, B.g.position); }, e: () => { B.sl = false; B.P.slam = 0; PC.y = null; PC.air = false; }, cam: k => camOrbit(TV[0].lerpVectors(PC.pos, B.g.position, .5), 13, 4, h + 1.3 - k * .5, 2.5) },
    { d: 1.3, s: () => snd('monster', { gain: 1 }), u: k => { B.P.roar = Math.sin(k * PI); }, cam: k => { const p = PC.pos; camSet(TV[0].copy(p).addScaledVector(TV[1].subVectors(p, B.g.position).setY(0).normalize(), 1.6).setY(p.y + .5), TV[2].copy(B.g.position).setY(B.g.position.y + 5.5)); } },
    // g) bir anda taramalı!
    { d: 1.6, s: () => { PC.gun = PC.rifle = true; PC.aim = .3; snd('swing', { gain: .8 }); snd('robohit', { gain: .5 }); hitBoom(.6); }, u: k => { PC.h = ang(PC.pos, B.g.position); B.P.roar = Math.max(0, B.P.roar - .05); }, cam: k => { const p = PC.pos, hh = PC.h; camSet(TV[0].copy(p).addScaledVector(fwd(hh), 1.3).add(TV[1].set(Math.cos(hh) * -.9, 0, -Math.sin(hh) * -.9)).setY(p.y + 1.55), TV[2].copy(p).setY(p.y + 1.45)); } },
    { d: 3.1, s: () => { S.k0 = B.g.position.clone(); S.fireT = 0; }, u: (k, t, dt) => { PC.h = ang(PC.pos, B.g.position); B.g.position.lerpVectors(S.k0, b2, ss(k)); B.P.stag = .6 + Math.sin(t * 20) * .25; S.fireT -= dt; if (S.fireT <= 0) { S.fireT = .07; try { G.INV.holders.rifle.localToWorld(muzz.set(0, .085, .63)); } catch (e) { muzz.copy(PC.pos).setY(PC.pos.y + 1.4); } const c = chest().add(TV[8].set(rnd(-.8, .8), rnd(-1, 1), rnd(-.8, .8))); tracer(muzz, c); sparks(c, 5, 0xffe08a, 5); B.flash = 1; snd('rifle', { gain: .75 }); G.shake = Math.max(G.shake, .12); } }, e: () => { B.P.stag = 0; }, cam: k => { const p = PC.pos, hh = PC.h; camSet(TV[0].copy(p).addScaledVector(fwd(hh), -2.6).add(TV[1].set(Math.cos(hh) * .9, 0, -Math.sin(hh) * .9)).setY(p.y + 1.9), TV[2].copy(B.g.position).setY(B.g.position.y + 4)); } },
    { d: 2.6, s: () => snd('monster', { gain: .9 }), u: k => { B.P.die = ss(k * 1.3); if (k > .55 && !B.dn) { B.dn = true; dust(B.g.position.x, B.g.position.y, B.g.position.z, 18, 5); snd('slam', { gain: 1 }); G.shake = .9; } if (k > .5) { PC.gun = false; PC.rifle = false; } }, e: () => { PC.gun = PC.rifle = false; B.P.die = 1; }, cam: k => camOrbit(TV[0].copy(B.g.position), 15, 4, h + 2.4 - k * .6, 1.5) },
    // yürüyüp gider, canavar spor saçar
    { d: 4.8, s: () => { S.k0 = PC.pos.clone(); S.k1 = PC.pos.clone().addScaledVector(fwd(PC.h + PI), 9); mood('myst'); riser(4.8, .6); }, u: (k, t) => { pcLerp(S.k0, S.k1, k, 2.4); const p = B.g.position; spores(p.x, p.y + 1.5, p.z, 4, 2.5, 4); if (k > .3 && Math.random() < .4) spores(p.x, p.y + 3, p.z, 1, 3, 6, true); }, cam: k => { const p = B.g.position, d = TV[1].subVectors(p, PC.pos).setY(0).normalize(), sd = TV[3].set(d.z, 0, -d.x); camSet(TV[0].copy(p).addScaledVector(d, 9).addScaledVector(sd, 4).setY(p.y + 3.2), TV[2].copy(PC.pos).setY(PC.pos.y + 1.4)); } },
    { d: 5.8, s: () => { sftCard('Bölüm 1 tamamlandı', true); hitBoom(1); }, u: k => { const p = B.g.position; if (Math.random() < .5) spores(p.x, p.y + 6 + k * 40, p.z, 1, 6, 8, true); spores(p.x, p.y + 2, p.z, 2, 2, 5); }, e: () => sftCard(null, false), cam: k => { const p = B.g.position; camSet(TV[0].set(p.x - 22, p.y + 4, p.z - 16), TV[1].set(p.x, p.y + 8 + k * 50, p.z)); } },
  ], () => { checkpoint(1); segG2(); });
}

/* ---------- 4) BOZULMA: boyutlar arası kayma, ağaç uyanır ---------- */
function segG2() {
  mood('myst'); const m = W(52, -32); if (!S.mk2) S.mk2 = own(mkMarker(0xb388ff)); S.mk2.position.copy(m); S.mk2.visible = true; let gl = 0, d0 = null;
  seg('bozulma', {
    start() { obj('🎯 Çölde yürümeye devam et'); },
    tick(dt) {
      if (S.beast && S.beast.g.visible) { S.beast.g.position.y -= dt * .5; if (S.beast.g.position.y < gnd(S.beast.g.position.x, S.beast.g.position.z) - 6) S.beast.g.visible = false; }
      const P = G.player.position; if (!d0) d0 = P.clone(); const moved = Math.hypot(P.x - d0.x, P.z - d0.z);
      if (!gl && (this.t > 6 || moved > 14)) { gl = 1; toast('⚠️ Karakterin bozuluyor… boyutlar arasında kayıyorsun!', 3); obj('⚠️ S.F.T boyutları arasında kayıyorsun!'); mood('tense'); this.g0 = this.t; }
      if (gl) { const e = this.t - this.g0; this.sw = (this.sw || 0) - dt; if (this.sw <= 0) { this.sw = rnd(.45, 1.2); DM.glitch = rnd(.2, .45); dimSet(1 + Math.floor(Math.random() * 4)); } if (Math.random() < dt * 8) bodyCol(pick([0x00f0ff, 0xff2bd6, 0xffffff, 0x39ff14, 0xff3b2f])); if (e > 7.5) { bodyCol(null); dimSet(0); S.mk2.visible = false; obj(null); ch3(); } }
    },
  });
}
function ch3() {
  MC.seg = null; const tr = W(82, -78); S.tree = mkTree(); own(S.tree.g); const T = S.tree; T.g.position.copy(tr); T.g.rotation.y = ang(tr, G.player.position); T.P.wake = 0; T.inf = 0;
  const pp = G.player.position.clone(), hT = ang(tr, pp);
  cine([
    { d: 3.8, cap: 'Sporlar yeni bir yuva buldu…', s: () => { DM.glitch = 0; dimSet(0); mood('myst'); }, u: (k, t) => { for (let i = 0; i < 3; i++) { const q = Math.random(); emit(PB, lerp(pp.x, tr.x, q) + rnd(-6, 6), 30 + rnd(-5, 5) - q * 12, lerp(pp.z, tr.z, q) + rnd(-6, 6), (tr.x - pp.x) * .05, -.5, (tr.z - pp.z) * .05, 3, pick(SPC), 0, .2); } }, cam: k => camLerp(GH(40, -30, 12), GH(55, -48, 8), TV[2].copy(tr).setY(tr.y + 14), TV[3].copy(tr).setY(tr.y + 10), k) },
    { d: 4.6, s: () => riser(4.6, .8), u: (k, t) => { T.inf = ss(k); for (let i = 0; i < 6; i++) { const a = t * 4 + i * 1.05, y = (t * 5 + i * 3) % 22, r = 3.2 - y * .05; emit(PS, tr.x + Math.cos(a) * r, tr.y + y, tr.z + Math.sin(a) * r, -Math.sin(a) * 3, 1.2, Math.cos(a) * 3, 1.2, pick(SPC), 0, .5); } }, cam: k => camOrbit(TV[0].copy(tr), 22, 6 + k * 4, hT + .8 + k * 1.2, 10) },
    { d: 4.2, s: () => { snd('uproot', { gain: 1 }); }, u: (k, t) => { T.P.wake = ss(k * 1.2); G.shake = Math.max(G.shake, .4); if (Math.random() < .4) dust(tr.x + rnd(-4, 4), tr.y, tr.z + rnd(-4, 4), 3, 3, 0xb89a72); if (k > .6 && !T.rr) { T.rr = true; hitBoom(1); snd('monster', { gain: 1 }); } T.P.roar = k > .6 ? Math.sin((k - .6) / .4 * PI) : 0; }, e: () => { T.P.wake = 1; T.P.roar = 0; }, cam: k => camSet(TV[0].copy(tr).addScaledVector(fwd(hT), 13).setY(tr.y + 1), TV[1].copy(tr).setY(tr.y + 8 + k * 10)) },
    { d: 3, cap: 'Spor Ağacı peşinde! Kaç… ya da dövüş!', u: k => { T.g.rotation.y = hT; }, cam: k => camBehind(pp, ang(pp, tr), 5, 2.2, 1.4, 6) },
  ], () => { checkpoint(2); segTree(0); });
}
const TPH = [{ d: 1, help: ['neon'] }, { d: 2, help: [] }, { d: 3, help: ['gri'] }, { d: 4, help: ['neon', 'gri', 'kizil'] }];
function segTree(ph) {
  if (!S.tree) { S.tree = mkTree(); own(S.tree.g); S.tree.g.position.copy(W(82, -78)); }
  const T = S.tree; T.P.wake = 1; T.inf = 1; T.P.die = 0; T.g.visible = true; mood('action'); MC.plTgt = true; S.trPh = ph;
  const e = S.trE || (S.trE = enemy({ kind: 'tree', g: T.g, pos: T.g.position, r: 3.2, ht: 21, hpMax: 260, dk: 1, onHit: () => { T.flash = 1; }, onDie: () => treePhaseDone() }));
  e.alive = true; e.hp = e.hpMax; if (!EN.includes(e)) EN.push(e);
  const P = G.player.position; T.g.position.copy(P).addScaledVector(TV[0].set(P.x - DX(), 0, P.z - DZ()).normalize().multiplyScalar(-1), 30); T.g.position.y = gnd(T.g.position.x, T.g.position.z);
  dimSet(TPH[ph].d); DM.glitch = .8; for (const u of UN.filter(u => u.helper)) uDel(u);
  for (const id of TPH[ph].help) { const u = friendUnit(id, TV[0].copy(P).add(TV[1].set(rnd(-6, 6), 0, rnd(-6, 6)))); u.helper = true; sparks(u.pos.clone().setY(u.pos.y + 1), 30, 0xffffff, 6); ring(u.pos, .5, 6, 0xffffff, .6); }
  if (TPH[ph].help.length) toast('💠 ' + TPH[ph].help.map(i => FRD.find(f => f.id === i).n).join(', ') + ' ' + adT('yardıma geldi!'), 2.6);
  T.ai = { st: 'chase', t: 0, root: 5, spore: 8, sw: 0 };
  seg('agac', {
    start() { obj('⚔️ Spor Ağacı ile dövüş — ' + DIMS[TPH[ph].d].n + ' (' + (ph + 1) + '/4)'); },
    tick(dt) { treeAI(dt); boss('🌳 Spor Ağacı · ' + DIMS[TPH[ph].d].n, e.hp / e.hpMax); },
    retry() { segTree(S.trPh); },
  });
}
function treeAI(dt) {
  const T = S.tree, A = T.ai, P = G.player.position, p = T.g.position, d = Math.hypot(P.x - p.x, P.z - p.z), h = Math.atan2(P.x - p.x, P.z - p.z); A.t += dt;
  T.g.rotation.y = lerpAng(T.g.rotation.y, h, 1 - Math.exp(-2.5 * dt));
  if (A.st === 'chase') {
    if (d > 8) { const v = 3.7; p.x += Math.sin(h) * v * dt; p.z += Math.cos(h) * v * dt; p.y = gnd(p.x, p.z); T.P.wk = Math.min(1, T.P.wk + dt * 2); T.P.ph += dt * 3.2; if (Math.random() < dt * 2) { snd('gstep', { at: p, gain: .5 }); G.shake = Math.max(G.shake, .12); } } else T.P.wk = Math.max(0, T.P.wk - dt * 3);
    A.root -= dt; A.spore -= dt; A.sw -= dt;
    if (d < 10 && A.sw <= 0) { A.st = 'swipe'; A.t = 0; A.sw = 2.2; snd('monster', { at: p, gain: .6 }); warn(TV[0].copy(p).addScaledVector(fwd(h), 6).setY(p.y), 6, .75, null, 0xff8a2a); }
    else if (A.root <= 0) { A.root = rnd(5.5, 7.5); A.st = 'slam'; A.t = 0; const tp = P.clone(); tp.y = gnd(tp.x, tp.z); warn(tp, 3.6, 1.25, (q, r) => { spikes(q, r, 5.5); const Q = G.player.position; if (Math.hypot(Q.x - q.x, Q.z - q.z) < r + .3 && Q.y < q.y + 4) hurt(18, q); for (const u of UN) if (u.team === 'al' && Math.hypot(u.pos.x - q.x, u.pos.z - q.z) < r) uHurt(u, 30); }); }
    else if (A.spore <= 0) { A.spore = rnd(8, 10); for (let i = 0; i < 5; i++) { const a = TV[0].copy(p).setY(p.y + 19); const tp = P.clone().add(TV[1].set(rnd(-5, 5), 0, rnd(-5, 5))); tp.y = gnd(tp.x, tp.z); const tt = rnd(1.4, 1.9); proj({ p: a.clone(), v: tp.sub(a).divideScalar(tt).add(TV[2].set(0, 4.9 * tt, 0)), g: 9.8, r: .7, ar: 2.6, dmg: 9, team: 'en', col: 0x9dff4a, size: .55, big: true }); } snd('throw', { at: p, gain: .8 }); }
  } else if (A.st === 'swipe') { T.P.swR = A.t / 1.1; if (A.t > .6 && !A.hit) { A.hit = true; const fx = Math.sin(T.g.rotation.y), fz = Math.cos(T.g.rotation.y); if (d < 11.5 && ((P.x - p.x) * fx + (P.z - p.z) * fz) / Math.max(d, .1) > .2) hurt(16, p); for (const u of UN) if (u.team === 'al' && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < 11) uHurt(u, 25); dust(p.x + fx * 7, p.y, p.z + fz * 7, 8, 3); snd('slam', { at: p, gain: .8 }); G.shake = Math.max(G.shake, .5); } if (A.t > 1.1) { A.st = 'chase'; A.hit = false; T.P.swR = 0; } }
  else if (A.st === 'slam') { T.P.slam = A.t / 1.2; if (A.t > 1.2) { A.st = 'chase'; T.P.slam = 0; } }
}
const lerpAng = (a, b, k) => a + wrapA(b - a) * k;
function treePhaseDone() {
  const T = S.tree; T.P.stag = 1; snd('monster', { gain: 1 }); hitBoom(.7); spores(T.g.position.x, T.g.position.y + 8, T.g.position.z, 60, 4, 6);
  const nx = S.trPh + 1; if (nx >= 4) { ch4(); return; }
  MC.seg = null; DM.glitch = 1.4; obj('🌀 Boyut değişiyor…'); later(1.5, () => { if (MC.on && S.tree) { T.P.stag = 0; segTree(nx); } });
}
function ch4() {
  MC.seg = null; boss(null); obj(null); const T = S.tree, tp = T.g.position.clone(); for (const u of UN.filter(u => u.helper)) uDel(u); if (S.trE) S.trE.alive = false;
  cine([
    { d: 3.4, s: () => { DM.glitch = 0; dimSet(0); snd('monster', { gain: 1 }); }, u: k => { T.P.die = ss(k); T.P.stag = 0; if (k > .7 && !T.fell) { T.fell = true; dust(tp.x, tp.y, tp.z, 20, 7); snd('slam', { gain: 1 }); G.shake = 1; } }, cam: k => camOrbit(TV[0].copy(tp), 30, 8, 1 + k * .5, 6) },
    { d: 3.2, s: () => { riser(3.2, 1); mood('tense'); }, u: (k, t) => { if (Math.random() < .6) spores(tp.x + rnd(-6, 6), tp.y + 2, tp.z + rnd(-6, 6), 1, 3, 9, true); spores(tp.x, tp.y + 3, tp.z, 10, 8, 8); T.g.scale.setScalar(Math.max(.01, 1 - k * .9)); }, e: () => { flash(1.2); T.g.visible = false; snd('magic', { gain: 1 }); }, cam: k => camOrbit(TV[0].copy(tp), 26 - k * 10, 6, 1.6, 4 + k * 8) },
    { d: 4.8, cap: 'Çarpık Boyut', s: () => { dimSet(5); mood('wonder'); const P = G.player.position; FRD.forEach((f, i) => { const a = i / FRD.length * TAU, A = friendActor(f.id); A.pos.set(P.x + Math.cos(a) * 26, 0, P.z + Math.sin(a) * 26); A.pos.y = gnd(A.pos.x, A.pos.z); A.g.visible = true; }); },
      u: (k, t, dt) => { const P = PC.pos; FRD.forEach((f, i) => { const A = S.fr[f.id], a = i / FRD.length * TAU; walkTo(A, P.x + Math.cos(a) * 3.4, P.z + Math.sin(a) * 3.4, 3.4, dt, .3); }); }, cam: k => camOrbit(TV[0].copy(PC.pos), 40 - k * 22, 22 - k * 14, k * 2.2, 3) },
    { d: 4.4, cap: 'Boyut karışımı dostlar: “Bize yardım eder misin?”', u: (k, t) => { FRD.forEach((f, i) => { const A = S.fr[f.id]; A.spd = 0; A.h = ang(A.pos, PC.pos); A.arms = Math.sin(t * 6 + i) > 0 ? { R: [-2.9, .3, -.2], k: 9 } : null; }); }, e: () => FRD.forEach(f => { S.fr[f.id].arms = null; }), cam: k => { const p = PC.pos; camSet(TV[0].copy(p).addScaledVector(fwd(PC.h), -5.5 + k).setY(p.y + 2.4), TV[1].copy(p).setY(p.y + 1.3)); } },
  ], () => { checkpoint(3); segQuests(); });
}

/* ---------- 5) ÇARPIK BOYUT: boyut karışımı dostlar ve 6 yardım ---------- */
const FRD = [
  { id: 'piksel', n: 'Piksel', b: 0x00e5ff, hd: 0xff2bd6, hat: 'cube', wpn: 'ray', task: 'Dağılan piksel küpleri', N: 5 },
  { id: 'yanki', n: 'Yankı', b: 0xb388ff, hd: 0x7dfff1, hat: 'halo', wpn: 'magic', col: 0xb388ff, task: 'Sessiz yankı taşları', N: 3 },
  { id: 'neon', n: 'Neon Koşucu', b: 0x39ff14, hd: 0x101010, hat: 'visor', held: 'ray', wpn: 'ray', task: 'Spor yumrularını yok et', N: 6 },
  { id: 'gri', n: 'Gri Şövalye', b: 0x9a9a9a, hd: 0xe0e0e0, hat: 'helm', held: 'sword', wpn: 'sword', task: 'Kayıp kedisini getir', N: 1 },
  { id: 'kizil', n: 'Kızıl Büyücü', b: 0xff3b2f, hd: 0xffd2a6, hat: 'wizard', held: 'staff', wpn: 'magic', col: 0xff6a2a, task: 'Sönmüş fenerleri yak', N: 4 },
  { id: 'catlak', n: 'Çatlak', b: 0x222222, hd: 0xffffff, hat: 'crack', wpn: 'melee', task: 'Boyut çatlağını kapat', N: 1 },
];
function friendActor(id) {
  S.fr = S.fr || {}; if (S.fr[id]) { const A0 = S.fr[id]; if (!A0.g.parent) G.scene.add(A0.g); if (!ACT.includes(A0)) ACT.push(A0); A0.g.visible = true; A0.down = false; return A0; } const f = FRD.find(x => x.id === id), A = stick(f.b, f.hd); hat(A, f.hat); if (f.held) held(A, f.held, f.col); shards(A, [f.b, f.hd, 0xffffff]);
  A.post = (A2, dt) => { shardTick(A2, G.elapsed); if (A2.spin) A2.spin.rotation.y += dt * 2; if (A2.jumpT > 0) { A2.jumpT -= dt; A2.pos.y = gnd(A2.pos.x, A2.pos.z) + Math.abs(Math.sin(A2.jumpT * 9)) * .8; A2.air = A2.jumpT > 0; } };
  S.fr[id] = A; return A;
}
function friendUnit(id, p) { const f = FRD.find(x => x.id === id), A = friendActor(id); A.pos.copy(p); A.pos.y = gnd(p.x, p.z); A.g.visible = true; const u = unit({ team: 'al', kind: 'friend', keepA: true, A, pos: A.pos, wpn: f.wpn, col: f.col, spd: 5.6, rng: f.wpn === 'sword' || f.wpn === 'melee' ? 2 : 14, dmg: f.wpn === 'magic' ? 9 : f.wpn === 'ray' ? 5 : 8, rate: f.wpn === 'magic' ? 1.5 : .85, hpMax: 90 }); u.fid = id; return u; }
function segQuests() {
  dimSet(5); mood('wonder'); MC.plTgt = true; const C = W(0, 10), Q = S.q = {}, cols = [0xff2bd6, 0x00e5ff, 0xffe14a, 0x9dff6a, 0xff8a2a];
  const at = (r0, r1, a) => { const a2 = a == null ? Math.random() * TAU : a, r = rnd(r0, r1); return W(C.x - DX() + Math.cos(a2) * r, C.z - DZ() + Math.sin(a2) * r); };
  FRD.forEach((f, i) => { const A = friendActor(f.id), a = i / FRD.length * TAU; A.pos.copy(W(Math.cos(a) * 12, 10 + Math.sin(a) * 12)); A.h = ang(A.pos, C); A.spd = 0; });
  Q.piksel = { n: 0, items: Array.from({ length: 5 }, (_, i) => { const p = at(30, 85, i / 5 * TAU + .3); const m = own(mk(new THREE.BoxGeometry(1, 1, 1), MB(cols[i], { toneMapped: false }), p.x, p.y + 1.4, p.z)); glow(cols[i], 3, m, .7); const b = own(beamMesh(cols[i], .25, 30, .18)); b.position.copy(p); return { m, b, p, ok: false }; }) };
  Q.yanki = { n: 0, items: Array.from({ length: 3 }, (_, i) => { const p = at(40, 90, i / 3 * TAU + 1.2); const m = own(mk(new THREE.OctahedronGeometry(1, 0), MS(0x6a4a9a, { emissive: 0xb388ff, emissiveIntensity: .2, flatShading: true }), p.x, p.y + 1.6, p.z)); m.scale.set(.8, 2, .8); const b = own(beamMesh(0xb388ff, .3, 30, .18)); b.position.copy(p); return { m, b, p, ok: false }; }) };
  Q.neon = { n: 0, items: Array.from({ length: 6 }, (_, i) => { const p = at(25, 80, i / 6 * TAU + 2.1); const g = own(new THREE.Group()); g.position.copy(p); const m = mk(new THREE.SphereGeometry(.9, 10, 8), MS(0x3a5a1a, { emissive: 0x7dff3a, emissiveIntensity: .7, flatShading: true }), 0, .8, 0, g); glow(0x9dff4a, 3.5, m, .6); const it = { g, p, ok: false };
    it.e = enemy({ kind: 'pod', g, pos: g.position, r: 1, ht: 1.8, hpMax: 24, onHit: () => { m.material.emissiveIntensity = 2; setTimeout(() => m.material.emissiveIntensity = .7, 90); }, onDie: () => { spores(p.x, p.y + 1, p.z, 40, 1, 4); g.visible = false; snd('squash', { gain: .6 }); it.ok = true; Q.neon.n++; qDone('neon'); } }); return it; }) };
  { const p = at(70, 95, 4.4); const c = G.buildPet ? G.buildPet('cat', 0xd9a066) : null; const g = own(c ? c.g : mk(new THREE.BoxGeometry(.5, .4, .8), MS(0xd9a066))); g.position.copy(p); const b = own(beamMesh(0xffffff, .25, 30, .16)); b.position.copy(p); Q.gri = { n: 0, cat: g, pet: c, b, p, follow: false }; }
  Q.kizil = { n: 0, items: Array.from({ length: 4 }, (_, i) => { const p = at(30, 75, i / 4 * TAU + .8); const g = own(new THREE.Group()); g.position.copy(p); mk(new THREE.CylinderGeometry(.08, .1, 2.4, 8), MS(0x3a2a1a), 0, 1.2, 0, g); const o = mk(new THREE.SphereGeometry(.32, 12, 10), MS(0x553322, { emissive: 0x000000 }), 0, 2.6, 0, g); const b = own(beamMesh(0xff6a2a, .25, 30, .16)); b.position.copy(p); return { g, o, b, p, ok: false }; }) };
  { const p = at(45, 70, 5.6); const g = own(new THREE.Group()); g.position.copy(p); const rift = mk(new THREE.PlaneGeometry(2.2, 6), ADD(0xffffff, { opacity: .9, side: THREE.DoubleSide }), 0, 3.2, 0, g); const rr = mk(new THREE.RingGeometry(4.2, 4.6, 48).rotateX(-PI / 2), ADD(0x7df9ff, { opacity: .6, side: THREE.DoubleSide }), 0, .2, 0, g); glow(0xff6bd6, 9, rift, .6); Q.catlak = { n: 0, g, rift, rr, p, prog: 0, spawned: false }; }
  const done = {};
  function qDone(id) { if (done[id]) return; const f = FRD.find(x => x.id === id), q = Q[id]; if (q.n < f.N) { qUI(); return; } done[id] = true; const A = S.fr[id]; A.jumpT = 2.2; toast('💖 ' + f.n + ' ' + adT('çok mutlu! Teşekkürler!'), 2.4); snd('coin', { gain: .8 }); snd('magic', { gain: .5 }); sparks(A.pos.clone().setY(A.pos.y + 1.5), 30, f.b, 5); qUI(); if (Object.keys(done).length >= FRD.length) later(1.8, () => { if (MC.on && MC.seg && MC.seg.name === 'carpik') ch5(); }); }
  function qUI() { const el = $('macQ'); el.style.display = 'block'; el.innerHTML = '<b>' + adT('💞 Çarpık Boyut — dostlarına yardım et') + '</b><br>' + FRD.map(f => `<span class="${done[f.id] ? 'ok' : ''}">${done[f.id] ? '✅' : '⬜'} ${adT(f.n)}: ${adT(f.task)} (${Math.min(Q[f.id].n, f.N)}/${f.N})</span>`).join('<br>'); }
  qUI();
  seg('carpik', {
    start() { obj('💞 Herkese yardım et (6 dost)'); },
    tick(dt) {
      const P = G.player.position, t = G.elapsed;
      for (const it of Q.piksel.items) if (!it.ok) { it.m.rotation.x += dt; it.m.rotation.y += dt * 1.3; it.m.position.y = it.p.y + 1.4 + Math.sin(t * 2 + it.p.x) * .3; if (Math.hypot(P.x - it.p.x, P.z - it.p.z) < 2.4 && Math.abs(P.y - it.p.y) < 3) { it.ok = true; it.m.visible = it.b.visible = false; Q.piksel.n++; sparks(it.m.position, 20, it.m.material.color.getHex(), 5); snd('coin', { gain: .7 }); qDone('piksel'); } }
      for (const it of Q.yanki.items) if (!it.ok && Math.hypot(P.x - it.p.x, P.z - it.p.z) < 3) { it.ok = true; it.b.visible = false; it.m.material.emissiveIntensity = 2.2; Q.yanki.n++; ring(it.p, 1, 22, 0xb388ff, 1.4); snd('bell', { gain: .8 }); snd('ding', { gain: .6 }); qDone('yanki'); }
      for (const it of Q.neon.items) if (!it.ok) it.g.scale.setScalar(1 + Math.sin(t * 4 + it.p.z) * .08);
      for (const it of Q.kizil.items) if (!it.ok && Math.hypot(P.x - it.p.x, P.z - it.p.z) < 2.6) { it.ok = true; it.b.visible = false; it.o.material.emissive.setHex(0xff7a2a); it.o.material.emissiveIntensity = 2.5; glow(0xff8a3a, 3.5, it.o, .9); Q.kizil.n++; snd('magic', { gain: .6 }); sparks(it.o.getWorldPosition(new V3()), 20, 0xff8a3a, 4); qDone('kizil'); }
      { const q = Q.gri, A = S.fr.gri; if (!q.follow && !done.gri && Math.hypot(P.x - q.cat.position.x, P.z - q.cat.position.z) < 2.6) { q.follow = true; q.b.visible = false; snd('meow', { gain: .8 }); toast('🐱 ' + adT('Kedi seni takip ediyor — Gri Şövalye’ye götür!'), 2.4); }
        if (q.follow) { const tx = P.x - Math.sin(G.facing) * 1.6, tz = P.z - Math.cos(G.facing) * 1.6, c = q.cat.position, dd = Math.hypot(tx - c.x, tz - c.z); if (dd > 25) { c.x = tx - (tx - c.x) / dd * 3; c.z = tz - (tz - c.z) / dd * 3; } else if (dd > .3) { const v = Math.min(dd * 3, 16) * dt; c.x += (tx - c.x) / dd * v; c.z += (tz - c.z) / dd * v; q.cat.rotation.y = Math.atan2(tx - c.x, tz - c.z); } c.y = gnd(c.x, c.z); try { if (q.pet && q.pet.legs) q.pet.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 + i * PI) * .5 * Math.min(1, dd); }); } catch (e) {}
          if (Math.hypot(c.x - A.pos.x, c.z - A.pos.z) < 4) { q.follow = false; Q.gri.n = 1; snd('purr', { gain: .8 }); qDone('gri'); } } }
      { const q = Q.catlak; if (!done.catlak) { q.rift.scale.x = 1 + Math.sin(t * 13) * .15; q.rift.rotation.y += dt * .6; const inR = Math.hypot(P.x - q.p.x, P.z - q.p.z) < 4.4;
          if (inR && !q.spawned) { q.spawned = true; toast('⚠️ ' + adT('Çatlaktan spor yaratıkları çıkıyor — çemberde dayan!'), 2.4); for (let i = 0; i < 3; i++) spawnMinion(q.p.x + rnd(-8, 8), q.p.z + rnd(-8, 8), { hp: 24, dmg: 4 }); }
          q.prog = clamp(q.prog + (inR ? dt / 8 : -dt / 16), 0, 1); q.rr.material.opacity = .3 + q.prog * .7; q.rr.scale.setScalar(1 - q.prog * .3); if (inR) obj('🌀 ' + adT('Çatlak kapanıyor') + ' ' + Math.round(q.prog * 100) + '%'); else if (this.t % 1 < dt) obj('💞 Herkese yardım et (6 dost)');
          if (q.prog >= 1) { q.g.visible = false; Q.catlak.n = 1; ring(q.p, 1, 26, 0x7df9ff, 1.2); snd('magic', { gain: 1 }); flash(.5); obj('💞 Herkese yardım et (6 dost)'); qDone('catlak'); } } }
      for (const f of FRD) { const A = S.fr[f.id]; if (A && !A.jumpT) { A.h = lerpAng(A.h, ang(A.pos, P), .05); } }
    },
    prompt() { return null; },
    retry() { G.hp = G.HPMAX; },
  });
}

/* ---------- 6) DEVASALAR ÖTESİ: zaman geçer, taş bozulur, dev canavar yükselir, savaş ---------- */
function ch5() {
  MC.seg = null; $('macQ').style.display = 'none'; obj(null); for (const u of UN.slice()) if (u.min) { u.alive = false; uDel(u); } EN.length = 0;
  const P = G.player.position.clone(); P.y = gnd(P.x, P.z); const h0 = G.facing;
  cine([
    { d: 6.2, cap: 'Çarpık boyutta uzun zaman geçti… herkese yardım ettin.', s: () => { mood('sad'); DM.hueK = 9; PC.pos.copy(P); FRD.forEach((f, i) => { const A = friendActor(f.id), a = i / 6 * TAU; A.pos.set(P.x + Math.cos(a) * 6, 0, P.z + Math.sin(a) * 6); A.pos.y = gnd(A.pos.x, A.pos.z); A.jumpT = 0; }); },
      u: (k, t, dt) => { FRD.forEach((f, i) => { const A = friendActor(f.id), a = i / 6 * TAU + t * .35; walkTo(A, P.x + Math.cos(a) * 4.2, P.z + Math.sin(a) * 4.2, 2.4, dt, .2); A.arms = Math.sin(t * 4 + i) > .2 ? { R: [-2.8, .3, -.2], L: [-2.8, -.3, -.2], k: 6 } : null; }); PC.arms = Math.sin(t * 3) > 0 ? { R: [-2.8, .3, -.2], L: [-2.8, -.3, -.2], k: 6 } : null; }, cam: k => camOrbit(TV[0].copy(P), 17, 10 - k * 4, k * 2.6, 1.5) },
    { d: 3.6, cap: 'Artık bir aileyiz.', s: () => { mood('wonder'); DM.hueK = 1; PC.arms = null; PC.h = h0; }, u: (k, t, dt) => { FRD.forEach((f, i) => { const A = S.fr[f.id], a = h0 + PI + (i - 2.5) * .42; walkTo(A, P.x + Math.sin(a) * 2.6, P.z + Math.cos(a) * 2.6, 2.4, dt, .15); if (A.spd === 0) A.h = h0; A.arms = null; }); },
      cam: k => camSet(TV[0].copy(P).addScaledVector(fwd(h0), 6.5 - k * 1.5).setY(P.y + 1.9), TV[1].copy(P).setY(P.y + 1.3)) },
  ], () => { checkpoint(4); ch6(); });
}
const BF = () => W(32, -12), CPOS = () => W(0, -385);
function ensureTemple() { if (!S.tmp) { S.tmp = mkTemple(W(-95, -135)); own(S.tmp.g); } if (!S.stone) S.stone = own(mkStone()); S.stone.position.copy(S.tmp.top); S.stone.visible = true; S.tmp.sock.material.emissiveIntensity = 2.4; S.tmp.runes.material.opacity = 1; }
function ensureCol(rise) { if (!S.col) { S.col = mkColossus(); own(S.col.g); const c = CPOS(); S.col.g.position.set(c.x, gnd(c.x, c.z) - 2, c.z); } S.col.rise = rise; S.col.g.visible = true; }
function ch6() {
  MC.seg = null; obj(null); ensureTemple(); ensureCol(0); FRD.forEach(f => friendActor(f.id)); MC.far = 2400; MC.liveCine = false;
  const st = S.stone.position, tp = S.tmp.g.position, cp = S.col.g.position, bf = BF(), wh = W(0, 10);
  cine([
    { d: 2.4, cap: 'Ama sporlar boş durmadı…', s: () => { black(true); mood('tense'); }, e: () => { dimReset(); FRD.forEach(f => { S.fr[f.id].g.visible = false; }); black(false); } },
    { d: 5.2, s: () => riser(5.2, .9), u: (k, t) => { const c = new THREE.Color(0x39f3ff).lerp(new THREE.Color(0x9d3aff), ss(k)); stoneColor(S.stone, c.getHex()); for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, r = rnd(3, 7); emit(PS, st.x + Math.cos(a) * r, st.y + rnd(-1, 3), st.z + Math.sin(a) * r, -Math.cos(a) * r * .8, rnd(-1, 1), -Math.sin(a) * r * .8, 1.1, pick(SPC), 0, 0); } G.shake = Math.max(G.shake, k * .3); },
      cam: k => camSet(TV[0].set(st.x + 2.6 - k * .8, st.y + .6, st.z + 3.2 - k), TV[1].copy(st)) },
    { d: 6.8, cap: 'DEVASALARIN ÖTESİNDE', s: () => { hitBoom(1); snd('monster', { gain: 1 }); snd('thunder', { gain: .8 }); }, u: (k, t) => { S.col.rise = ss(k * 1.05); G.shake = Math.max(G.shake, .7 * (1 - k * .5)); for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; emit(PB, cp.x + Math.cos(a) * rnd(60, 110), cp.y + rnd(0, 20), cp.z + Math.sin(a) * rnd(60, 110), Math.cos(a) * 8, rnd(4, 12), Math.sin(a) * 8, rnd(3, 5), 0xb89a72, 0, .3); } },
      cam: k => camSet(TV[0].copy(bf).add(TV[2].set(-20 + k * 10, 2.5, 60)), TV[1].set(cp.x, cp.y + lerp(40, 215, ss(k)), cp.z)) },
    { d: 4.6, s: () => { MC.liveCine = true; MC.rally = bf; snd('monster', { gain: .7 }); }, u: k => { const n = Math.floor(k * 10); while ((S.born || 0) < n) { S.born = (S.born || 0) + 1; const sac = pick(S.col.J.sacs).getWorldPosition(new V3()); spawnMinion(bf.x + rnd(-40, 40), bf.z - rnd(15, 70), { from: sac, dd: rnd(1.8, 2.6), dh: 30 }); } },
      e: () => { MC.liveCine = false; }, cam: k => camSet(TV[0].copy(bf).add(TV[2].set(55, 14, 20)), TV[1].set(cp.x - 10, cp.y + 120 - k * 70, cp.z + 120 + k * 120)) },
    { d: 3.4, cap: 'Seni çağırıyor…', s: () => { dimSet(5); PC.pos.copy(wh); PC.h = ang(wh, cp); FRD.forEach((f, i) => { const A = S.fr[f.id], a = i / 6 * TAU; A.g.visible = true; A.pos.set(wh.x + Math.cos(a) * 3.5, 0, wh.z + Math.sin(a) * 3.5); A.pos.y = gnd(A.pos.x, A.pos.z); A.h = ang(A.pos, wh); }); S.tb = own(beamMesh(0x9dff4a, 1.6, 120, .45)); S.tb.position.copy(wh); snd('zap', { gain: .8 }); riser(3.4, 1); },
      u: (k, t) => { PC.y = gnd(wh.x, wh.z) + ss(k) * 7; PC.air = true; PC.arms = { R: [-2.2, .6, -.2], L: [-2.2, -.6, -.2], k: 6 }; S.tb.material.opacity = .3 + Math.sin(t * 20) * .1; spores(wh.x, wh.y + k * 7, wh.z, 2, 1.5, 4); FRD.forEach(f => { const A = S.fr[f.id]; A.h = ang(A.pos, wh); A.arms = { R: [-2.2, .2, -.3], k: 6 }; }); },
      e: () => { flash(1.4); dimReset(); FRD.forEach(f => { S.fr[f.id].g.visible = false; S.fr[f.id].arms = null; }); S.tb.visible = false; PC.y = null; PC.air = false; PC.arms = null; }, cam: k => camSet(TV[0].copy(wh).add(TV[2].set(6, 1.2, 6)), TV[1].copy(wh).setY(wh.y + 2 + k * 5)) },
    { d: 4.4, cap: 'Dostların yanında!', s: () => { PC.pos.copy(bf); PC.h = ang(bf, cp); dust(bf.x, bf.y, bf.z, 10, 2.5); snd('land', { gain: 1 }); mood('action'); const back = TV[0].copy(bf).add(TV[1].set(Math.cos(PC.h) * 7, 0, -Math.sin(PC.h) * 7)); back.y = gnd(back.x, back.z); S.pt = own(mk(new THREE.TorusGeometry(3.2, .35, 10, 40), MB(0xff6bd6, { toneMapped: false }), back.x, back.y + 3.4, back.z)); S.pt.rotation.y = PC.h + PI / 2; S.pt.scale.setScalar(.01); glow(0xff6bd6, 9, S.pt, .6); },
      u: (k, t, dt) => { S.pt.scale.setScalar(Math.max(.01, Math.min(1, k * 4)) * (k > .85 ? (1 - k) / .15 : 1)); if (k > .3) FRD.forEach((f, i) => { const A = S.fr[f.id]; if (!A.g.visible) { A.g.visible = true; A.pos.copy(S.pt.position).setY(gnd(S.pt.position.x, S.pt.position.z)); sparks(S.pt.position, 10, f.b, 5); } const a = PC.h + PI + (i - 2.5) * .5; walkTo(A, bf.x + Math.sin(a) * 4, bf.z + Math.cos(a) * 4, 6, dt, .3); if (A.spd === 0) A.h = PC.h; }); },
      e: () => { S.pt.visible = false; }, cam: k => { const f = fwd(PC.h), r = TV[4].set(Math.cos(PC.h), 0, -Math.sin(PC.h)); camSet(TV[5].copy(bf).addScaledVector(f, 9 - k * 2).addScaledVector(r, -5).setY(bf.y + 2.6), TV[6].copy(bf).addScaledVector(r, 3).setY(bf.y + 2.2)); } },
  ], () => { battleFriends(); segBattle1(); });
}
function battleFriends() { const bf = BF(); FRD.forEach((f, i) => { if (UN.some(u => u.fid === f.id)) return; const a = (i - 2.5) * .5, A = S.fr && S.fr[f.id]; const p = A && A.g.visible ? A.pos.clone() : TV[0].copy(bf).add(TV[1].set(Math.sin(a) * 5, 0, 5)); const u = friendUnit(f.id, p); u.home = TV[2].copy(bf).add(TV[3].set(rnd(-15, 15), 0, rnd(-20, -5))).clone(); }); }
function colAI(dt, cap, every, hard) {
  const C = S.col; if (!C || !C.g.visible || C.rise < .9) return; const A = C.ai || (C.ai = { sp: 0, ten: 4, met: 7 }), R = MC.rally || BF();
  let n = 0; for (const u of UN) if (u.min && u.alive) n++;
  A.sp -= dt; if (A.sp <= 0 && n < cap) { A.sp = every; const sac = pick(C.J.sacs).getWorldPosition(new V3()); spawnMinion(R.x + rnd(-50, 50), R.z - rnd(10, 70), { from: sac, dd: rnd(2, 3), dh: 35 }); }
  A.ten -= dt; if (A.ten <= 0) { A.ten = hard ? rnd(3.2, 4.8) : rnd(5, 7); const al = UN.filter(u => u.team === 'al' && !u.down && !u.fly); const tp = (Math.random() < .5 || !al.length ? G.player.position : pick(al).pos).clone(); tp.y = gnd(tp.x, tp.z);
    warn(tp, 4.4, 1.4, (q, r) => { spikes(q, r, 10, 0x2f3b22, 1.6); const Q = G.player.position; if (Math.hypot(Q.x - q.x, Q.z - q.z) < r + .3 && Q.y < q.y + 6) hurt(16, q); for (const u of UN) if (u.team === 'al' && Math.hypot(u.pos.x - q.x, u.pos.z - q.z) < r + .5) uHurt(u, 60); }); }
  A.met -= dt; if (A.met <= 0) { A.met = hard ? rnd(5, 7) : rnd(8, 11); const v = pick(C.J.vents).getWorldPosition(new V3()), tp = R.clone().add(TV[0].set(rnd(-45, 45), 0, rnd(-35, 25))); tp.y = gnd(tp.x, tp.z); const tt = rnd(3, 3.8);
    proj({ p: v, v: tp.clone().sub(v).divideScalar(tt).add(TV[1].set(0, 4.9 * tt, 0)), g: 9.8, r: 1.6, ar: 6.5, dmg: 14, team: 'en', col: 0x9dff4a, size: 1.7, big: true, life: 9, onHit: p => { for (let i = 0; i < 2; i++) spawnMinion(p.x + rnd(-3, 3), p.z + rnd(-3, 3)); } }); warn(tp, 6.5, tt, null, 0xffa02a); snd('throw', { gain: .6 }); }
}
function segBattle1() {
  MC.plTgt = true; MC.rally = BF(); MC.kills = 0; MC.far = 2400; mood('action'); ensureCol(1);
  seg('savas1', { start() {}, tick(dt) { colAI(dt, 14, 1.5); obj('⚔️ Minik canavarları durdur: ' + Math.min(MC.kills, 15) + '/15'); if (MC.kills >= 15) ch7(); }, retry() { G.hp = G.HPMAX; } });
}
function army(bf, h) {   // 🧙 orijinaller: oyuna daha önce eklediklerimiz (köylüler, Mia ve arkadaşları, arena canavarları, zombiler, İskelet Kral, dev uzaylılar, ejderha)
  const L = [], back = (x, z) => TV[0].copy(bf).addScaledVector(fwd(h), z).add(TV[1].set(Math.cos(h) * x, 0, -Math.sin(h) * x)).clone();
  const P4 = [-36, -12, 12, 36].map(x => back(x, -34));
  let NC = []; try { NC = (G.npcs || []).map(n => n.color).filter(c => c != null); } catch (e) {} if (NC.length < 4) NC = [0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00, 0x00acc1, 0x6d4c41];
  for (let i = 0; i < 10; i++) { const A = stick(NC[i % NC.length]); L.push(unit({ team: 'al', kind: 'human', A, pos: A.pos, wpn: 'melee', spd: 4.8, rng: 1.6, dmg: 6, rate: .65, hpMax: 50, grp: 0 })); }
  for (const [k, n] of [['girlA', 'Mia'], ['girlB', 'Luna'], ['girlC', 'Mita'], ['boy', 'Anime Erkek']]) { const A = stick(0xffffff); A.r.stick.visible = false; const u = unit({ team: 'al', kind: 'vrm', vk: k, nm: n, A, pos: A.pos, wpn: 'melee', spd: 5.4, rng: 1.7, dmg: 9, rate: .55, hpMax: 90, grp: 0 }); u.tag = nameTag(n); A.g.add(u.tag); L.push(u); }
  for (let i = 0; i < 4; i++) { let g = null; try { g = G.PLACEHOLDERS.monster(); } catch (e) {} if (!g) continue; const w = new THREE.Group(); w.add(g); w.scale.setScalar(1.6); own(w); L.push(unit({ team: 'al', kind: 'mon', g: w, parts: g.userData.parts, pos: w.position, wpn: 'claw', spd: 5, rng: 2.2, dmg: 10, rate: 1, hpMax: 120, grp: 1 })); }
  for (let i = 0; i < 3; i++) { let r = null; try { r = G.makeThemeRig('zombie'); } catch (e) {} if (!r) continue; r.stick.visible = true; const A = wrapRig(r); L.push(unit({ team: 'al', kind: 'zombie', A, pos: A.pos, wpn: 'melee', spd: 3.4, rng: 1.5, dmg: 7, rate: .9, hpMax: 70, grp: 1 })); }
  { let r = null; try { r = G.makeThemeRig('skeleton'); } catch (e) {} if (r) { r.stick.visible = true; const A = wrapRig(r, { s: 2.6 }); const gold = MS(0xd4a73a, { metalness: .8, roughness: .3, emissive: 0x3a2a00 }); const cr = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .1, 8, 1, true), gold); cr.position.y = .2; r.head.add(cr); for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.025, .08, 4), gold); sp.position.set(Math.sin(i * 1.256) * .13, .28, Math.cos(i * 1.256) * .13); r.head.add(sp); }
    const u = unit({ team: 'al', kind: 'king', A, pos: A.pos, wpn: 'big', spd: 4.2, rng: 3.6, dmg: 20, rate: 1.3, hpMax: 480, grp: 2 }); u.king = true; u.tag = nameTag('İskelet Kral', '#ffd54f'); u.tag.position.y = 2.6; A.g.add(u.tag); L.push(u); S.king = u; } }
  for (let i = 0; i < 8; i++) { let r = null; try { r = G.makeThemeRig('skeleton'); } catch (e) {} if (!r) continue; r.stick.visible = true; const A = wrapRig(r); L.push(unit({ team: 'al', kind: 'skel', A, pos: A.pos, wpn: 'sword', spd: 5.3, rng: 1.6, dmg: 6, rate: .7, hpMax: 60, grp: 2 })); }
  const mkA = window.__sehir && __sehir.makeAlien;
  if (mkA) for (let i = 0; i < 4; i++) { const lead = i === 3, m = mkA(lead), sc = lead ? 2.1 : 1.5; m.root.scale.setScalar(sc); own(m.root); const u = unit({ team: 'al', kind: 'alien', g: m.root, am: m, pos: m.root.position, wpn: 'eyes', spd: 4.2, rng: 32, dmg: 8, rate: .9, hpMax: 600, grp: 3, sc }); if (lead) { u.tag = nameTag('Uzaylı Lider', '#ff8ad6'); u.tag.position.y = 12.5; u.tag.scale.multiplyScalar(1 / sc * 4); m.root.add(u.tag); } L.push(u); }
  if (G.buildDragon) { try { const D = G.buildDragon(), w = new THREE.Group(); w.add(D.g); w.scale.setScalar(3); own(w); const u = unit({ team: 'al', kind: 'dragon', g: w, D, pos: w.position, wpn: 'fire', spd: 10, rng: 34, dmg: 12, rate: 1.3, hpMax: 999, fly: true, grp: 3, sight: 220 }); u.inv = true; u.ph = 0; L.push(u); S.dragon = u; } catch (e) { console.warn('ejderha', e); } }
  L.forEach(u => { const pp = P4[u.grp]; const p = pp.clone().add(TV[2].set(rnd(-4, 4), 0, rnd(-3, 3))); u.pos.copy(p); u.pos.y = u.fly ? p.y + 80 : gnd(p.x, p.z); u.h = h; if (u.A) { u.A.h = h; u.A.g.visible = false; } if (u.g) { u.g.visible = false; u.g.rotation.y = h; } u.home = TV[3].copy(bf).add(TV[4].set(rnd(-40, 40), 0, rnd(-30, 5))).clone(); u.start = p.clone(); u.out = p.clone().addScaledVector(fwd(h), 9); });
  return { L, P4 };
}
function nameTag(t, col) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.font = 'bold 34px system-ui,sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.7)'; x.strokeText(adT(t), 128, 44); x.fillStyle = col || '#ffffff'; x.fillText(adT(t), 128, 44); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); s.scale.set(1.6, .4, 1); s.position.y = 2.3; return s; }
function kindTick(u, dt, t) {   // orijinallerin kendi animasyonları
  const w = u.wk || 0; u.at = Math.max(0, (u.at || 0) - dt);
  if (u.kind === 'vrm' && u.A) { if (!u.av && !u.vf) { let r = null; try { r = G.vrmAvatarMake(u.vk, u.A.r); } catch (e) { r = null; } if (r && r !== 'wait') { u.A.g.add(r.o); u.av = r.av; } else if (!r) { u.vf = true; u.A.r.stick.visible = true; } } if (u.av && u.A.g.visible) { u.A.g.updateMatrixWorld(true); try { G.vrmAvatarPose(u.av); } catch (e) {} } return; }
  if (u.kind === 'mon') { const P = u.parts, ph = u.ph || 0, a = u.at > 0 ? Math.sin((1 - u.at / .5) * PI) : 0; P.legL.rotation.x = Math.sin(ph * 2) * .6 * w; P.legR.rotation.x = -Math.sin(ph * 2) * .6 * w; P.armL.rotation.x = -Math.sin(ph * 2) * .4 * w - a * 2.2; P.armR.rotation.x = Math.sin(ph * 2) * .4 * w - a * 2.2; P.torso.rotation.x = .1 * w + a * .3; P.head.rotation.y = Math.sin(t * .8 + u.oa) * .3; P.body.position.y = Math.abs(Math.sin(ph * 2)) * .06 * w; if (u.down > 0) { u.g.rotation.x = -1.3; } else u.g.rotation.x = 0; return; }
  if (u.kind === 'alien') { const m = u.am, ph = u.ph || 0; m.legs.forEach((L, i) => { L.hip.rotation.x = Math.sin(ph * 1.4 + i * PI) * .5 * w; L.kn.rotation.x = Math.max(0, Math.sin(ph * 1.4 + i * PI + 1)) * .7 * w; }); m.arms.forEach((A, i) => { A.sh.rotation.x = Math.sin(ph * 1.4 + i * PI) * .35 * w - (u.at > 0 ? 1.3 : 0); }); m.neck.rotation.y = Math.sin(t * .5 + u.oa) * .25; m.body.position.y = u.down > 0 ? -3 : 0; m.body.rotation.x = u.down > 0 ? -1.2 : 0; return; }
  if (u.kind === 'dragon') { const D = u.D; u.ph += dt * 3.2 * PI; const cur = Math.sin(u.ph); for (const Wn of [D.wingL, D.wingR]) { Wn.root.rotation.z = Wn.s * (cur * .75 + .1); Wn.root.rotation.y = 0; Wn.outer.rotation.z = -Wn.s * Math.sin(u.ph - .7) * .6; }
    D.neck.forEach((p, i) => { p.rotation.y = Math.sin(t * 1.3 - i * .5) * .08; p.rotation.x = (i ? -.12 : -.55) + .08 + Math.sin(t * 2 - i * .4) * .03; }); D.tail.forEach((p, i) => { p.rotation.y = Math.sin(t * 2.6 - i * .55) * .1; }); D.jaw.rotation.x = .1 + (u.at > 0 ? .55 : 0); u.g.rotation.y = u.h; return; }
}
function showU(u, on) { if (u.A) u.A.g.visible = on; if (u.B) u.B.g.visible = on; if (u.g) u.g.visible = on; }
function spawnMeta() {
  try { const MK = __meka.MK; MC.botWas = MK.bot; MK.bot = true; const M = __meka.spawn('meta', 200, { noCine: true }); if (M) { M.story = true; S.meta = M; } return M; } catch (e) { console.warn('meta', e); return null; }
}
function ch7() {
  MC.seg = null; obj(null); const P = G.player.position.clone(); P.y = gnd(P.x, P.z); const cp = S.col.g.position, h = ang(P, cp), wz = S.fr.kizil, wp = P.clone().addScaledVector(fwd(h), 3.5);
  let AR = null, circ = null, portals = [];
  cine([
    { d: 3.6, cap: '🧙 Kızıl Büyücü: “Orijinalleri çağırıyorum!”', s: () => { PC.pos.copy(P); PC.h = h; wz.g.visible = true; wz.pos.copy(wp); wz.h = h + PI; snd('magic', { gain: 1 }); circ = own(mk(new THREE.RingGeometry(.8, 1, 64).rotateX(-PI / 2), ADD(0xff6a2a, { opacity: .9, side: THREE.DoubleSide }), wp.x, wp.y + .2, wp.z)); },
      u: (k, t) => { wz.arms = { R: [-3, .1, 0], L: [-2.4, -.4, -.2], k: 8 }; wz.spd = 0; circ.scale.setScalar(1 + ss(k) * 26); circ.rotation.y += .02; if (wz.orb) { wz.orb.scale.setScalar(1 + k * 2); sparks(wz.orb.getWorldPosition(TV[6]), 3, 0xff8a3a, 3); } }, cam: k => camSet(TV[0].copy(wp).addScaledVector(fwd(h + PI), 3.4).add(TV[1].set(Math.cos(h) * 1.2, 0, -Math.sin(h) * 1.2)).setY(wp.y + .7), TV[2].copy(wp).setY(wp.y + 2)) },
    { d: 7.8, cap: 'Köylüler · Mia, Luna, Mita · Arena canavarları · İskelet Kral · Dev uzaylılar · Ejderha', s: () => { AR = army(P, h); for (const pp of AR.P4) { const g = own(new THREE.Group()); g.position.copy(pp).setY(pp.y + 4.5); g.rotation.y = h; mk(new THREE.TorusGeometry(4.2, .4, 10, 40), MB(0xffa24a, { toneMapped: false }), 0, 0, 0, g); mk(new THREE.CircleGeometry(4, 32), ADD(0xff8a3a, { opacity: .45, side: THREE.DoubleSide }), 0, 0, 0, g); g.scale.setScalar(.01); portals.push(g); } snd('portal', { gain: 1 }); riser(7.8, .7); },
      u: (k, t) => { portals.forEach((g, i) => { g.scale.setScalar(Math.max(.01, Math.min(1, (k - i * .08) * 5))); g.rotation.z += .02; }); const th = [.12, .3, .48, .64]; for (const u of AR.L) { const q = clamp((k - th[u.grp]) / .3, 0, 1); if (q > 0 && !u.shown) { u.shown = true; showU(u, true); sparks(u.pos.clone().setY(u.pos.y + 1), 6, 0xffa24a, 4); }
        if (u.fly) { u.pos.copy(u.start).setY(lerp(u.start.y + 80, gnd(u.start.x, u.start.z) + 24, ss(q))); } else if (q > 0) { u.pos.lerpVectors(u.start, u.out, q); u.pos.y = gnd(u.pos.x, u.pos.z); if (u.A) { u.A.spd = q < 1 ? 3.2 : 0; } if (u.B) { u.B.P.wk = q < 1 ? 1 : 0; u.B.P.ph += .1; } if (u.g) { u.wk = q < 1 ? 1 : 0; u.ph = (u.ph || 0) + .08; } } } wz.arms = { R: [-3, .1, 0], k: 6 }; },
      e: () => { for (const u of AR.L) { showU(u, true); u.shown = true; } portals.forEach(g => { g.visible = false; }); circ.visible = false; wz.arms = null; },
      cam: k => { const a = TV[0].copy(AR.P4[0]).addScaledVector(fwd(h), 26), b = TV[1].copy(AR.P4[3]).addScaledVector(fwd(h), 26); CAM.on = true; CAM.p.lerpVectors(a, b, ss(k)); CAM.p.y = Math.max(P.y, gnd(CAM.p.x, CAM.p.z)) + 9; CAM.l.lerpVectors(AR.P4[0], AR.P4[3], ss(k)); CAM.l.y = P.y + 3.5; } },
    { d: 5.8, cap: '🤖 200 METRE META!', s: () => { const M = spawnMeta(); hitBoom(1); mood('epic'); snd('jet', { gain: 1 }); S.mp0 = M ? M.pos.clone() : cp.clone(); }, u: (k, t) => { G.shake = Math.max(G.shake, .25); },
      cam: k => { const M = S.meta, q = M ? M.pos : S.mp0; camSet(TV[0].copy(P).addScaledVector(fwd(h), -14).setY(P.y + 3), TV[1].copy(q).setY(q.y + 60 + (1 - k) * 80)); } },
    { d: 3.4, cap: 'SAVAŞ!', s: () => { hitBoom(.9); snd('crowd', { gain: .8 }); for (const u of UN) if (u.team === 'al') u.home = TV[0].copy(P).addScaledVector(fwd(h), rnd(20, 55)).add(TV[1].set(rnd(-40, 40), 0, 0)).clone(); MC.liveCine = true; },
      e: () => { MC.liveCine = false; }, cam: k => { const c = TV[2].copy(P).addScaledVector(fwd(h), 14 + k * 8); camSet(c.setY(P.y + 1.4), TV[3].copy(P).addScaledVector(fwd(h), -20).setY(P.y + 3)); } },
  ], segBattle2);
}
function segBattle2() {
  MC.plTgt = true; MC.rally = BF(); MC.kills = 0; MC.far = 2400; mood('epic'); ensureCol(1); if (!S.meta) spawnMeta();
  seg('savas2', {
    tick(dt) {
      if (!this.lose) { colAI(dt, 26, .8, true); obj('⚔️ BÜYÜK SAVAŞ — minik canavar: ' + MC.kills + '/40'); if (MC.kills >= 40 || this.t > 110) { this.lose = .001; loseStart(); } }
      else { this.lose += dt; colAI(dt, 42, .3, true); S.col.P.roar = Math.max(0, S.col.P.roar - dt * .4); obj('⚠️ YENİLİYORUZ! Dayan… ' + Math.max(0, Math.ceil(9 - this.lose))); if (this.lose > 9) ch8(); }
    }, retry() { G.hp = G.HPMAX; },
  });
}
function loseStart() {
  const C = S.col; C.P.roar = 1; hitBoom(1); snd('monster', { gain: 1 }); snd('thunder', { gain: 1 }); ring(MC.rally, 20, 320, 0x9dff4a, 2.2); G.shake = 1.2; flash(.5);
  for (const u of UN) if (u.team === 'al' && !u.inv) { u.hp = 0; uHurt(u, 1); u.down = rnd(10, 14); } toast('⚠️ Devasa kükreme! Ordumuz yere serildi!', 3); mood('tense');
}
function ch8() {
  MC.seg = null; obj(null); const C = S.col, M = S.meta, hole = C.J.hole.getWorldPosition(new V3()), P = G.player.position.clone(); P.y = gnd(P.x, P.z); const hC = ang(P, hole); MC.thrown = false;
  const ok = M && window.__meka && __meka.MK.list.includes(M) && M.st !== 'dead' && M.kind === 'hum' && __meka.grabThrow;
  const mp = P.clone().addScaledVector(fwd(hC), -(ok ? M.H * .3 : 0));
  const steps = [];
  if (ok) {
    steps.push({ d: 2.6, cap: '🤖 Meta: “Tutun! Seni onun içine atıyorum!”', s: () => { PC.pos.copy(P); PC.h = hC + PI; M.pos.copy(mp); M.pos.y = gnd(mp.x, mp.z); M.h = hC; M.vel.set(0, 0, 0); M.act = null; M.st = 'bot'; M.tgt = null; mood('action'); }, u: () => { M.pos.x = mp.x; M.pos.z = mp.z; M.h = hC; M.vel.set(0, 0, 0); M.aiT = 1; }, cam: k => camSet(TV[0].copy(P).addScaledVector(fwd(hC), 12).setY(P.y + 2), TV[1].copy(mp).setY(mp.y + M.H * (.5 + k * .3))) });
    steps.push({ s: () => { PC.on = false; __meka.grabThrow(M, hole, () => { MC.thrown = true; }); }, until: () => MC.thrown || CS.t > 22, u: () => {}, cam: (k, t) => {
      const b = M.bd, pl = G.player.position, side = TV[5].set(Math.cos(M.h), 0, -Math.sin(M.h));
      if (b && b.ph === 'S1') { const pm = __meka.palmSeat(M, TV[3]), away = TV[2].subVectors(pl, M.pos).setY(0).normalize(); camSet(TV[0].copy(pl).addScaledVector(away, 10).addScaledVector(side, 4).add(TV[1].set(0, 2.2, 0)), TV[4].lerpVectors(pl, pm, .35)); }
      else if (b && b.ph === 'S2') { const pm = __meka.palmSeat(M, TV[3]); camSet(TV[0].copy(pm).addScaledVector(side, -18).addScaledVector(fwd(M.h), 12).add(TV[1].set(0, 4, 0)), pm); }
      else if (b && b.ph === 'T' && !(b.thr && b.thr.rel)) { camSet(TV[0].copy(pl).addScaledVector(side, -45).addScaledVector(fwd(M.h), 25).add(TV[1].set(0, 8, 0)), pl); }
      else { const d = TV[2].subVectors(hole, pl).normalize(); camSet(TV[0].copy(pl).addScaledVector(d, -14).setY(pl.y + 4), TV[1].copy(hole)); } } });
  } else {
    steps.push({ d: 3.2, cap: 'Fırlatılıyorsun!', s: () => { S.k0 = P.clone(); }, u: k => { PC.pos.lerpVectors(S.k0, hole, ss(k)); PC.y = lerp(S.k0.y, hole.y, ss(k)) + Math.sin(k * PI) * 40; PC.air = true; }, cam: k => { const pl = PC.pos; camSet(TV[0].copy(pl).add(TV[1].set(0, 6, 14)), hole); } });
  }
  steps.push({ d: .9, s: () => { flash(2); hitBoom(.9); snd('squash', { gain: 1 }); }, e: () => black(true), cam: () => camSet(TV[0].copy(hole).add(TV[1].set(0, 2, 10)), hole) });
  cine(steps, () => insideStart());
}

/* ---------- 7) CANAVARIN İÇİ: bekçiler + taşı zorla sök ---------- */
function battleHide(on) { for (const u of UN) showU(u, !on); if (S.col) S.col.g.visible = !on; if (S.meta && S.meta.J && S.meta.J.root) S.meta.J.root.visible = !on; }
function battleBase() {   // bölüm 5'ten devam: savaş alanı hazır
  ensureCol(1); FRD.forEach(f => friendActor(f.id)); battleFriends(); const bf = BF(), h = ang(bf, S.col.g.position); const AR = army(bf, h); for (const u of AR.L) { showU(u, true); u.pos.copy(u.out); if (!u.fly) u.pos.y = gnd(u.pos.x, u.pos.z); else u.pos.y = gnd(u.pos.x, u.pos.z) + 24; u.down = u.fly ? 0 : 8; }
  if (!S.meta) spawnMeta(); MC.rally = bf; MC.plTgt = true;
}
function insideStart() {
  MC.seg = null; for (const u of UN.slice()) if (u.min) { u.alive = false; uDel(u); } for (let i = EN.length - 1; i >= 0; i--) if (EN[i].min) EN.splice(i, 1);
  battleHide(true); INS.c = new V3(DX() + 150, FL, DZ() + 150); INS.on = true; S.ins = mkInside(INS.c); own(S.ins.g); MC.far = 0; MC.fog = { near: 10, far: 95, col: 0x2a0610 }; checkpoint(5);
  const c = INS.c; G.player.position.set(c.x, FL, c.z + 30); G.facing = PI; try { G.vel.set(0, 0, 0); G.vy = 0; } catch (e) {} PC.on = false; black(false); mood('tense'); title('', 'Canavarın içi', 2.4); MC.plTgt = true;
  S.stone2 = own(mkStone()); S.stone2.position.copy(S.ins.top);
  const gs = []; for (let i = 0; i < 4; i++) { const a = PI * .25 + i / 4 * PI * 1.5; gs.push(guardian(TV[0].set(c.x + Math.cos(a) * 16, FL, c.z - 6 + Math.sin(a) * 12))); }
  S.gk = 0; S.guards = gs;
  seg('ic', {
    tick(dt) { for (const e of gs) guardTick(e, dt); const left = gs.filter(e => e.alive).length; if (left) obj('⚔️ Bekçileri yen: ' + (4 - left) + '/4'); else obj('💎 Taşa git ve zorla çıkar (V)'); S.ins.org.scale.setScalar(1 + Math.sin(G.elapsed * 4) * .06); },
    prompt() { if (gs.some(e => e.alive) || MC.qte) return null; if (pDist(S.ins.top) < 6.5) return [adT('V — 💎 Taşı zorla çıkar'), qteStart]; return null; },
    retry() { G.player.position.set(c.x, FL, c.z + 30); for (const e of gs) if (!e.alive) continue; else { e.hp = e.hpMax; } },
  });
}
function guardian(p) {
  const B = mkBeast({ s: .5, body: 0x5a1a28, spike: 0x9dff4a, eye: 0xffe14a }); own(B.g); B.g.position.copy(p);
  const e = enemy({ kind: 'guard', g: B.g, pos: B.g.position, r: 1.3, ht: 3.4, hpMax: 120, onHit: () => { B.flash = 1; }, onDie: () => { snd('monster', { gain: .6 }); spores(B.g.position.x, B.g.position.y + 1.5, B.g.position.z, 50, 1.5, 4); } });
  e.B = B; e.ai = { cd: rnd(1, 2), sw: 0 }; return e;
}
function guardTick(e, dt) {
  const B = e.B, p = e.pos, P = G.player.position; if (!e.alive) { B.P.die = Math.min(1, B.P.die + dt * 1.4); if (B.P.die >= 1) { p.y -= dt * .8; if (p.y < FL - 3) B.g.visible = false; } return; }
  const d = Math.hypot(P.x - p.x, P.z - p.z), h = Math.atan2(P.x - p.x, P.z - p.z); B.g.rotation.y = lerpAng(B.g.rotation.y, h, 1 - Math.exp(-6 * dt)); const A = e.ai;
  if (A.sw > 0) { A.sw += dt; B.P.swL = A.sw / .9; if (A.sw > .5 && !A.hit) { A.hit = true; if (d < 3.4) hurt(9, p); snd('swing', { at: p, gain: .5 }); } if (A.sw > .9) { A.sw = 0; A.hit = false; B.P.swL = 0; } B.P.wk = 0; return; }
  if (d > 2.4) { p.x += Math.sin(h) * 4.4 * dt; p.z += Math.cos(h) * 4.4 * dt; B.P.wk = 1; B.P.ph += dt * 6; } else { B.P.wk = 0; A.cd -= dt; if (A.cd <= 0) { A.cd = rnd(1.1, 1.8); A.sw = .001; snd('monster', { at: p, gain: .35 }); } }
  p.y = FL; const c = INS.c, r = Math.hypot(p.x - c.x, p.z - c.z); if (r > 38) { p.x = c.x + (p.x - c.x) / r * 38; p.z = c.z + (p.z - c.z) / r * 38; }
}
function qteStart() { MC.qte = { v: 0, t: 0, j: 0 }; pcTake(); PC.h = ang(PC.pos, S.ins.top); G.RACE_LOCK = true; const q = $('macQTE'); q.querySelector('.hint').textContent = adT('Space / E / dokun — hızlı hızlı bas, taşı söküp çıkar!'); q.classList.add('on'); obj(null); mood('action'); riser(6, .5); }
function qtePress() { const q = MC.qte; if (!q) return; q.v = Math.min(1, q.v + .075); if (q.v >= 1) q.full = true; q.j = .12; sparks(S.ins.top, 5, 0x7df9ff, 3); snd('robohit', { gain: .3 }); G.shake = Math.max(G.shake, .15); }
function qteTick(dt) {
  const q = MC.qte; q.t += dt; if (!q.full) q.v = Math.max(0, q.v - dt * .15); q.j = Math.max(0, q.j - dt); $('macQTE').querySelector('.fl').style.width = (q.v * 100).toFixed(1) + '%';
  PC.arms = { R: [-1.45 + q.j * 2, .15, -.25], L: [-1.45 + q.j * 2, -.15, -.25], torso: -.15 - q.j, k: 14 }; PC.spd = 0; const top = S.ins.top; S.stone2.position.copy(top).add(TV[0].set(0, 0, q.v * .8)); S.ins.org.scale.setScalar(1 + Math.sin(q.t * 12) * .05 + q.v * .15);
  const P = PC.pos, h = PC.h; camSet(TV[1].copy(P).addScaledVector(fwd(h), -4.6).add(TV[2].set(Math.cos(h) * 2.2, 0, -Math.sin(h) * 2.2)).setY(P.y + 2.9), TV[3].lerpVectors(P, top, .6).setY(top.y - 1.2));
  if (q.v >= 1) { MC.qte = null; MC.skipBlock = G.elapsed + 2.2; $('macQTE').classList.remove('on'); ch9(); }
}
function ch9() {
  const top = S.ins.top.clone(); let bf = null;
  cine([
    { d: 2.6, s: () => { snd('magic', { gain: 1 }); snd('boom', { gain: 1 }); hitBoom(1); mood('epic'); }, u: k => { if (k < .35) S.stone2.position.lerp(TV[0].copy(PC.pos).setY(PC.pos.y + 1.4), .2); else { if (S.holdO !== S.stone2) { hold(S.stone2); flash(1.2); } PC.arms = { R: [-2.9, .2, -.1], L: [-.4, -.2, -.3], k: 6 }; } S.ins.org.scale.setScalar(Math.max(.25, 1.15 - ss(k) * .9)); G.shake = Math.max(G.shake, .4); },
      cam: k => { const P = PC.pos; camSet(TV[1].copy(P).addScaledVector(fwd(PC.h), 3.4).setY(P.y + 1.2), TV[2].copy(P).setY(P.y + 1.6)); } },
    { d: 1.4, s: () => flash(3), e: () => { INS.on = false; bf = BF(); if (S.ins.g.parent) S.ins.g.parent.remove(S.ins.g); for (const e of S.guards || []) e.g.visible = false; MC.fog = null; MC.far = 2400; battleHide(false); for (const u of UN) if (u.team === 'al') { u.down = 99; } PC.pos.copy(bf); PC.y = gnd(bf.x, bf.z) + 60; PC.air = true; S.halo = own(glow(0x7df9ff, 7, null, .8)); }, cam: () => camSet(TV[0].copy(top).add(TV[1].set(0, 2, 6)), top) },
    { d: 6.8, cap: 'Taş söküldü… dev canavar dağılıyor!', s: () => { snd('thunder', { gain: 1 }); snd('monster', { gain: 1 }); S.col.vein.emissive.setHex(0xffffff); },
      u: (k, t) => { const C = S.col, cp = C.g.position; C.rise = 1 - ss(k) * .8; C.J.body.scale.x = C.J.body.scale.z = 1 - k * .3; G.shake = Math.max(G.shake, .5); for (let i = 0; i < 6; i++) emit(PB, cp.x + rnd(-70, 70), cp.y + C.J.body.position.y + rnd(40, 240), cp.z + rnd(-50, 50), rnd(-6, 6), rnd(5, 18), rnd(-6, 6), rnd(2.5, 4.5), pick([0xffffff, 0x9dff4a, 0x7df9ff]), -1, .2); PC.y = gnd(bf.x, bf.z) + 60; S.halo.position.copy(PC.pos).setY(PC.y + 1); },
      e: () => { S.col.g.visible = false; }, cam: k => camSet(TV[0].copy(bf).add(TV[1].set(-30, 3, 70)), TV[2].copy(S.col.g.position).setY(S.col.g.position.y + 120 - k * 60)) },
    { d: 5.4, cap: 'Kahraman geri dönüyor.', s: () => { mood('wonder'); for (const u of UN) if (u.team === 'al') { u.down = 0; if (u.A) u.A.down = false; } }, u: (k, t) => { const g = gnd(bf.x, bf.z); PC.y = lerp(g + 60, g, ss(k)); PC.air = k < .98; S.halo.position.copy(PC.pos).setY(PC.y + 1); for (const u of UN) if (u.team === 'al' && u.A) { u.A.h = ang(u.pos, PC.pos); u.A.spd = 0; u.A.gun = u.A.rifle = false; u.A.arms = Math.sin(t * 5 + u.oa * 3) > 0 ? { R: [-2.9, .3, -.2], L: [-2.9, -.3, -.2], k: 8 } : null; } },
      e: () => { PC.y = null; PC.air = false; S.halo.visible = false; dust(bf.x, bf.y, bf.z, 8, 2.5); snd('land', { gain: .8 }); }, cam: k => { const y = PC.y == null ? bf.y : PC.y; camOrbit(TV[0].set(bf.x, y, bf.z), 13 - k * 3, 1.5 - (1 - k) * 4, .4 + k * 1.4, 1.2); } },
    { d: 6.4, s: () => { sftCard('SON · Macera tamamlandı', true); hitBoom(.8); snd('crowd', { gain: 1 }); }, u: (k, t) => { PC.arms = { R: [-2.9, .2, -.1], k: 6 }; for (const u of UN) if (u.team === 'al' && u.A) u.A.arms = Math.sin(t * 5 + u.oa * 3) > 0 ? { R: [-2.9, .3, -.2], L: [-2.9, -.3, -.2], k: 8 } : null; }, e: () => sftCard(null, false), cam: k => camOrbit(TV[0].copy(bf), 10 + k * 30, 2.5 + k * 30, 1.6 + k * .8, 1.5) },
  ], finish);
}
function finish() {
  try { G.progAdd(5000, null, adT('🌟 Süper Macera')); } catch (e) {} SV.cp = 0; SV.done = true; save();
  cleanAll(); MC.on = false; muKill(); toast('🌟 ' + adT('Süper Macera tamamlandı! +5000 💰'), 4); snd('coin', { gain: 1 });
}

/* =========================================================================================
   🌟 ışınlanma noktaları (köy + şehir), menü, başlat / devam / durdur
   ========================================================================================= */
const CPN = ['Çöldeki Taş', 'Bozulma', 'Spor Ağacı', 'Çarpık Boyut', 'Devasalar Ötesi', 'Canavarın İçi'];
const TP = { pts: [] };
function tpBuild(key, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); const y0 = (() => { try { return G.groundAt(x, z, -1e9); } catch (e) { return 0; } })(); g.position.y = isFinite(y0) ? y0 : 0;
  mk(new THREE.CylinderGeometry(1.7, 1.9, .28, 28), MS(0x4a4a5a, { roughness: .5, metalness: .4 }), 0, .14, 0, g); mk(new THREE.CylinderGeometry(1.35, 1.35, .05, 28), MB(0x7df9ff, { toneMapped: false }), 0, .3, 0, g);
  const r1 = mk(new THREE.TorusGeometry(1.25, .06, 8, 40), MB(0xffd98a, { toneMapped: false }), 0, 1.4, 0, g), r2 = mk(new THREE.TorusGeometry(.95, .05, 8, 40), MB(0x7df9ff, { toneMapped: false }), 0, 1.9, 0, g);
  const st = mk(new THREE.OctahedronGeometry(.32, 0), MB(0xffd98a, { toneMapped: false }), 0, 2.9, 0, g); glow(0xffd98a, 2.4, st, .9); g.add(beamMesh(0x7df9ff, .9, 14, .14));
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x2 = cv.getContext('2d'); x2.font = 'bold 54px system-ui,sans-serif'; x2.textAlign = 'center'; x2.lineWidth = 8; x2.strokeStyle = 'rgba(0,0,0,.75)'; x2.strokeText('🌟 SÜPER MACERA', 256, 82); x2.fillStyle = '#ffd98a'; x2.fillText('🌟 SÜPER MACERA', 256, 82);
  const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); lb.scale.set(4.4, 1.1, 1); lb.position.y = 3.9; g.add(lb);
  noShadow(g); G.scene.add(g); const P = { key, g, r1, r2, st, x, z }; TP.pts.push(P); return P;
}
function tpTick(dt) {
  const k = G.curKey;
  if (k === 'hub' && !TP.pts.some(p => p.key === 'hub')) tpBuild('hub', -7.5, 12.5);
  if (k === 'city' && G.CITY && G.CITY.lots && G.CITY.lots.plaza && !TP.pts.some(p => p.key === 'city')) { try { const A = G.AREAS.city, L = G.CITY.lots.plaza; tpBuild('city', A.cx + L.x + 6.5, A.cz + L.z + 17); } catch (e) {} }
  for (const p of TP.pts) { const on = p.key === k && !MC.on; p.g.visible = on; if (on && dt) { p.r1.rotation.x = PI / 2 + Math.sin(G.elapsed) * .2; p.r1.rotation.z += dt * 1.2; p.r2.rotation.x = PI / 2; p.r2.rotation.z -= dt * 1.8; p.st.rotation.y += dt * 2; p.st.position.y = 2.9 + Math.sin(G.elapsed * 2) * .15; if (Math.random() < dt * 8) emit(PS, p.x + rnd(-1, 1), p.g.position.y + .4, p.z + rnd(-1, 1), 0, rnd(1, 2.5), 0, 1.2, pick([0x7df9ff, 0xffd98a]), 0, .2); } }
}
function nearTP() { const P = G.player.position; for (const p of TP.pts) if (p.key === G.curKey && Math.hypot(P.x - p.x, P.z - p.z) < 3.2) return p; return null; }
function openMenu() {
  MC.menu = true; try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {} const el = $('macMenu');
  const cont = SV.cp > 0 ? `<button class="p" data-a="c">▶ ${adT('Devam et')} — ${adT('Bölüm')} ${SV.cp + 1}: ${adT(CPN[SV.cp] || '')}</button>` : '';
  el.innerHTML = `<h3>🌟 ${adT('Süper Macera')}</h3><p>${adT('S.F.T HISTORY — sinematik hikâye · gerilim müziği · ara sahneler (Space ile geç)')}${SV.done ? '<br>🏆 ' + adT('Bir kez tamamladın!') : ''}</p>${cont}<button class="${cont ? '' : 'p'}" data-a="n">🆕 ${adT('Baştan başla')}</button><button data-a="x">✖ ${adT('Kapat')}</button>`;
  el.style.display = 'block'; el.querySelectorAll('button').forEach(b => b.onclick = ev => { ev.stopPropagation(); const a = b.dataset.a; closeMenu(); if (a === 'c') start(SV.cp); else if (a === 'n') start(0); });
}
function closeMenu() { MC.menu = false; $('macMenu').style.display = 'none'; try { if (!G.touchMode && G.tryLock) G.tryLock(); } catch (e) {} }
function start(cp) {
  if (MC.on) return; if (G.giant) { try { G.showMsg(adT('🦖 Önce dev modunu kapat (B)'), 2); } catch (e) {} return; } try { if (G.RIDE && G.RIDE.on) G.rideExit(); } catch (e) {}
  MC.on = true; MC.cp = cp; MC.tele = true; muInit(); mood('calm'); let gone = false;
  const go = () => { if (gone || !MC.on) return; gone = true; MC.tele = false; runCP(cp); };
  const p = W(4, 136); try { G.teleportTo('desert', p.x, p.z, PI, adT('🌟 Süper Macera başlıyor…'), go); } catch (e) { console.warn(e); }
  const chk = () => { if (gone || !MC.on) return; if (G.curKey === 'desert' && !G.teleporting) go(); else setTimeout(chk, 400); }; setTimeout(chk, 900);
}
function runCP(cp) {
  cleanAll(); MC.cp = cp; if (cp <= 0) { ch1(); return; }
  title('SÜPER MACERA', adT('Devam') + ' · ' + adT(CPN[cp]), 3); const place = (x, z) => { const q = W(x, z); G.player.position.copy(q); try { G.vel.set(0, 0, 0); } catch (e) {} };
  if (cp === 1) { place(8, 44); segG2(); }
  else if (cp === 2) { place(40, -20); S.tree = mkTree(); own(S.tree.g); S.tree.g.position.copy(W(82, -78)); segTree(0); }
  else if (cp === 3) { place(0, 10); segQuests(); }
  else if (cp === 4) { place(0, 10); FRD.forEach(f => friendActor(f.id)); ch6(); }
  else { const b = BF(); place(b.x - DX(), b.z - DZ()); battleBase(); insideStart(); }
}
function abort(why) { if (!MC.on) return; cleanAll(); MC.on = false; muKill(); toast('🌟 ' + adT('Süper Macera duraklatıldı — ışınlanma noktasından devam edebilirsin'), 3.5); }
function holdTick() { const o = S.holdO; if (!o) return; if (S.holdA) handOf(S.holdA, o.position); else try { G.playerRig.armR.el.localToWorld(o.position.set(0, -.36, .05)); } catch (e) {} o.rotation.y += .05; }
function envTick() {
  const cam0 = G.camera, f = G.scene.fog;
  if (MC.fog && f) { f.near = MC.fog.near; f.far = MC.fog.far; f.color.setHex(MC.fog.col); if (cam0.far !== 260) { cam0.far = 260; cam0.updateProjectionMatrix(); } }
  else if (MC.far && f) { f.near = Math.max(f.near, 320); f.far = Math.max(f.far, MC.far * .85); if (cam0.far < MC.far) { cam0.far = MC.far; cam0.updateProjectionMatrix(); } }
  if (INS.on && INS.c) { const P = G.player.position, c = INS.c, r = Math.hypot(P.x - c.x, P.z - c.z); if (r > 39) { P.x = c.x + (P.x - c.x) / r * 39; P.z = c.z + (P.z - c.z) / r * 39; } if (P.y < FL - 4) { P.set(c.x, FL, c.z + 28); try { G.vel.set(0, 0, 0); G.vy = 0; } catch (e) {} } }
}
function ground(x, z, y, g) { if (INS.on && INS.c && Math.hypot(x - INS.c.x, z - INS.c.z) < 44 && (y == null || y > FL - 40)) return Math.max(g, FL); return g; }
function tick(dt) {
  uiTick(dt || 0); tpTick(dt || 0); psTick(PS, dt || 0); psTick(PB, dt || 0);
  if (!MC.on) return;
  if (!MC.tele && !G.teleporting && G.curKey !== 'desert') { abort('area'); return; }
  if (!dt) { pcApply(); holdTick(); envTick(); return; }
  MC.inv = Math.max(0, MC.inv - dt); laterTick(dt);
  if (!MU.ctx && MU.want && MU.want !== 'off' && muInit()) mood(MU.want);
  csTick(dt); if (CS.L || MC.qte) G.RACE_LOCK = true;
  if (MC.seg && !CS.L && MC.on) { MC.seg.t += dt; try { MC.seg.tick(dt); } catch (e) { console.warn('mac seg', e); } }
  if (MC.qte) qteTick(dt);
  tgBuild(); const t = G.elapsed, live = !CS.L || MC.liveCine;
  for (const u of UN.slice()) {
    if (u.dying != null) { u.dying -= dt; u.g.scale.multiplyScalar(Math.pow(.02, dt)); if (u.dying <= 0) { uDel(u); const i = EN.indexOf(u); if (i >= 0) EN.splice(i, 1); } continue; }
    if (live) { if (u.team === 'al') allyTick(u, dt, t); else minTick(u, dt, t); } else { if (u.A) u.A.spd = 0; if (u.B) u.B.P.wk = 0; }
    if (u.team === 'al' && u.kind !== 'vrm') kindTick(u, dt, t);
  }
  for (const A of ACT) actTick(A, dt); for (const u of UN) if (u.kind === 'vrm') kindTick(u, dt, t); for (const B of BEASTS) if (B.g.parent && B.g.visible) beastPose(B, dt, t);
  if (S.tree && S.tree.g.visible) treePose(S.tree, dt, t); if (S.col && S.col.g.visible) colPose(S.col, dt, t);
  warnTick(dt); spikeTick(dt); prTick(dt); ringTick(dt); lineTick(dt); dimTick(dt);
  pcApply(); holdTick(); envTick(); if (PC.on && PC.rifle) try { G.INV.holders.rifle.visible = true; } catch (e) {}
}
function key(code) {
  if (MC.qte) { if (code === 'Space' || code === 'KeyE' || code === 'KeyV' || code === 'Enter') qtePress(); return true; }
  if (CS.L) { if ((code === 'Space' || code === 'Enter' || code === 'KeyX') && !(G.elapsed < (MC.skipBlock || 0))) csSkip(); return true; }
  return false;
}
$('macQTE').querySelector('button').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); qtePress(); });
function prompt() { if (MC.menu || CS.L || G.dead) return null; if (!MC.on) { const p = nearTP(); return p ? [adT('V — 🌟 Süper Macera (ışınlanma noktası)'), openMenu] : null; } if (MC.seg && MC.seg.prompt) return MC.seg.prompt(); return null; }

window.__mac = {
  mk: { beast: mkBeast, beastPose, tree: mkTree, treePose, colossus: mkColossus, colPose, minion: mkMinion, minPose },   // 👹 inşaat menüsünden çağırma
  on: () => MC.on, targets: () => TG, ray: macRay, punch: macPunch, ground, get gOn() { return INS.on; }, ctl: () => MC.on && PC.on, pose, cam, look, tick, key, prompt, ui: () => MC.menu, P: null,
  start, abort, runCP, csSkip, openMenu, MC, S, CS, PC, UN, EN, DM, SV, FRD, dimSet, mood, MU, TP, INS, finish,
};
})(window.__sftG);
