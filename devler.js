/* 👹 S.F.T · Dev istilası + şehirde dev olma ara sahnesi (devler.js) — sehir.js yükler, window.__sx yoluyla bağlanır.
   Arada bir şehrin kenarından başka devler gelir: binaları yumruklar, arabaları kapıp fırlatır, bizi omzumuzdan tutup kaldırır.
   Space / tık ile kurtulursun; ateş et, yumrukla, patlat: yenilen dev devrilir. İnsanları asla tutmazlar.
   Şehirde dev olurken: başın ağrır, insanlar yardıma koşar, bir anda büyürsün, herkes el kol sallayıp kaçar. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), adT = s => G.adT(s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
const inCity = () => G.curKey === 'city' && G.CITY && G.CITY.built, SH = () => window.__sehir || {}, A = () => G.AREAS.city;
const burst = (...a) => { try { SH().burst(...a); } catch (e) {} };
const news = t => { try { G.cyNews(t); } catch (e) {} };
const KINDS = [['👹 Kızıl Dev', 0x8e1b1b, 0xffab91], ['🗿 Taş Dev', 0x616161, 0xbdbdbd], ['🟣 Mor Dev', 0x4a148c, 0xe1bee7], ['🟢 Yeşil Dev', 0x1b5e20, 0xc5e1a5], ['🔵 Buz Devi', 0x0d47a1, 0xb3e5fc]];
const TAUNT = ['Hahaha! Minik kahraman! 😈', 'Yakaladım seni! 👹', 'Bu şehir artık benim!', 'Ne kadar küçüksün! 😆', 'Kaçamazsın!'];
const EG = { list: [], coolT: R(260, 480), held: null, esc: 0, heldT: 0, wave: 0, hurtHold: 0 };

/* ---------- 👹 dev yapımı ---------- */
function hpTex(g) { const c = document.createElement('canvas'); c.width = 256; c.height = 48; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; g.hpC = c; g.hpT = t; return t; }
function hpDraw(g) { const c = g.hpC, x = c.getContext('2d'), k = Math.max(0, g.hp / g.max); x.clearRect(0, 0, 256, 48); x.fillStyle = '#000a'; x.fillRect(0, 0, 256, 48); x.fillStyle = '#fff'; x.font = 'bold 18px system-ui'; x.textAlign = 'center'; x.fillText(adT(g.nm), 128, 18); x.fillStyle = '#3338'; x.fillRect(8, 26, 240, 14); x.fillStyle = k > .5 ? '#ff5252' : k > .25 ? '#ffab40' : '#ffee58'; x.fillRect(8, 26, 240 * k, 14); g.hpT.needsUpdate = true; }
function spawn(i, n) {
  const C = A(), [nm, col, head] = pick(KINDS), S = R(10, 13.5), a = (i / n) * Math.PI * 2 + R(-.4, .4) + EG.wave, r = 320;
  const rig = G.createStickman(col, head), h = new T.Group(); rig.noRtx = true; h.add(rig.stick); h.scale.setScalar(S); h.position.set(C.cx + Math.cos(a) * r, 0, C.cz + Math.sin(a) * r); G.scene.add(h);
  h.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  for (const e of rig.head.children) { e.material = new T.MeshBasicMaterial({ color: 0xff1744, toneMapped: false }); e.scale.setScalar(1.7); }
  const hm = new T.MeshStandardMaterial({ color: 0x212121, roughness: .4 }); for (const s of [-1, 1]) { const hn = new T.Mesh(new T.ConeGeometry(.045, .2, 8), hm); hn.position.set(s * .09, .13, 0); hn.rotation.z = -s * .45; rig.head.add(hn); }
  const bar = new T.Sprite(new T.SpriteMaterial({ map: null, depthTest: false, transparent: true })); bar.scale.set(1.2, .22, 1); bar.position.y = 2.4; bar.renderOrder = 9; h.add(bar);
  const g = { nm, rig, h, S, pos: h.position, yaw: a + Math.PI, H: 2 * S, r: .36 * S, hp: 2200, max: 2200, st: 'in', t: 0, cd: R(2, 5), grabCd: R(6, 10), tgt: new T.Vector3(C.cx, 0, C.cz), retT: 0, carry: null, hurtT: 0, smashN: 0, dead: false };
  bar.material.map = hpTex(g); bar.material.needsUpdate = true; hpDraw(g); g.bar = bar; EG.list.push(g); return g;
}
function start() {
  if (!inCity()) { G.showMsg(adT('Önce şehre git'), 1.6); return; } if (EG.list.some(g => !g.dead)) return;
  const n = 2 + (Math.random() < .5 ? 1 : 0); EG.wave = Math.random() * 6; for (let i = 0; i < n; i++) spawn(i, n);
  news(adT('🚨 SON DAKİKA: Şehre dev istilası! Binalardan uzak durun!')); G.showMsg('👹 ' + adT('Devler geliyor! Ateş et, yumrukla, dev ol!'), 3.2); try { G.play('alarm'); } catch (e) {} try { G.shake = Math.max(G.shake, .6); } catch (e) {}
}
function stop(win) {
  release(false); for (const g of EG.list) { if (g.carry) dropCar(g); G.scene.remove(g.h); } EG.list.length = 0; EG.coolT = R(420, 720);
  if (win) { news(adT('🎉 Devler yenildi! Şehir kurtuldu!')); G.showMsg('🏆 ' + adT('Devleri yendin!'), 3); try { const s = SH(); if (s.cerStart && !s.CER.on) setTimeout(() => s.cerStart(), 2500); } catch (e) {} }
}
function hurt(g, d) {
  if (g.dead) return; g.hp -= d; g.hurtT = .15; if (EG.held === g) { EG.hurtHold += d; if (EG.hurtHold > 160) { release(true); G.showMsg('💥 ' + adT('Dev seni bıraktı!'), 1.6); } }
  if (Math.random() < .3) burst(g.pos.x + R(-g.r, g.r), g.pos.y + R(g.H * .3, g.H * .8), g.pos.z + R(-g.r, g.r), 6, 6, [0xff5252, 0xffccbc], .6);
  hpDraw(g); if (g.hp <= 0) die(g);
}
function die(g) {
  if (g.dead) return; g.dead = true; g.st = 'fall'; g.t = 0; if (EG.held === g) release(true); if (g.carry) dropCar(g); g.bar.visible = false;
  try { G.progAdd(1200, g.pos.clone().setY(g.H)); } catch (e) {} news(adT(g.nm) + ' ' + adT('yenildi! 💥')); try { G.play('slam', { gain: 1 }); } catch (e) {}
}

/* ---------- ✋ tutma / fırlatma ---------- */
function handPos(g, side, out) { const arm = side < 0 ? g.rig.armR : g.rig.armL; g.h.updateMatrixWorld(true); return arm.el.localToWorld(out.set(0, -.36, 0)); }
function release(gentle) {
  const g = EG.held; if (!g) return; EG.held = null; EG.esc = 0; EG.hurtHold = 0; g.grabCd = R(12, 20); g.st = 'walk'; g.t = 0;
  const P = G.player.position; if (gentle) { V1.set(P.x - g.pos.x, 0, P.z - g.pos.z).normalize(); P.set(g.pos.x + V1.x * (g.r + 3), Math.max(P.y * .3, 2), g.pos.z + V1.z * (g.r + 3)); try { G.vel.set(V1.x * 3, 3, V1.z * 3); } catch (e) {} }
  $('egEsc').style.display = 'none';
}
function toss(g) { const P = G.player.position; EG.held = null; EG.esc = 0; $('egEsc').style.display = 'none'; g.grabCd = R(14, 22); const f = V1.set(Math.sin(g.yaw), 0, Math.cos(g.yaw)); try { G.vel.set(f.x * 14 + R(-3, 3), 7, f.z * 14 + R(-3, 3)); G.onGround = false; } catch (e) {} P.addScaledVector(f, 2); G.showMsg('🌀 ' + adT('Dev seni fırlattı!'), 1.6); }
function dropCar(g) { const o = g.carry; g.carry = null; if (!o) return; try { G.handThrowObj(o, 0, 0, 0, false); } catch (e) { o.userData.flying = false; } }
function nearCar(g) { const C = G.CITY; if (!C || !C.cars) return null; let b = null, bd = g.S * 1.1; for (const c of C.cars) { const o = c.g; if (!o.visible || o.userData.flying) continue; const d = Math.hypot(o.position.x - g.pos.x, o.position.z - g.pos.z); if (d < bd) { bd = d; b = o; } } return b; }

/* ---------- ⏱️ dev davranışı ---------- */
const ang = (a, b, k) => a + ((((b - a) + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
function giantTick(g, dt, t) {
  const r = g.rig, P = G.player.position, C = A(); g.t += dt; g.cd -= dt; g.grabCd -= dt; g.hurtT -= dt; let spd = 0;
  if (g.st === 'fall') { const k = Math.min(1, g.t / 1.8); g.h.rotation.x = -k * k * Math.PI / 2; if (g.t > 1.8 && !g.boom) { g.boom = true; const f = V1.set(-Math.sin(g.yaw), 0, -Math.cos(g.yaw)).multiplyScalar(g.H * .55).add(g.pos); try { G.cyBlast(f.x, 1, f.z, g.S * .9, 300); G.shake = Math.max(G.shake, 1.4); } catch (e) {} burst(f.x, 2, f.z, 40, 14, [0xbcaaa4, 0x8d6e63, 0xd7ccc8], 1.8); }
    if (g.t > 3.5) g.h.position.y -= dt * g.S * .2; if (g.t > 7) { G.scene.remove(g.h); g.gone = true; } try { G.animateStick(r, dt, { speed: 0 }); } catch (e) {} return; }
  const dP = Math.hypot(P.x - g.pos.x, P.z - g.pos.z), pG = G.giant ? (G.giantS || 1) : 1;
  // hedef: oyuncu yakınsa o, değilse rastgele bina
  g.retT -= dt; if (g.retT <= 0) { g.retT = R(4, 7); if (dP < 230 || Math.random() < .5) g.tgt.set(P.x, 0, P.z); else { const B = G.CITY.bld.filter(b => !b.dead && !b[5]); const b = B.length ? pick(B) : null; if (b) g.tgt.set(C.cx + b[0], 0, C.cz + b[1]); } }
  if (g.st === 'in' || g.st === 'walk') {
    if (g.st === 'in' && Math.hypot(g.pos.x - C.cx, g.pos.z - C.cz) < 270) g.st = 'walk';
    V1.set(g.tgt.x - g.pos.x, 0, g.tgt.z - g.pos.z); const d = V1.length(); g.yaw = ang(g.yaw, Math.atan2(V1.x, V1.z), Math.min(1, dt * 1.5));
    if (d > g.r + 4) { spd = g.S * .42; g.pos.x += Math.sin(g.yaw) * spd * dt; g.pos.z += Math.cos(g.yaw) * spd * dt; if (Math.random() < dt * 1.3) { try { G.shake = Math.max(G.shake, Math.max(0, .5 - dP / 300)); } catch (e) {} } }
    if (g.st === 'walk' && g.cd <= 0) {
      const f = V2.set(Math.sin(g.yaw), 0, Math.cos(g.yaw)), hx = g.pos.x + f.x * g.S * .7, hz = g.pos.z + f.z * g.S * .7;
      if (EG.held == null && g.grabCd <= 0 && dP < g.S * 1.1 && P.y < g.H * .7 && pG < g.S * .55 && !(window.__kent && __kent.MT && __kent.MT.ride)) { g.st = 'grab'; g.t = 0; }
      else if (G.giant && dP < g.r + pG * 1.4 + g.S * .5) { g.st = 'hit'; g.t = 0; }
      else if (!g.carry && Math.random() < .35 && nearCar(g)) { g.st = 'car'; g.t = 0; g.carT = nearCar(g); }
      else { let hit = false; try { hit = G.cyBldAt ? G.cyBldAt(hx, hz, 4).length > 0 : false; } catch (e) {} if (hit) { g.st = 'smash'; g.t = 0; } }
      g.cd = R(1.5, 3); }
    if (g.carry && g.cd <= 0 && dP < 120) { g.st = 'throw'; g.t = 0; }
  }
  try { G.animateStick(r, dt, { speed: spd ? 1.15 : 0 }); } catch (e) {}
  const S = (o, ax, v) => { o.rotation[ax] = v; };
  if (g.st === 'smash') { const k = g.t; if (k < .7) { S(r.armL.sh, 'x', -2.9); S(r.armR.sh, 'x', -2.9); S(r.armL.el, 'x', -.3); S(r.armR.el, 'x', -.3); } else { S(r.armL.sh, 'x', -1.1); S(r.armR.sh, 'x', -1.1); S(r.torso, 'x', .45); }
    if (k > .75 && !g.hitDone) { g.hitDone = true; const f = V2.set(Math.sin(g.yaw), 0, Math.cos(g.yaw)), hx = g.pos.x + f.x * g.S * .75, hz = g.pos.z + f.z * g.S * .75; try { G.cyBlast(hx, g.S * .9, hz, g.S * .55, 520); G.shake = Math.max(G.shake, Math.max(.2, 1.2 - dP / 150)); G.play('slam', { gain: .8 }); } catch (e) {} burst(hx, g.S * .8, hz, 24, 10, [0xbdbdbd, 0x9e9e9e, 0xffcc80], 1.4); }
    if (k > 1.4) { g.st = 'walk'; g.hitDone = false; S(r.torso, 'x', 0); } }
  else if (g.st === 'hit') { const k = g.t; S(r.armR.sh, 'x', k < .4 ? -2.2 : -1.5); S(r.armR.sh, 'z', k < .4 ? -.6 : .1); if (k > .45 && !g.hitDone) { g.hitDone = true; if (dP < g.r + pG * 1.5 + g.S * .6) { try { V1.set(P.x - g.pos.x, 0, P.z - g.pos.z).normalize(); G.damagePlayer(14, V1); G.vel.addScaledVector(V1, 9); G.shake = Math.max(G.shake, .8); } catch (e) {} } } if (k > 1) { g.st = 'walk'; g.hitDone = false; } }
  else if (g.st === 'car') { const o = g.carT; S(r.armR.sh, 'x', -.9); S(r.torso, 'x', .6 * Math.min(1, g.t * 2)); if (g.t > .7 && o && !g.carry) { try { G.handTakeObj(o); } catch (e) { o.userData.flying = true; } g.carry = o; try { G.play('uproot'); } catch (e) {} } if (g.t > 1.1) { g.st = 'walk'; S(r.torso, 'x', 0); g.cd = R(1.5, 2.5); } }
  else if (g.st === 'throw') { const k = g.t; S(r.armR.sh, 'x', k < .5 ? -3 : -1.2); if (k > .55 && g.carry) { const o = g.carry; g.carry = null; V1.set(P.x - o.position.x, 0, P.z - o.position.z); const d = V1.length(), tt = Math.max(1, d / 30); try { G.handThrowObj(o, V1.x / tt, 6 + 9.8 * tt / 2 - o.position.y / tt, V1.z / tt, true); } catch (e) { o.userData.flying = false; } } if (k > 1) g.st = 'walk'; }
  else if (g.st === 'grab') { const k = Math.min(1, g.t / .8); S(r.armR.sh, 'x', -.6 - k * .5); S(r.torso, 'x', .9 * k); g.yaw = ang(g.yaw, Math.atan2(P.x - g.pos.x, P.z - g.pos.z), Math.min(1, dt * 4));
    if (g.t > .8) { const hp = handPos(g, -1, V3); if (Math.hypot(P.x - hp.x, P.z - hp.z) < g.S * .5 + 1.5 && P.y < hp.y + 3) { EG.held = g; EG.heldT = 0; EG.esc = 0; EG.hurtHold = 0; g.st = 'hold'; g.t = 0; try { G.play('grab'); } catch (e) {} G.showMsg('😱 ' + adT('Dev seni yakaladı! Space / tıkla: kurtul'), 2.4); $('egEsc').style.display = 'block'; g.say = pick(TAUNT); } else { g.st = 'walk'; g.grabCd = R(4, 7); S(r.torso, 'x', 0); } } }
  else if (g.st === 'hold') { const k = Math.min(1, g.t / 1.2); S(r.armR.sh, 'x', -1.3 - k * .6); S(r.armR.sh, 'z', -.25); S(r.armR.el, 'x', -1.2 * k); S(r.torso, 'x', .9 * (1 - k)); if (r.look) r.look.rotation.y = -.35 * k; EG.heldT += dt;
    if (EG.heldT > 5.5) { toss(g); g.st = 'walk'; S(r.torso, 'x', 0); } }
  if (g.carry) { S(r.armL.sh, 'x', -2.6); S(r.armL.el, 'x', -.4); const hp = handPos(g, 1, V3); g.carry.position.set(hp.x, hp.y + 1, hp.z); g.carry.rotation.y = g.yaw; }
  g.h.rotation.y = g.yaw; if (g.hurtT > 0) g.rig.bodyMat.emissive.setHex(0x661111); else g.rig.bodyMat.emissive.setHex(0);
  // 🔊 uzaktan gürleme
  if (g.say && Math.random() < dt * .4) { try { G.showMsg('👹 ' + adT(g.nm) + ': ' + adT(g.say), 1.8); if (window.__sesSay) __sesSay(adT(g.say), { pitch: .2, rate: .8, pri: 1 }); } catch (e) {} g.say = null; }
}
function tick(dt, ic) {
  if (!ic) { if (EG.list.length) stop(false); return; }
  const s = SH(); if (EG.list.length === 0) { EG.coolT -= dt; if (EG.coolT <= 0) { EG.coolT = R(420, 720); if (!(s.INV && s.INV.st !== 'off') && !(s.CER && s.CER.on) && !GC.on) start(); } return; }
  const t = G.elapsed; for (const g of EG.list) giantTick(g, dt, t);
  for (let i = EG.list.length - 1; i >= 0; i--) if (EG.list[i].gone) EG.list.splice(i, 1);
  if (EG.list.length && EG.list.every(g => g.dead)) { if (!EG.winT) EG.winT = 7.5; } if (EG.winT) { EG.winT -= dt; if (EG.winT <= 0) { EG.winT = 0; stop(true); } }
  // tutulan oyuncu: elin içinde
  const h = EG.held; if (h) { const hp = handPos(h, -1, V3), P = G.player.position; P.set(hp.x, hp.y - 1.15, hp.z); try { G.vel.set(0, 0, 0); G.onGround = false; } catch (e) {} }
}

/* ---------- 🎯 hedefler (mermi, yumruk, patlama) ---------- */
function targets() { const L = []; for (const g of EG.list) { if (g.dead) continue; L.push({ id: g, p: g.pos, h: g.H, r: g.r, hit: (d) => hurt(g, d), set: () => {} }); } return L; }
function ray(o, d, best, dmg) { let hit = null, ht = best; for (const g of EG.list) { if (g.dead) continue; const dx = o.x - g.pos.x, dz = o.z - g.pos.z, A2 = d.x * d.x + d.z * d.z, B = 2 * (dx * d.x + dz * d.z), C = dx * dx + dz * dz - g.r * g.r, D = B * B - 4 * A2 * C; if (D < 0 || A2 < 1e-9) continue; const tt = (-B - Math.sqrt(D)) / (2 * A2); if (tt < 0 || tt > ht) continue; const y = o.y + d.y * tt; if (y < g.pos.y || y > g.pos.y + g.H) continue; ht = tt; hit = g; }
  if (hit) { hurt(hit, dmg); burst(o.x + d.x * ht, o.y + d.y * ht, o.z + d.z * ht, 8, 5, 0xff8a80, .5); return ht; } return null; }
function blast(x, y, z, r, dmg) { if (!dmg) return; for (const g of EG.list) { if (g.dead) continue; const d = Math.hypot(x - g.pos.x, z - g.pos.z); if (d > r + g.r || y > g.H + r) continue; hurt(g, dmg * .5); } }
function punch(dir) { const P = G.player.position, s = G.giant ? (G.giantS || 1) : 1; if (EG.held) { EG.esc += 2; escTry(); return; } for (const g of EG.list) { if (g.dead) continue; if (Math.hypot(P.x - g.pos.x, P.z - g.pos.z) < g.r + 2.6 * s && P.y < g.H) { hurt(g, G.giant ? 90 + s * 6 : 15); burst(P.x + dir.x * 1.5 * s, P.y + 1.2 * s, P.z + dir.z * 1.5 * s, 6, 4, 0xffab91, .4); } } }
function escTry() { if (!EG.held) return; EG.esc++; $('egEsc').textContent = '💪 ' + adT('Kurtul!') + ' ' + '▮'.repeat(Math.min(8, EG.esc)) + '▯'.repeat(Math.max(0, 8 - EG.esc)); if (EG.esc >= 8) { release(true); G.showMsg('💪 ' + adT('Kurtuldun!'), 1.4); } }
addEventListener('keydown', e => { if (EG.held && (e.code === 'Space' || e.code === 'KeyF') && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); escTry(); } }, true);
addEventListener('pointerdown', e => { if (EG.held && !e.target.closest('button')) escTry(); }, true);

/* ---------- 🦖 şehirde dev olma ara sahnesi ---------- */
const GC = { on: false, t: 0, allow: false, help: [], crowd: [], cam: new T.Vector3(), look: new T.Vector3(), base: new T.Vector3(), yaw: 0, grew: false, last: 0, said: {} };
const HELP = ['İyi misiniz? 😟', 'Ambulans çağırayım mı?', 'Su ister misiniz? 💧', 'Oturun biraz…', 'Başınız mı ağrıyor?'];
const RUN = ['AAAAA! 😱', 'Dev oluyor!', 'Kaçın! 🏃', 'İmdaaat!', 'Annee! 😭', 'Herkes kaçsın!'];
function grow() {
  if (GC.allow) { GC.allow = false; return false; } if (!inCity() || G.giant) return false;
  if (window.__kent && __kent.MT && __kent.MT.ride) { G.showMsg(adT('🚇 Metrodayken dev olamazsın — önce in'), 1.8); return true; }
  if (GC.on || EG.held || (window.__ucak && __ucak.busy())) return true;
  GC.on = true; GC.t = 0; GC.grew = false; GC.said = {}; GC.base.copy(G.player.position); GC.yaw = G.facing || 0; GC.last = performance.now();
  const P = G.player.position, L = (G.npcs || []).filter(n => n.holder && n.holder.visible && !n.dead && !n.isKid && n.rig && Math.hypot(n.holder.position.x - P.x, n.holder.position.z - P.z) < 45).sort((a, b) => a.holder.position.distanceTo(P) - b.holder.position.distanceTo(P));
  GC.help = L.slice(0, 3); GC.crowd = L.slice(0, 14);
  GC.help.forEach((n, i) => { const a = GC.yaw + (i - 1) * 1.1, tx = P.x + Math.sin(a) * 1.9, tz = P.z + Math.cos(a) * 1.9; n.grp = { kind: 'ext', fn: (q, dt) => gcNpc(q, dt, tx, tz, i) }; });
  GC.crowd.slice(3).forEach((n, i) => { n.grp = { kind: 'ext', fn: (q, dt) => gcNpc(q, dt, null, null, 3 + i) }; });
  for (const k in G.keys) G.keys[k] = false; document.body.classList.add('gcCine'); $('gcBar').style.display = 'block';
  return true;
}
function gcEnd() {
  if (!GC.on) return; GC.on = false; document.body.classList.remove('gcCine'); $('gcBar').style.display = 'none';
  if (!GC.grew) { GC.grew = true; GC.allow = true; G.giantReq = true; }
  for (const n of GC.crowd) { if (n.grp && n.grp.kind === 'ext') n.grp = null; n.state = 'flee'; n.timer = 5; n.flee = 5; }
}
function gcNpc(n, dt, tx, tz, i) {
  if (!GC.on) { n.grp = null; return false; } const h = n.holder, r = n.rig, P = G.player.position, t = G.elapsed; let spd = 0;
  if (!GC.grew) { if (tx != null) { V1.set(tx - h.position.x, 0, tz - h.position.z); const d = V1.length(); if (d > .25) { h.position.addScaledVector(V1.normalize(), Math.min(d, 3.2 * dt)); spd = 2.2; h.rotation.y = Math.atan2(V1.x, V1.z); } else h.rotation.y = Math.atan2(P.x - h.position.x, P.z - h.position.z);
      if (GC.t > 1 + i * .5 && !GC.said[i]) { GC.said[i] = 1; try { G.cySay(n, adT(HELP[(i + (Math.random() * 2 | 0)) % HELP.length]), 2.4); } catch (e) {} } }
    else h.rotation.y = Math.atan2(P.x - h.position.x, P.z - h.position.z); }
  else { V1.set(h.position.x - P.x, 0, h.position.z - P.z); const d = V1.length() || 1; h.position.addScaledVector(V1.multiplyScalar(1 / d), 6.5 * dt); spd = 6.5; h.rotation.y = Math.atan2(V1.x, V1.z); if (!GC.said['r' + i] && Math.random() < dt * 2) { GC.said['r' + i] = 1; try { G.cySay(n, adT(pick(RUN)), 2); } catch (e) {} } }
  try { h.position.y = G.groundAt(h.position.x, h.position.z, h.position.y + 1); } catch (e) {}
  try { G.animateStick(r, dt, { speed: spd ? Math.min(2, spd / 3) : 0, running: spd > 4 }); } catch (e) {}
  if (GC.grew) { const w = t * 14 + i; r.armL.sh.rotation.x = -2.8 + Math.sin(w) * .5; r.armR.sh.rotation.x = -2.8 + Math.cos(w) * .5; r.armL.sh.rotation.z = .5 + Math.sin(w * .7) * .4; r.armR.sh.rotation.z = -.5 - Math.cos(w * .7) * .4; }
  else if (tx != null && spd === 0) { r.armR.sh.rotation.x = -.9; r.armR.el.rotation.x = -.4; }
  return true;
}
function gcPose(rg, dt) {   // oyuncu: başını tutar, dizlerine çöker
  if (!GC.on || GC.grew || !rg) return false; const k = Math.min(1, GC.t / .6), w = G.elapsed * 9;
  for (const [a, s] of [[rg.armL, 1], [rg.armR, -1]]) { a.sh.rotation.x = -2.5 * k; a.sh.rotation.z = .55 * s * k; a.el.rotation.x = -1.9 * k + Math.sin(w) * .05; }
  if (GC.t > 1.6) { const q = Math.min(1, (GC.t - 1.6) / .6); rg.torso.rotation.x = .35 * q; rg.legL.hip.rotation.x = -.9 * q; rg.legR.hip.rotation.x = -.2 * q; rg.legL.kn.rotation.x = 1.6 * q; rg.legR.kn.rotation.x = .9 * q; }
  if (rg.look) rg.look.rotation.x = .35 * k + Math.sin(w * .5) * .08; return true;
}
function gcTick(dt) {
  if (!GC.on) return; GC.t += dt; const P = G.player.position; for (const k in G.keys) G.keys[k] = false; try { G.vel.x = G.vel.z = 0; } catch (e) {}
  if (GC.t > .3 && !GC.said.me) { GC.said.me = 1; G.showMsg('🤕 ' + adT('Ah… başım… çok ağrıyor…'), 2.2); }
  if (GC.t > 2.4 && !GC.said.me2) { GC.said.me2 = 1; G.showMsg('😵 ' + adT('Bir şey oluyor… vücudum…'), 1.8); }
  if (GC.t > 4.1 && !GC.grew) { GC.grew = true; GC.allow = true; G.giantReq = true; try { G.shake = Math.max(G.shake, 1.2); G.play('grow', { up: true }); } catch (e) {} burst(P.x, P.y + 1, P.z, 50, 12, [0xffffff, 0xfff59d, 0xb388ff], 1.2); try { SH().ring && SH().ring(P.clone(), 30); } catch (e) {} }
  if (GC.t > 8.2) gcEnd();
}
function gcCam(c) {
  if (!GC.on) return null; const B = GC.base, s = Math.max(1, G.giantS || 1), t = GC.t, f = V1.set(Math.sin(GC.yaw), 0, Math.cos(GC.yaw)), sd = V2.set(f.z, 0, -f.x);
  let px, py, pz, lx, ly, lz; if (t < 2.2) { px = B.x + f.x * 2.6 + sd.x * .8; py = B.y + 1.65; pz = B.z + f.z * 2.6 + sd.z * .8; lx = B.x; ly = B.y + 1.6 - t * .1; lz = B.z; }
  else if (t < 4.1) { const u = (t - 2.2) / 1.9; px = B.x + f.x * (5 + u * 2) - sd.x * 4; py = B.y + 2.2; pz = B.z + f.z * (5 + u * 2) - sd.z * 4; lx = B.x; ly = B.y + 1; lz = B.z; }
  else { const u = Math.min(1, (t - 4.1) / 1.6), dd = 8 + s * 2.6 * u + 6; px = B.x + f.x * dd + sd.x * dd * .5; py = B.y + 1.2 + u * .5; pz = B.z + f.z * dd + sd.z * dd * .5; lx = B.x; ly = B.y + s * 1.4; lz = B.z; }
  GC.cam.lerp(V3.set(px, py, pz), t < .05 ? 1 : .12); c.position.copy(GC.cam); GC.look.lerp(V3.set(lx, ly, lz), t < .05 ? 1 : .15); c.lookAt(GC.look); return GC.look;
}
addEventListener('keydown', e => { if (!GC.on) return; e.stopImmediatePropagation(); if (e.code === 'Space' || e.code === 'Tab') e.preventDefault(); if ((e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') && !e.repeat) { if (!GC.grew) { GC.t = 4.1; } else gcEnd(); } }, true);

function heldCam(c) {   // 🎥 dev bizi tutarken: önden, devin yüzü + avucundaki biz
  const g = EG.held; if (!g) { EG.camP = null; return null; } const P = G.player.position, sd = V1.set(Math.cos(g.yaw), 0, -Math.sin(g.yaw)), f = V2.set(Math.sin(g.yaw), 0, Math.cos(g.yaw)), w = V3.copy(P).addScaledVector(f, g.S * 1.1).addScaledVector(sd, g.S * .8); w.y = P.y + g.S * .15;
  if (!EG.camP) EG.camP = w.clone(); EG.camP.lerp(w, .08); c.position.copy(EG.camP); EG.camL = (EG.camL || new T.Vector3()).set(P.x * .7 + g.pos.x * .3, P.y + 1.5, P.z * .7 + g.pos.z * .3); c.lookAt(EG.camL); return EG.camL;
}
/* ---------- 🖥️ arayüz + bağlantılar ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>#egEsc{position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:30;display:none;padding:12px 18px;border-radius:14px;border:2px solid #ff5252;background:#1a0b0bdd;color:#fff;font:800 17px system-ui;cursor:pointer}
#gcBar{position:fixed;inset:0;z-index:25;pointer-events:none;display:none;box-shadow:inset 0 9vh 0 #000,inset 0 -9vh 0 #000}#gcBar button{position:absolute;right:14px;bottom:calc(9vh + 10px);pointer-events:auto;padding:7px 12px;border-radius:10px;border:1px solid #fff5;background:#0008;color:#fff;font:600 13px system-ui}
body.gcCine #touchUI,body.gcCine #topBtns,body.gcCine #inv,body.gcCine #prompt,body.gcCine #cross,body.gcCine #hpWrap,body.gcCine #slots{visibility:hidden}</style>`);
document.body.insertAdjacentHTML('beforeend', `<button id="egEsc">💪 ${adT('Kurtul!')}</button><div id="gcBar"><button id="gcSkip">⏭ ${adT('Geç')}</button></div>`);
$('egEsc').addEventListener('click', e => { e.stopPropagation(); escTry(); }); $('gcSkip').addEventListener('click', e => { e.stopPropagation(); if (!GC.grew) GC.t = 4.1; else gcEnd(); });
let wrapped = false; function wrap() { if (wrapped || !window.__cos) return; wrapped = true; const p0 = __cos.pose; __cos.pose = (r, dt) => { if (gcPose(r, dt)) return; return p0(r, dt); }; }
try { const cat = G.ADM_LIST.find(c => c[0] === '🏙️ Şehir'); if (cat) cat[2].push(['eg_go', '👹', 'Dev istilası başlat', 'Start giant invasion', () => start()], ['eg_stop', '🛑', 'Devleri gönder', 'Send giants away', () => stop(false)], ['gc_go', '🦖', 'Dev olma ara sahnesi', 'Grow cutscene', () => { if (!G.giant) grow(); }]); } catch (e) {}
(window.__sx = window.__sx || []).push({ tick: (dt, ic) => { wrap(); tick(dt, ic); gcTick(dt); }, tick0: () => { if (GC.on) { const now = performance.now(), dt = Math.min(.05, (now - GC.last) / 1000); GC.last = now; } }, cam: c => gcCam(c) || heldCam(c), targets, ray, blast, punch, grow });
window.__dev = { EG, GC, start, stop, grow, release };
})(window.__sftG);
