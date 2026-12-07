/* 🎬 TEKRAR İZLEME — son 15 saniyeyi sinematik olarak yeniden oynat
   F8 / 📱🎬 ile açılır. Ağır çekim (0.1×–2×), zaman çubuğu, sinematik / yörünge / alçak / kuşbakışı / takip / oyun kamerası.
   Kaydedilenler: sen (çöp adam pozu dahil), mekalar (tam poz, lazer, alevler), fırlatılanlar, mermiler, efektler, yakındaki insanlar ve arabalar, toz.
   Ayarlar: ⚙️ Ayarlar → 🎬 Tekrar izleme (kayıt, süre, kalite, kamera, hız, otomatik tekrar, sinema bantları). */
(() => {
const G = window.__sftG; if (!G || window.__rp) return;
const T = G.THREE, V3 = T.Vector3, Q = T.Quaternion, PI = Math.PI;
const $ = id => document.getElementById(id), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const adT = s => { try { return G.adT(s); } catch (e) { return s; } };
const SET = Object.assign({ on: true, dur: 15, q: 'orta', cam: 'sine', spd: .5, auto: 'big', bars: true }, (() => { try { return JSON.parse(localStorage.getItem('sftReplaySet') || '{}'); } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem('sftReplaySet', JSON.stringify(SET)); } catch (e) {} };
const QUAL = { dusuk: { hz: 20, npc: 0, car: 0 }, orta: { hz: 30, npc: 30, car: 30, nr: 90, cr: 160 }, yuksek: { hz: 30, npc: 60, car: 60, nr: 150, cr: 260 } };
const RP = { buf: [], on: false, t: 0, t0: 0, t1: 0, playing: true, spd: SET.spd, cam: SET.cam, acc: 0, live: null, orb: { a: 0, p: .32, d: 1, drag: false }, shot: 0, shotT: 0, hidden: [], added: [], dustI: 0, autoT: 0, lastBig: -99 };

/* ---------- kayıt ---------- */
function rigRead(r, a, o) {
  a[o++] = r.hips.position.x; a[o++] = r.hips.position.y; a[o++] = r.hips.position.z; a[o++] = r.hips.rotation.x; a[o++] = r.hips.rotation.y; a[o++] = r.hips.rotation.z;
  a[o++] = r.torso.rotation.x; a[o++] = r.torso.rotation.y; a[o++] = r.torso.rotation.z; a[o++] = r.neck.rotation.x; a[o++] = r.neck.rotation.y; a[o++] = r.look.rotation.x; a[o++] = r.look.rotation.y; a[o++] = r.look.rotation.z;
  for (const A of [r.armL, r.armR]) { a[o++] = A.sh.rotation.x; a[o++] = A.sh.rotation.y; a[o++] = A.sh.rotation.z; a[o++] = A.el.rotation.x; }
  for (const L of [r.legL, r.legR]) { a[o++] = L.hip.rotation.x; a[o++] = L.hip.rotation.y; a[o++] = L.hip.rotation.z; a[o++] = L.kn.rotation.x; }
  return o;
}
const RIGN = 30;
function rigWrite(r, a, b, u, o) {
  const f = () => { const v = lerp(a[o], b[o], u); o++; return v; };
  r.hips.position.set(f(), f(), f()); r.hips.rotation.set(f(), f(), f());
  r.torso.rotation.set(f(), f(), f()); r.neck.rotation.x = f(); r.neck.rotation.y = f(); r.look.rotation.set(f(), f(), f());
  for (const A of [r.armL, r.armR]) { A.sh.rotation.set(f(), f(), f()); A.el.rotation.x = f(); }
  for (const L of [r.legL, r.legR]) { L.hip.rotation.set(f(), f(), f()); L.kn.rotation.x = f(); }
  return o;
}
const objRead = o => { const a = new Float32Array(11); a[0] = o.position.x; a[1] = o.position.y; a[2] = o.position.z; a[3] = o.quaternion.x; a[4] = o.quaternion.y; a[5] = o.quaternion.z; a[6] = o.quaternion.w; a[7] = o.scale.x; a[8] = o.scale.y; a[9] = o.scale.z; a[10] = o.material && o.material.opacity != null ? o.material.opacity : 1; return a; };
const QA = new Q(), QB = new Q();
function objWrite(o, a, b, u) {
  o.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
  QA.set(a[3], a[4], a[5], a[6]); QB.set(b[3], b[4], b[5], b[6]); o.quaternion.slerpQuaternions(QA, QB, u);
  o.scale.set(lerp(a[7], b[7], u), lerp(a[8], b[8], u), lerp(a[9], b[9], u));
  if (o.material && o.material.transparent && o.material.opacity != null) o.material.opacity = lerp(a[10], b[10], u);
}
function capture() {
  const q = QUAL[SET.q] || QUAL.orta, P = G.player.position, cam = G.camera, F = { t: G.elapsed, mech: [], obj: [], npc: [], car: [] };
  F.cam = new Float32Array([cam.position.x, cam.position.y, cam.position.z, cam.quaternion.x, cam.quaternion.y, cam.quaternion.z, cam.quaternion.w, cam.fov]);
  const pl = new Float32Array(10 + RIGN); pl[0] = P.x; pl[1] = P.y; pl[2] = P.z; pl[3] = G.player.rotation.y; pl[4] = G.charHolder.rotation.x; pl[5] = G.charHolder.rotation.y; pl[6] = G.charHolder.rotation.z; pl[7] = G.charHolder.visible ? 1 : 0; pl[8] = G.charHolder.position.y; rigRead(G.playerRig, pl, 10); F.pl = pl;
  try { if (window.__meka) { for (const M of __meka.MK.list) { const a = __meka.rpCap(M); if (a) F.mech.push({ M, a }); } for (const o of __meka.rpObjs()) if (o && o.parent) F.obj.push({ o, a: objRead(o) }); } } catch (e) {}
  if (q.npc) { const L = []; for (const n of G.npcs || []) { if (!n || !n.holder || !n.rig || !n.holder.visible) continue; const d = n.holder.position.distanceToSquared(P); if (d < q.nr * q.nr) L.push([d, n]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, n] of L.slice(0, q.npc)) { const a = new Float32Array(4 + RIGN), h = n.holder; a[0] = h.position.x; a[1] = h.position.y; a[2] = h.position.z; a[3] = h.rotation.y; rigRead(n.rig, a, 4); F.npc.push({ n, a }); } }
  if (q.car && G.CITY && G.CITY.cars && G.curKey === 'city') { const L = []; for (const c of G.CITY.cars) { if (!c.g || !c.g.visible) continue; const d = c.g.position.distanceToSquared(P); if (d < q.cr * q.cr) L.push([d, c]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, c] of L.slice(0, q.car)) F.car.push({ o: c.g, a: objRead(c.g) }); }
  return F;
}
function rec(dt) {
  if (!SET.on || RP.on || !dt) return;
  const q = QUAL[SET.q] || QUAL.orta; RP.acc += dt; if (RP.acc < 1 / q.hz) return; RP.acc = 0;
  try { RP.buf.push(capture()); } catch (e) { return; }
  const keep = SET.dur + .5; while (RP.buf.length > 2 && RP.buf[RP.buf.length - 1].t - RP.buf[0].t > keep) RP.buf.shift();
  try { const D = G.RPD; if (D && D.ev.length) { const t0 = RP.buf[0].t; let i = 0; while (i < D.ev.length && D.ev[i] < t0) i += 9; if (i) D.ev.splice(0, i); } } catch (e) {}
  // otomatik tekrar: büyük olaylarda (meka parçalanınca, havalı inişte) — biraz sonra açılır
  if (RP.autoT > 0) { RP.autoT -= dt; if (RP.autoT <= 0) open(true); }
}
function big(kind) {   // meka modülü büyük olay bildirir
  if (SET.auto === 'off' || RP.on) return; if (SET.auto === 'kill' && kind !== 'kill') return;
  if (G.elapsed - RP.lastBig < 12) return; RP.lastBig = G.elapsed; RP.autoT = 2.2;
}

/* ---------- oynatma ---------- */
function open(auto) {
  if (RP.on) return; if (RP.buf.length < 8) { try { G.showMsg(adT('🎬 Henüz kayıt yok — biraz oyna, sonra tekrar izle'), 1.8); } catch (e) {} return; }
  if (G.photoMode) return;
  RP.on = true; RP.auto = !!auto; RP.t0 = RP.buf[0].t; RP.t1 = RP.buf[RP.buf.length - 1].t; RP.t = auto ? Math.max(RP.t0, RP.t1 - 6) : RP.t0; RP.playing = true; RP.spd = SET.spd; RP.cam = SET.cam; RP.shot = 0; RP.shotT = 0;
  RP.live = capture(); RP.liveFov = G.camera.fov; RP.wasPaused = G.paused;
  try { G.RPD.rec = false; } catch (e) {}
  // kayıtta görünen ama artık sahnede olmayan nesneler: geçici geri getir
  const seen = new Set(); for (const F of RP.buf) for (const e of F.obj) seen.add(e.o);
  RP.added = []; for (const o of seen) if (!o.parent) { G.scene.add(o); RP.added.push(o); }
  RP.tracked = seen;
  RP.mechSeen = new Set(); for (const F of RP.buf) for (const e of F.mech) RP.mechSeen.add(e.M);
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  dustReset(); ui(); document.body.classList.add('rpOn'); document.body.classList.toggle('rpBars', !!SET.bars); sync();
  try { G.play('click', { gain: .5 }); } catch (e) {}
}
function close() {
  if (!RP.on) return; RP.on = false;
  applyFrame(RP.live, RP.live, 0, 0);   // her şey canlı haline
  for (const o of RP.added) if (o.parent) o.parent.remove(o); RP.added = [];
  if (RP.tracked) for (const o of RP.tracked) if (o.userData.rpVis != null) { o.visible = o.userData.rpVis; delete o.userData.rpVis; }
  G.camera.fov = RP.liveFov; G.camera.updateProjectionMatrix();
  try { G.RPD.rec = true; } catch (e) {} dustReset();
  document.body.classList.remove('rpOn', 'rpBars');
  try { if (!G.touchMode && !G.lockFailed) G.tryLock(); } catch (e) {}
}
function frameAt(t) {
  const B = RP.buf; let lo = 0, hi = B.length - 1; if (t <= B[0].t) return [B[0], B[0], 0]; if (t >= B[hi].t) return [B[hi], B[hi], 0];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (B[m].t <= t) lo = m; else hi = m; }
  const a = B[lo], b = B[hi]; return [a, b, (t - a.t) / ((b.t - a.t) || 1)];
}
function applyFrame(a, b, u, dt) {
  const pl = G.player, h = G.charHolder, A = a.pl, Bp = b.pl;
  pl.position.set(lerp(A[0], Bp[0], u), lerp(A[1], Bp[1], u), lerp(A[2], Bp[2], u)); pl.rotation.y = lerp(A[3], Bp[3], u);
  h.rotation.set(lerp(A[4], Bp[4], u), A[5] + wrapA(Bp[5] - A[5]) * u, lerp(A[6], Bp[6], u)); h.visible = (u < .5 ? A[7] : Bp[7]) > .5; h.position.y = lerp(A[8], Bp[8], u);
  rigWrite(G.playerRig, A, Bp, u, 10);
  // mekalar
  try { if (window.__meka) { const mb = new Map(b.mech.map(e => [e.M, e.a])), present = new Set();
    for (const e of a.mech) { present.add(e.M); __meka.rpSet(e.M, e.a, mb.get(e.M) || e.a, u, dt); }
    if (RP.mechSeen) for (const M of RP.mechSeen) if (!present.has(M)) __meka.rpHide(M); } } catch (e) {}
  // nesneler
  const ob = new Map(b.obj.map(e => [e.o, e.a])), shown = new Set();
  for (const e of a.obj) { shown.add(e.o); if (e.o.userData.rpVis == null) e.o.userData.rpVis = e.o.visible; e.o.visible = true; objWrite(e.o, e.a, ob.get(e.o) || e.a, u); }
  if (RP.tracked) for (const o of RP.tracked) if (!shown.has(o)) { if (o.userData.rpVis == null) o.userData.rpVis = o.visible; o.visible = false; }
  // insanlar ve arabalar
  const nb = new Map(b.npc.map(e => [e.n, e.a]));
  for (const e of a.npc) { const n = e.n, x = e.a, y = nb.get(n) || x; n.holder.position.set(lerp(x[0], y[0], u), lerp(x[1], y[1], u), lerp(x[2], y[2], u)); n.holder.rotation.y = x[3] + wrapA(y[3] - x[3]) * u; rigWrite(n.rig, x, y, u, 4); }
  const cb = new Map(b.car.map(e => [e.o, e.a])); for (const e of a.car) objWrite(e.o, e.a, cb.get(e.o) || e.a, u);
}
const wrapA = d => { d = (d + PI) % (2 * PI); if (d < 0) d += 2 * PI; return d - PI; };
function dustReset() { RP.dustI = 0; try { G.dustClear(); } catch (e) {} }
function dustPlay(t0, t1) {   // kaydedilen toz olaylarını oynat
  try { const D = G.RPD.ev; if (t1 < t0) { dustReset(); return; } for (let i = 0; i < D.length; i += 9) { const et = D[i]; if (et > t0 && et <= t1) G.dustRaw(D[i + 1], D[i + 2], D[i + 3], D[i + 4], D[i + 5], D[i + 6], D[i + 7], D[i + 8]); } } catch (e) {}
}
/* ---------- kameralar ---------- */
const CV = [new V3(), new V3(), new V3(), new V3()];
function subject(F) {   // en ilginç şey: sürülen meka > en hareketli meka > sen
  let best = null, bs = -1;
  for (const e of F.mech) { const M = e.M; let s = M.H + (window.__meka && __meka.MK.pilot === M ? 1e4 : 0) + (M.beam ? 200 : 0) + (M.act ? 150 : 0); if (s > bs) { bs = s; best = M; } }
  if (best) return { p: CV[0].copy(best.pos), h: best.H, yaw: best.h };
  return { p: CV[0].set(F.pl[0], F.pl[1], F.pl[2]), h: 1.8, yaw: F.pl[5] };
}
function camApply(dt, a, b, u) {
  const C = G.camera, F = u < .5 ? a : b, S = subject(F), H = S.h, c = CV[1].copy(S.p).setY(S.p.y + H * .55), mode = RP.cam;
  let fov = 50;
  if (mode === 'game') { const A = a.cam, B = b.cam; C.position.set(lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u)); QA.set(A[3], A[4], A[5], A[6]); QB.set(B[3], B[4], B[5], B[6]); C.quaternion.slerpQuaternions(QA, QB, u); C.fov = lerp(A[7], B[7], u); C.updateProjectionMatrix(); return; }
  let pos = CV[2], look = CV[3].copy(c);
  if (mode === 'sine') {   // sinematik yönetmen: 3,5 sn'de bir açı değişir
    RP.shotT -= dt; if (RP.shotT <= 0) { RP.shotT = 3.5; RP.shot = (RP.shot + 1) % 5; RP.shotA = Math.random() * PI * 2; }
    const k = RP.shot, a0 = RP.shotA + (3.5 - RP.shotT) * .12;
    if (k === 0) { pos.set(c.x + Math.sin(a0) * H * 1.6, S.p.y + H * .08 + .6, c.z + Math.cos(a0) * H * 1.6); look.y = S.p.y + H * .7; fov = 55; }   // alçak kahraman açısı
    else if (k === 1) { pos.set(c.x + Math.sin(a0) * H * 2.6, c.y + H * .5, c.z + Math.cos(a0) * H * 2.6); fov = 42; }   // geniş yörünge
    else if (k === 2) { pos.set(c.x + Math.sin(S.yaw + 1.2) * H * 1.7, c.y + H * .25, c.z + Math.cos(S.yaw + 1.2) * H * 1.7); look.y = S.p.y + H * .7; fov = 36; }   // yakın yan
    else if (k === 3) { pos.set(c.x + Math.sin(a0) * H * .6, c.y + H * 3.2, c.z + Math.cos(a0) * H * .6); fov = 50; }   // kuşbakışı
    else { pos.set(c.x - Math.sin(S.yaw) * H * 1.4, c.y + H * .25, c.z - Math.cos(S.yaw) * H * 1.4); fov = 48; }   // arkadan takip
  } else if (mode === 'orbit') { const O = RP.orb; if (!O.drag && RP.playing) O.a += dt * .25; pos.set(c.x + Math.sin(O.a) * Math.cos(O.p) * H * 2 * O.d, c.y + Math.sin(O.p) * H * 2 * O.d, c.z + Math.cos(O.a) * Math.cos(O.p) * H * 2 * O.d); }
  else if (mode === 'low') { const a0 = S.yaw + .8; pos.set(c.x + Math.sin(a0) * H * 1.3, S.p.y + .5, c.z + Math.cos(a0) * H * 1.3); look.y = S.p.y + H * .8; fov = 60; }
  else if (mode === 'top') { pos.set(c.x + 1, c.y + H * 4, c.z + 1); fov = 50; }
  else { pos.set(c.x - Math.sin(S.yaw) * H * 1.6, c.y + H * .4, c.z - Math.cos(S.yaw) * H * 1.6); fov = 50; }   // takip
  try { const g = G.groundAt(pos.x, pos.z, -1e4) + .4; if (pos.y < g) pos.y = g; } catch (e) {}
  const k = RP.camCut ? 1 : 1 - Math.exp(-5 * dt); RP.camCut = false;
  if (!RP.cp) { RP.cp = pos.clone(); RP.cl = look.clone(); RP.cf = fov; }
  if (mode === 'sine' && RP.lastShot !== RP.shot) { RP.lastShot = RP.shot; RP.cp.copy(pos); RP.cl.copy(look); RP.cf = fov; }   // kesme geçiş
  RP.cp.lerp(pos, k); RP.cl.lerp(look, k); RP.cf = lerp(RP.cf, fov, k);
  C.position.copy(RP.cp); C.lookAt(RP.cl); C.fov = RP.cf; C.updateProjectionMatrix();
}
function play(rdt) {   // ana döngüden (oyun dururken) her kare
  if (!RP.on) return;
  const dt = Math.min(rdt, .05), sdt = RP.playing ? dt * RP.spd : 0, prev = RP.t;
  RP.t += sdt; if (RP.t >= RP.t1) { if (RP.auto) { close(); return; } RP.t = RP.t1; RP.playing = false; sync(); }
  const [a, b, u] = frameAt(RP.t);
  applyFrame(a, b, u, sdt);
  if (RP.t < prev) dustReset(); else dustPlay(prev, RP.t);
  try { G.dustUpd(sdt); } catch (e) {}
  camApply(dt, a, b, u);
  const sl = $('rpT'); if (sl && !RP.scrub) sl.value = ((RP.t - RP.t0) / ((RP.t1 - RP.t0) || 1) * 1000).toFixed(0);
  const tl = $('rpTime'); if (tl) tl.textContent = (RP.t - RP.t1).toFixed(1) + ' sn';
}

/* ---------- arayüz ---------- */
const CAMS = [['sine', '🎬', 'Sinematik'], ['orbit', '🔄', 'Yörünge'], ['low', '⬇️', 'Alçak açı'], ['top', '🛰️', 'Kuşbakışı'], ['follow', '🎥', 'Takip'], ['game', '🎮', 'Oyun kamerası']];
const SPDS = [.1, .25, .5, 1, 2];
const css = `
body.rpOn #ui,body.rpOn #touchUI,body.rpOn #hud,body.rpOn #topBtns,body.rpOn #mini,body.rpOn #mechHud,body.rpOn #mechCross,body.rpOn #mechSide,body.rpOn #mechPad,body.rpOn #mechCock,body.rpOn #cross,body.rpOn #msg,body.rpOn #prompt{visibility:hidden!important}
#rpBar{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:40;display:none;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:96vw;padding:8px 10px;border-radius:16px;background:rgba(8,10,16,.82);border:1px solid rgba(255,255,255,.18);color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 6px 30px rgba(0,0,0,.4)}
body.rpOn #rpBar{display:flex}#rpBar button,#rpBar select{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:6px 9px;font:600 13px system-ui;cursor:pointer}#rpBar button.on{background:#e53935;border-color:#ff8a80}
#rpBar input[type=range]{width:min(420px,60vw)}#rpTag{position:fixed;left:18px;top:calc(14px + env(safe-area-inset-top));z-index:40;display:none;color:#fff;font:800 15px system-ui;letter-spacing:2px;text-shadow:0 2px 8px #000}#rpTag i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#e53935;margin-right:7px;animation:rpb 1s infinite}
@keyframes rpb{50%{opacity:.2}}body.rpOn #rpTag{display:block}
#rpBars{position:fixed;inset:0;z-index:39;pointer-events:none;display:none}#rpBars:before,#rpBars:after{content:'';position:absolute;left:0;right:0;height:9%;background:#000}#rpBars:before{top:0}#rpBars:after{bottom:0}body.rpOn.rpBars #rpBars{display:block}
`;
function ui() {
  if ($('rpBar')) return;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const d = document.createElement('div');
  d.innerHTML = `<div id="rpBars"></div><div id="rpTag"><i></i>${adT('TEKRAR')} <span id="rpTime"></span></div>
  <div id="rpBar"><button id="rpRe" title="${adT('Baştan')}">⏮</button><button id="rpPP">⏸</button><input type="range" id="rpT" min="0" max="1000" value="0">
  <span id="rpSp"></span><select id="rpCam">${CAMS.map(([k, ic, n]) => `<option value="${k}">${ic} ${adT(n)}</option>`).join('')}</select><button id="rpSet" title="${adT('Ayarlar')}">⚙️</button><button id="rpX">✖ ${adT('Çık')}</button></div>`;
  document.body.appendChild(d);
  const sp = $('rpSp'); for (const s of SPDS) { const b = document.createElement('button'); b.textContent = s + '×'; b.dataset.s = s; b.onclick = () => { RP.spd = s; sync(); }; sp.appendChild(b); }
  $('rpRe').onclick = () => { RP.t = RP.t0; RP.playing = true; dustReset(); RP.camCut = true; sync(); };
  $('rpPP').onclick = () => { if (!RP.playing && RP.t >= RP.t1 - .01) { RP.t = RP.t0; dustReset(); } RP.playing = !RP.playing; sync(); };
  const T0 = $('rpT'); T0.oninput = () => { RP.scrub = true; RP.t = RP.t0 + (RP.t1 - RP.t0) * T0.value / 1000; dustReset(); RP.camCut = true; }; T0.onchange = () => { RP.scrub = false; };
  $('rpCam').onchange = e => { RP.cam = e.target.value; RP.camCut = true; RP.cp = null; };
  $('rpX').onclick = () => close();
  $('rpSet').onclick = () => { close(); try { G.openSettings && G.openSettings(); } catch (e) {} const s = $('secRp'); if (s) { s.open = true; setTimeout(() => s.scrollIntoView({ block: 'center' }), 60); } };
  // yörünge kamerası: sürükle / tekerlek
  let lx = 0, ly = 0;
  addEventListener('pointerdown', e => { if (!RP.on || e.target.closest('#rpBar')) return; RP.orb.drag = true; lx = e.clientX; ly = e.clientY; if (RP.cam !== 'orbit') { RP.cam = 'orbit'; $('rpCam').value = 'orbit'; } }, true);
  addEventListener('pointermove', e => { if (!RP.on || !RP.orb.drag) return; RP.orb.a -= (e.clientX - lx) * .008; RP.orb.p = clamp(RP.orb.p + (e.clientY - ly) * .006, -.1, 1.45); lx = e.clientX; ly = e.clientY; }, true);
  addEventListener('pointerup', () => { RP.orb.drag = false; }, true);
  addEventListener('wheel', e => { if (!RP.on) return; e.stopImmediatePropagation(); RP.orb.d = clamp(RP.orb.d * Math.exp(e.deltaY * .0012), .25, 4); if (RP.cam !== 'orbit') { RP.cam = 'orbit'; $('rpCam').value = 'orbit'; } }, { capture: true, passive: true });
  // 🎬 izle: durdurma menüsünde (ekranda ayrı düğme yok)
  try { const pr = document.querySelector('#pause .pR'); if (pr && !$('pReplay')) { const b = document.createElement('button'); b.id = 'pReplay'; b.innerHTML = '🎬 ' + adT('Tekrar izle') + ' <small>' + adT('son saniyeler · F8') + '</small>'; b.addEventListener('click', e => { e.stopPropagation(); try { G.resumeGame(); } catch (x) {} setTimeout(() => open(false), 80); }); const ref = $('pCustom'); if (ref && ref.parentNode === pr) pr.insertBefore(b, ref); else pr.appendChild(b); } } catch (e) {}
}
function sync() {
  if (!$('rpBar')) return; $('rpPP').textContent = RP.playing ? '⏸' : '▶️';
  for (const b of $('rpSp').children) b.classList.toggle('on', +b.dataset.s === RP.spd); $('rpCam').value = RP.cam;
}
// ⚙️ Ayarlar menüsüne bölüm
function settingsUI() {
  const S = $('settings'); if (!S || $('secRp')) return;
  const sec = document.createElement('details'); sec.className = 'sec'; sec.id = 'secRp';
  const opt = (id, list, cur) => `<select id="${id}">${list.map(([v, n]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${adT(n)}</option>`).join('')}</select>`;
  sec.innerHTML = `<summary>🎬 ${adT('Tekrar izleme (F8)')}</summary>
  <div class="dnote2">${adT('Son saniyeler sürekli kaydedilir; F8 (telefonda 🎬) ile ağır çekim sinematik tekrar izlersin. Sürükle = kamerayı döndür, tekerlek = yakınlaş.')}</div>
  <div class="setRow"><span>${adT('Kayıt')}</span>${opt('rpSOn', [[1, '✅ Açık'], [0, '⛔ Kapalı (daha hızlı)']], SET.on ? 1 : 0)}</div>
  <div class="setRow"><span>${adT('Süre')}</span>${opt('rpSDur', [[10, '10 sn'], [15, '15 sn'], [30, '30 sn']], SET.dur)}</div>
  <div class="setRow"><span>${adT('Kalite')}</span>${opt('rpSQ', [['dusuk', 'Düşük (sadece sen + mekalar)'], ['orta', 'Orta (+ yakındaki insanlar, arabalar)'], ['yuksek', 'Yüksek (daha geniş alan)']], SET.q)}</div>
  <div class="setRow"><span>${adT('Kamera')}</span>${opt('rpSCam', CAMS.map(([k, ic, n]) => [k, ic + ' ' + n]), SET.cam)}</div>
  <div class="setRow"><span>${adT('Hız')}</span>${opt('rpSSpd', SPDS.map(s => [s, s + '×' + (s < 1 ? ' ' + 'ağır çekim' : '')]), SET.spd)}</div>
  <div class="setRow"><span>${adT('Otomatik tekrar')}</span>${opt('rpSAuto', [['off', 'Kapalı'], ['kill', 'Meka parçalanınca'], ['big', 'Büyük anlarda (parçalanma, havalı iniş)']], SET.auto)}</div>
  <div class="setRow"><span>${adT('Sinema bantları')}</span>${opt('rpSBars', [[1, 'Açık'], [0, 'Kapalı']], SET.bars ? 1 : 0)}</div>
  <div class="setRow"><button class="btn" id="rpSGo">🎬 ${adT('Şimdi izle')}</button></div>`;
  const after = $('secLang'); if (after && after.nextSibling) S.insertBefore(sec, after.nextSibling); else S.appendChild(sec);
  const bind = (id, f) => { const e = $(id); if (e) e.onchange = () => { f(e.value); save(); }; };
  bind('rpSOn', v => { SET.on = v === '1'; if (!SET.on) RP.buf = []; }); bind('rpSDur', v => { SET.dur = +v; }); bind('rpSQ', v => { SET.q = v; RP.buf = []; }); bind('rpSCam', v => { SET.cam = v; });
  bind('rpSSpd', v => { SET.spd = +v; }); bind('rpSAuto', v => { SET.auto = v; }); bind('rpSBars', v => { SET.bars = v === '1'; });
  $('rpSGo').onclick = () => { try { G.closeSettings && G.closeSettings(); } catch (e) {} setTimeout(() => open(false), 120); };
}
// tuşlar: F8 aç/kapa · tekrar sırasında Space oynat/durdur, ←/→ 1 sn, 1-6 kamera, Esc çık (oyun tuşları kapalı)
addEventListener('keydown', e => {
  if (e.target && e.target.matches && e.target.matches('input,textarea,select')) return;
  if (e.code === 'F8') { e.preventDefault(); e.stopImmediatePropagation(); if (RP.on) close(); else if (G.started && !G.paused) open(false); return; }
  if (!RP.on) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.code === 'Escape') close();
  else if (e.code === 'Space') $('rpPP').click();
  else if (e.code === 'ArrowLeft') { RP.t = Math.max(RP.t0, RP.t - 1); dustReset(); }
  else if (e.code === 'ArrowRight') RP.t = Math.min(RP.t1, RP.t + 1);
  else if (e.code === 'ArrowUp') { const i = SPDS.indexOf(RP.spd); RP.spd = SPDS[Math.min(SPDS.length - 1, i + 1)]; sync(); }
  else if (e.code === 'ArrowDown') { const i = SPDS.indexOf(RP.spd); RP.spd = SPDS[Math.max(0, i - 1)]; sync(); }
  else if (/^Digit[1-6]$/.test(e.code)) { RP.cam = CAMS[+e.code.slice(5) - 1][0]; RP.camCut = true; RP.cp = null; sync(); }
}, true);
addEventListener('keyup', e => { if (RP.on) { e.stopImmediatePropagation(); } }, true);
addEventListener('mousedown', e => { if (RP.on && !(e.target.closest && e.target.closest('#rpBar'))) e.stopImmediatePropagation(); }, true);

// 👑 admin
try { const cat = G.ADM_LIST && G.ADM_LIST.find(c => /Mekalar/.test(c[0])); const it = ['rp_open', '🎬', 'Tekrar izle (F8)', 'Watch replay (F8)', () => { try { G.admToggle(false); } catch (e) {} setTimeout(() => open(false), 100); return ''; }]; if (cat) { cat[2].push(it); G.ADM_F.rp_open = { id: it[0], ic: it[1], tr: it[2], en: it[3], fn: it[4] }; } } catch (e) {}
window.__rp = { RP, SET, rec, play, open, close, on: () => RP.on, big, ui: () => RP.on };
try { ui(); settingsUI(); } catch (e) {}
setTimeout(() => { try { settingsUI(); } catch (e) {} }, 3000);
})();
