/* 🚨 S.F.T · Polis, hapis ve ün (polis.js) — index.html yükler, sehir.js'nin eklenti yoluna (window.__sx) bağlanır.
   🚨 Şehirde suç işleyince (kavga, araba çalma, yıkım…) aranırsın: ⭐ yıldız arttıkça daha çok polis, polis arabası (siren) ve helikopter gelir.
   👮 Polis asla vurmaz ve öldürmez: yakalayıp tutuklar. Büyük bir tutuklama sahnesi döner (eller yukarı, kelepçe, polis arabası, karakol, sabıka fotoğrafı).
   ⚖️ Sonra seçersin: ⛓️ hapis yatarsın ya da 🔥 isyan çıkarıp havalandırmadan kaçarsın (gardiyanlar yakalarsa hücreye geri, kaçarsan polis yine arar).
   🌟 Ün: olağandışı şeyler yaptıkça (gökdelenin tepesi, yüksekten atlama, uçmak, dev olmak, meka, kovalamaca, firar…) takipçin artar, unvanların yükselir.
   Ayarlar → 👮 Polis ile kapatılabilir. Hapishane karakolun altında, yer altında. */
(function (G) {
'use strict';
if (!G || !G.THREE) return;
const T = G.THREE, $ = id => document.getElementById(id), tt = (tr, en) => G.LANG === 'en' ? en : tr;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built, CA = () => G.AREAS.city;
const say = (m, s = 1.8) => { try { G.showMsg(m, s); } catch (e) {} }, snd = (k, o) => { try { G.play(k, o || {}); } catch (e) {} }, news = t => { try { G.cyNews(t); } catch (e) {} };
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
const W = { on: true, stars: 0, lose: 0, cops: [], car: null, heli: null, arrestK: 0, cine: null, jail: null, esc: null, J: null, t: 0, chaseT: 0, buddyWas: false, look: new T.Vector3() };
try { W.on = localStorage.getItem('sftPolis') !== '0'; } catch (e) {}
const arrestable = () => !(G.flyingNow || G.giant || (window.__meka && __meka.on()) || (G.RIDE && G.RIDE.on) || G.player.position.y > 4 || G.player.position.y < -2);

/* =========================================================================================
   🌟 ÜN: olağandışı şeyler → takipçi + unvan
   ========================================================================================= */
const FM = { cd: {}, peak: 0, air: false, flyT: 0, last: 0 };
const TIERS = [[1e3, '🌟 Mahallenin ünlüsü', '🌟 Neighborhood celebrity'], [1e4, '⭐ Şehrin yıldızı', '⭐ City star'], [1e5, '💫 Ünlü', '💫 Famous'], [1e6, '🏆 Süperstar', '🏆 Superstar'], [1e7, '👑 Efsane', '👑 Legend']];
const fmt = v => v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'B' : String(v | 0);
const tierOf = v => { let t = -1; TIERS.forEach((x, i) => { if (v >= x[0]) t = i; }); return t; };
function fameAdd(k, v, label) {
  const F = window.__sehir && __sehir.FAME; if (!F) return; const now = performance.now();
  if (FM.cd[k] && now - FM.cd[k] < 45000) return; FM.cd[k] = now;
  if (window.__sosyal) { __sosyal.fame(v, label); return; }   // 📱 bildirim olarak telefona düşer (ekrana mesaj çıkmaz)
  const t0 = tierOf(F.v); F.v += v; F.show = 4; try { localStorage.setItem('sftUn', String(F.v | 0)); } catch (e) {}
  toast('🌟 +' + fmt(v) + ' ' + tt('takipçi', 'followers') + ' · ' + label);
  const t1 = tierOf(F.v); if (t1 > t0) { const n = tt(TIERS[t1][1], TIERS[t1][2]); banner(n, tt('Artık ' + fmt(F.v) + ' takipçin var!', 'You now have ' + fmt(F.v) + ' followers!')); news(tt('📰 Herkes onu konuşuyor: ', '📰 Everyone is talking about them: ') + n); snd('magic', { gain: .9 }); }
}
window.__fameAdd = fameAdd;
function fameTick(dt) {
  if (!inCity() || W.jail || W.esc || W.cine) return; FM.last -= dt; if (FM.last > 0) return; FM.last = .4;
  const P = G.player.position, og = !!G.onGround;
  if (og && P.y > 45) fameAdd('roof', 250, tt('🏙️ Gökdelenin tepesinde dikildin', '🏙️ You stood on top of a skyscraper'));
  if (!og) { FM.peak = Math.max(FM.peak, P.y); FM.air = true; } else if (FM.air) { const drop = FM.peak - P.y; if (drop > 60 && !G.flyingNow) fameAdd('drop', 350, tt('🪂 ' + Math.round(drop) + ' m yüksekten atladın', '🪂 You jumped from ' + Math.round(drop) + ' m')); FM.air = false; FM.peak = P.y; }
  if (G.flyingNow) { FM.flyT += .4; if (FM.flyT > 6) fameAdd('fly', 150, tt('🦸 Şehrin üstünde uçtun', '🦸 You flew over the city')); } else FM.flyT = 0;
  if (G.giant) fameAdd('giant', 300, tt('🦖 Dev olup şehri salladın', '🦖 You went giant in the city'));
  try { if (window.__meka && __meka.on()) fameAdd('meka', 300, tt('🤖 Dev bir meka kullandın', '🤖 You piloted a giant mech')); } catch (e) {}
  try { if (window.__cos && __cos.on()) fameAdd('cos', 250, tt('🔮 Kozmik küreyle şov yaptın', '🔮 Cosmic orb show')); } catch (e) {}
  try { if (G.WEB && G.WEB.att && !og) fameAdd('web', 150, tt('🕸️ Binalar arasında ağla sallandın', '🕸️ Web-swinging between buildings')); } catch (e) {}
  try { if (window.__metro && __metro.E.ride) fameAdd('metro', 40, tt('🚇 Yer altı metrosuyla gezdin', '🚇 Rode the underground metro')); } catch (e) {}
  if (W.stars >= 3) { W.chaseT += .4; if (W.chaseT > 20) fameAdd('chase', 400, tt('🚔 Canlı yayında polis kovalamacası', '🚔 Live-streamed police chase')); } else W.chaseT = 0;
}

/* =========================================================================================
   🖥️ arayüz: aranma göstergesi, ün bildirimleri, sinema şeritleri, seçim penceresi, hapis paneli
   ========================================================================================= */
document.head.insertAdjacentHTML('beforeend', `<style>
#polHud{position:fixed;left:50%;top:calc(46px + env(safe-area-inset-top));transform:translateX(-50%);z-index:12;display:none;padding:5px 14px;border-radius:12px;background:rgba(10,14,30,.82);border:1px solid rgba(255,80,80,.6);color:#fff;font:800 14px system-ui,sans-serif;text-align:center;pointer-events:none;box-shadow:0 0 18px rgba(255,40,40,.35)}
#polHud.on{display:block}#polHud small{display:block;font-weight:600;font-size:11px;opacity:.85}#polHud .bar{height:5px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:4px;overflow:hidden}#polHud .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff5252,#ffd54f)}
#polHud.blink{animation:polB .5s infinite alternate}@keyframes polB{from{border-color:#ff3b3b;box-shadow:0 0 18px rgba(255,40,40,.5)}to{border-color:#3b6bff;box-shadow:0 0 18px rgba(40,90,255,.5)}}
#polToast{position:fixed;left:50%;top:calc(92px + env(safe-area-inset-top));transform:translateX(-50%);z-index:13;padding:6px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(255,180,0,.92),rgba(255,90,160,.92));color:#fff;font:700 13px system-ui;opacity:0;transition:opacity .4s;pointer-events:none;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}#polToast.on{opacity:1}
#polBan{position:fixed;left:50%;top:30%;transform:translate(-50%,-50%) scale(.7);z-index:14;padding:16px 26px;border-radius:20px;background:radial-gradient(circle,#2a1a4a,#120a24);border:2px solid #ffd54f;color:#fff;text-align:center;font:900 26px system-ui;opacity:0;transition:all .45s;pointer-events:none;box-shadow:0 0 40px rgba(255,213,79,.5)}#polBan.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#polBan small{display:block;font:600 14px system-ui;opacity:.85;margin-top:4px}
#polBars{position:fixed;inset:0;z-index:20;pointer-events:none}#polBars:before,#polBars:after{content:'';position:absolute;left:0;right:0;height:0;background:#000;transition:height .5s}#polBars:before{top:0}#polBars:after{bottom:0}body.polCine #polBars:before,body.polCine #polBars:after{height:12%}
body.polCine #touchUI,body.polCine #kkBtn{display:none!important}body.jailed #touchUI .tb:not(#tbJump):not(#tbRun),body.jailed #webBar,body.jailed #roboModes{display:none!important}
#polTitle{position:fixed;left:50%;top:20%;transform:translateX(-50%);z-index:21;color:#fff;font:900 34px system-ui;text-shadow:0 0 18px rgba(255,40,40,.9),0 3px 0 #000;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center;white-space:nowrap}#polTitle.on{opacity:1}#polTitle small{display:block;font:700 15px system-ui;text-shadow:0 2px 0 #000}
#polSkip{position:fixed;right:16px;bottom:14%;z-index:21;color:#fff;font:600 12px system-ui;opacity:.75;display:none;pointer-events:none}body.polCine #polSkip{display:block}
#polFade{position:fixed;inset:0;z-index:22;background:#000;opacity:0;pointer-events:none;transition:opacity .6s}#polFlash{position:fixed;inset:0;z-index:23;background:#fff;opacity:0;pointer-events:none;transition:opacity .35s}
#polCard{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:21;display:none;padding:10px 18px;border-radius:12px;background:#f5f0e1;color:#222;font:700 15px ui-monospace,monospace;border:3px solid #222;text-align:center;box-shadow:0 6px 0 #222}#polCard.on{display:block}
#polDlg{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}#polDlg.on{display:flex}#polDlg .bx{width:min(420px,92vw);padding:16px;border-radius:18px;background:linear-gradient(160deg,#1a1f35,#2a1222);border:1px solid rgba(255,255,255,.2);color:#fff;font:14px system-ui;text-align:center}
#polDlg h3{margin:0 0 6px;font-size:20px}#polDlg p{margin:0 0 12px;opacity:.85}#polDlg button{display:block;width:100%;margin:8px 0;padding:12px;border-radius:12px;border:0;font:800 15px system-ui;cursor:pointer;color:#fff}#polDlg button small{display:block;font-weight:500;font-size:12px;opacity:.85}
#polJ{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:12;display:none;gap:8px;align-items:center;padding:8px 12px;border-radius:14px;background:rgba(10,12,22,.85);border:1px solid rgba(255,255,255,.2);color:#fff;font:700 14px system-ui}#polJ.on{display:flex}#polJ button{padding:8px 11px;border-radius:10px;border:0;font:700 13px system-ui;cursor:pointer;color:#fff;background:rgba(255,255,255,.15)}#polJ button.r{background:linear-gradient(135deg,#ff5252,#ff9800)}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="polHud"><span id="polS"></span><small id="polM"></small><div class="bar"><i id="polB"></i></div></div><div id="polToast"></div><div id="polBan"></div><div id="polBars"></div><div id="polTitle"></div><div id="polSkip">${tt('Space / dokun: geç ⏭', 'Space / tap: skip ⏭')}</div><div id="polFade"></div><div id="polFlash"></div><div id="polCard"></div>
<div id="polDlg"><div class="bx"><h3 id="polDT"></h3><p id="polDP"></p><button id="polDJ" style="background:linear-gradient(135deg,#455a64,#263238)"></button><button id="polDR" style="background:linear-gradient(135deg,#e53935,#ff9800)"></button></div></div>
<div id="polJ"><span id="polJT"></span><button id="polJS" type="button"></button><button id="polJR" class="r" type="button"></button></div>`);
for (const id of ['polDlg', 'polJ']) $(id).addEventListener('pointerdown', e => e.stopPropagation());
let toastT = 0; function toast(m) { const e = $('polToast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
let banT = 0; function banner(a, b) { const e = $('polBan'); e.innerHTML = ''; e.append(a); const s = document.createElement('small'); s.textContent = b; e.append(s); e.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => e.classList.remove('on'), 3200); }
function title(a, b) { const e = $('polTitle'); e.innerHTML = ''; if (!a) { e.classList.remove('on'); return; } e.append(a); if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } e.classList.add('on'); }
const fade = v => { $('polFade').style.opacity = v; }, flash = () => { const f = $('polFlash'); f.style.transition = 'none'; f.style.opacity = '1'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = '0'; })); snd('shutter', { gain: .9 }); };
function hud() {
  const h = $('polHud'), on = W.stars > 0 && inCity() && !W.jail && !W.esc && !W.cine; h.classList.toggle('on', on); if (!on) return;
  $('polS').textContent = '🚨 ' + '⭐'.repeat(W.stars) + '☆'.repeat(5 - W.stars);
  const ak = W.arrestK > .02;
  $('polM').textContent = ak ? tt('👮 Yakalanıyorsun! Kaç!', '👮 Getting caught! Run!') : !arrestable() ? tt('Seni yakalayamıyorlar… ama izliyorlar', 'They can\'t catch you… but they\'re watching') : W.lose > 1 ? tt('Gözden kayboluyorsun…', 'Losing them…') : tt('Polis seni arıyor', 'The police are after you');
  $('polB').style.width = (ak ? clamp(W.arrestK / 1.3, 0, 1) : clamp(W.lose / loseNeed(), 0, 1)) * 100 + '%'; h.classList.toggle('blink', ak);
}
const loseNeed = () => 10 + W.stars * 2.5;

/* =========================================================================================
   🔊 siren (WebAudio, iki tonlu)
   ========================================================================================= */
const SR = { ctx: null, g: null, o: null, lfo: null };
function siren(vol) {
  try {
    if (vol <= .001) { if (SR.g) SR.g.gain.setTargetAtTime(0, SR.ctx.currentTime, .15); return; }
    if (!SR.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; SR.ctx = new C(); SR.g = SR.ctx.createGain(); SR.g.gain.value = 0; SR.g.connect(SR.ctx.destination);
      SR.o = SR.ctx.createOscillator(); SR.o.type = 'square'; SR.o.frequency.value = 900; const f = SR.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; SR.o.connect(f); f.connect(SR.g);
      SR.lfo = SR.ctx.createOscillator(); SR.lfo.frequency.value = .55; const lg = SR.ctx.createGain(); lg.gain.value = 320; SR.lfo.connect(lg); lg.connect(SR.o.frequency); SR.o.start(); SR.lfo.start(); }
    if (SR.ctx.state === 'suspended') SR.ctx.resume(); SR.g.gain.setTargetAtTime(clamp(vol, 0, 1) * .05, SR.ctx.currentTime, .2);
  } catch (e) {}
}

/* =========================================================================================
   👮 polisler, polis arabası, helikopter
   ========================================================================================= */
function stickPerson(body, opt = {}) {
  const rig = G.createStickman(body, 0xf4f4f4), h = new T.Group(); h.add(rig.stick); G.scene.add(h);
  const M2 = c => new T.MeshStandardMaterial({ color: c, roughness: .6 });
  if (opt.cap) { const cap = new T.Mesh(new T.CylinderGeometry(.19, .2, .1, 14), M2(opt.cap)); cap.position.y = .14; rig.head.add(cap); const vi = new T.Mesh(new T.BoxGeometry(.24, .02, .12), M2(0x111111)); vi.position.set(0, .1, .14); rig.head.add(vi); }
  if (opt.badge) { const b = new T.Mesh(new T.BoxGeometry(.07, .08, .02), new T.MeshStandardMaterial({ color: 0xffd54f, metalness: .7, roughness: .3 })); b.position.set(.06, .45, .075); rig.torso.add(b); }
  if (opt.vest) { const v = new T.Mesh(new T.CylinderGeometry(.11, .11, .3, 10), M2(opt.vest)); v.position.y = .36; v.scale.z = .8; rig.torso.add(v); }
  h.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { rig, h, pos: h.position, face: 0, sp: 0, stuck: 0, said: 0 };
}
function freeSpot(x, z) { const v = V3.set(x, .3, z); try { G.collideObstacles(v, .6, 0); } catch (e) {} return Math.hypot(v.x - x, v.z - z) < .01 && G.groundAt(x, z, 1) < 1; }
function copSpawn(near) {
  const P = G.player.position; for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, r = near ? R(6, 12) : R(30, 44), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (!freeSpot(x, z)) continue;
    const c = stickPerson(0x1e3a8a, { cap: 0x0d1b4a, badge: true }); c.pos.set(x, G.groundAt(x, z, 2), z); W.cops.push(c); return c; }
  return null;
}
function copRemove(c) { G.scene.remove(c.h); W.cops.splice(W.cops.indexOf(c), 1); }
function roadLine(P) {   // en yakın yol çizgisi: { axis, line, at, along }
  const Gd = G.CYGRID, A = CA(), lx = P.x - A.cx, lz = P.z - A.cz; let best = null;
  for (let k = 0; k <= Gd.CG; k++) { const r = Gd.road(k); const dx = Math.abs(lx - r), dz = Math.abs(lz - r); if (!best || dx < best.d) best = { d: dx, axis: 'z', c: r }; if (dz < best.d) best = { d: dz, axis: 'x', c: r }; }
  return best;
}
function carEnsure() {
  if (W.car) return W.car; const P = G.player.position, A = CA(), rl = roadLine(P); if (!rl || rl.d > 40) return null;
  const c = { police: true, col: 0x1a237e }, g = G.cyCarMesh(c); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); G.scene.add(g);
  const lx = P.x - A.cx, lz = P.z - A.cz, s0 = rl.axis === 'x' ? lx : lz, dir = Math.random() < .5 ? 1 : -1, s = s0 - dir * 75;
  W.car = { c, g, axis: rl.axis, line: rl.c, s, dir, v: 0, stopped: false, dropped: false }; return W.car;
}
function carPos(car, out) { const A = CA(), lane = 3.2 * car.dir; return car.axis === 'x' ? out.set(A.cx + car.s, 0, A.cz + car.line + lane) : out.set(A.cx + car.line - lane, 0, A.cz + car.s); }
function carTick(dt) {
  const car = W.car; if (!car) return; const P = G.player.position, A = CA(), tgt = car.axis === 'x' ? P.x - A.cx : P.z - A.cz, d = (tgt - car.s) * car.dir;
  if (W.cine && W.cine.carGo) { car.v = Math.min(18, car.v + dt * 6); car.s += car.v * car.dir * dt; }
  else if (!W.cine) { const want = d > 10 ? 15 : 0; car.v += clamp(want - car.v, -12 * dt, 6 * dt); car.s += car.v * car.dir * dt; if (d < -40 || Math.abs((car.axis === 'x' ? P.z - A.cz : P.x - A.cx) - car.line) > 60) { carRemove(); return; }
    if (car.v < .5 && d < 12 && !car.dropped) { car.dropped = true; for (let i = 0; i < 2; i++) { const cp = copSpawn(true); if (cp) { carPos(car, cp.pos); cp.pos.x += R(-2, 2); cp.pos.z += R(-2, 2); } } snd('door', { at: carPos(car, V1) }); } }
  carPos(car, car.g.position); car.g.position.y = 0; car.g.rotation.y = car.axis === 'x' ? (car.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (car.dir > 0 ? 0 : Math.PI);
  const f = Math.floor(G.elapsed * 6) % 2; if (car.c.lr) { car.c.lr.material.emissiveIntensity = f ? 3 : .2; car.c.lb.material.emissiveIntensity = f ? .2 : 3; }
}
function carRemove() { if (W.car) { G.scene.remove(W.car.g); W.car = null; } }
function heliTick(dt) {
  const need = W.stars >= 4 && inCity() && !W.cine && !W.jail && !W.esc;
  if (!need) { if (W.heli) { G.scene.remove(W.heli.g); W.heli = null; } return; }
  if (!W.heli) { const g = new T.Group(), M2 = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .5 }, o || {}));
    const body = new T.Mesh(new T.CapsuleGeometry(1.1, 2.4, 6, 12).rotateX(Math.PI / 2), M2(0x1a237e, { metalness: .4 })); g.add(body);
    const glass = new T.Mesh(new T.SphereGeometry(1.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), M2(0x90caf9, { metalness: .6, roughness: .1 })); glass.position.z = 1.3; g.add(glass);
    const tail = new T.Mesh(new T.CylinderGeometry(.18, .35, 4, 8).rotateX(Math.PI / 2), M2(0xffffff)); tail.position.z = -3.2; g.add(tail);
    const rotor = new T.Mesh(new T.BoxGeometry(9, .06, .35), M2(0x222222)); rotor.position.y = 1.35; g.add(rotor); const r2 = rotor.clone(); r2.rotation.y = Math.PI / 2; rotor.add(r2);
    for (const s of [-1, 1]) { const sk = new T.Mesh(new T.BoxGeometry(.1, .1, 3.2), M2(0x333333)); sk.position.set(s * .9, -1.3, 0); g.add(sk); }
    const tx = canvasTxt('POLİS', '#ffffff', '#1a237e'); for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(1.8, .45), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })); p.position.set(s * 1.12, 0, 0); p.rotation.y = s * Math.PI / 2; g.add(p); }
    const beam = new T.Mesh(new T.ConeGeometry(2.6, 40, 20, 1, true).translate(0, -20, 0), new T.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: .06, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); g.add(beam);
    G.scene.add(g); W.heli = { g, rotor, beam, a: Math.random() * 6.28 }; }
  const H = W.heli, P = G.player.position; H.a += dt * .35; const tx = P.x + Math.cos(H.a) * 22, tz = P.z + Math.sin(H.a) * 22, ty = Math.max(P.y, 0) + 34;
  H.g.position.lerp(V1.set(tx, ty, tz), 1 - Math.exp(-1.5 * dt)); H.g.lookAt(P.x, H.g.position.y, P.z); H.rotor.rotation.y += dt * 40;
  const d = V2.subVectors(P, H.g.position), L = d.length(); H.beam.quaternion.setFromUnitVectors(V3.set(0, -1, 0), d.normalize()); H.beam.quaternion.premultiply(H.g.quaternion.clone().invert()); H.beam.scale.set(1, L / 40, 1);
}
function canvasTxt(text, fg, bg) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 64); g.fillStyle = fg; g.font = '900 44px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 34); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const COP_LINES = [['👮 Dur! Polis!', '👮 Stop! Police!'], ['👮 Kaçamazsın!', '👮 You can\'t run!'], ['👮 Ellerini kaldır!', '👮 Hands up!'], ['👮 Merkez, şüpheliyi gördük!', '👮 Dispatch, suspect spotted!'], ['👮 Teslim ol, daha kolay olur!', '👮 Give up, it\'s easier!']];
function copsTick(dt) {
  const P = G.player.position, want = W.stars > 0 && inCity() && !W.jail && !W.esc ? Math.min(8, 1 + Math.floor(W.stars * 1.5)) : 0;
  if (!W.cine) { if (W.cops.length < want && Math.random() < dt * 1.5) copSpawn(false); if (W.cops.length > want && want === 0) for (const c of W.cops.slice()) copRemove(c); }
  let nearD = 1e9, close = 0; const canArrest = arrestable() && !W.cine;
  for (const c of W.cops.slice()) {
    if (W.cine && c.cineT) { c.sp = 0; const to = V1.subVectors(c.cineT, c.pos).setY(0), d = to.length(); if (d > .3) { to.normalize(); const s = Math.min(4, d * 3); c.pos.addScaledVector(to, s * dt); c.sp = s; c.face = Math.atan2(to.x, to.z); } else c.face = Math.atan2(P.x - c.pos.x, P.z - c.pos.z); }
    else if (!W.cine) {
      const dx = P.x - c.pos.x, dz = P.z - c.pos.z, d = Math.hypot(dx, dz); nearD = Math.min(nearD, d);
      if (d > 95) { copRemove(c); continue; }
      const spd = d < 1.25 && canArrest ? 0 : Math.min(8.6, 6 + W.stars * .5) * (canArrest ? 1 : .6); c.sp = spd;
      if (d > .01 && spd) { c.face = Math.atan2(dx, dz); const bx = c.pos.x, bz = c.pos.z; c.pos.x += dx / d * spd * dt; c.pos.z += dz / d * spd * dt; const v = V3.set(c.pos.x, c.pos.y + .3, c.pos.z), mx = v.x, mz = v.z; try { G.collideObstacles(v, .35, 0); } catch (e) {} c.pos.x = v.x; c.pos.z = v.z;
        const moved = Math.hypot(c.pos.x - bx, c.pos.z - bz); if (moved < spd * dt * .3) { c.stuck += dt; if (c.stuck > .8) { const a = c.face + (Math.random() < .5 ? 1.4 : -1.4); c.pos.x += Math.sin(a) * 1.2; c.pos.z += Math.cos(a) * 1.2; c.stuck = 0; } } else c.stuck = Math.max(0, c.stuck - dt); void mx; void mz; }
      if (d < 1.6 && canArrest) close++;
      c.said -= dt; if (d < 18 && c.said <= 0 && Math.random() < dt * .4) { c.said = 8; try { G.cySay({ holder: c.h }, tt(...pick(COP_LINES)), 1.8); } catch (e) {} snd('whistle', { at: c.pos, gain: .5 }); }
    }
    c.pos.y = G.groundAt(c.pos.x, c.pos.z, c.pos.y + 1.2); c.h.rotation.y = c.face;
    const dd = Math.hypot(P.x - c.pos.x, P.z - c.pos.z), reach = dd < 3 && !W.cine;
    G.animateStick(c.rig, dt, { speed: c.sp, running: c.sp > 4, arms: reach ? { R: [-1.45, .1, -.15], L: [-1.45, -.1, -.15], k: 12 } : null });
  }
  // yakalanma: polis yanındayken bar dolar, uzaklaşınca boşalır
  if (!W.cine && W.stars > 0) { if (close) W.arrestK += dt * (.85 + .25 * close); else W.arrestK = Math.max(0, W.arrestK - dt * .9); if (W.arrestK >= 1.3) arrestStart(); } else if (!W.cine) W.arrestK = 0;
  // kaybolma
  if (W.stars > 0 && !W.cine) { const P2 = G.player.position, hidden = P2.y < -2 || !inCity(), seen = !hidden && (nearD < 45 || (W.heli && W.stars >= 4));
    if (seen) W.lose = Math.max(0, W.lose - dt * 2); else W.lose += dt * (hidden ? 2.5 : 1);
    if (W.lose >= loseNeed()) { W.stars--; W.lose = 0; if (!W.stars) { say(tt('😮‍💨 Polisi atlattın!', '😮‍💨 You lost the police!'), 2); fameAdd('evade', 300, tt('🏃 Polisi atlattın', '🏃 You evaded the police')); carRemove(); } } }
  // polis arabası
  if (W.stars >= 2 && inCity() && !W.jail && !W.esc) { if (!W.car && !W.cine && Math.random() < dt * .3) carEnsure(); } else if (!W.cine && W.car) carRemove();
  carTick(dt); heliTick(dt);
  let sv = 0; if (W.car) sv = Math.max(sv, 1 - P.distanceTo(W.car.g.position) / 120); if (W.heli) sv = Math.max(sv, .5); if (W.esc && W.esc.alarm) sv = .8; siren(G.paused ? 0 : sv);
}
function crime(lv, msg) {
  if (!W.on || !inCity() || W.cine || W.jail || W.esc) return;
  const prev = W.stars; W.stars = Math.min(5, W.stars + Math.max(1, lv)); W.lose = 0;
  if (W.stars > prev) { snd('whistle', { gain: .7 }); if (W.stars >= 3 && prev < 3) news(tt('🚨 Polis şehirde birini arıyor! ', '🚨 Police are hunting someone in the city! ') + '⭐'.repeat(W.stars)); }
  void msg;
}

/* =========================================================================================
   🎬 TUTUKLAMA SAHNESİ
   ========================================================================================= */
function lockOn(on) { try { G.RACE_LOCK = on; } catch (e) {} document.body.classList.toggle('polCine', on && !!W.cine); if (on) try { G.vel.set(0, 0, 0); } catch (e) {} }
function arrestStart(soft) {
  if (W.cine || W.jail || W.esc) return; const P = G.player.position;
  W.cine = { k: 'arrest', t: 0, soft: !!soft, from: P.clone(), ph: -1 }; W.arrestK = 0; lockOn(true); document.body.classList.add('polCine');
  while (W.cops.length < 3) { if (!copSpawn(true)) break; }
  W.cops.slice(0, 4).forEach((c, i, L) => { const a = i / L.length * 6.283 + .4; c.cineT = new T.Vector3(P.x + Math.cos(a) * 2.3, 0, P.z + Math.sin(a) * 2.3); });
  if (!W.car) carEnsure(); if (W.car) { const car = W.car, A = CA(); car.s = (car.axis === 'x' ? P.x - A.cx : P.z - A.cz) + car.dir * 4; car.v = 0; }
  title('🚨 ' + tt('YAKALANDIN!', 'BUSTED!'), tt('Polis seni çembere aldı', 'The police surrounded you')); snd('whistle', { gain: 1 }); fameAdd('arrest', 500, tt('🚨 Tutuklandın, haberlerdesin', '🚨 Arrested — you\'re on the news'));
  news(tt('👮 Aranan kişi polis tarafından yakalandı!', '👮 The wanted person was caught by police!'));
}
function poseHook(r, dt) {   // tutuklama ve hapiste oyuncunun pozu (çöp adam iskeleti)
  const c = W.cine, t = G.elapsed; if (!c && !(W.jail && W.jail.sleep) && !(W.esc && W.esc.crawl)) return;
  const { armL, armR, legL, legR, torso, neck } = r;
  if (c && c.k === 'arrest') {
    if (c.t < 2.6) { armL.sh.rotation.set(0, 0, 2.55); armR.sh.rotation.set(0, 0, -2.55); armL.el.rotation.x = armR.el.rotation.x = -.7; neck.rotation.x = .15; }
    else if (c.t < 8) { armL.sh.rotation.set(.55, 0, .25); armR.sh.rotation.set(.55, 0, -.25); armL.el.rotation.x = armR.el.rotation.x = -1.35; neck.rotation.x = .3; torso.rotation.x = .08;
      if (c.walk) { const s = Math.sin(t * 9); legL.hip.rotation.x = -s * .45; legR.hip.rotation.x = s * .45; legL.kn.rotation.x = Math.max(0, Math.cos(t * 9)) * .6; legR.kn.rotation.x = Math.max(0, -Math.cos(t * 9)) * .6; } }
    else if (c.t > 11) { armL.sh.rotation.set(.3, 0, .1); armR.sh.rotation.set(.3, 0, -.1); armL.el.rotation.x = armR.el.rotation.x = -1.5; neck.rotation.x = -.05; }   // sabıka: elleri önde, kartı tutar
  }
    if (W.esc && W.esc.crawl) { torso.rotation.x = 1.2; neck.rotation.x = -1; const s = Math.sin(t * 8); armL.sh.rotation.x = -1.6 + s * .5; armR.sh.rotation.x = -1.6 - s * .5; legL.hip.rotation.x = -1.2 + s * .3; legR.hip.rotation.x = -1.2 - s * .3; legL.kn.rotation.x = legR.kn.rotation.x = 1.8; r.hips.position.y = .35; }
}
function hookPose() { const r = G.playerRig; if (!r || (r.post && r.post.__tags && r.post.__tags.has('pol'))) return; const orig = r.post; const f = function (rr, dt, o) { if (orig) orig.call(this, rr, dt, o); if (rr === G.playerRig) try { poseHook(rr, dt); } catch (e) {} }; f.__tags = new Set([...((orig && orig.__tags) || []), 'pol']); r.post = f; }   // etiketli sarmalayıcı: diğer modüllerle (sosyal.js) üst üste sarılmaz
function cineTick(dt) {
  const c = W.cine; if (!c) return; c.t += dt; const P = G.player.position;
  if (c.k === 'arrest') {
    if (c.t > 2.6 && c.ph < 1) { c.ph = 1; snd('ding', { gain: 1 }); snd('door', { gain: .4 }); title('🔗 ' + tt('Kelepçelendin', 'Handcuffed'), tt('“Susma hakkın var… ama kankan konuşur.”', '“You have the right to remain silent…”')); }
    if (c.t > 4 && c.ph < 2) { c.ph = 2; title(''); c.walk = true; }
    if (c.ph === 2 && W.car) { const door = W.car.g.position.clone().add(V1.set(Math.cos(W.car.g.rotation.y), 0, -Math.sin(W.car.g.rotation.y)).multiplyScalar(1.6)), to = V2.subVectors(door, P).setY(0), d = to.length();
      if (d > .4 && c.t < 7.2) { to.normalize(); P.x += to.x * Math.min(2.2, d) * dt; P.z += to.z * Math.min(2.2, d) * dt; try { G.facing = Math.atan2(to.x, to.z); } catch (e) {} const cop = W.cops[0]; if (cop) cop.cineT = V3.copy(P).addScaledVector(to, -1.1).clone(); } }
    if (c.t > 7.2 && c.ph < 3) { c.ph = 3; c.walk = false; try { G.charHolder.visible = false; } catch (e) {} snd('door', { gain: 1 }); for (const cp of W.cops.slice()) copRemove(cp); }
    if (c.t > 8 && c.ph < 4) { c.ph = 4; c.carGo = true; title('🚓 ' + tt('Karakola götürülüyorsun', 'Off to the station'), ''); }
    if (c.t > 10.2 && c.ph < 5) { c.ph = 5; fade(1); }
    if (c.t > 11 && c.ph < 6) { c.ph = 6; carRemove(); jailBuild(); toCell('mug'); try { G.charHolder.visible = true; } catch (e) {} fade(0); title('👮 ' + tt('Karakol', 'Police station'), tt('Sabıka fotoğrafı', 'Mugshot')); }
    if (c.t > 12 && c.ph < 7) { c.ph = 7; flash(); const card = $('polCard'); card.textContent = '📸 ' + tt('SABIKA', 'BOOKED') + ' #' + (1000 + (Math.random() * 9000 | 0)) + ' · ' + '⭐'.repeat(Math.max(1, W.stars)) + ' · ' + tt('Suç: şehirde kargaşa', 'Crime: city chaos'); card.classList.add('on'); }
    if (c.t > 13.2 && c.ph < 8) { c.ph = 8; flash(); try { G.facing = Math.PI / 2; } catch (e) {} }
    if (c.t > 14.5 && c.ph < 9) { c.ph = 9; title(''); $('polCard').classList.remove('on'); W.cine = null; document.body.classList.remove('polCine'); choice(); }
  } else if (c.k === 'riot') {
    if (c.t > .2 && c.ph < 1) { c.ph = 1; title('🔥 ' + tt('İSYAN!', 'RIOT!'), tt('Kapılar açıldı — havalandırmaya koş!', 'The doors are open — run for the vent!')); snd('bell', { gain: 1 }); snd('whistle', { gain: .8 }); W.esc.alarm = true; }
    if (c.t > 3.2) { W.cine = null; title(''); document.body.classList.remove('polCine'); lockOn(false); }
  } else if (c.k === 'escape') {
    const J = W.J; if (c.t < 2.6) { const u = c.t / 2.6; P.set(J.wx(-40.5 - u * 16), J.FY + .05, J.wz(6)); W.esc.crawl = true; }
    if (c.t > 2.4 && c.ph < 1) { c.ph = 1; fade(1); }
    if (c.t > 3 && c.ph < 2) { c.ph = 2; W.esc.crawl = false; const m = J.man; P.set(m.x, G.groundAt(m.x, m.z, 3), m.z); fade(0); J.cover.position.set(m.x, .05, m.z); J.coverV = new T.Vector3(R(-2, 2), 9, R(-2, 2)); snd('slam', { gain: .8 }); }
    if (c.t > 3 && J.coverV) { J.coverV.y -= 20 * dt; J.cover.position.addScaledVector(J.coverV, dt); J.cover.rotation.x += dt * 9; if (J.cover.position.y < .05 && c.t > 3.5) { J.cover.position.y = .05; J.coverV = null; J.cover.rotation.x = Math.PI / 2 * 0; snd('hit', { gain: .6 }); } }
    if (c.t > 3.4 && c.ph < 3) { c.ph = 3; title('🏃 ' + tt('KAÇTIN!', 'YOU ESCAPED!'), tt('Polis şimdi her yerde seni arıyor', 'Now the police are hunting you everywhere')); }
    if (c.t > 6.2) { title(''); W.cine = null; document.body.classList.remove('polCine'); escapeDone(); }
  }
}
function cineCam(cam) {
  const c = W.cine; if (!c && !(W.esc && W.esc.crawl)) return null; const P = G.player.position;
  let pos, look;
  if (c && c.k === 'arrest') {
    if (c.t < 4) { const a = c.t * .5 + .6; pos = V1.set(P.x + Math.cos(a) * 6.5, P.y + 3.2, P.z + Math.sin(a) * 6.5); look = V2.set(P.x, P.y + 1.1, P.z); }
    else if (c.t < 8) { pos = V1.set(P.x + 7, P.y + 3, P.z + 4); look = V2.set(P.x, P.y + 1, P.z); }
    else if (c.t < 11 && W.car) { const g = W.car.g, f = V3.set(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)); pos = V1.copy(g.position).addScaledVector(f, -11).add(UP.clone().multiplyScalar(4)); look = V2.copy(g.position).setY(1); }
    else { const J = W.J; pos = V1.set(J.wx(-12), J.FY + 1.55, J.wz(-5.6)); look = V2.set(P.x, P.y + 1.35, P.z); }
  } else if (c && c.k === 'riot') { const J = W.J, u = c.t / 3.2; pos = V1.set(J.wx(14 - u * 26), J.FY + 3, J.wz(-1.2)); look = V2.set(J.wx(-6 + u * 6), J.FY + 1.2, J.wz(4)); }
  else if (c && c.k === 'escape') { if (c.t < 3) { pos = V1.set(P.x + 2.2, P.y + .9, P.z + .1); look = V2.set(P.x - 2, P.y + .3, P.z); } else { const a = (c.t - 3) * .6; pos = V1.set(P.x + Math.cos(a) * 7, P.y + 3, P.z + Math.sin(a) * 7); look = V2.set(P.x, P.y + 1, P.z); } }
  else return null;
  cam.position.copy(pos); cam.lookAt(look); W.look.copy(look); return W.look;
}
addEventListener('keydown', e => {
  if (W.cine && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape')) { e.preventDefault(); e.stopImmediatePropagation(); skip(); return; }
  if ((W.jail || W.esc) && !W.cine) {
    if (W.jail && !W.esc && !e.repeat && e.code === 'KeyU') { e.stopImmediatePropagation(); $('polJS').click(); return; }
    if (W.jail && !W.esc && !e.repeat && e.code === 'KeyI') { e.stopImmediatePropagation(); riotStart(); return; }
    const ok = /^(Key[WASDVE]|Arrow\w+|Space|Shift\w+|Escape|Enter|Tab)$/.test(e.code); if (!ok) { e.stopImmediatePropagation(); } }
}, true);
addEventListener('pointerdown', e => { if (W.cine && e.target && e.target.tagName === 'CANVAS') skip(); }, true);
function skip() { const c = W.cine; if (!c) return; if (c.k === 'arrest' && c.t < 11) { c.t = 10.95; c.ph = Math.max(c.ph, 4); c.carGo = true; } else if (c.k === 'arrest' && c.t < 14.4) c.t = 14.4; else if (c.k === 'riot') c.t = 3.2; else if (c.k === 'escape' && c.t < 3) c.t = 3; else if (c.k === 'escape') c.t = 6.2; }

/* =========================================================================================
   ⚖️ seçim: hapis ya da isyan
   ========================================================================================= */
const sentence = () => clamp(25 + W.stars * 15, 30, 100);
function choice() {
  const n = sentence(); $('polDT').textContent = '⚖️ ' + tt('Ne yapacaksın?', 'What will you do?'); $('polDP').textContent = tt('Hakim kararını verdi: ' + n + ' saniye hapis.', 'The judge decided: ' + n + ' seconds in jail.');
  $('polDJ').innerHTML = '⛓️ ' + tt('Hapis yat', 'Serve the time') + `<small>${tt('Süre bitince temiz bir sayfa: aranmıyorsun', 'When it\'s over: clean record')}</small>`;
  $('polDR').innerHTML = '🔥 ' + tt('İsyan et ve kaç', 'Riot and escape') + `<small>${tt('Havalandırmaya ulaş! Gardiyan yakalarsa süre artar, kaçarsan polis yine arar', 'Reach the vent! Caught = more time, escaped = wanted again')}</small>`;
  $('polDlg').classList.add('on'); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  $('polDJ').onclick = () => { $('polDlg').classList.remove('on'); jailStart(n); };
  $('polDR').onclick = () => { $('polDlg').classList.remove('on'); jailStart(n); riotStart(); };
}

/* =========================================================================================
   ⛓️ HAPİSHANE (karakolun altında, yer altında)
   ========================================================================================= */
function jailBuild() {
  if (W.J) return W.J; const L = G.CITY.lots.police, A = CA(), FY = -40, cx = L ? L.x : 0, cz = L ? L.z : 0;
  const J = { cx, cz, FY, g: new T.Group(), obs: [], bars: [], alarms: [], peds: [], guards: [], cells: [-15, -9, -3, 3, 9, 15], man: null };
  J.wx = x => A.cx + cx + x; J.wz = z => A.cz + cz + z; G.scene.add(J.g); J.g.position.set(A.cx + cx, FY, A.cz + cz);
  const M2 = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8 }, o || {})), mats = {};
  const mat = (k, c, o) => mats[k] || (mats[k] = M2(c, o)), parts = new Map();
  const box = (w, h, d, m, x, y, z) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); if (!parts.has(m)) parts.set(m, []); parts.get(m).push(g); };
  const ob = (x, z, hx, hz, top) => { const o = { box: true, x: J.wx(x), z: J.wz(z), hx, hz, r: Math.hypot(hx, hz), h: Infinity, top: 0, y0: FY - 1, tb: FY - 1, stand: false, pass: false, cityB: true, jail: true, jtop: FY + top };   /* top 0: yüzeyde (y ≥ 0) etkisiz, yer altında duvar */ J.obs.push(o); return o; };
  const wall = (x0, z0, x1, z1, hgt, m) => { const w = Math.abs(x1 - x0) || .3, d = Math.abs(z1 - z0) || .3; box(w, hgt, d, m || mat('wall', 0xbdb8ad), (x0 + x1) / 2, hgt / 2, (z0 + z1) / 2); ob((x0 + x1) / 2, (z0 + z1) / 2, w / 2, d / 2, hgt); };
  const HC = 3.6, HY = 8;
  // zemin ve tavan
  box(36.4, .3, 18.6, mat('floor', 0x8e8a80), 0, -.15, -.75); box(22.4, .3, 22.4, mat('yard', 0x9e9688), -29, -.15, 0);
  box(36.4, .3, 18.6, mat('ceil', 0x6f6c66), 0, HC + .15, -.75);
  // hücreler (kuzey): yan duvarlar, arka duvar, ranzalar, tuvalet
  wall(-18, 7.6, 18, 7.6, HC); for (const x of [-18, -12, -6, 0, 6, 12, 18]) wall(x, 2, x, 7.6, HC);
  for (const xc of J.cells) { box(2.2, .5, 1, mat('bed', 0x5d4037), xc - 1.6, .6, 5.6); box(2.1, .15, .95, mat('mat', 0xe0e0e0), xc - 1.6, .92, 5.6); box(2.2, .1, 1, mat('bed', 0x5d4037), xc - 1.6, 2.2, 5.6); box(2.1, .15, .95, mat('mat', 0xe0e0e0), xc - 1.6, 2.35, 5.6);
    box(.6, .6, .6, mat('wc', 0xf5f5f5), xc + 2.1, .3, 6.9); box(.7, .12, .45, mat('wc', 0xf5f5f5), xc + 1.2, 1, 7.3); box(.5, .5, .04, mat('win', 0x9fd8ff, { emissive: 0x9fd8ff, emissiveIntensity: .8 }), xc, 2.6, 7.42);
    const bars = new T.Group(); for (let i = 0; i <= 12; i++) { const b = new T.Mesh(new T.CylinderGeometry(.03, .03, HC, 6), mat('bar', 0x37474f, { metalness: .8, roughness: .3 })); b.position.set(xc - 3 + i * .5, HC / 2, 2); bars.add(b); } J.g.add(bars);
    J.bars.push({ g: bars, o: ob(xc, 2, 3, .08, HC), x: xc }); }
  // güney: gardiyan odası ve sabıka odası
  wall(-18, -9.1, 18, -9.1, HC); wall(18.2, -9, 18.2, 7.6, HC); wall(-6, -9, -6, -3, HC); wall(-18.1, -9, -18.1, -2, HC); wall(-18.1, 2, -18.1, 7.6, HC);
  box(3, .9, 1.2, mat('desk', 0x455a64), 8, .45, -6); box(1.4, .8, .1, mat('mon', 0x111111, { emissive: 0x1565c0, emissiveIntensity: .9 }), 8, 1.4, -6.5); box(1.4, .8, .1, mat('mon', 0x111111, { emissive: 0x1565c0, emissiveIntensity: .9 }), 9.6, 1.4, -6.3);
  { const ch = canvasChart(); const p = new T.Mesh(new T.PlaneGeometry(6, 3.2), new T.MeshStandardMaterial({ map: ch, roughness: .7 })); p.position.set(-12, 1.6, -8.9); J.g.add(p); }
  // avlu (batı): yüksek tavan (sahte gökyüzü), basket potası, banklar, havalandırma
  wall(-40.2, -11, -40.2, 11, HY, mat('yw', 0xa1887f)); wall(-40, -11.2, -18, -11.2, HY, mat('yw', 0xa1887f)); wall(-40, 11.2, -18, 11.2, HY, mat('yw', 0xa1887f)); wall(-18.1, 7.6, -18.1, 11, HY); wall(-18.1, -11, -18.1, -9, HY);
  box(22.4, .3, 22.4, mat('sky', 0x5aa0ff, { emissive: 0x4f8fe0, emissiveIntensity: .9 }), -29, HY + .15, 0);
  box(.2, 3.6, .2, mat('pole', 0x546e7a), -39.5, 1.8, -6); box(.1, 1, 1.6, mat('bb', 0xffffff), -39.3, 3.4, -6); box(4, .45, .9, mat('bench', 0x795548), -26, .45, 9); box(4, .45, .9, mat('bench', 0x795548), -32, .45, 9);
  box(.3, 1.6, 2.2, mat('vent', 0x263238, { metalness: .6 }), -40, .9, 6); for (let i = 0; i < 5; i++) box(.32, .08, 2.1, mat('slat', 0x90a4ae, { metalness: .7 }), -39.98, .3 + i * .3, 6);
  J.gate = ob(-18.1, 0, .15, 2, HC); { const gt = new T.Group(); for (let i = 0; i <= 8; i++) { const b = new T.Mesh(new T.CylinderGeometry(.04, .04, HC, 6), mat('bar', 0x37474f)); b.position.set(-18.1, HC / 2, -2 + i * .5); gt.add(b); } J.g.add(gt); J.gateG = gt; }
  // ışıklar ve alarm lambaları
  for (let x = -15; x <= 15; x += 6) { box(1.2, .06, .5, mat('lamp', 0xffffff, { emissive: 0xfff3d6, emissiveIntensity: 1.2 }), x, HC - .04, 0); const al = new T.Mesh(new T.BoxGeometry(.35, .2, .35), new T.MeshStandardMaterial({ color: 0x440000, emissive: 0xff1744, emissiveIntensity: 0 })); al.position.set(x + 3, HC - .12, -1.6); J.g.add(al); J.alarms.push(al); }
  { const sl = new T.Mesh(new T.ConeGeometry(3, HY, 20, 1, true).translate(0, -HY / 2, 0), new T.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); sl.position.set(-29, HY, 0); J.g.add(sl); J.spot = sl; }
  for (const [m, L2] of parts) { const geo = G.mergeGeometries(L2); const o = new T.Mesh(geo, m); o.receiveShadow = true; J.g.add(o); }
  // tünel ağzı (sokakta rögar kapağı)
  const blk = G.CYGRID, x0 = cx - blk.CB / 2 + 2, z0 = cz - blk.CB / 2 + 2; J.man = { x: A.cx + x0, z: A.cz + z0 };
  J.cover = new T.Mesh(new T.CylinderGeometry(.6, .6, .06, 18), M2(0x37474f, { metalness: .8, roughness: .4 })); J.cover.position.set(J.man.x, .05, J.man.z); G.scene.add(J.cover);
  // gardiyanlar ve mahkumlar
  for (const [x, z] of [[8, -4.5], [-8, 0], [-28, -4]]) { const gd = stickPerson(0x37474f, { cap: 0x212121, badge: true, vest: 0x263238 }); gd.pos.set(J.wx(x), FY, J.wz(z)); gd.home = new T.Vector3(J.wx(x), FY, J.wz(z)); gd.sp = 0; J.guards.push(gd); }
  for (const xc of J.cells) { if (xc === -3) continue; const pr = stickPerson(0xff8f00); pr.pos.set(J.wx(xc + R(-1.5, 1.5)), FY, J.wz(R(3.5, 6.5))); pr.cellX = xc; J.peds.push(pr); }
  for (const o of J.obs) { G.CITY.obs.push(o); if (G.CITY.obsIn) G.obstacles.push(o); }
  // zemin ve kamera kancaları
  const K = window.__kent; if (K && !K.__jailWrap) { const og = K.ground; K.ground = (x, z, y, g) => { const r = og(x, z, y, g); return jailGround(x, z, y, r); }; K.__jailWrap = true; }
  W.J = J; return J;
}
function canvasChart() { const c = document.createElement('canvas'); c.width = 512; c.height = 272; const g = c.getContext('2d'); g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, 512, 272); g.strokeStyle = '#333'; g.fillStyle = '#333'; g.font = '700 18px system-ui';
  for (let cm = 0; cm <= 300; cm += 10) { const y = 272 - cm * .85; g.lineWidth = cm % 50 ? 1 : 3; g.beginPath(); g.moveTo(cm % 50 ? 440 : 0, y); g.lineTo(512, y); g.stroke(); if (cm % 50 === 0 && cm) g.fillText(cm + ' cm', 8, y - 4); }   // 3,2 m pano = 320 cm → 0,85 px/cm
  g.fillStyle = '#e8e4d8'; g.fillRect(120, 6, 272, 40); g.fillStyle = '#333'; g.font = '900 30px system-ui'; g.textAlign = 'center'; g.fillText('S.F.T KARAKOLU', 256, 40); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function jailGround(x, z, y, g) {
  const J = W.J; if (!J || y > -20) return g; const lx = x - J.wx(0), lz = z - J.wz(0);
  if (lx > -40.5 && lx < 18.5 && lz > -11.5 && lz < 11.5) return J.FY;
  if (W.esc && W.esc.crawl) return J.FY;
  return g;
}
function jailCam(tg, c) {
  const J = W.J, P = G.player.position; if (!J || !(W.jail || W.esc) || P.y > -20 || W.cine) return;
  const lx = P.x - J.wx(0), lz = P.z - J.wz(0); let cx = c.x - J.wx(0), cz = c.z - J.wz(0), top = 3.3;
  if (lx < -18) { cx = clamp(cx, -39.8, -18.4); cz = clamp(cz, -10.8, 10.8); top = 7.6; }
  else if (lz > 2.05) { const cell = J.cells.reduce((a, b) => Math.abs(b - lx) < Math.abs(a - lx) ? b : a); cx = clamp(cx, cell - 2.75, cell + 2.75); cz = clamp(cz, -1.6, 7.3); }
  else { cx = clamp(cx, -17.8, 17.9); cz = clamp(cz, -8.8, 1.9); }
  c.x = J.wx(cx); c.z = J.wz(cz); c.y = clamp(c.y, J.FY + .5, J.FY + top);
}
function toCell(where) {
  const J = W.J, P = G.player.position; if (where === 'mug') P.set(J.wx(-12), J.FY + .02, J.wz(-7.6)); else P.set(J.wx(-3), J.FY + .02, J.wz(4.5));
  try { G.vel.set(0, 0, 0); G.facing = where === 'mug' ? 0 : Math.PI; } catch (e) {}
}
const PRISON_LINES = [['🧑‍🦲 Hücre arkadaşı: "Ben de sadece kaldırımda koşmuştum…"', '🧑‍🦲 Cellmate: "All I did was run on the sidewalk…"'], ['🧔 Mahkum: "Buranın yemekleri berbat, kankanı özledin mi?"', '🧔 Inmate: "The food here is awful. Miss your buddy?"'], ['👴 Yaşlı mahkum: "Ben buraya 1987\'de geldim…"', '👴 Old inmate: "I got here in 1987…"'], ['🧑 Mahkum: "Havalandırma… diyorum sadece… havalandırma."', '🧑 Inmate: "The vent… just saying… the vent."'], ['👮 Gardiyan: "Sessiz olun bakalım!"', '👮 Guard: "Quiet down in there!"'], ['🧑‍🦱 Mahkum: "Duydun mu? Avludaki ızgara gevşekmiş…"', '🧑‍🦱 Inmate: "Heard the grate in the yard is loose…"']];
function jailStart(n) {
  jailBuild(); W.stars = 0; W.lose = 0; W.jail = { t: n, sleep: false, chat: 4 }; toCell('cell'); lockOn(false); document.body.classList.add('jailed');
  try { if (G.BUDDY && G.BUDDY.on) { W.buddyWas = true; G.buddyToggle(false); } } catch (e) {}
  for (const b of W.J.bars) { b.o.pass = false; b.g.position.y = 0; } W.J.gate.pass = false; W.J.gateG.position.y = 0;
  const kU = G.touchMode ? '' : ' (U)', kI = G.touchMode ? '' : ' (I)';
  $('polJS').textContent = '😴 ' + tt('Ranzada uyu (hızlı geçir)', 'Sleep on the bunk (fast)') + kU; $('polJR').textContent = '🔥 ' + tt('İsyan et', 'Riot') + kI; $('polJ').classList.add('on');
  $('polJS').onclick = () => { if (!W.jail || W.esc) return; W.jail.sleep = !W.jail.sleep; fade(W.jail.sleep ? .55 : 0); $('polJS').textContent = (W.jail.sleep ? '⏰ ' + tt('Uyan', 'Wake up') : '😴 ' + tt('Ranzada uyu (hızlı geçir)', 'Sleep on the bunk (fast)')) + kU; };
  $('polJR').onclick = () => riotStart();
  say('⛓️ ' + tt('Hücredesin. Ya süreni doldur ya da isyan et!', 'You\'re in a cell. Serve your time or start a riot!'), 3);
}
function jailTick(dt) {
  const J = W.J, jl = W.jail; if (!jl) return; const P = G.player.position;
  if (!W.esc) { jl.t -= dt * (jl.sleep ? 6 : 1); P.x = clamp(P.x, J.wx(-5.75), J.wx(-.25)); P.z = clamp(P.z, J.wz(2.3), J.wz(7.3)); if (P.y > J.FY + 3) P.y = J.FY + .05; }
  const s = Math.max(0, Math.ceil(jl.t)); $('polJT').textContent = W.esc ? '🔥 ' + tt('İSYAN! Havalandırma avlunun batı duvarında', 'RIOT! The vent is on the yard\'s west wall') : '⛓️ ' + tt('Hapis', 'Jail') + ' ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  $('polJS').style.display = W.esc ? 'none' : ''; $('polJR').style.display = W.esc ? 'none' : '';
  jl.chat -= dt; if (jl.chat <= 0 && !W.esc) { jl.chat = R(7, 11); const pr = J.peds.length ? pick(J.peds) : null; const ln = tt(...pick(PRISON_LINES)); try { if (pr) G.cySay({ holder: pr.h }, ln.replace(/^[^:]+:\s*/, '').replace(/"/g, ''), 3); else say(ln, 3); } catch (e) { say(ln, 3); } }
  if (jl.t <= 0 && !W.esc && !jl.out) { jl.out = true; release(); }
}
function release() {
  fade(1); setTimeout(() => {
    const L = G.CITY.lots.police, A = CA(); const sp = L && L.spot ? L.spot : { x: L ? L.x : 0, z: L ? L.z + 16 : 0 };
    G.player.position.set(A.cx + sp.x, .1, A.cz + sp.z - 2); try { G.vel.set(0, 0, 0); } catch (e) {}
    W.jail = null; $('polJ').classList.remove('on'); document.body.classList.remove('jailed'); fade(0); W.stars = 0;
    say('🔓 ' + tt('Cezanı tamamladın. Serbestsin!', 'You served your time. You\'re free!'), 2.6); fameAdd('served', 100, tt('⛓️ Hapisten çıktın', '⛓️ Released from jail')); news(tt('🔓 Bir tutuklu cezasını tamamlayıp serbest kaldı', '🔓 A prisoner was released'));
    try { if (W.buddyWas) { W.buddyWas = false; G.buddyToggle(true); } } catch (e) {}
  }, 650);
}

/* =========================================================================================
   🔥 İSYAN ve 🏃 FİRAR
   ========================================================================================= */
function riotStart() {
  if (!W.jail || W.esc) return; const J = W.J; W.esc = { caughtK: 0, alarm: false, crawl: false };
  W.cine = { k: 'riot', t: 0, ph: 0 }; lockOn(true); document.body.classList.add('polCine'); if (W.jail.sleep) { W.jail.sleep = false; fade(0); }
  for (const b of J.bars) b.o.pass = true; J.gate.pass = true; J.barsUp = 0;
  for (const p of J.peds) { p.riot = true; p.tgt = null; }
  say(tt('📢 MAHKUMLAR: "İSYAAAN!"', '📢 INMATES: "RIOOOT!"'), 2.4);
}
function escTick(dt) {
  const J = W.J; if (!J) return; const P = G.player.position, t = G.elapsed;
  if (J.barsUp != null && J.barsUp < 1 && W.esc) { J.barsUp = Math.min(1, J.barsUp + dt * .8); for (const b of J.bars) b.g.position.y = J.barsUp * 3.2; J.gateG.position.y = J.barsUp * 3.2; }
  for (const a of J.alarms) a.material.emissiveIntensity = W.esc && W.esc.alarm && Math.floor(t * 4) % 2 ? 4 : 0;
  if (J.spot) { J.spot.rotation.z = Math.sin(t * .7) * .55; J.spot.rotation.x = Math.cos(t * .5) * .45; }
  // mahkumlar
  for (const p of J.peds) { let sp = 0; if (p.riot && W.esc) { if (!p.tgt || p.pos.distanceTo(p.tgt) < 1) p.tgt = new T.Vector3(J.wx(R(-38, 16)), J.FY, J.wz(R(-8, 1.5))); const to = V1.subVectors(p.tgt, p.pos).setY(0), d = to.length(); if (d > .1) { to.normalize(); sp = 4.5; p.pos.addScaledVector(to, sp * dt); p.face = Math.atan2(to.x, to.z); } const v = V3.set(p.pos.x, J.FY + .3, p.pos.z); try { G.collideObstacles(v, .3, 0); } catch (e) {} p.pos.x = v.x; p.pos.z = v.z; }
    p.pos.y = J.FY; p.h.rotation.y = p.face; G.animateStick(p.rig, dt, { speed: sp, running: sp > 3, arms: p.riot && W.esc && Math.floor(t * 2 + p.cellX) % 3 === 0 ? { R: [0, -2.7, -.2], L: [0, 2.7, -.2], k: 10 } : null }); }
  // gardiyanlar: yakalarsa hücreye geri (vurmazlar)
  let caught = false;
  for (const gd of J.guards) { let sp = 0, tgt = gd.home; if (W.esc && !W.cine) { const lx = P.x - J.wx(0), lz = P.z - J.wz(0), lit = J.spot && lx < -18 && Math.hypot(lx + 29 - Math.sin(-J.spot.rotation.z) * 7, lz - Math.sin(J.spot.rotation.x) * 7) < 3.5, d = gd.pos.distanceTo(P);
      if (d < 11 || lit || gd.alert > 0) { tgt = P; gd.alert = lit ? 4 : Math.max(0, (gd.alert || 0) - dt); } else if (Math.random() < dt * .3) gd.wander = new T.Vector3(J.wx(R(-38, 16)), J.FY, J.wz(R(-8, 1))); if (tgt !== P && gd.wander) tgt = gd.wander;
      if (d < 1.15 && P.y < J.FY + 2) caught = true; }
    const to = V1.subVectors(tgt, gd.pos).setY(0), d2 = to.length(); if (d2 > .3) { to.normalize(); sp = tgt === P ? 5.4 : 2.2; gd.pos.addScaledVector(to, sp * dt); gd.face = Math.atan2(to.x, to.z); }
    const v = V3.set(gd.pos.x, J.FY + .3, gd.pos.z); try { G.collideObstacles(v, .32, 0); } catch (e) {} gd.pos.x = v.x; gd.pos.z = v.z; gd.pos.y = J.FY; gd.h.rotation.y = gd.face;
    G.animateStick(gd.rig, dt, { speed: sp, running: sp > 3, arms: tgt === P && gd.pos.distanceTo(P) < 3 ? { R: [-1.45, .1, -.15], L: [-1.45, -.1, -.15], k: 12 } : null }); }
  if (W.esc && !W.cine && !W.esc.crawl) { const lx = P.x - J.wx(0), yard = lx < -18.2; P.x = clamp(P.x, J.wx(-39.8), J.wx(17.9)); P.z = clamp(P.z, J.wz(yard ? -10.8 : -8.8), J.wz(yard ? 10.8 : 7.3)); if (P.y > J.FY + (yard ? 7.4 : 3.1)) { P.y = J.FY + (yard ? 7.4 : 3.1); try { if (G.vy > 0) G.vy = 0; } catch (e) {} } if (P.y < J.FY - .5) P.y = J.FY + .05; }
  if (W.esc && !W.cine) { W.esc.caughtK = caught ? W.esc.caughtK + dt : Math.max(0, W.esc.caughtK - dt); if (W.esc.caughtK > .9) recaptured(); }
}
function recaptured() {
  const J = W.J; W.esc = null; W.jail.t += 20; fade(1); say('😵 ' + tt('Gardiyan yakaladı! Hücreye geri — süre arttı', 'A guard caught you! Back to the cell — more time'), 2.6);
  setTimeout(() => { if (!W.jail) return; toCell('cell'); for (const b of J.bars) { b.o.pass = false; b.g.position.y = 0; } J.gate.pass = false; J.gateG.position.y = 0; J.barsUp = null; for (const p of J.peds) { p.riot = false; p.pos.set(J.wx(p.cellX + R(-1.5, 1.5)), J.FY, J.wz(R(3.5, 6.5))); } for (const gd of J.guards) { gd.pos.copy(gd.home); gd.alert = 0; } fade(0); }, 700);
}
function ventPrompt() {
  const J = W.J, P = G.player.position; if (!W.esc || W.cine || !J) return null; const lx = P.x - J.wx(0), lz = P.z - J.wz(0);
  if (lx < -37.5 && Math.abs(lz - 6) < 2.2) return [(G.touchMode ? '👆 ' : 'V — ') + '🕳️ ' + tt('Havalandırmaya gir ve kaç!', 'Crawl into the vent and escape!'), () => { W.cine = { k: 'escape', t: 0, ph: 0 }; lockOn(true); document.body.classList.add('polCine'); snd('slam', { gain: .5 }); }];
  return null;
}
function escapeDone() {
  const J = W.J; W.esc = null; W.jail = null; $('polJ').classList.remove('on'); document.body.classList.remove('jailed'); lockOn(false);
  for (const b of J.bars) { b.o.pass = false; b.g.position.y = 0; } J.gate.pass = false; J.gateG.position.y = 0; J.barsUp = null; for (const p of J.peds) { p.riot = false; p.pos.set(J.wx(p.cellX + R(-1.5, 1.5)), J.FY, J.wz(R(3.5, 6.5))); } for (const gd of J.guards) { gd.pos.copy(gd.home); gd.alert = 0; }
  W.stars = 3; W.lose = 0; try { if (window.__sosyal) __sosyal.wanted(); } catch (e) {} fameAdd('escape', 3000, tt('🏃 Hapishaneden firar ettin!', '🏃 You broke out of jail!')); news(tt('⚠️ Bir tutuklu karakoldan kaçtı! Polis her yerde arıyor', '⚠️ A prisoner escaped! Police are searching everywhere'));
  try { if (W.buddyWas) { W.buddyWas = false; G.buddyToggle(true); } } catch (e) {}
}

/* =========================================================================================
   👮 karakolda teslim ol · ⚙️ ayar · 👑 admin · döngü
   ========================================================================================= */
function stationPrompt() {
  if (W.stars <= 0 || W.cine || W.jail || !inCity()) return null; const L = G.CITY.lots.police; if (!L) return null; const A = CA(), P = G.player.position, sp = L.spot || { x: L.x, z: L.z + 16 };
  if (Math.hypot(P.x - (A.cx + sp.x), P.z - (A.cz + sp.z)) < 9) return [(G.touchMode ? '👆 ' : 'V — ') + '👮 ' + tt('Teslim ol', 'Turn yourself in'), () => arrestStart(true)];
  return null;
}
try { const ref = $('secAlien'); if (ref) { ref.insertAdjacentHTML('afterend', `<details class="sec" id="secPolis"><summary>👮 ${tt('Polis', 'Police')}</summary><label class="ck"><input type="checkbox" id="sPolis"> 🚨 ${tt('Suç işleyince polis beni arasın', 'Police chase me when I commit crimes')}</label><div class="hint">${tt('Polis asla vurmaz: yakalayıp tutuklar. Tutuklanınca ister hapis yatarsın ister isyan edip kaçarsın. Karakola gidip teslim de olabilirsin.', 'Police never shoot: they arrest you. Then you can serve your time or riot and escape. You can also turn yourself in at the station.')}</div></details>`);
  const cb = $('sPolis'); cb.checked = W.on; cb.addEventListener('change', () => { W.on = cb.checked; try { localStorage.setItem('sftPolis', W.on ? '1' : '0'); } catch (e) {} if (!W.on) { W.stars = 0; W.arrestK = 0; } }); } } catch (e) {}
try { if (G.ADM_LIST && G.ADM_F) { const items = [['pol_up', '🚨', 'Aranma yıldızı ekle', 'Add a wanted star', () => { crime(1); return '🚨 ' + W.stars; }], ['pol_clr', '⭐', 'Aranmayı sil', 'Clear wanted', () => { W.stars = 0; W.arrestK = 0; return '⭐ 0'; }], ['pol_arrest', '👮', 'Hemen tutuklan (sahneyi izle)', 'Get arrested now (watch the scene)', () => { if (!inCity()) return tt('🏙️ Önce şehre git', '🏙️ Go to the city first'); if (!W.stars) W.stars = 2; arrestStart(true); return '👮'; }], ['pol_fame', '🌟', '+10.000 takipçi', '+10,000 followers', () => { FM.cd.adm = 0; fameAdd('adm', 10000, 'Admin'); return '🌟'; }]];
  G.ADM_LIST.splice(1, 0, ['🚨 Polis', '🚨 Police', items]); for (const [id, ic, tr, en, fn] of items) G.ADM_F[id] = { id, ic, tr, en, fn }; } } catch (e) {}
function tick(dt, ic) {
  if (!dt) return; W.t += dt; hookPose();
  if (!ic && !W.jail && !W.esc) { if (W.cops.length) for (const c of W.cops.slice()) copRemove(c); carRemove(); if (W.heli) { G.scene.remove(W.heli.g); W.heli = null; } if (W.stars) { W.lose += dt * 3; if (W.lose > 20) { W.stars = 0; W.lose = 0; } } siren(0); hud(); return; }
  try { copsTick(dt); } catch (e) { console.warn('polis', e); }
  try { cineTick(dt); } catch (e) { console.warn('polis sahne', e); W.cine = null; document.body.classList.remove('polCine'); lockOn(false); }
  try { if (W.J) { jailTick(dt); escTick(dt); } } catch (e) { console.warn('hapis', e); }
  try { fameTick(dt); } catch (e) {} hud();
}
(window.__sx = window.__sx || []).push({ tick, prompt: () => ventPrompt() || stationPrompt(), cam: cineCam });
window.__polis = { W, crime, arrestStart, riotStart, jailBuild, cam: jailCam, fameAdd, ui: () => !!(W.cine || $('polDlg').classList.contains('on')) };
})(window.__sftG);
