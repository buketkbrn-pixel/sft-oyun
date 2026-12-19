/* 🎒 S.F.T · esyalar2.js — envantere 50 yeni, her biri farklı işe yarayan 3D eşya (tasarımlar bu oyuna özgüdür).
   Hepsi her yerde çalışır (okulda okulun kendi kuralı geçerli). İnsanlara zarar yok. Kurulan şeyler ve büyük görüntüler arkadaşlarda da görünür.
   🪂 Paraşüt · 🛼 Paten · 🏮 Gaz lambası · 🫧 Köpük tabancası · 🎺 Trompet · 🎸 Elektro gitar · 🔔 El zili · 💦 Su tabancası · 🌉 Köprü kurucu · 📻 Radyo ·
   🃏 İskambil · 🏀 Basket seti · ✨ Işık kalemi · 🍉 Karpuz · 🎂 Doğum günü pastası · 🎊 Konfeti topu · 🪄 Sihirli değnek · 🔮 Kristal küre · ⛏️ Kazma · 🔧 Tamir anahtarı ·
   🎭 Tiyatro maskesi · 📢 Megafon · 🧗 Vantuz eldiveni · 🏐 Plaj topu · 🧥 Görünmezlik pelerini · ✈️ Kağıt uçak · ⚪ Hamster topu · 👟 Ay ayakkabısı · 🪔 Sihirli lamba · 🎁 Hediye kutusu ·
   🔴 Lazer işaretçi · 🥣 Mama kabı · 🗿 Heykel yapıcı · ☁️ Bulut kavanozu · 🌈 Gökkuşağı spreyi · 🍿 Patlamış mısır makinesi · 🛝 Kaydırak · 🐩 Balon hayvan · 🫖 Çaydanlık · 🖼️ Tablo şövalesi ·
   🏊 Şişme havuz · 🏖️ Kum kovası · 🔭 Teleskop · 🪅 Pinyata · 🧞 Uçan halı · 🪃 Bumerang · 🐦 Kuş yemi · 📐 Lazer metre · ⏱️ Kronometre · 🫙 Ateşböceği kavanozu */
(() => {
'use strict';
const boot = () => { const G = window.__sftG, E = window.__sftEsya; if (!G || !G.fx || !G.THREE || !G.scene || !E || !E.H || !E.H.addProp) return setTimeout(boot, 400); try { init(G, E); } catch (e) { console.error('esyalar2.js', e); } };
boot();
function init(G, E) {
  const F = G.fx, A = F.api, T = G.THREE, H = E.H, PI = Math.PI, TAU = PI * 2;
  const { mat, MET, GLOSS, MATTE, glow, Bx, Cy, Sp, Co, To, Gp, lathe, canvasTex, beep, hiss, loopSnd, bit, burst, launch, dropProj, eachNpc, knock, flee, wobble, stars, human, worldText, bubble, getLight, freeLight, ONAREA, GLOBAL, aim, fwd, hand, worldOf, detach, AR, aimArm, swingArm, throwArm, act, tickAct, kRayNpc, netEv, NEVH, addProp, removeProp, PROPS, MK, netSpawn, netUp, a2v, v2a, addBall, dropBall, SMASH, NOTE, mallet, texMat, hop, fireOut, emoTex, shatter, smInfo } = H;
  const tr = s => (G.adT ? G.adT(s) : s), V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), tv = V3(), tv2 = V3(), tv3 = V3();
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, pick = a => a[Math.floor(Math.random() * a.length)];
  const msg = (t, d = 1.6) => { try { A.showMsg(t, d); } catch (e) {} }, sfx = (id, o) => { try { A.play(id, o || {}); } catch (e) {} };
  const C = { red: 0xe63946, org: 0xff7a1a, yel: 0xffd166, grn: 0x3fa34d, blu: 0x2f80ed, nav: 0x1f3556, wht: 0xf4f4f4, blk: 0x17191d, wood: 0x9b6a3c, dwood: 0x6b4423, gold: 0xd4a537, pink: 0xff8fb1, steel: 0xc9d1da, dark: 0x2b2f36, purp: 0x9b5de5, teal: 0x2ec4b6 };
  const RAIN = [0xe63946, 0xff7a1a, 0xffd166, 0x3fa34d, 0x2f80ed, 0x9b5de5, 0xff8fb1, 0x2ec4b6];
  // 🎯 nişan noktası (yer / engel), yoksa 8 m ileride yer
  function aimHit(max = 60) { const o = A.camera.position.clone(), d = aim(V3()).normalize(), r = A.web.ray(o, d, max), hn = kRayNpc(o, d, r.t); if (hn) return { p: o.addScaledVector(d, hn.t), kind: 'npc', n: hn.n, d }; if (r.kind !== 'sky') return { p: r.p.clone(), kind: r.kind, ob: r.ob, nrm: r.n, d }; const p = A.pos.clone().addScaledVector(V3(d.x, 0, d.z).normalize(), 8); p.y = A.groundAt(p.x, p.z, p.y + 3); return { p, kind: 'ground', d }; }
  function groundAim(max = 40) { const h = aimHit(max); const p = h.p.clone(); if (h.kind !== 'ground' && h.kind !== 'obs') { p.y = A.groundAt(p.x, p.z, p.y + 1); } else if (h.nrm && h.nrm.y < .5) { p.addScaledVector(h.nrm, .4); p.y = A.groundAt(p.x, p.z, p.y + .5); } return p; }
  const frontGround = (d = 2) => { const f = fwd(V3()), p = A.pos.clone().addScaledVector(f, d); p.y = A.groundAt(p.x, p.z, A.pos.y + 1.5); return p; };
  const mine = kind => PROPS.filter(p => p.kind === kind && p.key === A.curKey && !p.owner);
  const nearest = (list, p, R) => { let b = null, bd = R; for (const o of list) { const d = o.m.position.distanceTo(p); if (d < bd) { bd = d; b = o; } } return b; };
  const say = (n, e, d = 1.6) => { try { bubble(n.holder, e, d); } catch (er) {} };
  function gather(p, R, e) { eachNpc(p, R, (n, d, q) => { if (d < 2.2) return; try { n.target.set(p.x + rnd(-2.2, 2.2), 0, p.z + rnd(-2.2, 2.2)); n.state = 'walk'; n.timer = 8; n.run = false; } catch (er) {} if (e) say(n, e); }); }
  function dance(p, R, e = '🎶') { eachNpc(p, R, n => { if ((n.__dzT || 0) < A.time) { n.__dzT = A.time + 2.5; wobble(n, 2.2, .18, 7); if (Math.random() < .5) say(n, e, 1.3); } }); }
  const ITEMS = []; let prevId = 'manevra';
  function add(def) { def.after = prevId; const r = F.add(def); if (r) { ITEMS.push(r); prevId = r.id; try { E.ITEM_IDS.add(r.id); } catch (e) {} } return r; }
  // 🦶 ayaklara takılanlar (paten, ay ayakkabısı)
  function feetOn(it, build) { feetOff(it); const r = A.playerRig; if (!r) return; it.feet = []; for (const L of [r.legL, r.legR]) { const m = build(); m.position.set(0, -.47, .03); L.kn.add(m); it.feet.push(m); } }
  function feetOff(it) { for (const m of it.feet || []) detach(m); it.feet = null; }
  function handsOn(it, build) { handsOff(it); const r = A.playerRig; if (!r) return; it.hands = []; for (const L of [r.armL, r.armR]) { const m = build(); m.position.set(0, -.34, 0); L.el.add(m); it.hands.push(m); } }
  function handsOff(it) { for (const m of it.hands || []) detach(m); it.hands = null; }
  // 🎵 küçük sentezleyici
  const pluck = (f, g = .18, d = 1.2) => { beep(f, f * .998, d, 'triangle', g); beep(f * 2, f * 2, d * .5, 'sine', g * .3); beep(f * 3.01, f * 3, d * .25, 'sine', g * .12); };
  const brass = (f, d = .35, g = .16) => { beep(f, f, d, 'sawtooth', g); beep(f * 2, f * 2, d * .8, 'square', g * .25); hiss(.05, g * .4, f * 3, 2); };
  const spinY = (m, s) => { m.rotation.y += s; };
  const F_PJ = (n, f) => { H.PJ[n] = f; };
  const launchNet = (n, p, v) => H.netSend({ k: 'pj', n, p: v2a(p), v: v2a(v), a: A.curKey });

  /* ========== 🪂 PARAŞÜT ========== */
  const canopyModel = () => { const g = new T.Group(); for (let i = 0; i < 8; i++) { const s = new T.Mesh(new T.SphereGeometry(2.2, 6, 6, i / 8 * TAU, TAU / 8, 0, PI * .42), mat(i % 2 ? C.org : C.wht, { roughness: .8, side: T.DoubleSide })); s.scale.y = .55; g.add(s); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, ln = Cy(.006, .006, 2.4, 0x333333, Math.cos(a) * .95, -1.1, Math.sin(a) * .95, 0, 0, 0, MATTE); ln.lookAt(0, -2.2, 0); ln.rotateX(PI / 2); g.add(ln); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  add({ id: 'parasut', name: 'Paraşüt', icon: '🪂', desc: 'Havadayken bas: paraşüt açılır, yavaşça süzülürsün, baktığın yöne kayarsın. Yere değince kendiliğinden kapanır. Yüksek yerden ya da zıplarken aç.',
    build() { return Gp(Bx(.32, .4, .16, C.nav, 0, 0, 0, 0, 0, 0, MATTE), Bx(.33, .06, .17, C.org, 0, .1, 0, 0, 0, 0, GLOSS), Cy(.02, .02, .2, C.yel, .1, -.25, .09, 0, 0, 0, GLOSS), Sp(.03, C.red, .1, -.36, .09)); },
    on() { this.open = false; }, off() { this.close(); },
    down() { if (this.open) return this.close(); if (A.onGround) { msg('🪂 ' + tr('Önce yüksekten atla ya da zıpla, havada aç!'), 1.4); return; } this.open = true; if (!this.can) this.can = canopyModel(); const ch = G.charHolder; ch.add(this.can); this.can.position.set(0, 3.6, 0); this.can.scale.setScalar(.1); sfx('whoosh', { gain: .6 }); hiss(.5, .2, 700, .7); },
    close() { if (!this.open) return; this.open = false; if (this.can && this.can.parent) this.can.parent.remove(this.can); },
    netState() { return this.open ? 1 : null; },
    netAv(R, av, xs) { if (xs && !R.pc) { R.pc = canopyModel(); av.holder.add(R.pc); R.pc.position.y = 3.6; } if (R.pc) R.pc.visible = !!xs; }, netClear(R) { if (R.pc && R.pc.parent) R.pc.parent.remove(R.pc); R.pc = null; },
    arms() { return this.open ? AR.up : AR.rest; },
    tick(dt) { if (!this.open) return; if (A.onGround) { this.close(); sfx('slam', { gain: .2 }); return; } const s = this.can.scale.x; if (s < 1) this.can.scale.setScalar(Math.min(1, s + dt * 4)); A.vy = Math.max(A.vy, -2.6); const f = aim(tv3); tv.set(f.x, 0, f.z).normalize(); A.vel.x = lerp(A.vel.x, tv.x * 6, 1 - Math.exp(-dt * 1.5)); A.vel.z = lerp(A.vel.z, tv.z * 6, 1 - Math.exp(-dt * 1.5)); this.can.rotation.z = Math.sin(A.time * 1.3) * .06; } });

  /* ========== 🛼 PATEN ========== */
  const skate = () => Gp(Bx(.11, .1, .22, C.pink, 0, .02, .03, 0, 0, 0, GLOSS), Bx(.115, .03, .23, C.wht, 0, -.04, .03, 0, 0, 0, GLOSS), ...[-.06, .0, .06, .12].map(z => Cy(.025, .025, .05, C.yel, 0, -.075, z, 0, 0, PI / 2, GLOSS)));
  add({ id: 'paten', name: 'Paten', icon: '🛼', desc: 'Ayağına takılır: çok daha hızlı kayarsın. Bas: yerde 360° dönüş figürü, havada takla figürü (puan toplarsın).',
    build() { const a = skate(); a.position.x = -.07; const b = skate(); b.position.x = .07; return Gp(a, b); }, noHeld: true,
    on() { feetOn(this, skate); A.FXS.spd = 1.75; this.score = 0; }, off() { feetOff(this); A.FXS.spd = 1; if (this.roll) { this.roll.stop(); this.roll = null; } },
    down() { if (!A.canAct || this.trick) return; this.trick = { t: 0, air: !A.onGround }; sfx('whoosh', { gain: .5 }); },
    tick(dt) { const sp = Math.hypot(A.vel.x, A.vel.z), on = A.onGround && sp > 1; if (on && !this.roll) this.roll = loopSnd('noise', .02, 900); if (this.roll) { this.roll.set(on ? .015 + sp * .004 : 0, 600 + sp * 60); }
      if (on && Math.random() < dt * sp * .6) A.spawnDust(A.pos.x, A.pos.y + .02, A.pos.z, .15, .2, 0, 0, 0xdddddd);
      const T0 = this.trick; if (T0) { T0.t += dt; const k = Math.min(1, T0.t / .55), ch = G.charHolder; if (T0.air) ch.rotation.x = -TAU * k; else ch.rotation.y += dt * TAU / .55; if (k >= 1) { ch.rotation.x = 0; this.trick = null; this.score += T0.air ? 50 : 20; msg('🛼 ' + (T0.air ? tr('Takla!') : tr('360!')) + ' +' + (T0.air ? 50 : 20) + ' · ' + this.score, 1); beep(900, 1400, .12, 'square', .05); } } } });

  /* ========== 🏮 GAZ LAMBASI ========== */
  const lantern = () => { const fl = Sp(.05, mat(0xffd27a, glow(0xffa53a, 3)), 0, .14, 0, 1, 1.4, 1); const g = Gp(Cy(.09, .1, .03, C.dark, 0, 0, 0, 0, 0, 0, MET), Cy(.08, .08, .2, mat(0xfff2c8, { transparent: true, opacity: .35, roughness: .1 }), 0, .13, 0, 0, 0, 0), Cy(.1, .09, .04, C.dark, 0, .25, 0, 0, 0, 0, MET), To(.05, .008, C.dark, 0, .32, 0, 0, 0, 0, MET), fl);
    for (let i = 0; i < 4; i++) g.add(Cy(.006, .006, .22, C.dark, Math.cos(i * PI / 2) * .085, .13, Math.sin(i * PI / 2) * .085, 0, 0, 0, MET)); g.userData.fl = fl; return g; };
  MK.fener = d => { const p = a2v(d.p), m = lantern(); m.position.copy(p); m.scale.setScalar(1.4); return addProp(m, 'fener', { max: 6, tick(pr) { pr.m.userData.fl.scale.setScalar(1 + Math.sin(A.time * 9 + pr.t) * .08); } }); };
  add({ id: 'fener', name: 'Gaz lambası', icon: '🏮', desc: 'Elindeyken sıcak bir ışık saçar. Bas: baktığın yere as (en çok 6). Sağ tık: en yakındaki lambanı geri al.',
    build() { return lantern(); }, arms() { return AR.low; },
    on() { }, off() { freeLight('fener'); },
    down() { if (!A.canAct) return; const h = aimHit(20); const p = h.p.clone(); if (h.nrm) p.addScaledVector(h.nrm, .2); netSpawn('fener', { p: v2a(p) }); sfx('robohit', { gain: .3 }); },
    down2() { const pr = nearest(mine('fener'), A.pos, 8); if (pr) { removeProp(pr); beep(700, 500, .1, 'sine', .05); } },
    tick() { const L = getLight('fener'); if (L) { L.color.setHex(0xffb35a); L.distance = 14; L.intensity = 2.6 + Math.sin(A.time * 11) * .2; hand(L.position); L.position.y += .3; } } });

  /* ========== 🫧 KÖPÜK TABANCASI ========== */
  const BUBM = new T.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .32, roughness: .05, metalness: .3, emissive: 0x6a5acd, emissiveIntensity: .25, depthWrite: false });
  const BUBS = []; const BUBG = new T.SphereGeometry(1, 14, 10);
  function bubbleAt(p, v, r = rnd(.08, .22), life = rnd(5, 9)) { if (BUBS.length > 90) { const o = BUBS.shift(); A.scene.remove(o.m); } const m = new T.Mesh(BUBG, BUBM); m.scale.setScalar(r); m.position.copy(p); A.scene.add(m); BUBS.push({ m, v: v.clone(), t: 0, life, r, ph: rnd(0, 6) }); }
  function popB(b) { const q = b.m.position; for (let i = 0; i < 6; i++) bit(q.x, q.y, q.z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), { c: pick([0xbfeaff, 0xffc6ff, 0xfff6a8]), s: .02, g: 0, life: .25, glow: 2 }); A.scene.remove(b.m); }
  GLOBAL.push(dt => { for (let i = BUBS.length - 1; i >= 0; i--) { const b = BUBS[i], q = b.m.position; b.t += dt; b.v.multiplyScalar(Math.exp(-dt * 1.2)); b.v.y += dt * .5; q.addScaledVector(b.v, dt); q.x += Math.sin(A.time * 2 + b.ph) * dt * .3; q.y += Math.sin(A.time * 3 + b.ph) * dt * .1;
      let pop = b.t > b.life || q.y < A.groundAt(q.x, q.z, q.y) + b.r * .5; if (!pop) eachNpc(q, b.r + .3, (n, d, qq) => { if (q.y > qq.y && q.y < qq.y + 2) { pop = true; if ((n.__bbT || 0) < A.time) { n.__bbT = A.time + 2; say(n, pick(['😊', '😄', '🫧'])); } } });
      if (pop) { popB(b); BUBS.splice(i, 1); } } });
  NEVH.kp = a => { for (let i = 0; i < 4; i++) bubbleAt(V3(a[0], a[1], a[2]), V3(a[3] * rnd(2, 4) + rnd(-.6, .6), rnd(0, .8), a[4] * rnd(2, 4) + rnd(-.6, .6))); };
  add({ id: 'kopuk', name: 'Köpük tabancası', icon: '🫧', desc: 'Basılı tut: rengârenk köpük baloncukları süzülür; insanlara değince patlar, gülümserler. Sağ tık: içine gireceğin dev bir baloncuk — 5 saniye havada süzülürsün.',
    build() { const g = Gp(Bx(.05, .07, .18, C.teal, 0, .03, .02, 0, 0, 0, GLOSS), Bx(.04, .09, .05, C.yel, 0, -.04, -.04, -.3, 0, 0, GLOSS), Cy(.025, .025, .08, C.pink, 0, .05, .14, PI / 2, 0, 0, GLOSS), To(.06, .01, C.purp, 0, .05, .2, 0, 0, 0, GLOSS)); const t = new T.Object3D(); t.position.set(0, .05, .22); g.add(t); g.userData.tip = t; return g; },
    arms(ap) { return aimArm(ap); },
    on() { }, off() { if (this.snd) { this.snd.stop(); this.snd = null; } this.big = null; },
    down2() { if (this.big || !A.canAct) return; this.big = { t: 0, m: new T.Mesh(BUBG, BUBM) }; this.big.m.scale.setScalar(1.1); A.scene.add(this.big.m); A.vy = 3; A.onGround = false; beep(400, 900, .4, 'sine', .08); },
    tick(dt) {
      if (this.held && A.canAct) { if (!this.snd) this.snd = loopSnd('noise', .03, 2600); this.bT = (this.bT || 0) - dt; if (this.bT <= 0) { this.bT = .07; const p = worldOf(this.model.userData.tip, V3()), d = aim(V3()); bubbleAt(p, d.clone().multiplyScalar(rnd(2.5, 4.5)).add(V3(rnd(-.6, .6), rnd(0, .6), rnd(-.6, .6)))); this.nT = (this.nT || 0) - .07; if (this.nT <= 0) { this.nT = .4; netEv('kp', p.x, p.y, p.z, d.x, d.z); } } }
      else if (this.snd) { this.snd.stop(); this.snd = null; }
      const B = this.big; if (B) { B.t += dt; B.m.position.copy(A.pos).setY(A.pos.y + .95); A.vy = lerp(A.vy, 1.2, 1 - Math.exp(-dt * 3)); A.vy += 20 * dt * .9; A.onGround = false; B.m.rotation.y += dt;
        if (B.t > 5) { popB({ m: B.m }); this.big = null; A.vy = 0; beep(1200, 300, .15, 'sine', .08); msg('🫧 ' + tr('Pat!'), .6); } } } });

  /* ========== 🎺 TROMPET ========== */
  const FAN = [60, 64, 67, 72, 67, 72, 76, 72, 79, 77, 76, 74, 72];
  add({ id: 'trompet', name: 'Trompet', icon: '🎺', desc: 'Bas: nota çal (sırayla bir fanfar), basılı tut: fanfarın tamamı. Yakındaki insanlar dans eder. Sağ tık: uyandırma borusu — uyuyanlar uyanır, herkes sana döner.',
    build() { const B = mat(C.gold, MET), g = Gp(lathe([[0, 0], [.08, 0], [.03, .06], [.012, .14], [.012, .2]], B), Cy(.012, .012, .3, B, 0, .2, -.05, PI / 2, 0, 0), Cy(.03, .03, .09, B, 0, .2, -.14, 0, 0, 0), Cy(.03, .03, .09, B, 0, .2, -.14, 0, 0, PI / 2), Cy(.008, .008, .05, B, 0, .22, -.24, PI / 2, 0, 0), Sp(.012, C.wht, 0, .22, -.27));
      for (let i = 0; i < 3; i++) g.add(Cy(.01, .01, .05, C.wht, 0, .25, -.06 - i * .04, 0, 0, 0, GLOSS)); g.rotation.x = -PI / 2; return Gp(g); },
    arms() { return AR.mouth; },
    note() { const n = FAN[this.i = ((this.i ?? -1) + 1) % FAN.length], p = hand(V3()); brass(NOTE(n), .32, .14); worldText(p.clone().setY(p.y + .5), pick(['♪', '♫', '🎵']), .9, .45, pick(['#ffd166', '#7dd3fc', '#f9a8d4'])); dance(A.pos, 14); netEv('nt', p.x, p.y, p.z, n); },
    down() { if (!A.canAct) return; this.note(); this.hT = .35; },
    down2() { const p = A.pos; brass(NOTE(55), .5, .2); brass(NOTE(60), .5, .2, .55); setTimeout(() => brass(NOTE(67), .9, .2), 520); eachNpc(p, 40, n => { if (n.state === 'down') { n.state = 'idle'; n.timer = 1; } n.facing = Math.atan2(p.x - n.holder.position.x, p.z - n.holder.position.z); say(n, '❗', 1.2); }); try { const S = window.__sftSilah; if (S && S.HOLD) for (const h of S.HOLD) if (h.kind === 'sleep') h.t = h.dur; } catch (e) {} msg('🎺 ' + tr('Uyanın!'), 1); },
    tick(dt) { if (this.held) { this.hT -= dt; if (this.hT <= 0) { this.hT = .28; this.note(); } } } });
  NEVH.nt = a => { brass(NOTE(a[3]), .3, .05); worldText(V3(a[0], a[1] + .5, a[2]), '♪', .8, .4, '#ffd166'); };

  /* ========== 🎸 ELEKTRO GİTAR ========== */
  const CHORDS = [['C', [48, 52, 55, 60, 64]], ['G', [43, 47, 50, 55, 59]], ['Am', [45, 52, 57, 60, 64]], ['F', [41, 48, 53, 57, 60]]];
  const guitarModel = () => { const sh = new T.Shape(); sh.moveTo(0, -.2); sh.bezierCurveTo(.2, -.22, .2, .02, .1, .05); sh.bezierCurveTo(.16, .12, .14, .22, .06, .2); sh.lineTo(-.06, .2); sh.bezierCurveTo(-.14, .22, -.16, .12, -.1, .05); sh.bezierCurveTo(-.2, .02, -.2, -.22, 0, -.2);
    const body = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), mat(C.red, { roughness: .25, metalness: .2 })); body.position.z = -.02;
    const g = Gp(body, Bx(.04, .5, .02, C.dwood, 0, .42, .02, 0, 0, 0, MATTE), Bx(.07, .1, .02, C.blk, 0, .7, .02, 0, 0, 0, GLOSS), Bx(.1, .04, .005, C.wht, 0, -.05, .03, 0, 0, 0, GLOSS), Bx(.08, .03, .006, C.steel, 0, -.12, .03, 0, 0, 0, MET));
    for (let i = 0; i < 5; i++) g.add(Cy(.0015, .0015, .78, C.steel, -.012 + i * .006, .3, .035, 0, 0, 0, MET)); for (let i = 0; i < 3; i++) g.add(Cy(.012, .012, .015, C.wht, .09, -.1 - i * .04, .03, PI / 2, 0, 0, GLOSS)); g.scale.setScalar(.9); return g; };
  add({ id: 'gitar', name: 'Elektro gitar', icon: '🎸', desc: 'Bas: akor çal (C · G · Am · F sırayla). Sağ tık: güçlü akor — nota halkası etrafa yayılır, toplar zıplar, herkes dans eder.',
    build() { const g = guitarModel(); g.rotation.set(.3, 0, -1.1); return Gp(g); }, arms() { return AR.chest; },
    strum(pw) { const [nm, ns] = CHORDS[this.ci = ((this.ci ?? -1) + 1) % 4]; ns.forEach((n, i) => setTimeout(() => pluck(NOTE(n), pw ? .16 : .12, pw ? 1.6 : 1.1), i * 22)); if (pw) { beep(NOTE(ns[0]) / 2, NOTE(ns[0]) / 2, 1.2, 'sawtooth', .12); hiss(.3, .2, 2000, 1); }
      const p = hand(V3()); worldText(p.clone().setY(p.y + .6), nm, .9, .5, '#fca5a5'); netEv('gt', p.x, p.y, p.z, this.ci, pw ? 1 : 0); return p; },
    down() { if (!A.canAct) return; this.strum(false); dance(A.pos, 12, '🎸'); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 1.2; const p = this.strum(true); const c = A.pos.clone(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; bit(c.x, c.y + 1, c.z, Math.cos(a) * 9, rnd(0, 2), Math.sin(a) * 9, { c: pick(RAIN), s: .06, g: 0, drag: 2, life: .7, glow: 2.5 }); }
      for (const b of E.BALLS) { const q = b.m.position; if (q.distanceTo(c) < 10) { b.v.y += 7; b.v.x += rnd(-2, 2); b.v.z += rnd(-2, 2); } } dance(c, 22, '🤘'); A.shake = Math.max(A.shake || 0, .12); },
    tick(dt) { this.cd = (this.cd || 0) - dt; } });
  NEVH.gt = a => { const ns = CHORDS[a[3] % 4][1]; ns.forEach((n, i) => setTimeout(() => pluck(NOTE(n), .05, 1), i * 22)); worldText(V3(a[0], a[1] + .6, a[2]), CHORDS[a[3] % 4][0], .8, .45, '#fca5a5'); };

  /* ========== 🔔 EL ZİLİ ========== */
  add({ id: 'zil', name: 'El zili', icon: '🔔', desc: 'Bas: zili çal — 30 metre içindeki insanlar yanına toplanır. Sağ tık: teneffüs zili — herkes dağılır.',
    build() { return Gp(lathe([[0, 0], [.07, 0], [.06, .03], [.04, .09], [.025, .12], [0, .125]], mat(C.gold, MET)), Sp(.018, C.dark, 0, .01, 0), Cy(.015, .02, .14, C.dwood, 0, .19, 0, 0, 0, 0, GLOSS), Sp(.022, C.dwood, 0, .27, 0)); },
    arms() { return this.rT > 0 ? { R: [-2.6 + Math.sin(A.time * 40) * .3, 0, -.4], k: 30 } : AR.low; },
    ring(n) { for (let i = 0; i < n; i++) { beep(2093, 2093, 1.2, 'sine', .12, i * .12); beep(4186 * 1.01, 4186, .5, 'sine', .04, i * .12); } this.rT = n * .12 + .2; },
    down() { if (!A.canAct) return; this.ring(3); gather(A.pos, 30, '🙋'); netEv('zl', A.pos.x, A.pos.y, A.pos.z); },
    down2() { if (!A.canAct) return; this.ring(6); eachNpc(A.pos, 30, n => { try { flee(n, 2.5); } catch (e) {} say(n, '🏃'); }); },
    tick(dt) { this.rT = (this.rT || 0) - dt; } });
  NEVH.zl = a => { beep(2093, 2093, 1, 'sine', .05); beep(2093, 2093, 1, 'sine', .05, .12); };

  /* ========== 💦 SU TABANCASI ========== */
  add({ id: 'sutabancasi', name: 'Su tabancası', icon: '💦', desc: 'Basılı tut: su fışkırtır — ıslanan insanlar kaçar, kamp ateşleri söner, yerde su birikintisi olur. Sağ tık: yukarı püskürt, yağmur gibi yağsın.',
    build() { const g = Gp(Bx(.06, .08, .22, C.blu, 0, .04, .02, 0, 0, 0, GLOSS), Cy(.06, .06, .14, C.yel, 0, .13, -.02, 0, 0, PI / 2, GLOSS), Bx(.04, .1, .05, C.org, 0, -.04, -.05, -.3, 0, 0, GLOSS), Cy(.012, .015, .12, C.org, 0, .05, .18, PI / 2, 0, 0, GLOSS)); const t = new T.Object3D(); t.position.set(0, .05, .25); g.add(t); g.userData.tip = t; return g; },
    arms(ap) { return aimArm(ap); }, off() { if (this.snd) { this.snd.stop(); this.snd = null; } },
    spray(up) { const p = worldOf(this.model.userData.tip, V3()), d = up ? V3(rnd(-.2, .2), 1, rnd(-.2, .2)).normalize() : aim(V3()); const v = d.multiplyScalar(up ? 14 : 16);
      for (let i = 0; i < 3; i++) bit(p.x, p.y, p.z, v.x + rnd(-.5, .5), v.y + rnd(-.5, .5), v.z + rnd(-.5, .5), { c: pick([0x7dd3fc, 0xbfeaff, 0x38bdf8]), s: .035, g: 16, life: 1.4, floor: true });
      // isabet: suyun düştüğü yer (basit eğri)
      const hp = p.clone(); for (let t = 0; t < 1.6; t += .08) { const q = V3(p.x + v.x * t, p.y + v.y * t - 8 * t * t, p.z + v.z * t); if (q.y < A.groundAt(q.x, q.z, q.y + .5)) { hp.copy(q); break; } hp.copy(q); }
      return hp; },
    tick(dt) { if (!this.held || !A.canAct) { if (this.snd) { this.snd.stop(); this.snd = null; } return; } if (!this.snd) this.snd = loopSnd('noise', .035, 1500);
      const hp = this.spray(false); this.wT = (this.wT || 0) - dt; if (this.wT > 0) return; this.wT = .15; const d = aim(V3()), p = hand(V3());
      eachNpc(hp, 2, n => { if ((n.__wetT || 0) < A.time) { n.__wetT = A.time + 2.5; say(n, '💦', 1.2); hop(n, 3.5); flee(n, 1.5); } });
      for (const pr of PROPS) if (pr.kind === 'fire' && pr.lit && pr.m.position.distanceTo(hp) < 1.6) fireOut(pr, 'water');
      if (Math.random() < .3) { const g = A.groundAt(hp.x, hp.z, hp.y + 1); const pd = new T.Mesh(new T.CircleGeometry(rnd(.3, .6), 16).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x5aa9e6, transparent: true, opacity: .45, roughness: .05, metalness: .3, depthWrite: false })); pd.position.set(hp.x, g + .02, hp.z); A.scene.add(pd); setTimeout(() => { A.scene.remove(pd); pd.geometry.dispose(); pd.material.dispose(); }, 9000); }
      this.nT = (this.nT || 0) - .15; if (this.nT <= 0) { this.nT = .3; netEv('ws', p.x, p.y, p.z, d.x, d.y, d.z); } },
    down2() { if (!A.canAct) return; for (let k = 0; k < 18; k++) setTimeout(() => { if (A.eq !== 'sutabancasi') return; this.spray(true); }, k * 50); setTimeout(() => { const c = A.pos; for (let i = 0; i < 50; i++) bit(c.x + rnd(-3, 3), c.y + rnd(6, 9), c.z + rnd(-3, 3), 0, -2, 0, { c: 0x7dd3fc, s: .03, g: 12, life: 1.2, floor: true }); eachNpc(c, 4, n => say(n, '☔')); }, 900); } });
  NEVH.ws = a => { for (let i = 0; i < 6; i++) bit(a[0], a[1], a[2], a[3] * 16 + rnd(-.6, .6), a[4] * 16 + rnd(-.6, .6), a[5] * 16 + rnd(-.6, .6), { c: 0x7dd3fc, s: .035, g: 16, life: 1.3, floor: true }); };

  /* ========== 🌉 KÖPRÜ KURUCU ========== */
  MK.kopru = d => {
    const a = a2v(d.a), b = a2v(d.b), L = a.distanceTo(b), n = Math.max(2, Math.ceil(L / .45)), g = new T.Group(), dir = V3().subVectors(b, a), hd = V3(dir.x, 0, dir.z).normalize(), side = V3(-hd.z, 0, hd.x), obs = [], W = mat(C.wood, MATTE), R = mat(0xd8c49a, MATTE);
    for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y += Math.sin(k * PI) * -Math.min(.6, L * .03); const pl = Bx(1.1, .06, .36, W, p.x, p.y, p.z, 0, Math.atan2(hd.x, hd.z), 0); pl.visible = false; pl.userData.k = k; g.add(pl); if (i % 2 === 0) obs.push({ x: p.x, z: p.z, r: .6, h: p.y + .03, top: p.y + .03, stand: true, pass: false }); }
    for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([0, .5, 1].map(k => { const p = a.clone().lerp(b, k).addScaledVector(side, s * .55); p.y += .65 + Math.sin(k * PI) * -Math.min(.6, L * .03); return p; })); const rope = new T.Mesh(new T.TubeGeometry(c, 20, .02, 5), R); g.add(rope); }
    const pr = addProp(g, 'kopru', { max: 3, life: d.life || 45, obs: null, tick(q, dt) { for (const c of g.children) if (c.userData.k != null && !c.visible && c.userData.k <= q.t * 2.2) { c.visible = true; if (Math.random() < .3) beep(300 + c.userData.k * 400, 260, .05, 'square', .03); } } });
    pr.extra = obs; for (const o of obs) A.obstacles.push(o); pr.onRemove = () => { for (const o of obs) { const i = A.obstacles.indexOf(o); if (i >= 0) A.obstacles.splice(i, 1); } }; return pr;
  };
  add({ id: 'koprucu', name: 'Köprü kurucu', icon: '🌉', desc: 'Bas: ayağının dibinden baktığın yere (30 m) tahta köprü kurulur, üstünde yürünür. 45 saniye durur, en çok 3 köprü. Sağ tık: köprülerini kaldır.',
    build() { return Gp(Bx(.16, .12, .14, C.org, 0, 0, 0, 0, 0, 0, GLOSS), Cy(.05, .05, .16, C.wood, 0, .1, 0, 0, 0, PI / 2, MATTE), Bx(.02, .06, .02, C.dark, .06, -.08, 0, 0, 0, 0, MET)); },
    down() { if (!A.canAct) return; const h = aimHit(30); if (h.kind === 'sky') { msg('🌉 ' + tr('Bir yere nişan al (30 m)'), 1); return; } const a = A.pos.clone(); a.y += .02; const b = h.p.clone(); if (h.nrm && h.nrm.y < .5) b.addScaledVector(h.nrm, .3);
      if (a.distanceTo(b) < 2) return; netSpawn('kopru', { a: v2a(a), b: v2a(b) }); sfx('robohit', { gain: .4 }); msg('🌉 ' + tr('Köprü kuruluyor…'), 1); },
    down2() { for (const p of mine('kopru')) removeProp(p); } });

  /* ========== 📻 RADYO ========== */
  const STATIONS = [['🎵 Pop', [60, 64, 67, 72], 120], ['🌙 Lo-fi', [57, 60, 64, 67], 82], ['⚡ Elektronik', [62, 65, 69, 74], 128], ['🎻 Klasik', [55, 59, 62, 67], 96]];
  function radioStep(pr) { const S = STATIONS[pr.st % 4], d = pr.m.position.distanceTo(A.camera.position), g = clamp(1 - d / 30, 0, 1); if (g <= 0) return; const b = pr.beat = (pr.beat || 0) + 1, ch = S[1].map((n, i) => n + [0, 5, -3, 7][Math.floor(b / 16) % 4]);
    const k = b % 8; if (k === 0 || k === 4) beep(60, 40, .25, 'sine', .25 * g); if (k === 2 || k === 6) hiss(.08, .08 * g, 5000, 1); if (pr.st === 2 && k % 2) hiss(.03, .05 * g, 8000, 2);
    beep(NOTE(ch[0] - 24), NOTE(ch[0] - 24), .3, pr.st === 2 ? 'sawtooth' : 'triangle', .1 * g); const m = ch[(b * 3) % 4] + (pr.st === 3 ? 12 : 0); if (pr.st !== 1 || k % 2 === 0) beep(NOTE(m), NOTE(m), .22, pr.st === 3 ? 'sine' : 'square', .045 * g); }
  MK.radyo = d => { const p = a2v(d.p), m = Gp(Bx(.5, .3, .18, C.red, 0, .15, 0, 0, 0, 0, GLOSS), Cy(.09, .09, .02, C.dark, -.12, .15, .095, PI / 2, 0, 0, MATTE), Bx(.14, .08, .01, 0xfff3c0, .13, .2, .095, 0, 0, 0, glow(0xffd166, .6)), Cy(.02, .02, .02, C.steel, .1, .09, .095, PI / 2, 0, 0, MET), Cy(.02, .02, .02, C.steel, .16, .09, .095, PI / 2, 0, 0, MET), Cy(.005, .005, .5, C.steel, .2, .52, -.05, 0, 0, -.3, MET), Bx(.46, .03, .03, C.dark, 0, .33, 0, 0, 0, 0, MET));
    m.position.copy(p); m.rotation.y = d.ry || 0; m.scale.setScalar(1.3); return addProp(m, 'radyo', { max: 1, st: d.st || 0, obs: { x: p.x, z: p.z, r: .35, h: p.y + .4, top: p.y + .4, stand: true, pass: false },
      tick(pr, dt) { const S = STATIONS[pr.st % 4]; pr.acc = (pr.acc || 0) + dt; const sp = 60 / S[2] / 2; while (pr.acc > sp) { pr.acc -= sp; radioStep(pr); } pr.m.scale.y = 1.3 * (1 + (pr.beat % 2 ? .02 : 0)); pr.dT = (pr.dT || 0) - dt; if (pr.dT <= 0) { pr.dT = 1.5; dance(pr.m.position, 10, '🎶'); } } }); };
  add({ id: 'radyo', name: 'Radyo', icon: '📻', desc: 'Bas: radyoyu önüne koy, müzik çalar (yaklaştıkça sesi açılır), yakındakiler dans eder. Radyonun yanında bas: kanal değiştir (Pop · Lo-fi · Elektronik · Klasik). Sağ tık: radyoyu kapat, geri al.',
    build() { return Gp(Bx(.2, .12, .07, C.red, 0, 0, 0, 0, 0, 0, GLOSS), Cy(.035, .035, .01, C.dark, -.05, 0, .04, PI / 2, 0, 0, MATTE), Cy(.003, .003, .2, C.steel, .08, .14, 0, 0, 0, -.3, MET)); },
    down() { if (!A.canAct) return; const pr = nearest(mine('radyo'), A.pos, 3); if (pr) { pr.st = (pr.st + 1) % 4; pr.nd.d.st = pr.st; netUp(pr, { st: pr.st }); msg('📻 ' + STATIONS[pr.st][0], 1); beep(800, 1200, .06, 'square', .04); return; }
      const p = frontGround(1.6); netSpawn('radyo', { p: v2a(p), ry: Math.atan2(A.pos.x - p.x, A.pos.z - p.z), st: 0 }); msg('📻 ' + STATIONS[0][0], 1); },
    down2() { for (const p of mine('radyo')) removeProp(p); } });
  NEVH.rd = () => {};
  // 🛼 paten taklası: gövde + kamera bir tur döner (Q taklası gibi), arkadaşta da görünür
  const PFV = V3(); function patPost() { const ch = G.charHolder, F0 = H.FLIP; if (!ch) return; if (F0.roll) { A.camera.rotateZ(F0.roll); ch.rotation.z = F0.roll; const c = .95 * (ch.scale.y || 1); PFV.set(0, c, 0).applyEuler(ch.rotation); ch.position.set(-PFV.x, c - PFV.y, -PFV.z); F0.posed = true; } else if (F0.posed) { F0.posed = false; ch.rotation.z = 0; ch.position.set(0, 0, 0); } }
  { const it = ITEMS.find(o => o.id === 'paten');
    it.on = function () { feetOn(this, skate); A.FXS.spd = 1.75; this.score = this.score || 0; A.setPost(patPost); };
    it.off = function () { feetOff(this); A.FXS.spd = 1; if (this.roll) { this.roll.stop(); this.roll = null; } H.FLIP.roll = 0; patPost(); A.setPost(null); this.trick = null; };
    it.down = function () { if (!A.canAct || this.trick) return; const air = !A.onGround; if (!air) { A.vy = 7.5; A.onGround = false; } this.trick = { t: 0, air, dir: Math.random() < .5 ? 1 : -1 }; sfx('whoosh', { gain: .5 }); };
    it.tick = function (dt) { const sp = Math.hypot(A.vel.x, A.vel.z), on = A.onGround && sp > 1; if (on && !this.roll) this.roll = loopSnd('noise', .02, 900); if (this.roll) this.roll.set(on ? .012 + sp * .003 : 0, 500 + sp * 50);
      if (on && Math.random() < dt * sp * .5) A.spawnDust(A.pos.x, A.pos.y + .02, A.pos.z, .15, .2, 0, 0, 0xdddddd);
      const T0 = this.trick; if (!T0) return; T0.t += dt; const k = Math.min(1, T0.t / .6), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; H.FLIP.roll = T0.dir * TAU * e;
      if (k >= 1) { H.FLIP.roll = 0; this.trick = null; const pts = T0.air ? 50 : 25; this.score += pts; msg('🛼 ' + (T0.air ? tr('Havada takla!') : tr('Zıplayıp takla!')) + ' +' + pts + ' · ' + this.score, 1); beep(900, 1400, .12, 'square', .05); } };
    it.desc = 'Ayağına takılır: çok daha hızlı kayarsın. Bas: zıplayıp takla figürü, havada basarsan daha çok puan.'; }

  /* ========== 🃏 İSKAMBİL ========== */
  const cardTex = (() => { let t; return () => t || (t = canvasTex(64, 90, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c0392b'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#c0392b'; x.font = 'bold 40px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♥', w / 2, h / 2); x.font = 'bold 16px sans-serif'; x.fillText('A', 12, 14); })); })();
  const cardM = () => { const m = new T.Mesh(new T.PlaneGeometry(.12, .17), new T.MeshStandardMaterial({ map: cardTex(), side: T.DoubleSide, roughness: .5 })); m.castShadow = true; return m; };
  const kartOpts = { g: 3, r: .05, life: 9, spin: 22, spinAx: V3(0, 0, 1), drag: .4, onWall() { beep(1600, 900, .04, 'square', .05); return 'stick'; }, onGround() { return 'stick'; }, onNpc(n) { say(n, pick(['🃏', '😲', '✨'])); beep(1200, 1600, .05, 'sine', .05); return true; } };
  F_PJ('kart', (p, v) => { const m = cardM(); m.rotation.x = -PI / 2; return launch(m, p, v, Object.assign({ ghost: true }, kartOpts)); });
  add({ id: 'kartlar', name: 'İskambil destesi', icon: '🃏', desc: 'Bas: kartı fırlat — döne döne uçar, duvara ve yere saplanır. Sağ tık: sihir numarası — kartlar etrafında spiral çizip havada konfetiye dönüşür, izleyenler alkışlar.',
    build() { const g = Gp(Bx(.09, .04, .13, C.red, 0, 0, 0, 0, 0, 0, GLOSS)); const c = cardM(); c.position.set(0, .025, 0); c.rotation.x = -PI / 2; g.add(c); return g; },
    arms(ap) { return this.thT > 0 ? throwArm(.4 - this.thT) || aimArm(ap) : aimArm(ap, 10); },
    down() { if (!A.canAct) return; this.thT = .4; const p = hand(V3()), d = aim(V3()); const m = cardM(); m.rotation.x = -PI / 2; launch(m, p, d.multiplyScalar(24), Object.assign({ net: 'kart' }, kartOpts)); hiss(.08, .12, 4000, 1.5); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 2.5; const c = A.pos.clone(); for (let i = 0; i < 24; i++) { const m = cardM(); A.scene.add(m); const t0 = i * .05; this.sp.push({ m, t: -t0, a: i / 24 * TAU }); } hiss(1.2, .1, 5000, 1); eachNpc(c, 15, n => say(n, pick(['👏', '😮', '🤩']), 2)); netEv('fx', c.x, c.y + 2.5, c.z, 0xff4d6d, 30); },
    sp: [],
    tick(dt) { this.thT = (this.thT || 0) - dt; this.cd = (this.cd || 0) - dt; const c = A.pos; for (let i = this.sp.length - 1; i >= 0; i--) { const s = this.sp[i]; s.t += dt; if (s.t < 0) { s.m.visible = false; continue; } s.m.visible = true; const k = s.t / 1.4, a = s.a + k * 9, r = 1.4 - k * .6;
        s.m.position.set(c.x + Math.cos(a) * r, c.y + .4 + k * 3, c.z + Math.sin(a) * r); s.m.rotation.set(0, -a, k * 6); if (k >= 1) { const q = s.m.position; burst(q.x, q.y, q.z, 6, { c: pick(RAIN), s: .04, g: 2, life: 1.2, sp: 2, up: 1, geo: 'b', spin: 6 }); A.scene.remove(s.m); s.m.geometry.dispose(); this.sp.splice(i, 1); if (i === 0) beep(1800, 2400, .15, 'sine', .05); } } },
    off() { for (const s of this.sp) A.scene.remove(s.m); this.sp = []; } });

  /* ========== 🏀 BASKET SETİ ========== */
  const HOOPS = [];
  const bball = () => { const tx = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#e8772e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a1a10'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); for (const X of [w / 4, w * 3 / 4]) { x.moveTo(X, 0); x.lineTo(X, h); } x.stroke(); }); const m = new T.Mesh(new T.SphereGeometry(.12, 20, 14), texMat(tx, { roughness: .8 })); m.castShadow = true; return m; };
  MK.pota = d => { const p = a2v(d.p), ry = d.ry || 0, g = new T.Group(), P0 = mat(C.steel, MET);
    g.add(Cy(.06, .07, 3.05, P0, 0, 1.52, -.3), Bx(1.2, .8, .04, mat(0xffffff, { roughness: .3, transparent: true, opacity: .85 }), 0, 3.25, -.25), Bx(.45, .35, .045, mat(C.red, MATTE), 0, 3.15, -.24), Bx(.4, .3, .05, mat(0xffffff, MATTE), 0, 3.15, -.235), To(.23, .015, mat(C.org, MET), 0, 3.05, 0, PI / 2), Bx(.06, .06, .3, P0, 0, 3.05, -.12));
    const net = new T.Mesh(new T.CylinderGeometry(.23, .14, .35, 12, 3, true), new T.MeshStandardMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .7 })); net.position.set(0, 2.87, 0); g.add(net);
    g.position.copy(p); g.rotation.y = ry; const ring = V3(0, 3.05, 0).applyAxisAngle(V3(0, 1, 0), ry).add(p);
    const pr = addProp(g, 'pota', { max: 2, obs: { x: p.x - Math.sin(ry) * .3, z: p.z - Math.cos(ry) * .3, r: .12, h: p.y + 3.6, top: p.y + 3.6, stand: false, pass: false }, ring, net, tick(q, dt) { if (q.sw > 0) { q.sw -= dt; q.net.scale.set(1, 1 + Math.sin(q.sw * 30) * .15, 1); } } }); HOOPS.push(pr); pr.onRemove = () => { const i = HOOPS.indexOf(pr); if (i >= 0) HOOPS.splice(i, 1); }; return pr; };
  GLOBAL.push(() => { for (const b of E.BALLS) { if (!b.bk) continue; const q = b.m.position; for (const h of HOOPS) { if (!h.m.parent) continue; const r = h.ring, dh = Math.hypot(q.x - r.x, q.z - r.z); const above = (b.py ?? q.y) > r.y, below = q.y <= r.y;
      if (dh < .2 && above && below && b.v.y < 0 && !b.scored) { b.scored = true; h.sw = .5; const pts = b.far ? 3 : 2; const B = ITEMS.find(o => o.id === 'basket'); B.pts = (B.pts || 0) + pts; msg('🏀 ' + (pts === 3 ? tr('Üçlük!') : tr('Basket!')) + ' +' + pts + ' · ' + B.pts, 1.4); hiss(.25, .15, 3000, 1); beep(700, 1100, .2, 'triangle', .08); burst(r.x, r.y, r.z, 18, { c: pick(RAIN), s: .04, g: 4, life: 1, sp: 2, up: 3, geo: 'b' }); netEv('fx', r.x, r.y, r.z, 0xffa040, 18); }
      else if (dh > .17 && dh < .29 && Math.abs(q.y - r.y) < .14 && !b.rimT) { b.rimT = .2; tv.set(q.x - r.x, 0, q.z - r.z).normalize(); b.v.x += tv.x * 2.5; b.v.z += tv.z * 2.5; b.v.y = Math.abs(b.v.y) * .4; beep(400, 300, .08, 'square', .06); } } b.py = q.y; if (b.rimT) b.rimT = Math.max(0, b.rimT - .016); } });
  F_PJ('bball', (p, v) => { const b = addBall(bball(), p, { r: .12, bounce: .78, fric: .5, npcHit: 0, kick: true }); b.v.copy(v); setTimeout(() => dropBall(b), 12000); return b; });
  add({ id: 'basket', name: 'Basket seti', icon: '🏀', desc: 'Sağ tık: önüne pota kur (en çok 2). Bas: topu at — potaya 15 m içindeysen top potaya doğru kavis çizer; içinden geçerse 2 sayı, uzaktan 3 sayı. Çembere çarparsa sekebilir.',
    build() { return bball(); }, arms(ap) { return this.thT > 0 ? { R: [-2.9, 0, -.3], k: 26 } : AR.chest; },
    down() { if (!A.canAct) return; this.thT = .3; const p = hand(V3()); p.y += .3; const d = aim(V3()); let v = d.clone().multiplyScalar(11); v.y += 2.5;
      const h = nearest(HOOPS.filter(o => o.m.parent), A.pos, 15); let far = false;
      if (h && Math.abs(Math.atan2(h.ring.x - p.x, h.ring.z - p.z) - Math.atan2(d.x, d.z)) % TAU < .6) { const r = h.ring, dx = r.x - p.x, dz = r.z - p.z, D = Math.hypot(dx, dz), dy = r.y - p.y + .05; far = D > 7; const t = clamp(.55 + D * .07, .6, 1.5), g = 20 * .5 * .92; const vy = (dy + 20 * .5 * t * t) / t; v = V3(dx / t, vy, dz / t); v.x += rnd(-.15, .15) * (D / 10); v.z += rnd(-.15, .15) * (D / 10); }
      const b = addBall(bball(), p, { r: .12, bounce: .78, fric: .5, npcHit: 0, kick: true, noMir: true }); b.v.copy(v); b.bk = true; b.far = far; const B0 = b; setTimeout(() => dropBall(B0), 15000); try { E.H.netSend && 0; } catch (e) {} launchNet('bball', p, v); sfx('whoosh', { gain: .3 }); },
    down2() { if (!A.canAct) return; const f = fwd(V3()), p = A.pos.clone().addScaledVector(f, 6); p.y = A.groundAt(p.x, p.z, A.pos.y + 2); netSpawn('pota', { p: v2a(p), ry: Math.atan2(A.pos.x - p.x, A.pos.z - p.z) }); sfx('robohit', { gain: .5 }); msg('🏀 ' + tr('Pota kuruldu'), 1); },
    tick(dt) { this.thT = (this.thT || 0) - dt; } });

  /* ========== ✨ IŞIK KALEMİ ========== */
  const LCOL = [0x7df9ff, 0xff4dd2, 0xfff275, 0x7dff8a, 0xffa94d, 0xffffff];
  const lightLine = (pts, c) => { const cv = new T.CatmullRomCurve3(pts); const m = new T.Mesh(new T.TubeGeometry(cv, Math.max(4, pts.length * 2), .025, 6), new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 1 })); m.material.color.multiplyScalar(1.25); return m; };
  MK.isik = d => { const pts = []; for (let i = 0; i < d.q.length; i += 3) pts.push(V3(d.q[i], d.q[i + 1], d.q[i + 2])); if (pts.length < 2) return null; const m = lightLine(pts, d.c); return addProp(m, 'isik', { max: 40, life: 30, tick(p) { const k = p.t / 30; if (k > .8) p.m.material.opacity = (1 - k) * 5; } }); };
  add({ id: 'isikkalem', name: 'Işık kalemi', icon: '✨', desc: 'Basılı tut ve kamerayı gezdir: havaya parlayan ışıkla çiz (30 saniye kalır, arkadaşların da görür). Sağ tık: renk değiştir.',
    build() { const g = Gp(Cy(.015, .015, .22, C.dark, 0, 0, 0, PI / 2, 0, 0, MET), Sp(.022, mat(0xffffff, glow(0x7df9ff, 3)), 0, 0, .12)); g.userData.tip = g.children[1]; return g; },
    arms(ap) { return aimArm(ap); }, ci: 0,
    pt() { return A.camera.position.clone().addScaledVector(aim(V3()), 3.2); },
    down() { if (!A.canAct) return; this.cur = { pts: [this.pt()], m: null }; },
    up() { const c = this.cur; this.cur = null; if (!c) return; if (c.m) { A.scene.remove(c.m); c.m.geometry.dispose(); } if (c.pts.length < 2) return; const q = []; for (const p of c.pts) q.push(Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, Math.round(p.z * 100) / 100); netSpawn('isik', { q, c: LCOL[this.ci] }); },
    down2() { this.ci = (this.ci + 1) % LCOL.length; const c = '#' + LCOL[this.ci].toString(16).padStart(6, '0'); msg('✨ <span style="color:' + c + '">●</span> ' + tr('Renk'), .8); this.model && this.model.userData.tip.material.emissive.setHex(LCOL[this.ci]); beep(900 + this.ci * 120, 0, .06, 'sine', .05); },
    off() { if (this.cur) this.up(); },
    tick(dt) { const c = this.cur; if (!c) return; const p = this.pt(), l = c.pts[c.pts.length - 1]; if (p.distanceTo(l) > .12 && c.pts.length < 160) { c.pts.push(p); if (c.m) { A.scene.remove(c.m); c.m.geometry.dispose(); } c.m = lightLine(c.pts, LCOL[this.ci]); A.scene.add(c.m); beep(1400 + c.pts.length * 4, 0, .03, 'sine', .015); } if (c.pts.length >= 160) this.up(); } });

  /* ========== 🍉 KARPUZ ========== */
  const melon = () => { const tx = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#2f7d32'; x.fillRect(0, 0, w, h); x.fillStyle = '#9ccc65'; for (let i = 0; i < 9; i++) { x.beginPath(); const X = i * w / 8; x.moveTo(X, 0); for (let y = 0; y <= h; y += 4) x.lineTo(X + Math.sin(y * .4 + i) * 3, y); x.lineTo(X + 5, h); x.lineTo(X + 5, 0); x.fill(); } }); const m = new T.Mesh(new T.SphereGeometry(.22, 22, 16), texMat(tx, { roughness: .35 })); m.scale.set(1, .9, 1.15); m.castShadow = true; return m; };
  const slice = () => { const s = new T.Mesh(new T.CylinderGeometry(.18, .18, .05, 16, 1, false, 0, PI), mat(0xff4d5e, { roughness: .6 })); s.add(new T.Mesh(new T.CylinderGeometry(.19, .19, .045, 16, 1, false, 0, PI), mat(0x2f7d32, MATTE))); s.children[0].scale.set(1, .9, 1); for (let i = 0; i < 5; i++) s.add(Sp(.008, C.blk, Math.sin(i * .6 + .4) * .1, .03, Math.cos(i * .6 + .4) * .1)); s.castShadow = true; return s; };
  function melonSplat(q) { burst(q.x, q.y + .1, q.z, 26, { c: pick([0xff4d5e, 0xff6b7a, 0xe63946]), s: .05, g: 14, life: 1.4, sp: 4, up: 4, floor: true }); burst(q.x, q.y + .1, q.z, 10, { c: 0x2f7d32, s: .06, geo: 'b', g: 14, life: 1.4, sp: 3, up: 3, floor: true }); for (let i = 0; i < 6; i++) burst(q.x, q.y + .1, q.z, 1, { c: C.blk, s: .015, g: 14, life: 1.2, sp: 2, up: 2 }); hiss(.2, .25, 800, .6); beep(150, 70, .15, 'sine', .2);
    for (let i = 0; i < 3; i++) { const s = slice(); s.position.set(q.x + rnd(-.5, .5), A.groundAt(q.x, q.z, q.y + 1) + .03, q.z + rnd(-.5, .5)); s.rotation.y = rnd(0, TAU); addProp(s, 'dilim', { max: 12, life: 25 }); } }
  F_PJ('karpuz', (p, v) => launch(melon(), p, v, { ghost: true, g: 18, r: .2, life: 6, spin: 4, spinAx: V3(1, 0, 0), onGround(pr) { melonSplat(pr.m.position); return 'end'; }, onWall(pr) { melonSplat(pr.m.position); return 'end'; }, onNpc(n, pr) { melonSplat(pr.m.position); say(n, '🍉'); return true; } }));
  add({ id: 'karpuz', name: 'Karpuz', icon: '🍉', desc: 'Bas: karpuzu fırlat — yere düşünce şak diye patlar, dilimler saçılır. Sağ tık: bir dilim ye, canın dolar (yerdeki dilimleri de yiyebilirsin).',
    build() { return melon(); }, arms(ap) { return this.thT > 0 ? throwArm(.4 - this.thT) || AR.chest : AR.chest; },
    down() { if (!A.canAct) return; this.thT = .4; const p = hand(V3()), d = aim(V3()); launch(melon(), p, d.multiplyScalar(12).add(V3(0, 3, 0)), { net: 'karpuz', g: 18, r: .2, life: 6, spin: 4, spinAx: V3(1, 0, 0), onGround(pr) { melonSplat(pr.m.position); return 'end'; }, onWall(pr) { melonSplat(pr.m.position); return 'end'; }, onNpc(n, pr) { melonSplat(pr.m.position); say(n, '🍉'); return true; } }); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .8; const s = nearest(PROPS.filter(o => o.kind === 'dilim'), A.pos, 2.5); if (s) removeProp(s); A.hp = A.hp + 20; for (let i = 0; i < 3; i++) beep(rnd(300, 500), 200, .06, 'square', .06, i * .12); hiss(.3, .1, 2500, 1); const p = hand(V3()); for (let i = 0; i < 4; i++) setTimeout(() => bit(p.x, p.y + .3, p.z, rnd(-1, 1) + fwd(V3()).x * 4, 2, rnd(-1, 1) + fwd(V3()).z * 4, { c: C.blk, s: .015, g: 14, life: 1 }), 400 + i * 150); worldText(p.clone().setY(p.y + .6), '❤️ +20', 1, .5, '#ff6b7a'); },
    tick(dt) { this.thT = (this.thT || 0) - dt; this.cd = (this.cd || 0) - dt; } });

  /* ========== 🎂 DOĞUM GÜNÜ PASTASI ========== */
  const cake = lit => { const g = new T.Group(); g.add(Cy(.42, .42, .05, C.wht, 0, .025, 0, 0, 0, 0, GLOSS), Cy(.34, .34, .22, 0xf8c8dc, 0, .16, 0, 0, 0, 0, { roughness: .6 }), Cy(.345, .345, .04, C.wht, 0, .2, 0, 0, 0, 0, { roughness: .4 }), Cy(.26, .26, .16, 0x8d5524, 0, .35, 0, 0, 0, 0, { roughness: .7 }), Cy(.265, .265, .04, 0xf8c8dc, 0, .43, 0, 0, 0, 0, { roughness: .4 }));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.add(Sp(.035, i % 2 ? C.red : C.wht, Math.cos(a) * .3, .25, Math.sin(a) * .3)); }
    const fl = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.add(Cy(.012, .012, .12, RAIN[i], Math.cos(a) * .13, .51, Math.sin(a) * .13, 0, 0, 0, GLOSS)); const f = Sp(.018, mat(0xffd27a, glow(0xffa53a, 3)), Math.cos(a) * .13, .59, Math.sin(a) * .13, 1, 1.6, 1); f.visible = lit; fl.push(f); g.add(f); } g.userData.fl = fl; return g; };
  MK.pasta = d => { const p = a2v(d.p), m = cake(d.lit !== 0); m.position.copy(p); return addProp(m, 'pasta', { max: 2, lit: d.lit !== 0, obs: { x: p.x, z: p.z, r: .45, h: p.y + .6, top: p.y + .6, stand: true, pass: false },
    tick(q, dt) { for (const f of q.m.userData.fl) { f.visible = q.lit; if (q.lit) f.scale.y = 1.4 + Math.sin(A.time * 14 + f.position.x * 30) * .3; } if (q.lit) { q.gT = (q.gT || 0) - dt; if (q.gT <= 0) { q.gT = 3; gather(q.m.position, 14, pick(['🎉', '🎂', '🥳'])); } } } }); };
  const JING = [67, 67, 69, 67, 72, 71, 0, 67, 67, 69, 67, 74, 72];
  add({ id: 'pasta', name: 'Doğum günü pastası', icon: '🎂', desc: 'Bas: mumları yanan pastayı önüne koy — insanlar etrafına toplanır, kutlama müziği çalar. Pastanın yanında sağ tık: mumları üfle — duman, konfeti ve alkış! Sonra bas: bir dilim ye.',
    build() { const g = cake(true); g.scale.setScalar(.4); return g; }, arms() { return AR.chest; },
    down() { if (!A.canAct) return; const pr = nearest(mine('pasta'), A.pos, 2.5); if (pr && !pr.lit) { A.hp = A.hp + 15; beep(400, 300, .08, 'square', .05); worldText(hand(V3()).setY(A.pos.y + 2), '🍰 +15', 1, .5); return; }
      const p = frontGround(1.6); netSpawn('pasta', { p: v2a(p), lit: 1 }); JING.forEach((n, i) => n && setTimeout(() => mallet(n, .14), i * 260)); },
    down2() { const pr = nearest(PROPS.filter(o => o.kind === 'pasta'), A.pos, 3); if (!pr || !pr.lit) return; pr.lit = false; if (!pr.owner) netUp(pr, { lit: 0 }); hiss(.7, .25, 600, .5); const q = pr.m.position;
      for (let i = 0; i < 10; i++) A.spawnDust(q.x + rnd(-.1, .1), q.y + .65, q.z + rnd(-.1, .1), .1, 1.2, 0, 0, 0xdddddd); setTimeout(() => { burst(q.x, q.y + 1, q.z, 50, { c: pick(RAIN), s: .045, geo: 'b', g: 3, drag: 1.5, life: 2.5, sp: 5, up: 6, spin: 8 }); for (let i = 0; i < 8; i++) hiss(.05, .12, 3000, 2, i * .09); eachNpc(q, 14, n => { say(n, pick(['👏', '🥳', '🎉']), 2); hop(n, 3); }); }, 600); netEv('fx', q.x, q.y + 1, q.z, 0xffd166, 30); } });
  MK.pasta.up = (pr, o) => { if (o.lit != null) pr.lit = !!o.lit; };

  /* ========== 🎊 KONFETİ TOPU ========== */
  function confetti(p, d, n = 70, sp = 14) { for (let i = 0; i < n; i++) { const v = d.clone().multiplyScalar(sp * rnd(.5, 1)).add(V3(rnd(-3, 3), rnd(-1, 3), rnd(-3, 3))); bit(p.x, p.y, p.z, v.x, v.y, v.z, { c: pick(RAIN), s: rnd(.03, .05), geo: 'b', sx: 1.8, g: 2.2, drag: 2.2, life: rnd(2.5, 4), spin: 9, floor: true }); } }
  NEVH.kf = a => { confetti(V3(a[0], a[1], a[2]), V3(a[3], a[4], a[5]), 40); beep(200, 80, .15, 'sine', .1); };
  add({ id: 'konfeti', name: 'Konfeti topu', icon: '🎊', desc: 'Bas: patlat — baktığın yöne rengârenk konfeti yağar, havada süzülerek iner. Sağ tık: dört bir yana konfeti fırtınası. İnsanlar sevinir.',
    build() { return Gp(Cy(.05, .035, .32, C.purp, 0, 0, .05, PI / 2, 0, 0, GLOSS), To(.05, .008, C.gold, 0, 0, .2, 0, 0, 0, MET), To(.042, .006, C.yel, 0, 0, .0, 0, 0, 0, MET), Cy(.012, .012, .08, C.wht, 0, 0, -.14, PI / 2, 0, 0, MATTE), Sp(.02, C.red, 0, 0, -.19)); },
    arms(ap) { return aimArm(ap); },
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .5; const p = hand(V3()), d = aim(V3()); confetti(p, d); beep(180, 60, .2, 'sine', .25); hiss(.15, .3, 2500, .8); dance(p, 12, '🎉'); netEv('kf', p.x, p.y, p.z, d.x, d.y, d.z); A.shake = Math.max(A.shake || 0, .05); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 1.5; const p = A.pos.clone(); p.y += 1.6; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, d = V3(Math.cos(a), .9, Math.sin(a)).normalize(); confetti(p, d, 22, 10); } for (let i = 0; i < 4; i++) beep(220, 70, .2, 'sine', .2, i * .08); dance(p, 16, '🥳'); netEv('kf', p.x, p.y, p.z, 0, 1, 0); },
    tick(dt) { this.cd = (this.cd || 0) - dt; } });

  /* ========== 🪄 SİHİRLİ DEĞNEK ========== */
  const SPELLS = [['🌸', 'Çiçek'], ['🪶', 'Havalandır'], ['❄️', 'Kar'], ['🫧', 'Baloncuk'], ['🐸', 'Kurbağa yağmuru']];
  const LEV = [];
  GLOBAL.push(dt => { for (let i = LEV.length - 1; i >= 0; i--) { const L = LEV[i]; L.t += dt; const n = L.n, q = n.holder.position; if (L.t < 3) { if (q.y < L.y0 + 2.2) { q.y += dt * 1.6; } n.vy = 0; if (Math.random() < .5) bit(q.x + rnd(-.3, .3), q.y + rnd(0, 1.8), q.z + rnd(-.3, .3), 0, .6, 0, { c: pick([0xfff275, 0xff9bf5, 0x9bf6ff]), s: .03, g: 0, glow: 3, life: .6 }); }
      else { q.y = Math.max(L.y0, q.y - dt * 2.4); if (q.y <= L.y0 + .01) LEV.splice(i, 1); } } });
  function flowers(p, n = 9) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), r = rnd(0, 1.6), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, y = A.groundAt(x, z, p.y + 1), c = pick([0xff6b9e, 0xffd166, 0xc77dff, 0x7dd3fc, 0xffffff]);
      const f = Gp(Cy(.008, .008, .25, 0x3fa34d, 0, .125, 0, 0, 0, 0, MATTE), Sp(.03, C.yel, 0, .26, 0)); for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; f.add(Sp(.035, c, Math.cos(b) * .045, .26, Math.sin(b) * .045, 1, .4, 1)); } f.position.set(x, y, z); f.scale.setScalar(.01); addProp(f, 'cicek', { max: 60, life: 40, tick(q, dt) { const s = q.m.scale.x; if (s < 1.3 && q.t < 1) q.m.scale.setScalar(Math.min(1.3, s + dt * 2.5)); if (q.t > 38) q.m.scale.setScalar(Math.max(.01, q.m.scale.x - dt)); } }); } }
  function spellAt(k, p, n) { const q = p; burst(q.x, q.y + .3, q.z, 20, { c: pick([0xfff275, 0xff9bf5, 0x9bf6ff]), glow: 3, s: .04, g: -1, life: .8, sp: 2, up: 2 });
    if (k === 0) flowers(q);
    else if (k === 1) { if (n && !LEV.find(o => o.n === n)) { LEV.push({ n, t: 0, y0: n.holder.position.y }); say(n, pick(['😮', '🎈', '✨']), 2.5); } else { for (const b of E.BALLS) if (b.m.position.distanceTo(q) < 3) b.v.y += 9; for (const pt of (A.PETS || [])) if (pt.holder && pt.holder.position.distanceTo(q) < 3) LEV.push({ n: pt, t: 0, y0: pt.holder.position.y }); } }
    else if (k === 2) { for (let i = 0; i < 70; i++) setTimeout(() => bit(q.x + rnd(-2, 2), q.y + rnd(3.5, 4.5), q.z + rnd(-2, 2), rnd(-.3, .3), -.5, rnd(-.3, .3), { c: 0xffffff, s: .025, g: .6, drag: 1, life: 4, floor: true }), i * 60); const cl = Sp(1.2, mat(0xe6edf5, { roughness: 1, transparent: true, opacity: .85 }), q.x, q.y + 4.5, q.z, 1.5, .5, 1.2); A.scene.add(cl); setTimeout(() => A.scene.remove(cl), 4500); if (n) say(n, '❄️', 2); }
    else if (k === 3) { for (let i = 0; i < 16; i++) bubbleAt(V3(q.x + rnd(-.5, .5), q.y + rnd(.3, 1.5), q.z + rnd(-.5, .5)), V3(rnd(-1, 1), rnd(.2, 1), rnd(-1, 1))); }
    else if (k === 4) { for (let i = 0; i < 9; i++) { const f = Gp(Sp(.08, 0x5cb85c, 0, 0, 0, 1, .6, 1.1, { roughness: .5 }), Sp(.025, C.wht, .04, .04, .06), Sp(.025, C.wht, -.04, .04, .06), Sp(.012, C.blk, .04, .05, .08), Sp(.012, C.blk, -.04, .05, .08)); f.position.set(q.x + rnd(-2, 2), q.y + rnd(5, 8), q.z + rnd(-2, 2)); A.scene.add(f);
        const fr = { m: f, v: V3(0, -2, 0), hop: 0, t: 0 }; const tk = dt => { fr.t += dt; const y = A.groundAt(f.position.x, f.position.z, f.position.y + 1); fr.v.y -= 14 * dt; f.position.addScaledVector(fr.v, dt); if (f.position.y <= y) { f.position.y = y; fr.v.set(rnd(-2, 2), rnd(3, 5), rnd(-2, 2)); if (Math.random() < .3) beep(rnd(180, 260), 120, .12, 'square', .05); } if (fr.t > 8) { A.scene.remove(f); const j = GLOBAL.indexOf(tk); if (j >= 0) GLOBAL.splice(j, 1); } }; GLOBAL.push(tk); } if (n) say(n, '🐸', 2); } }
  NEVH.sp = a => spellAt(a[3], V3(a[0], a[1], a[2]), null);
  add({ id: 'asa', name: 'Sihirli değnek', icon: '🪄', desc: 'Bas: baktığın yere büyü yap. Sağ tık: büyü değiştir — 🌸 Çiçek bitir · 🪶 Havalandır (insanı/topu/hayvanı yavaşça havaya kaldırır, sonra nazikçe indirir) · ❄️ Kar bulutu · 🫧 Baloncuk · 🐸 Kurbağa yağmuru.',
    build() { const g = Gp(Cy(.012, .008, .36, 0x2b1d14, 0, 0, .12, PI / 2, 0, 0, GLOSS), Cy(.014, .014, .07, C.gold, 0, 0, -.02, PI / 2, 0, 0, MET)); const st = new T.Mesh(new T.OctahedronGeometry(.035), mat(0xfff275, glow(0xffd166, 3))); st.position.z = .31; g.add(st); g.userData.st = st; return g; },
    arms(ap) { return this.cT > 0 ? { R: [-PI / 2 + ap - .6 + (.3 - this.cT) * 3, .1, -.1], k: 30 } : aimArm(ap); }, k: 0,
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .6; this.cT = .3; const h = aimHit(40); const tip = worldOf(this.model.userData.st, V3()); for (let i = 0; i < 12; i++) { const k = i / 12; const q = tip.clone().lerp(h.p, k); bit(q.x, q.y, q.z, 0, 0, 0, { c: 0xfff275, s: .04, g: 0, glow: 3, life: .25 + k * .3 }); }
      setTimeout(() => spellAt(this.k, h.p, h.kind === 'npc' ? h.n : null), 120); for (let i = 0; i < 4; i++) beep(1200 + i * 300, 1800 + i * 300, .12, 'sine', .05, i * .05); netEv('sp', h.p.x, h.p.y, h.p.z, this.k); },
    down2() { this.k = (this.k + 1) % SPELLS.length; msg('🪄 ' + SPELLS[this.k][0] + ' ' + tr(SPELLS[this.k][1]), 1); beep(700, 1400, .1, 'triangle', .05); },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.cT = (this.cT || 0) - dt; if (this.model) { const s = this.model.userData.st; s.rotation.y += dt * 3; s.rotation.x += dt * 2; if (Math.random() < dt * 8) { const q = worldOf(s, V3()); bit(q.x, q.y, q.z, rnd(-.2, .2), rnd(0, .4), rnd(-.2, .2), { c: pick([0xfff275, 0xff9bf5]), s: .015, g: 0, glow: 3, life: .5 }); } } } });

  /* ========== 🔮 KRİSTAL KÜRE ========== */
  const FAL = ['Yakında büyük bir zıplama yapacaksın 🦘', 'Bugün şanslı rengin: mor 💜', 'Bir köpek seni çok sevecek 🐶', 'Gökyüzünde bir sürpriz var 🌠', 'Bir arkadaşın sana hediye verecek 🎁', 'Kayıp bir hazine yakında… ⛏️', 'Bugün tam bir dans günü 💃', 'Uçmayı denemelisin 🪂', 'Bir dev sana gülümseyecek 🗿', 'Bir sonraki karpuz çok tatlı olacak 🍉', 'Sağına dikkat… şaka şaka 😄', 'Rekor kıracaksın 🏆'];
  add({ id: 'kure', name: 'Kristal küre', icon: '🔮', desc: 'Bas: küreye bak — dumanların içinde bir fal belirir. Sağ tık: görü — en yakın evcil hayvana ve arkadaşlarına doğru parlak izler belirir (8 saniye).',
    build() { const g = Gp(Cy(.07, .09, .06, C.dwood, 0, -.09, 0, 0, 0, 0, GLOSS), To(.065, .012, C.gold, 0, -.06, 0, PI / 2, 0, 0, MET)); const b = new T.Mesh(new T.SphereGeometry(.1, 24, 18), new T.MeshPhysicalMaterial({ color: 0xd9c8ff, roughness: .05, transmission: .6, thickness: .2, transparent: true, opacity: .7, emissive: 0x7b2cbf, emissiveIntensity: .5 })); b.position.y = .04; g.add(b); const sw = Sp(.05, mat(0xffffff, glow(0xc77dff, 2.5)), 0, .04, 0); g.add(sw); g.userData.sw = sw; g.userData.b = b; return g; },
    arms() { return AR.chest; },
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 1.5; const f = FAL[Math.floor(Math.random() * FAL.length)]; msg('🔮 ' + tr(f), 3); for (let i = 0; i < 5; i++) beep(600 + i * 150, 1200 + i * 150, .5, 'sine', .04, i * .1); const p = hand(V3()); for (let i = 0; i < 14; i++) A.spawnDust(p.x, p.y + .2, p.z, .2, .6, 0, 0, 0xc77dff); this.glowT = 1.5; },
    down2() { if ((this.cd || 0) > 0) return; this.cd = 2; this.vis = { t: 0, list: [] }; const add2 = (o, c) => { if (o) this.vis.list.push({ o, c }); }; let bp = null, bd = 1e9; for (const p of (A.PETS || [])) if (p.holder) { const d = p.holder.position.distanceTo(A.pos); if (d < bd) { bd = d; bp = p.holder; } } add2(bp, 0xffd166);
      try { if (A.net.on) for (const pl of Object.values(A.net.players || {})) if (pl && pl.id !== A.net.me && pl.av && pl.av.holder) add2(pl.av.holder, 0x7df9ff); } catch (e) {} if (!this.vis.list.length) msg('🔮 ' + tr('Küre bir şey göremedi…'), 1.5); else { msg('🔮 ' + tr('Görü!'), 1); beep(300, 900, .8, 'sine', .08); } },
    off() { this.vis = null; },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.glowT = (this.glowT || 0) - dt; if (this.model) { const u = this.model.userData; u.sw.position.x = Math.sin(A.time * 2) * .03; u.sw.position.z = Math.cos(A.time * 1.7) * .03; u.b.material.emissiveIntensity = .5 + Math.max(0, this.glowT) * 1.5; }
      const V = this.vis; if (!V) return; V.t += dt; if (V.t > 8) { this.vis = null; return; } V.pT = (V.pT || 0) - dt; if (V.pT > 0) return; V.pT = .05; const s = A.pos.clone(); s.y += 1;
      for (const { o, c } of V.list) { const e = o.position.clone(); e.y += .8; const k = Math.random(); const q = s.clone().lerp(e, k); q.y += Math.sin(k * PI) * Math.min(6, s.distanceTo(e) * .15); bit(q.x, q.y, q.z, 0, .2, 0, { c, s: .05, g: 0, glow: 3, life: .7 }); } } });

  /* ========== ⛏️ KAZMA ========== */
  const GEMS = [['💎', 'Elmas', 0x7df9ff], ['🪙', 'Altın para', 0xffd166], ['🔮', 'Ametist', 0xc77dff], ['🦴', 'Fosil', 0xf1e3c8], ['🏺', 'Antik çömlek', 0xc0763a], ['💍', 'Yüzük', 0xffe08a]];
  let gemN = 0; try { gemN = +localStorage.getItem('sftKazma') || 0; } catch (e) {}
  add({ id: 'kazma', name: 'Kazma', icon: '⛏️', desc: 'Bas: kayalara vur — paramparça olur, içinden bazen maden çıkar. Yere vurunca kıvılcım saçar, bazen parlayan bir maden damarı belirir: 3 kez vur, içinden elmas, altın, ametist, fosil çıkar. Bulduğun madenler sayılır ve kaydedilir.',
    build() { const g = Gp(Cy(.018, .022, .6, C.wood, 0, 0, 0, 0, 0, 0, MATTE)); const hd = new T.Mesh(new T.TorusGeometry(.2, .025, 6, 16, PI * .8), mat(C.steel, MET)); hd.position.y = .24; hd.rotation.z = PI * .1; hd.scale.set(1, .5, 1); g.add(hd, Co(.025, .08, C.steel, .2, .27, 0, 0, 0, -1.2, MET), Co(.025, .08, C.steel, -.2, .27, 0, 0, 0, 1.2, MET)); return g; },
    arms() { return this.act ? swingArm(this.act.t, this.act.dur) || AR.sword : AR.sword; },
    down() { if (!A.canAct || this.act) return; act(this, .55, .3, () => this.hit()); },
    hit() { const o = A.pos.clone(); o.y += 1.2; const d = aim(V3()); const r = A.web.ray(o, d, 3.5); const f = fwd(V3());
      // 🪨 kaya
      const S = G.slotHolders || {}; let rock = null; const tp = r.kind !== 'sky' ? r.p : o.clone().addScaledVector(d, 2); for (const h of (S.rock || [])) { if (!h.visible || h.userData.smashed) continue; const q = h.position; if (Math.hypot(q.x - tp.x, q.z - tp.z) < smInfo(h).__r + .8 && Math.abs(q.y - tp.y) < 4) { rock = h; break; } }
      if (rock) { shatter(rock); const q = rock.position; netEv('sm', q.x, q.y, q.z, .3); for (let i = 0; i < 3; i++) beep(rnd(900, 1300), 600, .06, 'square', .08, i * .04); A.shake = Math.max(A.shake || 0, .1); if (Math.random() < .5) this.find(q.clone().setY(A.groundAt(q.x, q.z, q.y + 2))); return; }
      if (r.kind === 'obs' || (r.kind !== 'sky' && r.n && r.n.y < .6)) { const q = r.p; for (let i = 0; i < 8; i++) bit(q.x, q.y, q.z, rnd(-2, 2), rnd(0, 3), rnd(-2, 2), { c: 0xffd27a, s: .02, g: 10, glow: 3, life: .3 }); beep(2200, 1400, .08, 'square', .06); return; }
      const vein = PROPS.find(q => q.kind === 'damar' && q.m.position.distanceTo(r.kind !== 'sky' ? r.p : A.pos) < 1.4);
      if (vein) { vein.hp--; vein.m.scale.multiplyScalar(.8); if (!vein.owner) netUp(vein, { hp: vein.hp }); for (let i = 0; i < 10; i++) bit(vein.m.position.x, vein.m.position.y + .3, vein.m.position.z, rnd(-2, 2), rnd(1, 4), rnd(-2, 2), { c: vein.c, s: .04, geo: 'b', g: 12, glow: 1.5, life: .8 }); beep(1600, 2200, .1, 'triangle', .07); if (vein.hp <= 0) { this.find(vein.m.position.clone()); removeProp(vein); } return; }
      let p = r.kind !== 'sky' ? r.p.clone() : A.pos.clone().addScaledVector(f, 1.3); p.y = A.groundAt(p.x, p.z, p.y + .5); if (p.distanceTo(A.pos) > 4) return;
      burst(p.x, p.y + .1, p.z, 12, { c: pick([0x8a8a8a, 0x6b4f35, 0xb0a090]), s: .04, geo: 'b', g: 14, life: .8, sp: 2, up: 3, floor: true }); for (let i = 0; i < 5; i++) bit(p.x, p.y + .05, p.z, rnd(-2, 2), rnd(1, 3), rnd(-2, 2), { c: 0xffd27a, s: .015, g: 10, glow: 3, life: .25 }); beep(1800, 1100, .06, 'square', .05); hiss(.08, .2, 900, .8);
      if (Math.random() < .3) { const [, , c] = pick(GEMS); netSpawn('damar', { p: v2a(p), c }); msg('⛏️ ' + tr('Maden damarı buldun! 3 kez vur'), 1.4); beep(600, 1200, .3, 'sine', .06); } },
    find(p) { const [e, nm, c] = pick(GEMS); gemN++; try { localStorage.setItem('sftKazma', gemN); } catch (er) {} const g = new T.Mesh(new T.OctahedronGeometry(.12), mat(c, glow(c, 1.5))); g.position.copy(p).setY(p.y + .2); A.scene.add(g); let t = 0; const tk = dt => { t += dt; g.position.y += dt * (1.2 - t); g.rotation.y += dt * 5; if (t > 1.6) { A.scene.remove(g); const j = GLOBAL.indexOf(tk); if (j >= 0) GLOBAL.splice(j, 1); } }; GLOBAL.push(tk);
      msg('⛏️ ' + e + ' ' + tr(nm) + '! · ' + tr('Hazine') + ': ' + gemN, 2); for (let i = 0; i < 4; i++) beep(880 * Math.pow(1.26, i), 0, .15, 'triangle', .08, i * .08); },
    tick(dt) { tickAct(this, dt); } });

  MK.damar = d => { const c = d.c || 0x7df9ff, g = new T.Group(); for (let i = 0; i < 6; i++) { const k = new T.Mesh(new T.OctahedronGeometry(rnd(.08, .16)), mat(c, glow(c, .9))); k.scale.y = 2; k.position.set(rnd(-.25, .25), .1, rnd(-.25, .25)); k.rotation.set(rnd(-.4, .4), rnd(0, 3), rnd(-.4, .4)); g.add(k); } g.add(Sp(.3, 0x7a7a7a, 0, 0, 0, 1.2, .5, 1, { roughness: .9 })); g.position.copy(a2v(d.p)); return addProp(g, 'damar', { max: 8, life: 180, hp: d.hp ?? 3, c }); };
  MK.damar.up = (pr, o) => { if (o.hp != null) { pr.hp = o.hp; pr.m.scale.setScalar(Math.max(.2, .8 ** (3 - o.hp))); } };

  /* ========== 🔧 TAMİR ANAHTARI ========== */
  function repairNear(p, R) { let n = 0; for (const s of SMASH) { if (s.grow != null && s.grow !== false) continue; const q = s.home || s.h.position; if (Math.hypot(q.x - p.x, q.z - p.z) < R) { s.t = s.back + 1; n++; const c = q; for (let i = 0; i < 16; i++) bit(c.x + rnd(-1.5, 1.5), c.y + rnd(0, 3), c.z + rnd(-1.5, 1.5), 0, 1, 0, { c: pick([0x7df9ff, 0xfff275]), s: .05, g: 0, glow: 3, life: .9 }); } } return n; }
  NEVH.tm = a => repairNear(V3(a[0], a[1], a[2]), a[3] || 15);
  const crateM = () => { const tx = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#b07a43'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6b4423'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.beginPath(); x.moveTo(4, 4); x.lineTo(w - 4, h - 4); x.stroke(); x.strokeStyle = '#8d5e30'; x.lineWidth = 1; for (let y = 12; y < h; y += 13) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } }); const m = new T.Mesh(new T.BoxGeometry(.7, .7, .7), texMat(tx, { roughness: .85 })); m.castShadow = m.receiveShadow = true; return m; };
  MK.sandik = d => { const p = a2v(d.p), m = crateM(); m.position.copy(p); m.position.y += .35; m.rotation.y = d.ry || 0; m.scale.setScalar(.05); return addProp(m, 'sandik', { max: 16, life: 240, obs: { x: p.x, z: p.z, r: .45, h: p.y + .7, top: p.y + .7, bottom: p.y, stand: true, pass: false }, tick(q, dt) { if (q.m.scale.x < 1) q.m.scale.setScalar(Math.min(1, q.m.scale.x + dt * 5)); } }); };
  add({ id: 'tamir', name: 'Tamir anahtarı', icon: '🔧', desc: 'Bas: baktığın yerdeki yıkılmış evleri, ağaçları ve yapıları (15 m) anında onarır. Sağ tık: tahta sandık kur — üst üste koyup merdiven ya da kule yapabilirsin (en çok 16).',
    build() { const g = Gp(Bx(.035, .3, .015, C.steel, 0, 0, 0, 0, 0, 0, MET)); const hd = new T.Mesh(new T.TorusGeometry(.04, .016, 6, 14, PI * 1.5), mat(C.steel, MET)); hd.position.y = .17; hd.rotation.z = PI * .25; g.add(hd, Bx(.04, .1, .025, C.red, 0, -.1, 0, 0, 0, 0, { roughness: .6 })); return g; },
    arms() { return this.act ? swingArm(this.act.t, this.act.dur) || AR.sword : AR.sword; },
    down() { if (!A.canAct || this.act) return; act(this, .45, .22, () => { const h = aimHit(40); const n = repairNear(h.p, 15); netEv('tm', h.p.x, h.p.y, h.p.z, 15); if (n) { msg('🔧 ' + tr('Onarıldı') + ': ' + n, 1.2); for (let i = 0; i < 3; i++) beep(600 + i * 200, 900 + i * 200, .1, 'square', .05, i * .1); } else { msg('🔧 ' + tr('Burada onarılacak bir şey yok'), 1); beep(500, 400, .08, 'square', .04); } }); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .25; const h = aimHit(12); let p = h.p.clone();
      const top = PROPS.find(q => q.kind === 'sandik' && q.obs && Math.hypot(q.obs.x - p.x, q.obs.z - p.z) < .5 && Math.abs(q.obs.top - p.y) < .3);
      if (top) p.set(top.obs.x, top.obs.top, top.obs.z); else if (h.nrm && h.nrm.y < .5) { p.addScaledVector(h.nrm, .4); p.y = A.groundAt(p.x, p.z, p.y + .3); } else if (h.kind !== 'obs') p.y = A.groundAt(p.x, p.z, p.y + .5);
      if (Math.hypot(p.x - A.pos.x, p.z - A.pos.z) < .55 && Math.abs(p.y - A.pos.y) < 1.6) { msg('🔧 ' + tr('Çok yakın!'), .8); return; }
      netSpawn('sandik', { p: v2a(p), ry: Math.round(fwd(V3()).x * 2) / 2 * 0 }); for (let i = 0; i < 3; i++) beep(300, 200, .05, 'square', .08, i * .07); },
    tick(dt) { tickAct(this, dt); this.cd = (this.cd || 0) - dt; } });

  /* ========== 🎭 MASKE ========== */
  const MASKS = [['😀', 0xffffff, 'Gülen'], ['😢', 0x9ec5fe, 'Ağlayan'], ['🦊', 0xff8a3d, 'Tilki'], ['🤖', 0xc9d1da, 'Robot'], ['🐯', 0xffb703, 'Kaplan'], ['👽', 0x8ef58a, 'Uzaylı']];
  const maskM = i => { const [e, c] = MASKS[i % MASKS.length]; const g = new T.Group(); const face = new T.Mesh(new T.SphereGeometry(.19, 20, 14, PI * .05, PI * .9, PI * .15, PI * .65), mat(c, { roughness: .35, side: T.DoubleSide })); g.add(face); const tx = emoTex(e); const s = new T.Mesh(new T.PlaneGeometry(.26, .26), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); s.position.set(0, .02, .19); g.add(s); g.add(Cy(.004, .004, .38, C.blk, 0, .02, -.02, 0, 0, PI / 2, MATTE)); return g; };
  add({ id: 'maske', name: 'Tiyatro maskesi', icon: '🎭', desc: 'Yüzüne takılır. Bas: maske değiştir (gülen, ağlayan, tilki, robot, kaplan, uzaylı) — yakındaki insanlar maskene göre tepki verir. Sağ tık: “Bööö!” — insanlar zıplayıp kaçar (zarar görmez).',
    build() { return maskM(this.mi || 0); }, noHeld: true, mi: 0,
    wear() { this.unwear(); const r = A.playerRig; if (!r) return; this.mk = maskM(this.mi); this.mk.position.set(0, 0, .02); r.head.add(this.mk); },
    unwear() { detach(this.mk); this.mk = null; },
    on() { this.wear(); }, off() { this.unwear(); },
    down() { this.mi = (this.mi + 1) % MASKS.length; this.wear(); msg('🎭 ' + MASKS[this.mi][0] + ' ' + tr(MASKS[this.mi][2]), 1); beep(500, 800, .08, 'triangle', .05); const R0 = { 0: '😄', 1: '🥺', 2: '🦊', 3: '🤖', 4: '😮', 5: '👽' }; eachNpc(A.pos, 8, n => say(n, R0[this.mi], 1.6)); },
    down2() { if ((this.cd || 0) > 0) return; this.cd = 1.5; beep(120, 60, .5, 'sawtooth', .15); hiss(.4, .2, 400, .5); worldText(A.pos.clone().setY(A.pos.y + 2.4), tr('Bööö!'), 1.2, .8, '#ffd166'); eachNpc(A.pos, 6, n => { say(n, '😱', 1.5); hop(n, 4.5); flee(n, 2); }); for (const p of (A.PETS || [])) if (p.holder && p.holder.position.distanceTo(A.pos) < 6) { p.vy = 4; } netEv('fx', A.pos.x, A.pos.y + 2, A.pos.z, 0xffd166, 10); },
    netState() { return this.mi; }, tick(dt) { this.cd = (this.cd || 0) - dt; },
    netAv(R, av, xs) { if (xs == null || !av.rig) return; if (R.mkI !== xs) { if (R.mk) detach(R.mk); R.mk = maskM(xs); av.rig.head.add(R.mk); R.mkI = xs; } }, netClear(R) { if (R.mk) detach(R.mk); R.mk = null; R.mkI = null; } });

  /* ========== 📢 MEGAFON ========== */
  const SHOUTS = ['Herkes buraya!', 'Merhaba dünya!', 'Dikkat dikkat!', 'Yaşasın!', 'Hadi yarışalım!', 'Ben buradayım!', 'Kimse yok mu?', 'Süpersiniz!'];
  function ring(p, c = 0xffffff, R = 12) { const m = new T.Mesh(new T.TorusGeometry(1, .04, 6, 40), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, depthWrite: false })); m.position.copy(p); m.rotation.x = PI / 2; A.scene.add(m); let t = 0; const tk = dt => { t += dt; const k = t / .8; m.scale.setScalar(.5 + k * R); m.material.opacity = .8 * (1 - k); if (k >= 1) { A.scene.remove(m); m.geometry.dispose(); m.material.dispose(); const j = GLOBAL.indexOf(tk); if (j >= 0) GLOBAL.splice(j, 1); } }; GLOBAL.push(tk); }
  NEVH.mg = a => { const p = V3(a[0], a[1], a[2]); ring(p); setTimeout(() => ring(p), 150); worldText(p.clone().setY(p.y + 1), '📢 ' + tr(SHOUTS[a[3] % SHOUTS.length]), 2, .55, '#ffffff'); };
  add({ id: 'megafon', name: 'Megafon', icon: '📢', desc: 'Bas: bağır — ses dalgası yayılır, 30 m içindeki herkes sana döner, toplar ve baloncuklar itilir. Sağ tık: yazılı duyuru (sırayla), arkadaşların da görür.',
    build() { return Gp(Co(.11, .26, C.wht, 0, 0, .12, -PI / 2, 0, 0, GLOSS), Cy(.04, .04, .08, C.red, 0, 0, -.03, PI / 2, 0, 0, GLOSS), Bx(.03, .1, .04, C.dark, 0, -.07, -.03, 0, 0, 0, MATTE), To(.11, .012, C.red, 0, 0, .25, 0, 0, 0, GLOSS)); },
    arms() { return AR.mouth; }, si: 0,
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .8; const p = A.pos.clone(); p.y += 1.6; ring(p, 0xffffff, 14); setTimeout(() => ring(p, 0xffd166, 18), 150); beep(300, 280, .5, 'sawtooth', .2); beep(310, 290, .5, 'square', .08); hiss(.4, .15, 1200, .5);
      eachNpc(A.pos, 30, n => { n.facing = Math.atan2(A.pos.x - n.holder.position.x, A.pos.z - n.holder.position.z); say(n, '❗', 1.2); }); const f = fwd(V3()); for (const b of E.BALLS) { const q = b.m.position; if (q.distanceTo(A.pos) < 8) { tv.subVectors(q, A.pos).setY(0).normalize(); b.v.addScaledVector(tv, 6); b.v.y += 2; } } for (const b of BUBS) if (b.m.position.distanceTo(A.pos) < 10) { tv.subVectors(b.m.position, A.pos).normalize(); b.v.addScaledVector(tv, 5); } A.shake = Math.max(A.shake || 0, .05); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 1.2; const i = this.si++ % SHOUTS.length, p = A.pos.clone(); p.y += 1.6; worldText(p.clone().setY(p.y + 1), '📢 ' + tr(SHOUTS[i]), 2.4, .65, '#ffffff'); ring(p); beep(500, 500, .12, 'square', .08); beep(650, 650, .12, 'square', .08, .14); netEv('mg', p.x, p.y, p.z, i); gather(A.pos, 25, '👂'); },
    tick(dt) { this.cd = (this.cd || 0) - dt; } });

  /* ========== 🧗 VANTUZ ELDİVENİ ========== */
  const cup = () => Gp(Sp(.05, 0x2ec4b6, 0, -.03, 0, 1, .8, 1, GLOSS), Co(.07, .04, mat(0xff6b9e, { roughness: .4, transparent: true, opacity: .85 }), 0, -.09, 0, PI, 0, 0));
  add({ id: 'vantuz', name: 'Vantuz eldiveni', icon: '🧗', desc: 'Ellerine takılır: duvara, ağaca, eve, binaya doğru yürü — yapışıp tırmanırsın! Bas: tutunduğun yerden geriye sıçra. Sağ tık: olduğun yerde yapış/bırak.',
    build() { return cup(); }, noHeld: true,
    on() { handsOn(this, cup); this.cl = false; this.stick = false; }, off() { handsOff(this); },
    wall() { const o = A.pos.clone(); o.y += 1; const f = fwd(V3()); const r = A.web.ray(o, f, .9); return r.kind === 'obs' || (r.kind !== 'sky' && r.n && Math.abs(r.n.y) < .5) ? r : null; },
    down() { if (!this.cl) return; const f = fwd(V3()); this.cl = false; this.stick = false; this.cool = .4; A.vy = 7; A.vel.x = -f.x * 7; A.vel.z = -f.z * 7; A.onGround = false; beep(600, 300, .08, 'sine', .08); },
    down2() { if (this.stick) { this.stick = false; this.cl = false; beep(500, 300, .06, 'sine', .06); return; } if (this.wall()) { this.stick = true; beep(300, 600, .06, 'sine', .08); } else msg('🧗 ' + tr('Önünde tutunacak duvar yok'), .8); },
    arms() { return this.cl ? { R: [-2.9 + Math.sin(A.time * 8) * .25, 0, -.3], k: 16 } : AR.low; },
    tick(dt) { this.cool = (this.cool || 0) - dt; if (this.cool > 0) return; const k = A.keys || {}, f0 = fwd(V3()), fw = !!(k.KeyW || k.ArrowUp || (A.vel.x * f0.x + A.vel.z * f0.z) > 1.2); const w = this.wall();
      if (w && (fw || this.stick)) { if (!this.cl) { this.cl = true; beep(300, 700, .06, 'sine', .1); } A.vel.x *= .5; A.vel.z *= .5; A.vy = fw ? 3.6 : 0; A.vy += 20 * dt; A.onGround = false; this.pT = (this.pT || 0) - dt; if (fw && this.pT <= 0) { this.pT = .3; beep(rnd(250, 350), 500, .05, 'sine', .06); } }
      else if (this.cl) { this.cl = false; if (!w) { this.stick = false; if (fw) { A.vy = Math.max(A.vy, 5); const f = fwd(V3()); A.vel.x += f.x * 3; A.vel.z += f.z * 3; } } } } });

  /* ========== 🏐 PLAJ TOPU ========== */
  const beachBall = () => { const tx = canvasTex(256, 64, (x, w, h) => { const cs = ['#e63946', '#ffffff', '#2f80ed', '#ffd166', '#ffffff', '#3fa34d']; cs.forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / 6, 0, w / 6 + 1, h); }); }); const m = new T.Mesh(new T.SphereGeometry(.32, 24, 16), texMat(tx, { roughness: .3 })); m.castShadow = true; m.add(Sp(.06, C.wht, 0, .31, 0, 1, .3, 1, GLOSS)); return m; };
  const plajOpts = { r: .32, bounce: .82, fric: .35, npcHit: 0, kick: true, noMir: true };
  function plajBall(p, v) { const b = addBall(beachBall(), p, plajOpts); b.v.copy(v); b.plaj = true; setTimeout(() => dropBall(b), 40000); return b; }
  GLOBAL.push(dt => { for (const b of E.BALLS) { if (!b.plaj) continue; b.v.y += 20 * dt * .55; b.v.multiplyScalar(Math.exp(-dt * .35)); const q = b.m.position; if ((b.hitT = (b.hitT || 0) - dt) > 0) continue;   // hafif top: yavaş düşer, insanlar geri vurur
      eachNpc(q, .9, (n, d, nq) => { if (q.y < nq.y + 2.4 && b.hitT <= 0) { b.hitT = .8; tv.set(A.pos.x - nq.x, 0, A.pos.z - nq.z).normalize(); b.v.set(tv.x * 5 + rnd(-1, 1), 7, tv.z * 5 + rnd(-1, 1)); beep(220, 160, .08, 'sine', .08); say(n, pick(['🏐', '😄', '💪']), 1); } }); } });
  F_PJ('plaj', (p, v) => plajBall(p, v));
  add({ id: 'plajtopu', name: 'Plaj topu', icon: '🏐', desc: 'Bas: hafif, kocaman plaj topunu at — havada yavaş süzülür, zıplar. İnsanlar topu sana geri vurur! Sağ tık: en yakın topa smaç bas.',
    build() { const b = beachBall(); b.scale.setScalar(.55); return b; }, arms() { return this.thT > 0 ? { R: [-2.9, 0, -.3], k: 26 } : AR.chest; },
    down() { if (!A.canAct) return; this.thT = .3; const p = hand(V3()); p.y += .3; const v = aim(V3()).multiplyScalar(8).add(V3(0, 4, 0)); plajBall(p, v); launchNet('plaj', p, v); beep(260, 180, .1, 'sine', .1); },
    down2() { if (!A.canAct) return; let b = null, bd = 3.5; for (const o of E.BALLS) { const d = o.m.position.distanceTo(A.pos.clone().setY(A.pos.y + 1)); if (d < bd) { bd = d; b = o; } } if (!b) { msg('🏐 ' + tr('Yakında top yok'), .8); return; } this.thT = .3; const d = aim(V3()); b.v.copy(d.multiplyScalar(18)); b.v.y = Math.min(b.v.y, -2); beep(180, 90, .15, 'square', .12); A.shake = Math.max(A.shake || 0, .06); },
    tick(dt) { this.thT = (this.thT || 0) - dt; } });

  /* ========== 🧥 GÖRÜNMEZLİK PELERİNİ ========== */
  const capeM = () => { const geo = new T.PlaneGeometry(.55, .95, 6, 10); geo.translate(0, -.47, 0); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x3a2d6b, roughness: .6, side: T.DoubleSide, emissive: 0x1a103a, emissiveIntensity: .4 })); m.castShadow = true; m.userData.b = geo.attributes.position.array.slice(); return m; };
  const capeWave = (m, t, sp) => { const a = m.geometry.attributes.position, b = m.userData.b; for (let i = 0; i < a.count; i++) { const y = b[i * 3 + 1], x = b[i * 3], k = -y / .95; a.array[i * 3 + 2] = b[i * 3 + 2] - k * k * (.15 + sp * .05) - Math.sin(t * 6 + y * 6 + x * 4) * .04 * k; } a.needsUpdate = true; m.geometry.computeVertexNormals(); };
  function ghostRig(root, on, o = .12) { root.traverse(m => { if (!m.isMesh || !m.material) return; const ms = Array.isArray(m.material) ? m.material : [m.material]; if (on) { if (!m.userData.__gh) { m.userData.__gh = ms; m.material = ms.map(x => { const c = x.clone(); c.transparent = true; c.opacity = o; c.depthWrite = false; return c; }); if (m.material.length === 1) m.material = m.material[0]; } }
      else if (m.userData.__gh) { const g = m.material; m.material = m.userData.__gh.length === 1 ? m.userData.__gh[0] : m.userData.__gh; m.userData.__gh = null; (Array.isArray(g) ? g : [g]).forEach(x => x.dispose()); } m.castShadow = !on; }); }
  add({ id: 'pelerin', name: 'Görünmezlik pelerini', icon: '🧥', desc: 'Sırtına takılır ve rüzgârda dalgalanır. Bas: görünmez ol / görün — görünmezken neredeyse saydam olursun, gölgen bile kaybolur; arkadaşların seni hayalet gibi silik görür.',
    build() { const m = capeM(); m.scale.setScalar(.5); return m; }, noHeld: true,
    on() { const r = A.playerRig; if (!r) return; this.cp = capeM(); this.cp.position.set(0, .55, -.12); r.torso.add(this.cp); this.inv = false; },
    off() { this.set(false); detach(this.cp); this.cp = null; },
    set(v) { if (this.inv === v) return; this.inv = v; const r = A.playerRig; if (r) ghostRig(r.stick, v, .1); if (this.cp) ghostRig(this.cp, v, .1); try { A.player.userData.hidden = v; } catch (e) {} },
    down() { if (!A.canAct) return; this.set(!this.inv); const p = A.pos; for (let i = 0; i < 24; i++) bit(p.x + rnd(-.4, .4), p.y + rnd(0, 1.9), p.z + rnd(-.4, .4), rnd(-.5, .5), rnd(0, 1), rnd(-.5, .5), { c: 0xb8a5ff, s: .04, g: 0, glow: 2.5, life: .7 }); beep(this.inv ? 900 : 300, this.inv ? 300 : 900, .4, 'sine', .08); msg('🧥 ' + (this.inv ? tr('Görünmezsin') : tr('Tekrar görünürsün')), 1); netEv('fx', p.x, p.y + 1, p.z, 0xb8a5ff, 16); },
    netState() { return this.inv ? 1 : 0; },
    netAv(R, av, xs) { if (!av.rig) return; if (!R.cp) { R.cp = capeM(); R.cp.position.set(0, .55, -.12); av.rig.torso.add(R.cp); } capeWave(R.cp, A.time, 1); const v = xs === 1; if (R.gh !== v) { R.gh = v; ghostRig(av.rig.stick, v, .22); ghostRig(R.cp, v, .22); } },
    netClear(R, av) { if (R.gh && av && av.rig) ghostRig(av.rig.stick, false); if (R.cp) detach(R.cp); R.cp = null; R.gh = false; },
    tick(dt) { if (this.cp) capeWave(this.cp, A.time, Math.hypot(A.vel.x, A.vel.z) / 4); if (this.inv) eachNpc(A.pos, 3, n => { if (n.state === 'flee' && (n.__ivT || 0) < A.time) { n.__ivT = A.time + 4; say(n, '❓'); } }); } });

  /* ========== ✈️ KAĞIT UÇAK ========== */
  const plane = c => { const g = new T.Group(), M = new T.MeshStandardMaterial({ color: c || 0xfafafa, roughness: .8, side: T.DoubleSide }); const wing = s => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, .2, s * .14, .015, -.15, 0, -.03, -.15], 3)); geo.computeVertexNormals(); return new T.Mesh(geo, M); }; g.add(wing(1), wing(-1)); const k = new T.BufferGeometry(); k.setAttribute('position', new T.Float32BufferAttribute([0, 0, .2, 0, -.05, -.15, 0, -.03, -.15], 3)); k.computeVertexNormals(); g.add(new T.Mesh(k, M)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  function glide(p, v, loop, c) { const m = plane(c); return launch(m, p, v, { ghost: true, g: 0, r: .08, life: 14, wallK: .3, loop, ph: rnd(0, 6), tick(pr, dt) { const sp = pr.v.length(); if (pr.loop && pr.t < 1.6) { const ax = V3().crossVectors(pr.v, V3(0, 1, 0)).normalize(); pr.v.applyAxisAngle(ax, -dt * 4); } else { pr.v.y -= dt * (sp < 5 ? 6 : 1.6); pr.v.y += Math.sin(pr.t * 2 + pr.ph) * dt * .8; pr.v.multiplyScalar(Math.exp(-dt * .12)); const s = pr.v.clone().setY(0).normalize(); pr.v.x += -s.z * Math.sin(pr.t * .9 + pr.ph) * dt * 1.5; pr.v.z += s.x * Math.sin(pr.t * .9 + pr.ph) * dt * 1.5; }
      tv.copy(pr.m.position).add(pr.v); pr.m.lookAt(tv); pr.m.rotateZ(Math.sin(pr.t * .9 + pr.ph) * .5); },
    onGround(pr) { pr.v.set(0, 0, 0); if (!pr.landed) { pr.landed = true; pr.life = pr.t + 6; } return 'stick'; }, onWall() { return 'stick'; }, onNpc(n) { say(n, '✈️', 1.2); return true; } }); }
  F_PJ('ucak', (p, v) => glide(p, v, false)); F_PJ('ucak2', (p, v) => glide(p, v, true, 0xffd6e8));
  add({ id: 'kagitucak', name: 'Kağıt uçak', icon: '✈️', desc: 'Bas: kağıt uçağı fırlat — rüzgârda sağa sola yatarak uzun süre süzülür. Yükseğe çıkıp at, çok uzağa gider! Sağ tık: taklacı pembe uçak (havada bir tur atar).',
    build() { const p = plane(); p.scale.setScalar(.8); return p; }, arms(ap) { return this.thT > 0 ? throwArm(.4 - this.thT) || aimArm(ap) : aimArm(ap, 10); },
    down() { if (!A.canAct) return; this.thT = .4; const p = hand(V3()), v = aim(V3()).multiplyScalar(9); glide(p, v, false); launchNet('ucak', p, v); hiss(.15, .08, 3000, 1); },
    down2() { if (!A.canAct) return; this.thT = .4; const p = hand(V3()), v = aim(V3()).multiplyScalar(10); glide(p, v, true, 0xffd6e8); launchNet('ucak2', p, v); hiss(.15, .08, 3000, 1); },
    tick(dt) { this.thT = (this.thT || 0) - dt; } });

  /* ========== ⚪ HAMSTER TOPU ========== */
  const hamBall = () => { const g = new T.Group(); const s = new T.Mesh(new T.SphereGeometry(1.05, 28, 20), new T.MeshPhysicalMaterial({ color: 0xdff6ff, roughness: .05, transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide, clearcoat: 1 })); g.add(s); for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(1.05, .02, 6, 48), mat(0x7dd3fc, { transparent: true, opacity: .5 })); r.rotation.set(i === 1 ? PI / 2 : 0, i === 2 ? PI / 2 : 0, 0); g.add(r); } return g; };
  add({ id: 'hamstertopu', name: 'Hamster topu', icon: '⚪', desc: 'İçine girersin: koca şeffaf topla yuvarlanırsın — daha hızlı gidersin, yokuşlarda kayarsın, insanlara hafifçe çarpıp onları sallarsın. Bas: zıpla (top sekerek yükselir).',
    build() { const b = hamBall(); b.scale.setScalar(.12); return b; }, noHeld: true,
    on() { this.b = hamBall(); this.b.position.y = .98; A.scene.add(this.b); A.FXS.spd = 1.5; A.FXS.colR = 1; this.rv = V3(); },
    off() { detach(this.b); this.b = null; A.FXS.spd = 1; A.FXS.colR = 0; },
    down() { if (!A.onGround) return; A.vy = 10; A.onGround = false; beep(200, 500, .15, 'sine', .12); },
    netState() { return 1; }, netAv(R, av) { if (!R.hb) { R.hb = hamBall(); av.holder.add(R.hb); R.hb.position.y = .98; R.lp = av.holder.position.clone(); } const q = av.holder.position; R.hb.rotation.x += (q.z - R.lp.z) / 1.05; R.hb.rotation.z -= (q.x - R.lp.x) / 1.05; R.lp.copy(q); }, netClear(R) { if (R.hb) detach(R.hb); R.hb = null; },
    tick(dt) { if (!this.b) return; const q = A.pos; this.b.position.set(q.x, q.y + .98, q.z); const v = A.vel; this.b.rotation.x += v.z * dt / 1.05; this.b.rotation.z -= v.x * dt / 1.05;
      if (A.onGround && (this.lg === false) && this.vy0 < -6) { A.vy = -this.vy0 * .45; A.onGround = false; beep(160, 320, .1, 'sine', .1); } this.lg = A.onGround; this.vy0 = A.vy;
      eachNpc(q, 1.4, (n, d, nq) => { if ((n.__hbT || 0) < A.time) { n.__hbT = A.time + 1.5; wobble(n, 1.2, .3, 10); say(n, pick(['😵', '😆', '🐹']), 1); beep(300, 200, .08, 'sine', .08); tv.set(q.x - nq.x, 0, q.z - nq.z).normalize(); A.vel.x += tv.x * 3; A.vel.z += tv.z * 3; } }); } });

  /* ========== 👟 AY AYAKKABISI ========== */
  const moonShoe = () => Gp(Bx(.11, .07, .22, 0x9b5de5, 0, .02, .03, 0, 0, 0, GLOSS), Cy(.07, .07, .03, C.wht, 0, -.03, .03, 0, 0, 0, GLOSS), ...[0, 1, 2].map(i => To(.045, .01, C.steel, 0, -.06 - i * .025, .03, PI / 2, 0, 0, MET)), Cy(.07, .07, .025, 0x222222, 0, -.14, .03, 0, 0, 0, MATTE));
  add({ id: 'ayayakkabi', name: 'Ay ayakkabısı', icon: '👟', desc: 'Ayağına takılır: Ay’daki gibi hafif yerçekimi — çok yükseğe zıplar, yavaşça süzülerek inersin, yere değince yaylanırsın. Bas: süper yaylanma.',
    build() { const a = moonShoe(); a.position.x = -.07; const b = moonShoe(); b.position.x = .07; return Gp(a, b); }, noHeld: true,
    on() { feetOn(this, moonShoe); }, off() { feetOff(this); },
    down() { if (!A.onGround || !A.canAct) return; A.vy = 16; A.onGround = false; for (let i = 0; i < 5; i++) beep(200 + i * 80, 400 + i * 80, .1, 'sine', .06, i * .03); const p = A.pos; for (let i = 0; i < 12; i++) A.spawnDust(p.x, p.y, p.z, .3, 1, 0, 0, 0xc9c9c9); },
    tick(dt) { if (!A.onGround) { A.vy += 20 * dt * .72; } if (A.onGround && this.lg === false && this.vy0 < -3) { A.vy = Math.min(9, -this.vy0 * .5); A.onGround = false; beep(180, 360, .12, 'sine', .08); } this.lg = A.onGround; this.vy0 = A.vy;
      if (this.feet) for (const f of this.feet) { const s = A.onGround ? .8 : 1.15; f.scale.y = lerp(f.scale.y, s, 1 - Math.exp(-dt * 12)); } } });

  /* ========== 🪔 SİHİRLİ LAMBA ========== */
  const genieM = () => { const g = new T.Group(), B = mat(0x4cc9f0, { roughness: .3, transparent: true, opacity: .85, emissive: 0x1b6ca8, emissiveIntensity: .6 }); g.add(Sp(.32, B, 0, .9, 0, 1, 1.1, .8), Sp(.22, B, 0, 1.4, 0), Sp(.24, mat(0xffffff, { roughness: .8 }), 0, 1.58, 0, 1, .55, 1), Sp(.04, C.red, 0, 1.6, .2), Sp(.035, C.blk, .08, 1.43, .19), Sp(.035, C.blk, -.08, 1.43, .19), To(.06, .015, C.blk, 0, 1.33, .18, 0, 0, PI, MATTE, PI));
    for (let i = 0; i < 5; i++) g.add(Sp(.24 - i * .04, B, Math.sin(i) * .1, .55 - i * .16, -i * .04, 1, .8, 1)); for (const s of [-1, 1]) { const a = Cy(.06, .05, .5, B, s * .34, 1.05, 0, 0, 0, s * .9); g.add(a); g.add(To(.05, .012, C.gold, s * .52, .86, 0, PI / 2, 0, 0, MET)); } return g; };
  const WISH = ['🌠', '💨', '🪙', '🎈', '🌈'];
  add({ id: 'lamba', name: 'Sihirli lamba', icon: '🪔', desc: 'Bas: lambayı ov — dumandan bir dilek çıkar (kayan yıldızlar, rüzgâr hızı, para yağmuru, havaya yükselme, gökkuşağı). Sağ tık: lamba cinini çağır / gönder — yanında süzülür, konuşur.',
    build() { const B = mat(C.gold, MET); return Gp(lathe([[0, 0], [.06, 0], [.1, .04], [.09, .08], [.04, .1], [.03, .13], [0, .14]], B), Cy(.01, .025, .16, B, 0, .07, .12, -1.1, 0, 0), To(.035, .01, B, 0, .07, -.1, 0, PI / 2, 0), Sp(.015, C.red, 0, .145, 0)); },
    arms() { return this.rub > 0 ? { R: [-1.15 + Math.sin(A.time * 25) * .15, .35, -1.35], k: 20 } : AR.chest; },
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 2.5; this.rub = .7; for (let i = 0; i < 6; i++) hiss(.08, .08, 2500, 2, i * .1); setTimeout(() => this.wish(), 700); },
    wish() { const k = Math.floor(Math.random() * WISH.length), p = A.pos.clone(), h = hand(V3()); for (let i = 0; i < 20; i++) A.spawnDust(h.x, h.y + .2, h.z, .3, 2, 0, 0, 0x7ec8e3); for (let i = 0; i < 4; i++) beep(800 + i * 250, 1600 + i * 250, .4, 'sine', .05, i * .08); msg('🪔 ' + tr('Dileğin') + ': ' + WISH[k], 1.6);
      if (k === 0) for (let i = 0; i < 12; i++) setTimeout(() => { const s = V3(p.x + rnd(-30, 30), p.y + rnd(25, 40), p.z + rnd(-30, 30)); for (let j = 0; j < 10; j++) bit(s.x - j * .6, s.y - j * .3, s.z, -14, -7, 0, { c: 0xfff6c8, s: .12 - j * .01, g: 0, glow: 3, life: 1.4 }); }, i * 220);
      else if (k === 1) { A.FXS.spd = 2.2; msg('💨 ' + tr('Rüzgâr hızı! (8 sn)'), 1.4); clearTimeout(this.sT); this.sT = setTimeout(() => { if (A.FXS.spd === 2.2) A.FXS.spd = 1; }, 8000); }
      else if (k === 2) { for (let i = 0; i < 40; i++) setTimeout(() => { const c = new T.Mesh(new T.CylinderGeometry(.08, .08, .015, 14), mat(C.gold, MET)); c.position.set(p.x + rnd(-4, 4), p.y + rnd(6, 9), p.z + rnd(-4, 4)); launch(c, c.position.clone(), V3(0, -1, 0), { ghost: true, g: 10, r: .05, life: 5, spin: 10, spinAx: V3(1, 0, 0), onGround(pr) { if (Math.random() < .3) beep(rnd(1800, 2400), 0, .08, 'sine', .03); return 'stick'; } }); }, i * 40); }
      else if (k === 3) { A.vy = 12; A.onGround = false; this.lift = 2.5; }
      else { const c = p.clone().addScaledVector(fwd(V3()), 10); RAIN.slice(0, 6).forEach((col, i) => { const arc = new T.Mesh(new T.TorusGeometry(8 - i * .35, .17, 6, 48, PI), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, depthWrite: false })); arc.position.copy(c); arc.position.y = A.groundAt(c.x, c.z, c.y + 2); arc.rotation.y = Math.atan2(fwd(V3()).x, fwd(V3()).z) + PI / 2; A.scene.add(arc); setTimeout(() => A.scene.remove(arc), 9000); }); } netEv('fx', h.x, h.y + .3, h.z, 0x7ec8e3, 20); },
    down2() { if (this.gn) { const q = this.gn.position; for (let i = 0; i < 20; i++) A.spawnDust(q.x, q.y + .8, q.z, .4, 1.5, 0, 0, 0x7ec8e3); detach(this.gn); this.gn = null; beep(900, 300, .4, 'sine', .06); return; } this.gn = genieM(); this.gn.scale.setScalar(.01); A.scene.add(this.gn); this.gn.position.copy(hand(V3())); beep(300, 1200, .6, 'sine', .08); msg('🧞 ' + tr('Dile benden ne dilersen!'), 1.5); },
    off() { if (this.gn) { detach(this.gn); this.gn = null; } },
    netState() { return this.gn ? 1 : null; }, netAv(R, av, xs) { if (xs && !R.gn) { R.gn = genieM(); R.gn.scale.setScalar(.7); av.holder.add(R.gn); R.gn.position.set(1, .2, -.4); } if (R.gn) { R.gn.visible = !!xs; R.gn.position.y = .2 + Math.sin(A.time * 2) * .15; } }, netClear(R) { if (R.gn) detach(R.gn); R.gn = null; },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.rub = (this.rub || 0) - dt; if (this.lift > 0) { this.lift -= dt; A.vy = Math.max(A.vy, 1.5); A.vy += 20 * dt * .9; }
      const g = this.gn; if (g) { const f = fwd(V3()), side = V3(f.z, 0, -f.x), tgt = A.pos.clone().addScaledVector(side, -1.1).addScaledVector(f, -.4); tgt.y += .3 + Math.sin(A.time * 2) * .15; g.position.lerp(tgt, 1 - Math.exp(-dt * 4)); g.lookAt(A.camera.position.x, g.position.y, A.camera.position.z); if (g.scale.x < .7) g.scale.setScalar(Math.min(.7, g.scale.x + dt * 1.5)); if (Math.random() < dt * 6) { const q = g.position; bit(q.x, q.y + .2, q.z, rnd(-.2, .2), -.4, rnd(-.2, .2), { c: 0x7ec8e3, s: .05, g: 0, life: .7, glow: 1.5 }); }
        this.gT = (this.gT || 6) - dt; if (this.gT <= 0) { this.gT = rnd(7, 12); bubble(g, pick(['✨', '🙂', '🪔', '💫', '😄']), 1.6, 1.9, .5); } } } });

  /* ========== 🎁 HEDİYE KUTUSU ========== */
  const giftM = (c = pick(RAIN)) => { const g = new T.Group(), rib = mat(C.yel, GLOSS); const box = Bx(.5, .4, .5, c, 0, .2, 0, 0, 0, 0, GLOSS); const lid = Gp(Bx(.54, .1, .54, c, 0, 0, 0, 0, 0, 0, GLOSS), Bx(.55, .105, .08, rib, 0, 0, 0), Bx(.08, .105, .55, rib, 0, 0, 0), To(.08, .025, rib, .05, .1, 0, 0, 0, .5), To(.08, .025, rib, -.05, .1, 0, 0, 0, -.5)); lid.position.y = .45; g.add(box, Bx(.51, .405, .08, rib, 0, .2, 0), Bx(.08, .405, .51, rib, 0, .2, 0), lid); g.userData.lid = lid; return g; };
  const SURP = ['🧸', '🎈', '🎆', '🐶', '🌟', '🍭'];
  function surprise(p, k) { const q = p.clone(); q.y += .5;
    if (k === 0) { const b = new T.Group(), F = mat(0xb5835a, { roughness: .9 }); b.add(Sp(.18, F, 0, .2, 0, 1, 1.1, .9), Sp(.13, F, 0, .48, 0), Sp(.05, F, .1, .58, 0), Sp(.05, F, -.1, .58, 0), Sp(.05, 0xe8c9a5, 0, .46, .11, 1, .8, .6), Sp(.018, C.blk, .045, .52, .11), Sp(.018, C.blk, -.045, .52, .11), Sp(.06, F, .16, .22, .06), Sp(.06, F, -.16, .22, .06), Sp(.07, F, .08, .03, .08), Sp(.07, F, -.08, .03, .08)); b.position.copy(p); b.rotation.y = rnd(0, TAU); addProp(b, 'oyuncak', { max: 10, life: 120 }); }
    else if (k === 1) { for (let i = 0; i < 6; i++) { const bl = Gp(Sp(.15, pick(RAIN), 0, 0, 0, 1, 1.2, 1, GLOSS), Cy(.003, .003, .8, 0xffffff, 0, -.55, 0, 0, 0, 0, MATTE)); bl.position.copy(q); A.scene.add(bl); let t = 0; const v = V3(rnd(-.4, .4), rnd(1.5, 2.5), rnd(-.4, .4)); const tk = dt => { t += dt; bl.position.addScaledVector(v, dt); bl.rotation.z = Math.sin(t * 2) * .2; if (t > 12) { A.scene.remove(bl); const j = GLOBAL.indexOf(tk); if (j >= 0) GLOBAL.splice(j, 1); } }; GLOBAL.push(tk); } }
    else if (k === 2) { for (let j = 0; j < 3; j++) setTimeout(() => { const c = q.clone(); c.y += 6 + j; const col = pick(RAIN); for (let i = 0; i < 40; i++) { const d = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(4, 7)); bit(c.x, c.y, c.z, d.x, d.y, d.z, { c: col, s: .06, g: 3, drag: 1.5, glow: 3, life: 1.3 }); } beep(120, 60, .4, 'sine', .2); hiss(.4, .2, 3000, .5); }, j * 350); }
    else if (k === 3) { const d = new T.Group(), F = mat(0xe8d5b5, { roughness: 1 }); d.add(Sp(.16, F, 0, .18, 0, 1, .9, 1.4), Sp(.12, F, 0, .32, .2), Sp(.05, 0x6b4423, .1, .35, .18, .5, 1.3, 1), Sp(.05, 0x6b4423, -.1, .35, .18, .5, 1.3, 1), Sp(.02, C.blk, 0, .32, .32), Sp(.05, F, .08, .05, .12), Sp(.05, F, -.08, .05, .12), Sp(.05, F, .08, .05, -.12), Sp(.05, F, -.08, .05, -.12)); d.position.copy(p); addProp(d, 'oyuncak', { max: 10, life: 120 }); }
    else if (k === 4) { for (let i = 0; i < 30; i++) bit(q.x, q.y, q.z, rnd(-2, 2), rnd(2, 6), rnd(-2, 2), { c: 0xfff275, s: .05, g: 4, glow: 3, life: 1.5 }); A.hp = A.hp + 25; worldText(q.clone().setY(q.y + 1), '❤️ +25', 1.2, .5, '#ff6b7a'); }
    else { for (let i = 0; i < 12; i++) { const l = Gp(Cy(.006, .006, .2, C.wht, 0, -.1, 0, 0, 0, 0, MATTE), Cy(.06, .06, .02, pick(RAIN), 0, .02, 0, PI / 2, 0, 0, GLOSS)); l.position.copy(q); launch(l, q.clone(), V3(rnd(-3, 3), rnd(3, 6), rnd(-3, 3)), { ghost: true, g: 14, r: .05, life: 15, spin: 6, onGround() { return 'stick'; } }); } }
    worldText(q.clone().setY(q.y + .6), SURP[k], 1.4, .8); }
  MK.hediye = d => { const p = a2v(d.p), m = giftM(d.c); m.position.copy(p); m.rotation.y = d.ry || 0; return addProp(m, 'hediye', { max: 6, obs: { x: p.x, z: p.z, r: .35, h: p.y + .5, top: p.y + .5, stand: true, pass: false } }); };
  MK.hediye.up = (pr, o) => { if (o.open != null) { openGift(pr, o.open, true); } };
  function openGift(pr, k, remote) { if (pr.opened) return; pr.opened = true; const lid = pr.m.userData.lid; let t = 0; const v = V3(rnd(-1, 1), 6, rnd(-1, 1)); const tk = dt => { t += dt; v.y -= 14 * dt; lid.position.addScaledVector(v, dt); lid.rotation.x += dt * 6; if (t > 1.4) { const j = GLOBAL.indexOf(tk); if (j >= 0) GLOBAL.splice(j, 1); removeProp(pr); } }; GLOBAL.push(tk);
    const p = pr.m.position.clone(); burst(p.x, p.y + .5, p.z, 40, { c: pick(RAIN), s: .04, geo: 'b', g: 3, drag: 1.5, life: 2.5, sp: 4, up: 5, spin: 8 }); for (let i = 0; i < 5; i++) beep(523 * Math.pow(1.19, i), 0, .25, 'triangle', .07, i * .07); setTimeout(() => surprise(p, k), 250); if (!remote) netUp(pr, { open: k }); }
  add({ id: 'hediye', name: 'Hediye kutusu', icon: '🎁', desc: 'Bas: önüne kurdeleli hediye koy; hediyenin yanındayken bas: aç! İçinden sürpriz çıkar (oyuncak ayı, uçan balonlar, havai fişek, oyuncak köpek, can yıldızı, lolipop yağmuru). Sağ tık: en yakın insana hediye ver.',
    build() { const g = giftM(C.red); g.scale.setScalar(.45); return g; }, arms() { return AR.chest; },
    down() { if (!A.canAct) return; const pr = nearest(PROPS.filter(o => o.kind === 'hediye' && !o.opened), A.pos, 2); if (pr) { openGift(pr, Math.floor(Math.random() * SURP.length)); return; } const p = frontGround(1.5); netSpawn('hediye', { p: v2a(p), c: pick(RAIN), ry: rnd(0, TAU) }); beep(700, 900, .1, 'sine', .05); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; let bn = null, bd = 5; eachNpc(A.pos, 5, (n, d) => { if (d < bd) { bd = d; bn = n; } }); if (!bn) { msg('🎁 ' + tr('Yakında kimse yok'), .8); return; } this.cd = 1.5; const g = giftM(); g.scale.setScalar(.45); const s = hand(V3()); launch(g, s, V3().subVectors(bn.holder.position, s).setY(0).multiplyScalar(1.2).setY(4), { ghost: true, g: 12, r: .1, life: 1.2, onNpc(n) { return true; } });
      setTimeout(() => { say(bn, pick(['🥰', '😍', '🤗']), 2.5); hop(bn, 3); const q = bn.holder.position; for (let i = 0; i < 12; i++) bit(q.x, q.y + 2, q.z, rnd(-1, 1), rnd(1, 2), rnd(-1, 1), { c: 0xff6b9e, s: .06, g: 0, glow: 2, life: 1.2 }); }, 700); beep(600, 900, .2, 'sine', .06); },
    tick(dt) { this.cd = (this.cd || 0) - dt; } });

  /* ========== 🔴 LAZER İŞARETÇİ ========== */
  const dotM = () => { const g = new T.Group(); const d = new T.Mesh(new T.CircleGeometry(.06, 16), new T.MeshBasicMaterial({ color: 0xff2020, toneMapped: false, transparent: true, depthWrite: false })); d.material.color.multiplyScalar(3); g.add(d); const h = new T.Mesh(new T.CircleGeometry(.16, 16), new T.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: .35, depthWrite: false, toneMapped: false })); g.add(h); return g; };
  add({ id: 'lazer', name: 'Lazer işaretçi', icon: '🔴', desc: 'Bas: lazeri aç/kapat — kırmızı nokta baktığın yerde parlar; kediler ve köpekler noktayı kovalar! Sağ tık: otomatik mod — nokta etrafında daireler çizer.',
    build() { const g = Gp(Cy(.012, .012, .14, C.dark, 0, 0, 0, PI / 2, 0, 0, MET), Cy(.013, .013, .02, C.steel, 0, 0, .07, PI / 2, 0, 0, MET), Bx(.008, .004, .015, C.red, 0, .012, -.02, 0, 0, 0, GLOSS)); return g; },
    arms(ap) { return aimArm(ap); },
    down() { this.on = !this.on; this.auto = false; beep(this.on ? 1500 : 900, 0, .05, 'square', .04); if (!this.on) this.stop(); },
    down2() { this.on = true; this.auto = !this.auto; msg('🔴 ' + (this.auto ? tr('Otomatik daireler') : tr('Elle')), .8); },
    stop() { if (this.dot) { detach(this.dot); this.dot = null; } if (this.beam) { detach(this.beam); this.beam = null; } for (const p of (A.PETS || [])) if (p.__lz) { p.goto = null; p.__lz = false; } },
    off() { this.on = false; this.stop(); },
    netState() { return this.on && this.dot ? [Math.round(this.dot.position.x * 10) / 10, Math.round(this.dot.position.y * 10) / 10, Math.round(this.dot.position.z * 10) / 10] : null; },
    netAv(R, av, xs) { if (!xs) { if (R.dot) R.dot.visible = false; return; } if (!R.dot) { R.dot = dotM(); A.scene.add(R.dot); } R.dot.visible = true; R.dot.position.lerp(V3(xs[0], xs[1] + .03, xs[2]), .5); R.dot.rotation.x = -PI / 2; }, netClear(R) { if (R.dot) detach(R.dot); R.dot = null; },
    tick(dt) { if (!this.on) return; let p; if (this.auto) { this.a = (this.a || 0) + dt * 1.6; p = A.pos.clone().add(V3(Math.cos(this.a) * 3.5, 0, Math.sin(this.a * 1.3) * 3.5)); p.y = A.groundAt(p.x, p.z, A.pos.y + 2); this.n = V3(0, 1, 0); } else { const h = aimHit(60); p = h.p; this.n = h.nrm || V3(0, 1, 0); }
      if (!this.dot) { this.dot = dotM(); A.scene.add(this.dot); this.beam = new T.Mesh(new T.CylinderGeometry(.004, .004, 1, 4, 1, true).translate(0, .5, 0), new T.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: .25, depthWrite: false })); A.scene.add(this.beam); }
      this.dot.position.copy(p).addScaledVector(this.n, .02); this.dot.lookAt(tv.copy(this.dot.position).add(this.n)); this.dot.children[1].scale.setScalar(1 + Math.sin(A.time * 20) * .2); const s = hand(V3()); H.kSet ? H.kSet(this.beam, s, p) : 0;
      for (const pt of (A.PETS || [])) { if (!pt.holder || !pt.holder.visible) continue; const d = pt.holder.position.distanceTo(p); if (d < 30) { pt.__lz = true; pt.goto = { x: p.x, z: p.z, spd: pt.kind === 'cat' ? 9 : 7.5 }; if (d < .8 && Math.random() < dt * 2) { pt.vy = 4; pt.happy = 3; bubble(pt.holder, pick(['🐾', '😼', '❤️']), 1, 1.1, .4); } } else if (pt.__lz) { pt.goto = null; pt.__lz = false; } } } });

  /* ========== 🥣 MAMA KABI ========== */
  const bowlM = () => { const g = new T.Group(); g.add(lathe([[0, 0], [.18, 0], [.22, .1], [.2, .11], [.16, .02], [0, .02]], mat(C.red, GLOSS))); const food = Sp(.16, 0x8b5a2b, 0, .06, 0, 1, .35, 1, { roughness: 1 }); g.add(food); for (let i = 0; i < 10; i++) g.add(Sp(.025, pick([0x8b5a2b, 0xa0522d, 0x6b4423]), rnd(-.1, .1), .1, rnd(-.1, .1))); g.userData.food = food; return g; };
  MK.mama = d => { const p = a2v(d.p), m = bowlM(); m.position.copy(p); return addProp(m, 'mama', { max: 4, life: 120, food: 1,
    tick(q, dt) { const P = q.m.position; for (const pt of (A.PETS || [])) { if (!pt.holder || !pt.holder.visible) continue; const d = pt.holder.position.distanceTo(P); if (d < 40 && q.food > 0) { if (d > .7) { pt.goto = { x: P.x, z: P.z, spd: 6 }; pt.__mm = q; } else { pt.goto = null; q.food -= dt * .05; pt.happy = 4; if (Math.random() < dt * 1.5) { bubble(pt.holder, pick(['😋', '🍖', '❤️']), 1, 1.1, .4); beep(rnd(500, 700), 300, .05, 'square', .03); } } } } q.m.userData.food.scale.set(Math.max(.05, q.food), .35 * Math.max(.05, q.food), Math.max(.05, q.food));
      if (q.food <= 0 && !q.done) { q.done = true; for (const pt of (A.PETS || [])) if (pt.__mm === q) { pt.goto = null; pt.__mm = null; if (pt.kind === 'dog') pt.follow = 6; } } } }); };
  add({ id: 'mama', name: 'Mama kabı', icon: '🥣', desc: 'Bas: önüne mama kabı koy — 40 m içindeki kediler ve köpekler koşup gelir, afiyetle yer, mutlu olur. Sağ tık: mama paketini salla — hepsi sana koşar.',
    build() { const g = bowlM(); g.scale.setScalar(.6); return g; }, arms() { return AR.low; },
    down() { if (!A.canAct) return; const p = frontGround(1.3); netSpawn('mama', { p: v2a(p) }); for (let i = 0; i < 6; i++) hiss(.04, .15, 3000, 2, i * .05); },
    down2() { if ((this.cd || 0) > 0) return; this.cd = 1; for (let i = 0; i < 8; i++) hiss(.05, .2, 2500, 1.5, i * .07); let n = 0; for (const pt of (A.PETS || [])) { if (!pt.holder || !pt.holder.visible || pt.holder.position.distanceTo(A.pos) > 60) continue; pt.goto = { x: A.pos.x + rnd(-1, 1), z: A.pos.z + rnd(-1, 1), spd: 8 }; pt.__bag = A.time + 6; n++; } msg('🥣 ' + (n ? tr('Patiler geliyor!') + ' 🐾×' + n : tr('Yakında evcil hayvan yok')), 1.2); },
    tick(dt) { this.cd = (this.cd || 0) - dt; for (const pt of (A.PETS || [])) if (pt.__bag) { if (A.time > pt.__bag || pt.holder.position.distanceTo(A.pos) < 1.3) { pt.__bag = 0; pt.goto = null; pt.happy = 4; pt.vy = 3.5; if (pt.kind === 'dog') pt.follow = 8; } else pt.goto = { x: A.pos.x, z: A.pos.z, spd: 8 }; } } });

  /* ========== 🗿 HEYKEL YAPICI ========== */
  const JN = r => [r.hips, r.torso, r.neck, r.look, r.head, r.armL.sh, r.armL.el, r.armR.sh, r.armR.el, r.legL.hip, r.legL.kn, r.legR.hip, r.legR.kn];
  const STONE = (() => { let m; return () => m || (m = new T.MeshStandardMaterial({ color: 0xb9b2a5, roughness: .95, map: canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#b9b2a5'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = 'rgba(' + (Math.random() < .5 ? '80,75,70' : '230,225,215') + ',' + Math.random() * .35 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }) })); })();
  MK.heykel = d => { const p = a2v(d.p); let r; try { r = G.createStickman(0xb9b2a5, 0xb9b2a5); } catch (e) { return null; } const g = new T.Group(); g.add(r.stick); r.stick.traverse(o => { if (o.isMesh) { o.material = STONE(); o.castShadow = true; } }); const J = JN(r); const a = d.j || []; J.forEach((o, i) => { if (a.length >= i * 3 + 3) o.rotation.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); });
    g.add(Cy(.45, .5, .3, STONE(), 0, -.15, 0)); r.stick.position.y = 0; g.position.copy(p); g.position.y += .3; g.rotation.y = d.ry || 0; g.scale.setScalar(.01);
    return addProp(g, 'heykel', { max: 6, obs: { x: p.x, z: p.z, r: .45, h: p.y + 2.2, top: p.y + .3, stand: false, pass: false }, tick(q, dt) { if (q.m.scale.x < 1) { q.m.scale.setScalar(Math.min(1, q.m.scale.x + dt * 1.6)); if (Math.random() < dt * 20) { const c = q.m.position; A.spawnDust(c.x + rnd(-.4, .4), c.y + rnd(0, 2), c.z + rnd(-.4, .4), .2, .6, 0, 0, 0xb9b2a5); } } } }); };
  add({ id: 'heykel', name: 'Heykel yapıcı', icon: '🗿', desc: 'Bas: tam o anki duruşunun taştan heykeli karşında yükselir (zıplarken, koşarken, yumruk atarken dene!). En çok 6 heykel, arkadaşların da görür. Sağ tık: en yakın heykeli kaldır.',
    build() { return Gp(Cy(.03, .03, .2, C.wood, 0, 0, 0, 0, 0, 0, MATTE), Co(.05, .1, C.steel, 0, .14, 0, 0, 0, 0, MET)); }, arms() { return this.act ? swingArm(this.act.t, this.act.dur) || AR.sword : AR.low; },
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 1; const r = A.playerRig; if (!r) return; const j = []; for (const o of JN(r)) j.push(+o.rotation.x.toFixed(2), +o.rotation.y.toFixed(2), +o.rotation.z.toFixed(2));
      const f = fwd(V3()), p = A.pos.clone().addScaledVector(f, 2.4); p.y = A.groundAt(p.x, p.z, A.pos.y + 2); netSpawn('heykel', { p: v2a(p), ry: (A.facing ?? Math.atan2(f.x, f.z)), j }); for (let i = 0; i < 6; i++) beep(rnd(1200, 1800), 800, .05, 'square', .04, i * .1); msg('🗿 ' + tr('Heykelin yükseliyor!'), 1.2); },
    down2() { const pr = nearest(mine('heykel'), A.pos, 8); if (pr) { const c = pr.m.position; burst(c.x, c.y + 1, c.z, 30, { c: 0xb9b2a5, s: .08, geo: 'b', g: 14, life: 1.4, sp: 3, up: 4, floor: true }); removeProp(pr); beep(200, 80, .3, 'square', .1); } },
    tick(dt) { this.cd = (this.cd || 0) - dt; } });

  /* ========== ☁️ BULUT KAVANOZU ========== */
  const cloudM = () => { const g = new T.Group(), M = new T.MeshStandardMaterial({ color: 0xc8d0da, roughness: 1, transparent: true, opacity: .92 }); for (let i = 0; i < 9; i++) { const s = new T.Mesh(new T.SphereGeometry(rnd(.5, .85), 12, 10), M); s.position.set(rnd(-1.1, 1.1), rnd(-.15, .25), rnd(-.6, .6)); s.scale.y = .7; g.add(s); } return g; };
  MK.bulut = d => { const p = a2v(d.p), m = cloudM(); m.position.copy(p); m.scale.setScalar(.05);
    return addProp(m, 'bulut', { max: 3, life: d.life || 40, tick(q, dt) { const s = q.m.scale.x; if (q.t < 1) q.m.scale.setScalar(Math.min(1, s + dt * 2)); if (q.t > (q.life - 1.5)) q.m.scale.setScalar(Math.max(.05, s - dt)); q.m.position.x += Math.sin(q.t * .5) * dt * .3; const c = q.m.position, g = A.groundAt(c.x, c.z, c.y);
      q.rT = (q.rT || 0) - dt; if (q.rT <= 0) { q.rT = .03; for (let i = 0; i < 2; i++) bit(c.x + rnd(-1.3, 1.3), c.y - .3, c.z + rnd(-.7, .7), 0, -9, 0, { c: 0x9fd3ff, s: .02, sx: .6, g: 6, life: 1.2, floor: true }); }
      q.fT = (q.fT || 0) - dt; if (q.fT <= 0) { q.fT = 1.2; if (!q.owner && Math.random() < .5) flowers(V3(c.x + rnd(-1, 1), g, c.z + rnd(-1, 1)), 1); for (const pr of PROPS) if (pr.kind === 'fire' && pr.lit && Math.hypot(pr.m.position.x - c.x, pr.m.position.z - c.z) < 2) fireOut(pr, 'water'); eachNpc(V3(c.x, g, c.z), 1.8, n => { if ((n.__wetT || 0) < A.time) { n.__wetT = A.time + 4; say(n, '☔', 1.4); flee(n, 1.5); } }); }
      q.sT = (q.sT || 0) - dt; if (q.sT <= 0 && c.distanceTo(A.camera.position) < 25) { q.sT = .5; hiss(.6, .025 * (1 - c.distanceTo(A.camera.position) / 25), 4500, .5); } } }); };
  function thunder(c) { const L = getLight('gok'); if (L) { L.color.setHex(0xdfe8ff); L.distance = 60; L.intensity = 40; L.position.set(c.x, c.y + 2, c.z); setTimeout(() => { L.intensity = 0; freeLight('gok'); }, 120); }
    const pts = [c.clone()]; let q = c.clone(); const g = A.groundAt(c.x, c.z, c.y); while (q.y > g + .3) { q = q.clone().add(V3(rnd(-.5, .5), -rnd(.5, 1.1), rnd(-.5, .5))); if (q.y < g) q.y = g; pts.push(q); } const bolt = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 2, .04, 4), new T.MeshBasicMaterial({ color: 0xeef4ff, toneMapped: false })); bolt.material.color.multiplyScalar(3); A.scene.add(bolt); setTimeout(() => { A.scene.remove(bolt); bolt.geometry.dispose(); }, 160);
    setTimeout(() => { beep(70, 40, 1.4, 'sawtooth', .18); hiss(1.6, .3, 300, .4); }, 250); A.shake = Math.max(A.shake || 0, .08); eachNpc(V3(c.x, g, c.z), 10, n => { say(n, '😨', 1.4); hop(n, 3); }); }
  NEVH.gk = a => thunder(V3(a[0], a[1], a[2]));
  add({ id: 'bulut', name: 'Bulut kavanozu', icon: '☁️', desc: 'Bas: kavanozu aç — baktığın yerin üstünde küçük bir yağmur bulutu belirir (40 sn): altında çiçekler biter, ateşler söner, insanlar ıslanmamak için kaçar. Sağ tık: en yakın bulutundan gök gürültüsü ve şimşek (kimseye zarar vermez).',
    build() { const g = Gp(Cy(.08, .08, .18, mat(0xe8f4ff, { transparent: true, opacity: .4, roughness: .05 }), 0, 0, 0), Cy(.085, .085, .04, C.blu, 0, .11, 0, 0, 0, 0, GLOSS)); const c = cloudM(); c.scale.setScalar(.05); g.add(c); return g; }, arms() { return AR.chest; },
    down() { if (!A.canAct) return; const h = aimHit(30); const p = h.p.clone(); p.y = A.groundAt(p.x, p.z, p.y + 1) + 4.5; netSpawn('bulut', { p: v2a(p) }); hiss(.6, .15, 1500, .5); beep(300, 600, .3, 'sine', .05); },
    down2() { if ((this.cd || 0) > 0) return; const pr = nearest(PROPS.filter(o => o.kind === 'bulut'), A.pos, 60); if (!pr) { msg('☁️ ' + tr('Önce bir bulut çıkar'), 1); return; } this.cd = 1.5; const c = pr.m.position.clone(); thunder(c); netEv('gk', c.x, c.y, c.z); },
    tick(dt) { this.cd = (this.cd || 0) - dt; } });

  /* ========== 🌋 MİNİ YANARDAĞ DENEYİ ========== */
  const volcM = () => { const g = new T.Group(); g.add(lathe([[0, 0], [.6, 0], [.45, .25], [.22, .6], [.14, .7], [.12, .62], [0, .62]], mat(0x8d6e63, { roughness: .95 }), 24)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.add(Sp(.08, 0x3fa34d, Math.cos(a) * .55, .03, Math.sin(a) * .55, 1, .5, 1)); } const lava = Cy(.12, .12, .02, mat(0xff5a1f, glow(0xff3d00, 2)), 0, .66, 0); g.add(lava); g.userData.lava = lava; return g; };
  MK.yanardag = d => { const p = a2v(d.p), m = volcM(); m.position.copy(p); m.scale.setScalar(1.6); return addProp(m, 'yanardag', { max: 2, obs: { x: p.x, z: p.z, r: .8, h: p.y + 1.1, top: p.y + 1.1, stand: true, pass: false }, er: 0,
    tick(q, dt) { const lv = q.m.userData.lava; lv.material.emissiveIntensity = 1.5 + Math.sin(A.time * 3) * .5; if (q.er > 0) { q.er -= dt; const c = q.m.position, top = c.y + 1.15; for (let i = 0; i < 4; i++) bit(c.x, top, c.z, rnd(-1.6, 1.6), rnd(5, 9), rnd(-1.6, 1.6), { c: pick([0xff5a1f, 0xff8c1a, 0xffd166, 0xffffff]), s: rnd(.05, .1), g: 12, life: 1.6, glow: pick([0, 2]), floor: true }); if (Math.random() < .4) A.spawnDust(c.x, top + .3, c.z, .5, 3, 0, 0, 0xe0e0e0); q.sT = (q.sT || 0) - dt; if (q.sT <= 0) { q.sT = .25; hiss(.3, .12, 700, .5); } } else if (Math.random() < dt * 2) { const c = q.m.position; bit(c.x, c.y + 1.15, c.z, rnd(-.2, .2), 1, rnd(-.2, .2), { c: 0xffffff, s: .05, g: 0, life: 1 }); } } }); };
  MK.yanardag.up = (pr, o) => { if (o.er) { pr.er = 6; beep(60, 40, 1, 'sawtooth', .15); } };
  add({ id: 'yanardag', name: 'Mini yanardağ deneyi', icon: '🌋', desc: 'Bas: önüne karton bir yanardağ maketi koy. Maketin yanında bas: sirke + karbonat dök — köpüklü renkli “lav” fışkırır (6 sn)! İnsanlar seyretmeye gelir. Sağ tık: maketleri kaldır.',
    build() { const g = volcM(); g.scale.setScalar(.25); return g; }, arms() { return AR.chest; },
    down() { if (!A.canAct) return; const pr = nearest(mine('yanardag'), A.pos, 3); if (pr) { pr.er = 6; netUp(pr, { er: 1 }); beep(60, 40, 1, 'sawtooth', .15); hiss(.8, .25, 900, .4); gather(pr.m.position, 20, pick(['😮', '🌋', '🤩'])); msg('🌋 ' + tr('Püskürüyor!'), 1); return; } const p = frontGround(2); netSpawn('yanardag', { p: v2a(p) }); },
    down2() { for (const p of mine('yanardag')) removeProp(p); } });

  /* ========== 🍿 PATLAMIŞ MISIR MAKİNESİ ========== */
  const popM = () => { const g = new T.Group(), R = mat(C.red, GLOSS), Y = mat(C.yel, GLOSS); g.add(Bx(.7, .5, .5, R, 0, .55, 0), Bx(.72, .04, .52, Y, 0, .8, 0), Bx(.66, .55, .46, mat(0xffffff, { transparent: true, opacity: .25, roughness: .05 }), 0, 1.1, 0), Bx(.72, .1, .52, R, 0, 1.42, 0), Co(.42, .25, R, 0, 1.6, 0, 0, PI / 4, 0, null, 4), Sp(.06, Y, 0, 1.76, 0));
    for (const s of [-1, 1]) g.add(Cy(.03, .03, .3, C.steel, s * .3, .15, 0, 0, 0, 0, MET), Cy(.12, .12, .05, C.dark, s * .38, .12, .22, 0, 0, PI / 2, MATTE)); const pile = Sp(.26, 0xfff3c4, 0, .85, 0, 1.2, .35, 1, { roughness: 1 }); g.add(pile); g.userData.pile = pile; const kettle = Cy(.08, .06, .1, C.steel, .1, 1.28, 0, 0, 0, 0, MET); g.add(kettle); g.userData.k = kettle; return g; };
  MK.misir = d => { const p = a2v(d.p), m = popM(); m.position.copy(p); m.rotation.y = d.ry || 0; return addProp(m, 'misir', { max: 2, obs: { x: p.x, z: p.z, r: .5, h: p.y + 1.8, top: p.y + 1.8, stand: true, pass: false },
    tick(q, dt) { const c = q.m.position, k = q.m.userData.k; k.rotation.z = Math.sin(A.time * 8) * .3; q.pT = (q.pT || 0) - dt; if (q.pT <= 0) { q.pT = rnd(.03, .12); const w = V3(.1, 1.28, 0).applyAxisAngle(V3(0, 1, 0), q.m.rotation.y).add(c); bit(w.x, w.y, w.z, rnd(-1, 1), rnd(1, 2.5), rnd(-1, 1), { c: 0xfff6d5, s: .025, geo: 'b', g: 9, life: .5 }); if (c.distanceTo(A.camera.position) < 12 && Math.random() < .5) beep(rnd(1500, 2500), 800, .02, 'square', .025); }
      q.gT = (q.gT || 0) - dt; if (q.gT <= 0) { q.gT = 5; gather(c, 16, '🍿'); } q.m.userData.pile.scale.y = .35 + Math.sin(A.time * .3) * .03; } }); };
  add({ id: 'patlamis', name: 'Patlamış mısır makinesi', icon: '🍿', desc: 'Bas: önüne patlamış mısır arabası kur — mısırlar çıt çıt patlar, kokusuna insanlar gelir. Makinenin yanında bas: bir avuç ye (can +5). Sağ tık: makineyi kaldır.',
    build() { const g = popM(); g.scale.setScalar(.18); return g; }, arms() { return AR.chest; },
    down() { if (!A.canAct) return; const pr = nearest(PROPS.filter(o => o.kind === 'misir'), A.pos, 2.2); if (pr) { if ((this.cd || 0) > 0) return; this.cd = .5; A.hp = A.hp + 5; for (let i = 0; i < 5; i++) beep(rnd(400, 700), 200, .04, 'square', .05, i * .08); worldText(A.pos.clone().setY(A.pos.y + 2.1), '🍿 +5', .8, .45); return; } const f = fwd(V3()); const p = frontGround(2); netSpawn('misir', { p: v2a(p), ry: Math.atan2(f.x, f.z) + PI }); },
    down2() { for (const p of mine('misir')) removeProp(p); }, tick(dt) { this.cd = (this.cd || 0) - dt; } });

  /* ========== 🛝 KAYDIRAK ========== */
  const SLIDES = [];
  MK.kaydirak = d => { const p = a2v(d.p), ry = d.ry || 0, g = new T.Group(), Rr = mat(C.red, GLOSS), Bl = mat(C.blu, GLOSS), Yl = mat(C.yel, GLOSS), H0 = 2.3, L = 4.2;
    for (const s of [-1, 1]) { g.add(Cy(.04, .04, H0 + .9, Yl, s * .4, (H0 + .9) / 2, -.9)); g.add(Cy(.04, .04, H0 + .9, Yl, s * .4, (H0 + .9) / 2, -1.5)); }
    for (let i = 1; i <= 6; i++) g.add(Cy(.025, .025, .8, Rr, 0, i * H0 / 6, -1.55, 0, 0, PI / 2));
    g.add(Bx(.9, .06, .7, Bl, 0, H0, -1.2)); for (const s of [-1, 1]) g.add(Bx(.04, .5, .7, Yl, s * .44, H0 + .25, -1.2));
    const sl = new T.Mesh(new T.BoxGeometry(.8, .05, Math.hypot(L, H0)), Rr); sl.position.set(0, H0 / 2, -.85 + L / 2); sl.rotation.x = Math.atan2(H0, L); g.add(sl); for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(.05, .2, Math.hypot(L, H0)), Bl); w.position.set(s * .42, H0 / 2 + .1, -.85 + L / 2); w.rotation.x = sl.rotation.x; g.add(w); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.copy(p); g.rotation.y = ry;
    const W = (x, z) => V3(x, 0, z).applyAxisAngle(V3(0, 1, 0), ry).add(p), obs = [], ladder = [];
    obs.push(Object.assign({ r: .5, h: p.y + H0 + .03, top: p.y + H0 + .03, stand: true, pass: false }, (() => { const q = W(0, -1.2); return { x: q.x, z: q.z }; })()));
    for (let i = 1; i <= 6; i++) { const q = W(0, -1.55 - .05); ladder.push({ x: q.x, z: q.z, r: .38, h: p.y + i * H0 / 6, top: p.y + i * H0 / 6, stand: true, pass: false, lad: i }); }
    const top = W(0, -.85), bot = W(0, -.85 + L); top.y = p.y + H0; bot.y = p.y;
    const pr = addProp(g, 'kaydirak', { max: 2, top, bot, H0, L, extra: obs }); for (const o of obs) A.obstacles.push(o); pr.lad = W(0, -1.85); pr.onRemove = () => { for (const o of obs) { const i = A.obstacles.indexOf(o); if (i >= 0) A.obstacles.splice(i, 1); } const j = SLIDES.indexOf(pr); if (j >= 0) SLIDES.splice(j, 1); }; SLIDES.push(pr); return pr; };
  const SLD = { on: null, snd: null };
  GLOBAL.push(dt => { const P = A.pos;
    if (SLD.on) { const s = SLD.on; if (!s.m.parent) { SLD.on = null; return; } SLD.k += dt / 1.1 * (1 + SLD.k); const k = Math.min(1, SLD.k); P.lerpVectors(s.top, s.bot, k); P.y = s.top.y + (s.bot.y - s.top.y) * k + .05; A.vy = 0; A.onGround = false; const d = V3().subVectors(s.bot, s.top).setY(0).normalize(); A.vel.set(d.x * 9, 0, d.z * 9);
      if (k >= 1) { SLD.on = null; A.vel.set(d.x * 7, 0, d.z * 7); A.vy = 1; if (SLD.snd) { SLD.snd.stop(); SLD.snd = null; } beep(500, 900, .15, 'sine', .08); const q = P; for (let i = 0; i < 10; i++) A.spawnDust(q.x, q.y, q.z, .3, 1, 0, 0, 0xd8c49a); } return; }
    for (const s of SLIDES) { if (!s.m.parent || s.key !== A.curKey) continue;
      // 🪜 merdiven: arkasına yaklaşınca tırman
      if (Math.hypot(P.x - s.lad.x, P.z - s.lad.z) < .55 && P.y < s.top.y - .1) { const k = A.keys || {}; A.vy = Math.max(A.vy, 3.2); A.onGround = false; if (Math.random() < dt * 4) beep(rnd(300, 400), 0, .04, 'square', .03); if (P.y > s.top.y - .5) { const t2 = V3().subVectors(s.top, s.lad).setY(0).normalize(); A.vel.x = t2.x * 3; A.vel.z = t2.z * 3; } }
      if (Math.hypot(P.x - s.top.x, P.z - s.top.z) < .45 && Math.abs(P.y - s.top.y) < .4) { SLD.on = s; SLD.k = 0; SLD.snd = loopSnd('noise', .05, 700); msg('🛝 ' + tr('Vuuu!'), .8); beep(400, 1200, .5, 'sine', .06); } } });
  add({ id: 'kaydirak', name: 'Kaydırak', icon: '🛝', desc: 'Bas: önüne kocaman bir kaydırak kur (en çok 2). Arkadaki merdivenden tırman, üstteki platformdan kaymaya başlarsın — vuuu! Sağ tık: kaydırakları kaldır.',
    build() { const g = Gp(Bx(.04, .3, .02, C.yel, -.06, 0, 0, 0, 0, 0, GLOSS), Bx(.04, .3, .02, C.yel, .06, 0, 0, 0, 0, 0, GLOSS), Bx(.08, .02, .25, C.red, 0, .05, .1, .6, 0, 0, GLOSS)); return g; },
    down() { if (!A.canAct) return; const f = fwd(V3()), p = A.pos.clone().addScaledVector(f, 3.5); p.y = A.groundAt(p.x, p.z, A.pos.y + 2); netSpawn('kaydirak', { p: v2a(p), ry: Math.atan2(-f.x, -f.z) + PI }); sfx('robohit', { gain: .5 }); msg('🛝 ' + tr('Arkadaki merdivenden çık!'), 1.4); },
    down2() { for (const p of mine('kaydirak')) removeProp(p); } });

  /* ========== 🐩 BALON HAYVAN ========== */
  const BH = ['köpek', 'zürafa', 'kuğu', 'tavşan'];
  const balloonAnimal = (k, c) => { const g = new T.Group(), M = new T.MeshPhysicalMaterial({ color: c, roughness: .15, clearcoat: 1, clearcoatRoughness: .1 }); const S = (r, l, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(new T.CapsuleGeometry(r, l, 6, 12), M); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
    if (k === 0) { S(.06, .16, 0, .3, 0, PI / 2); S(.05, .14, 0, .48, .12, -.3); S(.05, .1, 0, .6, .2, PI / 2); S(.035, .1, .05, .66, .14, .2); S(.035, .1, -.05, .66, .14, .2); for (const [x, z] of [[.07, .08], [-.07, .08], [.07, -.08], [-.07, -.08]]) S(.04, .16, x, .12, z); S(.035, .1, 0, .38, -.15, .8); }
    else if (k === 1) { S(.06, .14, 0, .32, 0, PI / 2); S(.045, .5, 0, .65, .1, -.15); S(.045, .08, 0, .95, .17, PI / 2); for (const [x, z] of [[.07, .07], [-.07, .07], [.07, -.07], [-.07, -.07]]) S(.04, .18, x, .12, z); }
    else if (k === 2) { S(.08, .2, 0, .2, 0, PI / 2); const n = new T.Mesh(new T.TorusGeometry(.14, .04, 10, 20, PI * 1.3), M); n.position.set(0, .38, .12); n.rotation.y = PI / 2; g.add(n); S(.05, .12, .08, .22, -.05, PI / 2, 0, .3); S(.05, .12, -.08, .22, -.05, PI / 2, 0, -.3); }
    else { S(.07, .1, 0, .2, 0); S(.06, .04, 0, .38, 0); S(.03, .22, .04, .58, 0, 0, 0, -.15); S(.03, .22, -.04, .58, 0, 0, 0, .15); S(.04, .06, .06, .06, .05); S(.04, .06, -.06, .06, .05); }
    return g; };
  MK.balonh = d => { const p = a2v(d.p), m = balloonAnimal(d.k, d.c); m.position.copy(p); m.rotation.y = d.ry || 0; m.scale.setScalar(1.4); return addProp(m, 'balonh', { max: 10, life: 180, y0: p.y, tick(q) { q.m.position.y = q.y0 + Math.sin(A.time * 2 + q.t) * .03; q.m.rotation.z = Math.sin(A.time * 1.5 + q.t) * .05; } }); };
  const squeak = () => { for (let i = 0; i < 4; i++) beep(rnd(700, 1400), rnd(500, 1800), .08, 'sawtooth', .03, i * .09); };
  add({ id: 'balonhayvan', name: 'Balon hayvan', icon: '🐩', desc: 'Bas: uzun balonları gıcırdatarak bük — önüne bir balon köpek, zürafa, kuğu ya da tavşan koyarsın. Sağ tık: balon hayvanı en yakın insana hediye et, elinde taşır.',
    build() { return balloonAnimal(0, C.pink); }, arms() { return this.tw > 0 ? { R: [-1.15 + Math.sin(A.time * 30) * .2, .35, -1.35], k: 25 } : AR.chest; },
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .7; this.tw = .6; squeak(); setTimeout(() => { const p = frontGround(1.3); netSpawn('balonh', { p: v2a(p), k: Math.floor(Math.random() * 4), c: pick(RAIN), ry: rnd(0, TAU) }); }, 600); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; let bn = null, bd = 5; eachNpc(A.pos, 5, (n, d) => { if (!n.__bh && d < bd) { bd = d; bn = n; } }); if (!bn) { msg('🐩 ' + tr('Yakında kimse yok'), .8); return; } this.cd = 1; this.tw = .6; squeak(); const b = balloonAnimal(Math.floor(Math.random() * 4), pick(RAIN)); b.scale.setScalar(.9); b.position.set(.35, 1.25, .2); bn.holder.add(b); bn.__bh = b; say(bn, pick(['🥰', '😄', '🤩']), 2); hop(bn, 3); setTimeout(() => { detach(b); bn.__bh = null; }, 40000); },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.tw = (this.tw || 0) - dt; } });

  /* ========== 🫖 ÇAYDANLIK ========== */
  const teaGlass = () => { const g = new T.Group(); g.add(lathe([[0, 0], [.035, 0], [.04, .01], [.028, .05], [.03, .075], [.04, .11], [.037, .11], [.026, .075], [.024, .05], [.032, .012], [0, .012]], new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, transmission: .9, transparent: true, opacity: .5, side: T.DoubleSide }))); const tea = new T.Mesh(new T.LatheGeometry([[0, .012], [.03, .012], [.022, .05], [.025, .075], [.034, .1], [0, .1]].map(p => new T.Vector2(p[0], p[1])), 16), mat(0xb5371b, { roughness: .1, transparent: true, opacity: .9 })); g.add(tea); g.add(Cy(.06, .06, .006, mat(0xffffff, GLOSS), 0, -.003, 0)); g.userData.tea = tea; return g; };
  MK.cay = d => { const p = a2v(d.p), m = teaGlass(); m.position.copy(p); m.scale.setScalar(2); return addProp(m, 'cay', { max: 16, life: 90, tick(q, dt) { if (Math.random() < dt * 3) { const c = q.m.position; bit(c.x + rnd(-.03, .03), c.y + .24, c.z + rnd(-.03, .03), rnd(-.05, .05), .3, rnd(-.05, .05), { c: 0xffffff, s: .03, g: 0, life: 1.2, grow: 2 }); } } }); };
  add({ id: 'caydanlik', name: 'Çaydanlık', icon: '🫖', desc: 'Bas: ince belli bardağa demli çay koy, önüne bırak; bardağın yanındayken bas: iç (can +10). Sağ tık: çaydanlık öter — yakındaki herkese çay ikram edersin, bardaklar önlerinde belirir.',
    build() { const g = Gp(lathe([[0, 0], [.09, 0], [.11, .06], [.1, .12], [.06, .15], [0, .15]], mat(0xc9d1da, MET)), lathe([[0, .15], [.05, .15], [.04, .21], [.07, .23], [0, .24]], mat(0xc9d1da, MET)), Cy(.012, .02, .12, mat(0xc9d1da, MET), .12, .1, 0, 0, 0, -.9), To(.06, .01, C.dark, 0, .2, 0, 0, PI / 2, 0, MATTE, PI), Sp(.015, C.dark, 0, .245, 0)); return g; },
    arms() { return this.pour > 0 ? { R: [-1.3, .2, -1.1], k: 14 } : AR.low; },
    down() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .6; const pr = nearest(PROPS.filter(o => o.kind === 'cay'), A.pos, 1.8); if (pr) { A.hp = A.hp + 10; for (let i = 0; i < 3; i++) beep(300, 260, .12, 'sine', .05, i * .2); worldText(A.pos.clone().setY(A.pos.y + 2.1), '☕ +10', .9, .45); removeProp(pr); return; }
      this.pour = .8; for (let i = 0; i < 10; i++) hiss(.08, .06, 1200 + i * 60, 3, i * .07); const p = frontGround(.9); setTimeout(() => netSpawn('cay', { p: v2a(p) }), 600); },
    down2() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = 3; beep(1800, 2100, 1.2, 'sine', .08); beep(2400, 2600, 1.2, 'sine', .04); const p = hand(V3()); for (let i = 0; i < 30; i++) setTimeout(() => bit(p.x, p.y + .2, p.z, rnd(-.4, .4), 2.5, rnd(-.4, .4), { c: 0xffffff, s: .04, g: 0, life: 1, grow: 3 }), i * 30);
      let n = 0; eachNpc(A.pos, 15, (nn) => { if (n >= 8) return; n++; const q = nn.holder.position, f = V3(Math.sin(nn.facing || 0), 0, Math.cos(nn.facing || 0)), g = q.clone().addScaledVector(f, .7); g.y = A.groundAt(g.x, g.z, q.y + 1); setTimeout(() => { netSpawn('cay', { p: v2a(g) }); say(nn, pick(['☕', '😊', '🙏']), 2); }, 500 + n * 150); }); if (n) msg('🫖 ' + tr('Çaylar benden!') + ' ×' + n, 1.4); },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.pour = (this.pour || 0) - dt; } });

  /* ========== 🏊 ŞİŞME HAVUZ ========== */
  const POOLS = [];
  MK.havuz = d => { const p = a2v(d.p), g = new T.Group(); for (let i = 0; i < 3; i++) g.add(To(1.65, .17, i === 1 ? C.wht : C.blu, 0, .17 + i * .3, 0, PI / 2, 0, 0, { roughness: .35 })); const w = new T.Mesh(new T.CircleGeometry(1.62, 40).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x4fc3f7, roughness: .05, metalness: .2, transparent: true, opacity: .75 })); w.position.y = .62; g.add(w, Cy(1.62, 1.62, .02, mat(0x81d4fa, MATTE), 0, .01, 0));
    const duck = Gp(Sp(.13, C.yel, 0, 0, 0, 1, .8, 1.2, GLOSS), Sp(.08, C.yel, 0, .12, .1, 1, 1, 1, GLOSS), Co(.035, .07, C.org, 0, .11, .2, PI / 2, 0, 0, GLOSS), Sp(.015, C.blk, .04, .15, .16), Sp(.015, C.blk, -.04, .15, .16)); duck.position.set(.6, .66, .3); g.add(duck); g.position.copy(p); g.userData.w = w; g.userData.duck = duck;
    const pr = addProp(g, 'havuz', { max: 1, tick(q, dt) { const u = q.m.userData; u.duck.position.x = Math.cos(q.t * .3) * .8; u.duck.position.z = Math.sin(q.t * .3) * .8; u.duck.rotation.y = -q.t * .3; u.duck.position.y = .66 + Math.sin(q.t * 2) * .02; u.w.position.y = .62 + Math.sin(q.t * 1.3) * .01;
      const c = q.m.position; eachNpc(c, 1.7, n => { if ((n.__plT || 0) < A.time) { n.__plT = A.time + 3; say(n, pick(['🏊', '💦', '😄']), 1.4); } }); } }); POOLS.push(pr); pr.onRemove = () => { const i = POOLS.indexOf(pr); if (i >= 0) POOLS.splice(i, 1); }; return pr; };
  const PL = { in: false, vy0: 0 };
  GLOBAL.push(dt => { const P = A.pos; let inn = null; for (const s of POOLS) if (s.m.parent && s.key === A.curKey && Math.hypot(P.x - s.m.position.x, P.z - s.m.position.z) < 1.5 && P.y < s.m.position.y + 1.3) inn = s;
    if (inn) { const c = inn.m.position, wy = c.y + .62; if (!PL.in) { const v = Math.abs(PL.vy0); PL.in = true; const n = v > 8 ? 60 : 20; for (let i = 0; i < n; i++) bit(P.x, wy, P.z, rnd(-3, 3) * (v > 8 ? 1.6 : 1), rnd(2, 5) * (v > 8 ? 1.5 : 1), rnd(-3, 3) * (v > 8 ? 1.6 : 1), { c: pick([0x81d4fa, 0xffffff, 0x4fc3f7]), s: .05, g: 14, life: 1.2, floor: true }); hiss(v > 8 ? .7 : .35, v > 8 ? .35 : .18, 900, .5); if (v > 8) { msg('🏊 ' + tr('Gülle!') + ' 💦', 1); eachNpc(c, 5, n => say(n, '💦', 1.2)); } }
      if (P.y < wy - .55) { P.y = wy - .55; if (A.vy < 0) A.vy = 0; A.onGround = true; } A.vel.x *= Math.exp(-dt * 2.5); A.vel.z *= Math.exp(-dt * 2.5); if (Math.hypot(A.vel.x, A.vel.z) > .5 && Math.random() < dt * 12) bit(P.x + rnd(-.3, .3), wy, P.z + rnd(-.3, .3), rnd(-.6, .6), rnd(.8, 1.6), rnd(-.6, .6), { c: 0xffffff, s: .03, g: 9, life: .5 }); }
    else PL.in = false; PL.vy0 = A.vy; });
  add({ id: 'havuz', name: 'Şişme havuz', icon: '🏊', desc: 'Bas: önüne lastik ördekli şişme havuz kur — içine gir, sıçrat! Yüksekten havuza atlarsan dev “gülle” sıçraması olur. Sağ tık: havuzu sönder, kaldır.',
    build() { return Gp(To(.12, .04, C.blu, 0, 0, 0, PI / 2, 0, 0, GLOSS), To(.12, .04, C.wht, 0, .07, 0, PI / 2, 0, 0, GLOSS)); },
    down() { if (!A.canAct) return; const p = frontGround(2.6); netSpawn('havuz', { p: v2a(p) }); hiss(1, .15, 2000, .6); },
    down2() { for (const p of mine('havuz')) { hiss(1.2, .2, 1500, .5); removeProp(p); } } });

  /* ========== 🏖️ KUM KOVASI ========== */
  const SAND = 0xe3c58a;
  const castle = st => { const g = new T.Group(), S = mat(SAND, { roughness: 1 }); g.add(Cy(.7, .75, .25, S, 0, .12, 0, 0, 0, 0, null, 24));
    if (st >= 1) g.add(Bx(.8, .35, .8, S, 0, .42, 0)); if (st >= 2) for (const [x, z] of [[.4, .4], [-.4, .4], [.4, -.4], [-.4, -.4]]) { g.add(Cy(.14, .16, .55, S, x, .52, z)); for (let k = 0; k < 4; k++) g.add(Bx(.06, .06, .06, S, x + Math.cos(k * PI / 2) * .11, .82, z + Math.sin(k * PI / 2) * .11)); }
    if (st >= 3) { g.add(Cy(.2, .25, .5, S, 0, .85, 0)); for (let k = 0; k < 6; k++) g.add(Bx(.07, .07, .07, S, Math.cos(k * PI / 3) * .18, 1.13, Math.sin(k * PI / 3) * .18)); g.add(Bx(.14, .2, .02, mat(0x7a5a2a, MATTE), 0, .38, .41)); }
    if (st >= 4) { g.add(Cy(.012, .012, .5, C.wood, 0, 1.35, 0, 0, 0, 0, MATTE)); const fl = Bx(.22, .14, .01, C.red, .11, 1.52, 0, 0, 0, 0, MATTE); g.add(fl); g.userData.fl = fl; for (let k = 0; k < 8; k++) g.add(Sp(.04, pick([0xfff5e6, 0xffc0cb, 0xd2b48c]), Math.cos(k) * .7, .26, Math.sin(k) * .7, 1, .5, 1)); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return g; };
  MK.kale = d => { const p = a2v(d.p), m = castle(d.st || 0); m.position.copy(p); m.rotation.y = d.ry || 0; return addProp(m, 'kale', { max: 3, st: d.st || 0, obs: { x: p.x, z: p.z, r: .7, h: p.y + .4, top: p.y + .4, stand: true, pass: false }, tick(q) { const f = q.m.userData.fl; if (f) f.rotation.y = Math.sin(A.time * 4) * .3; } }); };
  MK.kale.up = (pr, o) => { if (o.st != null) { const m = castle(o.st); m.position.copy(pr.m.position); m.rotation.copy(pr.m.rotation); A.scene.remove(pr.m); A.scene.add(m); pr.m = m; pr.st = o.st; } };
  add({ id: 'kumkovasi', name: 'Kum kovası', icon: '🏖️', desc: 'Bas: önüne kumdan kale temeli dök; kalenin yanında her bastığında bir kat eklenir: duvar → 4 kule → orta kule ve kapı → bayrak ve deniz kabukları! Sağ tık: tekmele, kale kuma döner.',
    build() { return Gp(Cy(.1, .08, .15, C.red, 0, 0, 0, 0, 0, 0, GLOSS), To(.07, .006, C.dark, 0, .07, 0, 0, 0, 0, MET, PI), Cy(.095, .095, .02, SAND, 0, .065, 0, 0, 0, 0, MATTE)); },
    arms() { return this.act ? swingArm(this.act.t, this.act.dur) || AR.low : AR.low; },
    down() { if (!A.canAct) return; const pr = nearest(mine('kale'), A.pos, 2.8); if (pr) { if (pr.st >= 4) { msg('🏖️ ' + tr('Kale tamam!') + ' 🏰', 1); return; } const st = pr.st + 1; MK.kale.up(pr, { st }); pr.nd.d.st = st; netUp(pr, { st }); const c = pr.m.position; burst(c.x, c.y + .6, c.z, 16, { c: SAND, s: .04, geo: 'b', g: 12, life: .8, sp: 1.5, up: 2, floor: true }); hiss(.25, .15, 600, .6);
        if (st === 4) { msg('🏖️ ' + tr('Kum kalen bitti!') + ' 🏰', 1.6); [60, 64, 67, 72].forEach((n, i) => setTimeout(() => brass(NOTE(n), .3, .1), i * 160)); gather(c, 15, '👏'); } return; }
      const p = frontGround(1.8); netSpawn('kale', { p: v2a(p), st: 0, ry: rnd(0, TAU) }); hiss(.4, .2, 500, .6); },
    down2() { const pr = nearest(mine('kale'), A.pos, 2.8); if (!pr) return; const c = pr.m.position; burst(c.x, c.y + .5, c.z, 40, { c: SAND, s: .06, geo: 'b', g: 14, life: 1.2, sp: 4, up: 4, floor: true }); for (let i = 0; i < 10; i++) A.spawnDust(c.x, c.y + .3, c.z, .6, 1.5, 0, 0, SAND); hiss(.5, .3, 500, .5); removeProp(pr); } });

  /* ========== 🧪 İKSİR ŞİŞELERİ ========== */
  const POT = [['🎈', 'Hafiflik', 0x9bf6ff], ['⚡', 'Hız', 0xffd166], ['🦒', 'Dev kafa', 0xff9b85], ['✨', 'Parıltı', 0xfff6a8], ['🌈', 'Gökkuşağı', 0xc77dff], ['🐸', 'Zıp zıp', 0x8ef58a]];
  const bottle = c => Gp(lathe([[0, 0], [.06, 0], [.07, .02], [.07, .08], [.03, .13], [.022, .16], [0, .16]], new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, transmission: .9, transparent: true, opacity: .45 })), Sp(.058, mat(c, glow(c, .8)), 0, .05, 0, 1, .8, 1), Cy(.024, .02, .03, C.wood, 0, .17, 0, 0, 0, 0, MATTE));
  add({ id: 'iksir', name: 'İksir şişeleri', icon: '🧪', desc: 'Sağ tık: iksir seç. Bas: iç — 12 saniyelik etki: 🎈 Hafiflik (Ay’daki gibi süzül) · ⚡ Hız · 🦒 Dev kafa · ✨ Parıltı (ışık saçarsın) · 🌈 Gökkuşağı (renk değiştirirsin) · 🐸 Zıp zıp. Arkadaşların da görür.',
    build() { return bottle(POT[this.k || 0][2]); }, k: 0,
    arms() { return this.dr > 0 ? AR.mouth : AR.low; },
    down() { if (!A.canAct || this.fx) return; this.dr = .6; for (let i = 0; i < 4; i++) beep(400 - i * 40, 300, .08, 'sine', .08, i * .13); setTimeout(() => this.start(this.k), 600); },
    down2() { if (this.fx) return; this.k = (this.k + 1) % POT.length; msg('🧪 ' + POT[this.k][0] + ' ' + tr(POT[this.k][1]), 1); const ph = this.model && this.model.children[1]; if (ph) { ph.material.color.setHex(POT[this.k][2]); ph.material.emissive.setHex(POT[this.k][2]); } beep(900, 1300, .08, 'triangle', .05); },
    start(k) { this.fx = { k, t: 12 }; const r = A.playerRig; msg('🧪 ' + POT[k][0] + ' ' + tr(POT[k][1]) + '! (12 sn)', 1.4); const p = A.pos; for (let i = 0; i < 24; i++) bit(p.x, p.y + 1, p.z, rnd(-2, 2), rnd(1, 4), rnd(-2, 2), { c: POT[k][2], s: .05, g: 2, glow: 2, life: .9 }); beep(500, 1500, .5, 'sine', .07);
      if (k === 1) { this.spd0 = A.FXS.spd; A.FXS.spd = 2.3; } if (k === 2 && r) { this.hs = r.head.scale.x; r.head.scale.setScalar(this.hs * 2.3); } if (k === 4 && r && r.bodyMat) this.bc = r.bodyMat.color.getHex(); },
    stop() { const f = this.fx; if (!f) return; const r = A.playerRig; if (f.k === 1) A.FXS.spd = this.spd0 || 1; if (f.k === 2 && r) r.head.scale.setScalar(this.hs || 1); if (f.k === 3) freeLight('iksir'); if (f.k === 4 && r && r.bodyMat && this.bc != null) r.bodyMat.color.setHex(this.bc); this.fx = null; msg('🧪 ' + tr('Etki geçti'), .8); },
    off() { this.stop(); },
    netState() { return this.fx ? this.fx.k : null; },
    netAv(R, av, xs) { if (!av.rig) return; const k = xs == null ? -1 : xs; if (R.pk !== k) { if (R.pk === 2) av.rig.head.scale.setScalar(R.hs || 1); if (R.pk === 4 && R.bc != null) av.rig.bodyMat.color.setHex(R.bc); R.pk = k; if (k === 2) { R.hs = av.rig.head.scale.x; av.rig.head.scale.setScalar(R.hs * 2.3); } if (k === 4) R.bc = av.rig.bodyMat.color.getHex(); }
      if (k === 4) av.rig.bodyMat.color.setHSL((A.time * .3) % 1, .8, .55); if ((k === 3 || k === 0) && Math.random() < .3) { const q = av.holder.position; bit(q.x + rnd(-.4, .4), q.y + rnd(0, 1.8), q.z + rnd(-.4, .4), 0, .5, 0, { c: POT[k][2], s: .04, g: 0, glow: 3, life: .6 }); } },
    netClear(R, av) { if (av && av.rig) { if (R.pk === 2) av.rig.head.scale.setScalar(R.hs || 1); if (R.pk === 4 && R.bc != null) av.rig.bodyMat.color.setHex(R.bc); } R.pk = -1; },
    tick(dt) { this.dr = (this.dr || 0) - dt; const f = this.fx; if (!f) return; f.t -= dt; const r = A.playerRig, p = A.pos;
      if (f.k === 0 && !A.onGround) A.vy += 20 * dt * .75; if (f.k === 5 && A.onGround) { A.vy = 9; A.onGround = false; beep(300, 600, .08, 'sine', .05); }
      if (f.k === 3) { const L = getLight('iksir'); if (L) { L.color.setHex(0xfff2a8); L.distance = 12; L.intensity = 3; L.position.set(p.x, p.y + 1.2, p.z); } }
      if (f.k === 4 && r && r.bodyMat) r.bodyMat.color.setHSL((A.time * .3) % 1, .8, .55);
      if (Math.random() < dt * 15) bit(p.x + rnd(-.4, .4), p.y + rnd(0, 1.8), p.z + rnd(-.4, .4), 0, .5, 0, { c: POT[f.k][2], s: .035, g: 0, glow: 3, life: .6 });
      if (f.t <= 0) this.stop(); } });

  /* ========== 🪅 PİNYATA ========== */
  const pinM = () => { const g = new T.Group(), body = new T.Group(); const cs = [0xff4d6d, 0xffd166, 0x06d6a0, 0x118ab2, 0x9b5de5]; body.add(Sp(.32, cs[0], 0, 0, 0, 1, 1, 1, { roughness: .9 })); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; const c = Co(.12, .4, cs[(i + 1) % 5], Math.cos(a) * .4, Math.sin(a) * .4, 0, 0, 0, a - PI / 2, { roughness: .9 }); body.add(c); body.add(Cy(.004, .004, .3, cs[(i + 2) % 5], Math.cos(a) * .62, Math.sin(a) * .62 - .12, 0, 0, 0, 0, MATTE)); }
    for (let i = 0; i < 5; i++) body.add(To(.32, .02, cs[i], 0, 0, 0, 0, i * .6, 0, { roughness: .9 })); const P0 = mat(C.wood, MATTE); g.add(Cy(.05, .05, 3.2, P0, -1.3, 1.6, 0), Cy(.05, .05, 3.2, P0, 1.3, 1.6, 0), Cy(.04, .04, 2.7, P0, 0, 3.15, 0, 0, 0, PI / 2)); const rope = Cy(.006, .006, 1, mat(0xeeeeee, MATTE), 0, -.5, 0); const piv = new T.Group(); piv.position.y = 3.15; piv.add(rope); body.position.y = -1.3; piv.add(body); g.add(piv); g.userData.piv = piv; g.userData.body = body; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  const candyBurst = p => { for (let i = 0; i < 40; i++) { const c = pick([Sp(.05, pick(RAIN), 0, 0, 0, 1.6, 1, 1, GLOSS), Gp(Cy(.004, .004, .14, C.wht, 0, -.07, 0, 0, 0, 0, MATTE), Cy(.04, .04, .015, pick(RAIN), 0, .01, 0, PI / 2, 0, 0, GLOSS))]); launch(c, p.clone(), V3(rnd(-4, 4), rnd(2, 6), rnd(-4, 4)), { ghost: true, g: 14, r: .04, life: 20, spin: 8, onGround() { return 'stick'; } }); } for (let i = 0; i < 30; i++) bit(p.x, p.y, p.z, rnd(-3, 3), rnd(1, 5), rnd(-3, 3), { c: pick(RAIN), s: .04, geo: 'b', sx: 1.8, g: 3, drag: 1.5, life: 3, spin: 8, floor: true }); for (let i = 0; i < 5; i++) beep(523 * Math.pow(1.26, i), 0, .2, 'triangle', .08, i * .06); };
  MK.pinyata = d => { const p = a2v(d.p), m = pinM(); m.position.copy(p); m.rotation.y = d.ry || 0; return addProp(m, 'pinyata', { max: 2, hp: d.hp ?? 6, sw: 0, sv: 0, obs: { x: p.x, z: p.z, r: .1, h: p.y + .1, top: p.y + .1, stand: false, pass: true },
    tick(q, dt) { const pv = q.m.userData.piv; q.sv += -q.sw * 9 * dt; q.sv *= Math.exp(-dt * .8); q.sw += q.sv * dt; pv.rotation.x = q.sw; pv.rotation.z = Math.sin(q.t * 1.3) * .05; q.m.userData.body.rotation.y += dt * .3; } }); };
  MK.pinyata.up = (pr, o) => { if (o.hit) pinHit(pr, true); };
  function pinHit(pr, remote) { pr.sv += rnd(2.5, 4) * (Math.random() < .5 ? 1 : -1); pr.hp--; const b = pr.m.userData.body, q = b.getWorldPosition(V3()); burst(q.x, q.y, q.z, 8, { c: pick(RAIN), s: .04, geo: 'b', sx: 1.8, g: 3, drag: 1.5, life: 1.5, sp: 2, up: 1, spin: 8 }); beep(160, 90, .12, 'square', .12); hiss(.1, .2, 1200, 1);
    if (pr.hp <= 0) { candyBurst(q); A.shake = Math.max(A.shake || 0, .06); gather(pr.m.position, 16, pick(['🍬', '🍭', '🥳'])); removeProp(pr); } if (!remote) netUp(pr, { hit: 1 }); }
  add({ id: 'pinyata', name: 'Pinyata', icon: '🪅', desc: 'Sağ tık: önüne yıldız biçimli rengârenk pinyata as. Bas: sopayla vur — sallanır, 6. vuruşta patlar, her yere şeker ve lolipop saçılır, insanlar toplanmaya koşar!',
    build() { return Gp(Cy(.025, .03, .7, pick([C.pink, C.teal]), 0, .2, 0, 0, 0, 0, GLOSS), To(.03, .008, C.yel, 0, .45, 0, PI / 2, 0, 0, GLOSS)); },
    arms() { return this.act ? swingArm(this.act.t, this.act.dur) || AR.sword : AR.sword; },
    down() { if (!A.canAct || this.act) return; act(this, .45, .2, () => { let best = null, bd = 2.6; for (const pr of PROPS) if (pr.kind === 'pinyata') { const q = pr.m.userData.body.getWorldPosition(V3()); const d = Math.hypot(q.x - A.pos.x, q.z - A.pos.z); if (d < bd && Math.abs(q.y - A.pos.y - 1.2) < 1.5) { bd = d; best = pr; } } if (best) pinHit(best); else hiss(.15, .1, 2500, 1); }); },
    down2() { if (!A.canAct) return; const f = fwd(V3()); const p = A.pos.clone().addScaledVector(f, 1.6); p.y = A.groundAt(p.x, p.z, A.pos.y + 2); netSpawn('pinyata', { p: v2a(p), ry: Math.atan2(f.x, f.z) + PI / 2 }); beep(700, 900, .1, 'sine', .05); },
    tick(dt) { tickAct(this, dt); } });

  /* ========== 🧞 UÇAN HALI ========== */
  const carpetM = () => { const tx = canvasTex(128, 192, (x, w, h) => { x.fillStyle = '#8e1b2e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b04a'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.lineWidth = 3; x.strokeStyle = '#1f4e79'; x.strokeRect(20, 20, w - 40, h - 40); x.fillStyle = '#e0b04a'; x.beginPath(); x.moveTo(w / 2, 40); x.lineTo(w - 34, h / 2); x.lineTo(w / 2, h - 40); x.lineTo(34, h / 2); x.closePath(); x.fill(); x.fillStyle = '#1f4e79'; x.beginPath(); x.moveTo(w / 2, 62); x.lineTo(w - 52, h / 2); x.lineTo(w / 2, h - 62); x.lineTo(52, h / 2); x.closePath(); x.fill(); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#e0b04a' : '#2e7d32'; x.fillRect(26 + (i % 6) * 13, i < 6 ? 26 : h - 34, 8, 8); } });
    const geo = new T.PlaneGeometry(1.1, 1.65, 8, 12).rotateX(-PI / 2); const m = new T.Mesh(geo, texMat(tx, { side: T.DoubleSide, roughness: .9 })); m.castShadow = m.receiveShadow = true; m.userData.b = geo.attributes.position.array.slice(); const g = new T.Group(); g.add(m); for (const z of [-.83, .83]) for (let i = 0; i < 7; i++) g.add(Cy(.01, .004, .1, 0xe0b04a, -.5 + i * .166, 0, z + Math.sign(z) * .05, PI / 2, 0, 0, MATTE)); g.userData.m = m; return g; };
  const carpetWave = (g, t, k) => { const m = g.userData.m, a = m.geometry.attributes.position, b = m.userData.b; for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = b[i * 3 + 1] + Math.sin(t * 5 + b[i * 3 + 2] * 4) * .035 * k + Math.sin(t * 3 + b[i * 3] * 5) * .015 * k; a.needsUpdate = true; m.geometry.computeVertexNormals(); };
  add({ id: 'ucanhali', name: 'Uçan halı', icon: '🧞', desc: 'Halının üstüne çıkarsın. Bas: havalan / in. Uçarken yürüme tuşlarıyla gidersin; yukarı bakıp ilerlersen yükselir, aşağı bakarsan alçalırsın (Boşluk: yukarı, C: aşağı). Halı rüzgârda dalgalanır.',
    build() { const g = carpetM(); g.scale.setScalar(.22); g.rotation.x = -1.2; return g; }, noHeld: true,
    on() { this.c = carpetM(); A.player.add(this.c); this.c.position.y = .04; this.fly = false; },
    off() { this.land(); detach(this.c); this.c = null; },
    land() { if (!this.fly) return; this.fly = false; A.FXS.spd = this.sp0 || 1; if (this.snd) { this.snd.stop(); this.snd = null; } },
    down() { if (!A.canAct) return; if (this.fly) { this.land(); beep(600, 300, .3, 'sine', .06); msg('🧞 ' + tr('İniş'), .8); return; } this.fly = true; this.sp0 = A.FXS.spd; A.FXS.spd = 2.6; A.vy = 6; A.onGround = false; this.snd = loopSnd('noise', .02, 500); for (let i = 0; i < 5; i++) beep(500 + i * 150, 900 + i * 150, .25, 'sine', .05, i * .06); msg('🧞 ' + tr('Havalandın!'), 1); },
    netState() { return this.fly ? 2 : 1; },
    netAv(R, av, xs) { if (!R.c) { R.c = carpetM(); av.holder.add(R.c); R.c.position.y = .04; } carpetWave(R.c, A.time, xs === 2 ? 1 : .2); }, netClear(R) { if (R.c) detach(R.c); R.c = null; },
    tick(dt) { if (!this.c) return; const sp = Math.hypot(A.vel.x, A.vel.z); carpetWave(this.c, A.time, this.fly ? .6 + sp * .08 : .15); this.c.rotation.z = lerp(this.c.rotation.z, this.fly ? clamp(-(A.vel.x * Math.cos(A.yaw || 0) - A.vel.z * Math.sin(A.yaw || 0)) * .02, -.25, .25) : 0, 1 - Math.exp(-dt * 4));
      if (!this.fly) return; const k = A.keys || {}; let vy = 0; if (k.Space) vy = 6; else if (k.KeyC || k.ShiftLeft) vy = -6; else if (sp > 1.5) vy = clamp(-(A.pitch || 0) * 12, -8, 8); else vy = Math.sin(A.time * 2) * .3;
      A.vy = lerp(A.vy, vy, 1 - Math.exp(-dt * 5)) + 20 * dt; A.onGround = false; if (this.snd) this.snd.set(.01 + sp * .002, 400 + sp * 30); if (Math.random() < dt * 10) { const p = A.pos; bit(p.x + rnd(-.5, .5), p.y, p.z + rnd(-.5, .5), 0, -.5, 0, { c: pick([0xfff6a8, 0xe0b04a]), s: .03, g: 0, glow: 2.5, life: .8 }); } } });

  /* ========== 🪃 BUMERANG ========== */
  const boomM = () => { const g = new T.Group(), M = mat(0xd98c3f, { roughness: .5 }); const a = Bx(.36, .025, .07, M, .14, 0, 0, 0, .45, 0); const b = Bx(.36, .025, .07, M, -.14, 0, 0, 0, -.45, 0); g.add(a, b, Bx(.3, .028, .02, mat(C.red, GLOSS), .14, .001, 0, 0, .45, 0), Bx(.3, .028, .02, mat(C.blu, GLOSS), -.14, .001, 0, 0, -.45, 0)); return g; };
  function boomFly(p, v, me) { const T0 = 2.4, w = TAU / T0 * (Math.random() < 2 ? 1 : -1); return launch(boomM(), p, v, { ghost: !me, g: 0, r: .1, life: me ? 6 : T0 + .1, spin: 22, wallK: .5, w,
    tick(pr, dt) { pr.v.applyAxisAngle(V3(0, 1, 0), pr.w * dt); pr.v.y += (-pr.m.position.y + p.y) * dt * 2; if (me && pr.t > T0 * .55) { const tg = A.pos.clone(); tg.y += 1.2; const d = tg.sub(pr.m.position); const L = d.length(); if (L < 1.3 && pr.t > .7) { beep(900, 1400, .12, 'square', .06); msg('🪃 ' + tr('Yakaladın!'), .8); const B = ITEMS.find(o => o.id === 'bumerang'); B.fly = null; B.n = (B.n || 0) + 1; return true; } pr.v.lerp(d.normalize().multiplyScalar(13), 1 - Math.exp(-dt * 2.5)); }
      pr.sT = (pr.sT || 0) - dt; if (pr.sT <= 0) { pr.sT = .12; hiss(.1, .05, 1800 + Math.sin(pr.t * 9) * 400, 3); } },
    onNpc(n) { if ((n.__bmT || 0) < A.time) { n.__bmT = A.time + 2; say(n, pick(['😲', '🙈', '🪃']), 1.2); hop(n, 3.5); } return false; }, onGround() { return 'roll'; }, onRest(pr) { pr.life = pr.t + 3; if (me) { const B = ITEMS.find(o => o.id === 'bumerang'); setTimeout(() => { B.fly = null; }, 3000); } }, onEnd() { if (me) { const B = ITEMS.find(o => o.id === 'bumerang'); B.fly = null; } } }); }
  F_PJ('bumerang', (p, v) => boomFly(p, v, false));
  add({ id: 'bumerang', name: 'Bumerang', icon: '🪃', desc: 'Bas: fırlat — havada döne döne büyük bir daire çizer ve sana geri döner; yaklaşınca otomatik yakalarsın. İnsanlar eğilip kaçar (zarar vermez).',
    build() { const g = boomM(); g.rotation.x = PI / 2; return Gp(g); }, arms(ap) { return this.thT > 0 ? throwArm(.4 - this.thT) || aimArm(ap) : aimArm(ap, 10); },
    down() { if (!A.canAct || this.fly) return; this.thT = .4; const p = hand(V3()), d = aim(V3()); const v = d.multiplyScalar(14); this.fly = boomFly(p, v, true); launchNet('bumerang', p, v); sfx('whoosh', { gain: .5 }); if (this.model) this.model.visible = false; },
    tick(dt) { this.thT = (this.thT || 0) - dt; if (this.model) this.model.visible = !this.fly; } });

  /* ========== 🐦 KUŞ YEMİ ========== */
  const birdM = c => { const g = new T.Group(), B = mat(c, { roughness: .8 }); g.add(Sp(.07, B, 0, 0, 0, .9, .85, 1.3), Sp(.045, B, 0, .06, .08), Co(.015, .04, C.org, 0, .055, .135, PI / 2, 0, 0, GLOSS), Sp(.008, C.blk, .025, .07, .11), Sp(.008, C.blk, -.025, .07, .11), Bx(.05, .01, .07, B, 0, .01, -.11, -.3, 0, 0)); const wl = new T.Group(), wr = new T.Group(); wl.add(Bx(.11, .01, .06, B, .055, 0, 0)); wr.add(Bx(.11, .01, .06, B, -.055, 0, 0)); wl.position.set(.04, .03, 0); wr.position.set(-.04, .03, 0); g.add(wl, wr); g.userData.w = [wl, wr]; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  const BIRDC = [0x8d6e63, 0x9e9e9e, 0x5c9ded, 0xe57373, 0xffd54f];
  MK.yem = d => { const p = a2v(d.p), g = new T.Group(); for (let i = 0; i < 30; i++) g.add(Sp(.012, pick([0xd4a24c, 0xb5833f, 0xf0d58c]), rnd(-.5, .5), .01, rnd(-.5, .5))); g.position.copy(p);
    return addProp(g, 'yem', { max: 3, life: 60, birds: [], onRemove() { for (const b of this.birds) detach(b.m); },
      tick(q, dt) { const c = q.m.position; if (q.birds.length < 6 && q.t > 1 && Math.random() < dt * .8) { const a = rnd(0, TAU), m = birdM(pick(BIRDC)); m.position.set(c.x + Math.cos(a) * 25, c.y + rnd(10, 16), c.z + Math.sin(a) * 25); A.scene.add(m); q.birds.push({ m, st: 'in', t: 0, tg: V3(c.x + rnd(-.5, .5), c.y, c.z + rnd(-.5, .5)), v: V3() }); }
        const near = A.pos.distanceTo(c) < 2.4 && Math.hypot(A.vel.x, A.vel.z) > 1.5; if (near || q.scare) { q.scare = false; for (const b of q.birds) if (b.st !== 'out') { b.st = 'out'; b.t = 0; const a = rnd(0, TAU); b.v.set(Math.cos(a) * 5, 6, Math.sin(a) * 5); if (Math.random() < .5) beep(rnd(2500, 3500), rnd(3000, 4000), .08, 'sine', .03); } }
        for (let i = q.birds.length - 1; i >= 0; i--) { const b = q.birds[i], m = b.m, [wl, wr] = m.userData.w; b.t += dt;
          if (b.st === 'in') { const d = V3().subVectors(b.tg, m.position), L = d.length(); m.position.addScaledVector(d.normalize(), Math.min(L, dt * 7)); m.lookAt(b.tg.x, m.position.y, b.tg.z); const fl = Math.sin(b.t * 30) * .9; wl.rotation.z = fl; wr.rotation.z = -fl; if (L < .05) { b.st = 'peck'; b.t = 0; } }
          else if (b.st === 'peck') { wl.rotation.z = wr.rotation.z = 0; m.rotation.x = Math.max(0, Math.sin(b.t * 9)) * .6; m.position.y = b.tg.y + .06 + Math.max(0, Math.sin(b.t * 4.5)) * .03; if (Math.random() < dt * .7) { b.tg.x += rnd(-.25, .25); b.tg.z += rnd(-.25, .25); m.position.x = b.tg.x; m.position.z = b.tg.z; m.rotation.y = rnd(0, TAU); } if (Math.random() < dt * .4 && c.distanceTo(A.camera.position) < 15) beep(rnd(3000, 4200), rnd(2500, 4500), .06, 'sine', .02); if (b.t > rnd(20, 40)) { b.st = 'out'; b.t = 0; b.v.set(rnd(-4, 4), 5, rnd(-4, 4)); } }
          else { b.v.y += dt * 2; m.position.addScaledVector(b.v, dt); const fl = Math.sin(b.t * 32) * .9; wl.rotation.z = fl; wr.rotation.z = -fl; m.rotation.x = 0; m.lookAt(tv.copy(m.position).add(b.v)); if (b.t > 5) { detach(m); q.birds.splice(i, 1); } } } } }); };
  add({ id: 'kusyemi', name: 'Kuş yemi', icon: '🐦', desc: 'Bas: önüne kuş yemi serp — birkaç saniye sonra serçeler, güvercinler, mavi kuşlar uçup gelir, yere konup yem yer. Hızlı yaklaşırsan ürküp uçarlar. Sağ tık: el çırp, hepsi havalansın.',
    build() { return Gp(Bx(.1, .14, .05, 0xd9c79e, 0, 0, 0, 0, 0, 0, MATTE), Bx(.1, .03, .05, C.grn, 0, .03, .001, 0, 0, 0, MATTE)); }, arms() { return AR.low; },
    down() { if (!A.canAct) return; const p = frontGround(2.2); netSpawn('yem', { p: v2a(p) }); for (let i = 0; i < 6; i++) hiss(.04, .1, 5000, 2, i * .05); const h = hand(V3()); for (let i = 0; i < 15; i++) bit(h.x, h.y, h.z, rnd(-1, 1) + fwd(V3()).x * 2, rnd(0, 1.5), rnd(-1, 1) + fwd(V3()).z * 2, { c: 0xd4a24c, s: .012, g: 12, life: .8 }); },
    down2() { for (let i = 0; i < 2; i++) beep(180, 120, .06, 'square', .12, i * .15); for (const q of PROPS) if (q.kind === 'yem' && q.m.position.distanceTo(A.pos) < 40) q.scare = true; } });

  /* ========== 📐 LAZER METRE ========== */
  const textSprite = (txt, col = '#ffffff') => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = 'rgba(20,24,32,.82)'; x.beginPath(); x.roundRect ? x.roundRect(2, 2, 252, 60, 18) : x.rect(2, 2, 252, 60); x.fill(); x.fillStyle = col; x.font = 'bold 34px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 34); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(1.2, .3, 1); s.renderOrder = 9; return s; };
  const beamM = c => new T.Mesh(new T.CylinderGeometry(.008, .008, 1, 5, 1, true).translate(0, .5, 0), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .7, depthWrite: false, toneMapped: false }));
  add({ id: 'olcum', name: 'Lazer metre', icon: '📐', desc: 'Basılı tut: lazerle ölç — baktığın yere uzaklığı ve yükseklik farkını gösterir. Sağ tık: iki nokta arası ölçüm (1. tık başlangıç, 2. tık bitiş, 3. tık temizle).',
    build() { return Gp(Bx(.06, .1, .03, C.yel, 0, 0, 0, 0, 0, 0, GLOSS), Bx(.045, .03, .005, 0x1b2a1b, 0, .02, .016, 0, 0, 0, glow(0x7dff8a, .5)), Cy(.008, .008, .01, C.red, 0, .05, 0, 0, 0, 0, GLOSS)); }, arms(ap) { return aimArm(ap); }, marks: [],
    clear() { for (const m of this.marks) detach(m); this.marks = []; this.a = null; },
    down2() { const h = aimHit(80); if (this.marks.length >= 3 || (this.a && this.b0)) { this.clear(); this.b0 = false; beep(500, 300, .06, 'square', .04); return; } const pin = Sp(.05, mat(C.red, glow(C.red, 2)), h.p.x, h.p.y, h.p.z); A.scene.add(pin); this.marks.push(pin);
      if (!this.a) { this.a = h.p.clone(); beep(1200, 0, .05, 'square', .04); msg('📐 ' + tr('Başlangıç işaretlendi'), .8); } else { const b = h.p.clone(), L = this.a.distanceTo(b); const bm = beamM(0x7dff8a); H.kSet(bm, this.a, b); A.scene.add(bm); this.marks.push(bm); const s = textSprite(L.toFixed(2) + ' m', '#7dff8a'); s.position.copy(this.a).lerp(b, .5); s.position.y += .3; A.scene.add(s); this.marks.push(s); this.b0 = true; beep(1600, 0, .08, 'square', .05); msg('📐 ' + L.toFixed(2) + ' m · ↕ ' + (b.y - this.a.y).toFixed(2) + ' m', 2); } },
    off() { this.clear(); this.down0 && 0; if (this.bm) { detach(this.bm); this.bm = null; } if (this.lb) { detach(this.lb); this.lb = null; } },
    tick(dt) { if (!this.held) { if (this.bm) { detach(this.bm); this.bm = null; detach(this.lb); this.lb = null; } return; } const h = aimHit(150), s = hand(V3()); if (!this.bm) { this.bm = beamM(0xff3030); A.scene.add(this.bm); } H.kSet(this.bm, s, h.p); this.uT = (this.uT || 0) - dt;
      if (this.uT <= 0) { this.uT = .2; const L = A.pos.distanceTo(h.p), dy = h.p.y - A.pos.y; if (this.lb) detach(this.lb); this.lb = textSprite(L.toFixed(1) + ' m  ↕' + (dy >= 0 ? '+' : '') + dy.toFixed(1)); A.scene.add(this.lb); } if (this.lb) { this.lb.position.copy(h.p); this.lb.position.y += .35; const k = Math.max(1, A.camera.position.distanceTo(h.p) / 6); this.lb.scale.set(1.2 * k, .3 * k, 1); } } });

  /* ========== ⏱️ KRONOMETRE ========== */
  let KR = null; const krEl = () => { if (KR) return KR; KR = document.createElement('div'); KR.id = 'e2Krono'; KR.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 70px);left:50%;transform:translateX(-50%);z-index:30;pointer-events:none;font:700 22px/1.25 ui-monospace,Menlo,monospace;color:#e8f0ff;background:rgba(18,22,30,.78);padding:8px 16px;border-radius:20px;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.35);display:none'; document.body.appendChild(KR); return KR; };
  const fmt = s => { const m = Math.floor(s / 60), r = s - m * 60; return String(m).padStart(2, '0') + ':' + r.toFixed(2).padStart(5, '0'); };
  add({ id: 'kronometre', name: 'Kronometre', icon: '⏱️', desc: 'Bas: başlat / durdur. Çalışırken sağ tık: tur kaydet (son 3 tur görünür). Dururken sağ tık: sıfırla. Parkurda, yarışta, kaydırakta rekorunu ölç!',
    build() { const g = Gp(Cy(.06, .06, .025, C.steel, 0, 0, 0, PI / 2, 0, 0, MET), Cy(.052, .052, .027, C.wht, 0, 0, 0, PI / 2, 0, 0, GLOSS), Cy(.012, .012, .03, C.steel, 0, .07, 0, 0, 0, 0, MET), Bx(.004, .04, .03, C.red, 0, .015, 0, 0, 0, 0, GLOSS)); g.userData.hand = g.children[3]; return g; },
    arms() { return AR.chest; }, t: 0, run: false, laps: [],
    on() { krEl().style.display = 'block'; this.draw(); }, off() { if (KR) KR.style.display = 'none'; },
    down() { this.run = !this.run; beep(this.run ? 1500 : 1000, 0, .06, 'square', .05); if (!this.run) msg('⏱️ ' + fmt(this.t), 1.5); },
    down2() { if (this.run) { this.laps.push(this.t); beep(1800, 0, .04, 'square', .04); } else { this.t = 0; this.laps = []; beep(700, 0, .05, 'square', .04); } this.draw(); },
    draw() { if (!KR) return; const L = this.laps.slice(-3).map((t, i, a) => '<div style="font-size:13px;opacity:.8">' + tr('Tur') + ' ' + (this.laps.length - a.length + i + 1) + ' · ' + fmt(t - (this.laps[this.laps.length - a.length + i - 1] || 0)) + '</div>').join(''); const s = '⏱️ ' + fmt(this.t) + (this.run ? '' : ' ⏸') + L; if (KR.__s !== s) { KR.__s = s; KR.innerHTML = s; } },
    tick(dt) { if (this.run) this.t += dt; this.dT = (this.dT || 0) - dt; if (this.dT <= 0) { this.dT = .05; this.draw(); } if (this.model) this.model.userData.hand.rotation.x = -(this.t % 60) / 60 * TAU; } });
  F.onTick && F.onTick(dt => { const K = ITEMS.find(o => o.id === 'kronometre'); if (K && K.run && A.eq !== 'kronometre') K.t += dt; });

  /* ========== 🫙 ATEŞBÖCEĞİ KAVANOZU ========== */
  const FLY_G = new T.SphereGeometry(.03, 6, 5);
  const swarm = n => { const a = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(FLY_G, new T.MeshBasicMaterial({ color: 0xd9ff6a, toneMapped: false, transparent: true })); m.material.color.multiplyScalar(2.4); a.push({ m, ph: rnd(0, TAU), r: rnd(.6, 2.2), h: rnd(.3, 2.2), sp: rnd(.4, 1.2), bl: rnd(.5, 2), p: V3() }); A.scene.add(m); } return a; };
  const swarmTick = (S, c, dt, tight) => { for (const f of S) { f.ph += dt * f.sp; const r = tight ? f.r * .4 : f.r; const tg = V3(c.x + Math.cos(f.ph) * r + Math.sin(f.ph * 2.3) * .3, c.y + f.h * (tight ? .5 : 1) + Math.sin(f.ph * 1.7) * .3, c.z + Math.sin(f.ph * 1.1) * r); f.p.lerp(tg, 1 - Math.exp(-dt * 2)); f.m.position.copy(f.p); const b = Math.max(0, Math.sin(A.time * f.bl + f.ph * 3)); f.m.material.opacity = .25 + b * .75; f.m.scale.setScalar(.6 + b * .6); } };
  add({ id: 'atesbocegi', name: 'Ateşböceği kavanozu', icon: '🫙', desc: 'Bas: kavanozu aç — 24 ateşböceği uçup etrafında yanıp sönerek dolaşır (gece çok güzel, etrafı aydınlatırlar). Tekrar bas: kavanoza geri çağır. Sağ tık: baktığın yere gönder, orada toplanıp ışık saçarlar.',
    build() { const g = Gp(Cy(.07, .07, .16, mat(0xe8f4ff, { transparent: true, opacity: .35, roughness: .05 }), 0, 0, 0), Cy(.072, .072, .03, C.wood, 0, .095, 0, 0, 0, 0, MATTE)); const in1 = []; for (let i = 0; i < 5; i++) { const f = Sp(.012, mat(0xd9ff6a, glow(0xb8ff3a, 3)), rnd(-.04, .04), rnd(-.05, .05), rnd(-.04, .04)); g.add(f); in1.push(f); } g.userData.in = in1; return g; }, arms() { return AR.chest; }, mode: 0,
    down() { if (this.mode) { this.mode = 0; beep(1200, 600, .3, 'sine', .04); return; } this.mode = 1; if (!this.S) { this.S = swarm(24); const h = hand(V3()); for (const f of this.S) f.p.copy(h); } for (let i = 0; i < 6; i++) beep(rnd(2000, 3000), 0, .05, 'sine', .02, i * .05); },
    down2() { if (!this.mode) this.down(); this.mode = 2; this.tg = aimHit(40).p.clone(); this.tg.y -= .3; beep(1500, 2200, .2, 'sine', .04); },
    off() { if (this.S) for (const f of this.S) detach(f.m); this.S = null; this.mode = 0; freeLight('bocek'); },
    netState() { if (!this.mode) return null; const c = this.mode === 2 ? this.tg : A.pos; return [this.mode, Math.round(c.x * 10) / 10, Math.round(c.y * 10) / 10, Math.round(c.z * 10) / 10]; },
    netAv(R, av, xs) { if (!xs) { if (R.S) { for (const f of R.S) detach(f.m); R.S = null; } return; } if (!R.S) { R.S = swarm(14); for (const f of R.S) f.p.copy(av.holder.position); } swarmTick(R.S, xs[0] === 2 ? V3(xs[1], xs[2], xs[3]) : av.holder.position, 1 / 60, xs[0] === 2); }, netClear(R) { if (R.S) for (const f of R.S) detach(f.m); R.S = null; },
    tick(dt) { if (this.model) for (const f of this.model.userData.in) f.visible = !this.mode && Math.sin(A.time * 3 + f.position.x * 90) > 0; if (!this.S) return;
      if (!this.mode) { const h = hand(V3()); let all = true; for (const f of this.S) { f.p.lerp(h, 1 - Math.exp(-dt * 4)); f.m.position.copy(f.p); if (f.p.distanceTo(h) > .15) all = false; } if (all) { for (const f of this.S) detach(f.m); this.S = null; freeLight('bocek'); } return; }
      const c = this.mode === 2 ? this.tg : A.pos; swarmTick(this.S, c, dt, this.mode === 2); const L = A.night ? getLight('bocek') : null; if (L) { L.color.setHex(0xd9ff6a); L.distance = 9; L.intensity = 1.6 + Math.sin(A.time * 2) * .4; L.position.set(c.x, c.y + 1.2, c.z); } else freeLight('bocek'); } });

  /* ========== 🌀 PORTAL ÇİFTİ ========== */
  const swirlTex = c => canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); for (let t = 0; t < 1; t += .02) { const a = t * 7 + i * TAU / 5, r = t * w * .45; t === 0 ? x.moveTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r) : x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } x.stroke(); } });
  const PCOL = [[0x2f9bff, '#2f9bff'], [0xff8c1a, '#ff8c1a']];
  MK.portal = d => { const p = a2v(d.p), c = PCOL[d.c ? 1 : 0], g = new T.Group(); const ring = new T.Mesh(new T.TorusGeometry(.75, .07, 10, 40), new T.MeshStandardMaterial({ color: c[0], emissive: c[0], emissiveIntensity: 2.2, roughness: .3 })); ring.scale.y = 1.4; const disc = new T.Mesh(new T.CircleGeometry(.72, 32), new T.MeshBasicMaterial({ map: swirlTex(c[1]), transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false })); disc.scale.y = 1.4; g.add(ring, disc); g.position.copy(p); g.position.y += 1.1; g.rotation.y = d.ry || 0; g.userData.disc = disc;
    return addProp(g, 'portal', { max: 2, col: d.c ? 1 : 0, ry: d.ry || 0, base: p.clone(), tick(q, dt) { q.m.userData.disc.rotation.z -= dt * 2.5; q.m.children[0].material.emissiveIntensity = 2 + Math.sin(A.time * 4) * .4; if (Math.random() < dt * 10) { const a = rnd(0, TAU), w = V3(Math.cos(a) * .8, Math.sin(a) * 1.1, 0).applyAxisAngle(V3(0, 1, 0), q.ry).add(q.m.position); bit(w.x, w.y, w.z, 0, 0, 0, { c: c[0], s: .04, g: 0, glow: 3, life: .5 }); } } }); };
  const PT = { cd: 0 };
  GLOBAL.push(dt => { PT.cd -= dt; if (PT.cd > 0) return; const P = A.pos; for (const a of PROPS) { if (a.kind !== 'portal' || a.key !== A.curKey) continue; const b0 = a.base; if (Math.hypot(P.x - b0.x, P.z - b0.z) > .65 || P.y < b0.y - .5 || P.y > b0.y + 1.5) continue; const b = PROPS.find(q => q.kind === 'portal' && q !== a && q.owner === a.owner && q.col !== a.col && q.key === a.key); if (!b) continue;
    const f = V3(Math.sin(b.ry), 0, Math.cos(b.ry)), to = b.base.clone().addScaledVector(f, 1.3); to.y = A.groundAt(to.x, to.z, b.base.y + 1.5); const sp = Math.max(4, Math.hypot(A.vel.x, A.vel.z)); P.copy(to); A.vel.x = f.x * sp; A.vel.z = f.z * sp; A.vy = Math.max(A.vy, 0); PT.cd = 1;
    for (let i = 0; i < 30; i++) bit(to.x, to.y + 1, to.z, rnd(-3, 3), rnd(-2, 3), rnd(-3, 3), { c: PCOL[b.col][0], s: .05, g: 0, glow: 3, life: .6 }); beep(300, 1500, .25, 'sine', .08); beep(1500, 300, .25, 'sine', .05, .1); break; } });
  add({ id: 'portal', name: 'Portal çifti', icon: '🌀', desc: 'Bas: baktığın yere mavi portal aç. Sağ tık: turuncu portal aç. Birinin içinden yürüyünce öbüründen çıkarsın (hızın korunur)! Arkadaşların da senin portallarını kullanabilir.',
    build() { return Gp(Cy(.03, .035, .2, C.dark, 0, 0, -.05, PI / 2, 0, 0, MET), To(.05, .012, 0x2f9bff, 0, 0, .07, 0, 0, 0, glow(0x2f9bff, 2)), To(.035, .01, 0xff8c1a, 0, 0, .09, 0, 0, 0, glow(0xff8c1a, 2))); }, arms(ap) { return aimArm(ap); },
    open(c) { if (!A.canAct) return; const h = aimHit(40); let p = h.p.clone(), ry; if (h.nrm && Math.abs(h.nrm.y) < .6) { ry = Math.atan2(h.nrm.x, h.nrm.z); p.addScaledVector(h.nrm, .15); } else ry = Math.atan2(A.pos.x - p.x, A.pos.z - p.z); p.y = A.groundAt(p.x, p.z, p.y + 1); for (const q of mine('portal')) if (q.col === c) removeProp(q); netSpawn('portal', { p: v2a(p), ry, c }); beep(c ? 500 : 700, c ? 1200 : 1600, .3, 'sine', .07); },
    down() { this.open(0); }, down2() { this.open(1); } });

  /* ---------- 🌐 arkadaşlarda da görünsün: dev köpük, kronometre, paten / ay ayakkabısı / vantuz, lazer metre ölçümü ---------- */
  { const Fi = id => ITEMS.find(o => o.id === id), rm = (R, k) => { if (R[k]) { detach(R[k]); R[k] = null; } }, rmA = (R, k) => { for (const m of R[k] || []) detach(m); R[k] = null; };
    { const it = Fi('kopuk'); it.netState = function () { return this.big ? 1 : null; }; it.netAv = (R, av, xs) => { if (xs && !R.kb) { R.kb = new T.Mesh(BUBG, BUBM); R.kb.scale.setScalar(1.1); R.kb.position.y = .95; av.holder.add(R.kb); } if (!xs) rm(R, 'kb'); else R.kb.rotation.y += .02; }; it.netClear = R => rm(R, 'kb'); }
    const limbs = (id, mk, which) => { const it = Fi(id); it.netState = function () { return 1; }; it.netAv = (R, av) => { if (R['lm_' + id] || !av.rig) return; R['lm_' + id] = []; const L = which === 'feet' ? [av.rig.legL.kn, av.rig.legR.kn] : [av.rig.armL.el, av.rig.armR.el]; for (const b of L) { const m = mk(); m.position.set(0, which === 'feet' ? -.47 : -.34, which === 'feet' ? .03 : 0); b.add(m); R['lm_' + id].push(m); } }; it.netClear = R => rmA(R, 'lm_' + id); };
    limbs('paten', skate, 'feet'); limbs('ayayakkabi', moonShoe, 'feet'); limbs('vantuz', cup, 'hands');
    { const it = Fi('kronometre'); it.netState = function () { return this.run || this.t > 0 ? [Math.round(this.t * 10) / 10, this.run ? 1 : 0] : null; };
      it.netAv = (R, av, xs) => { if (!Array.isArray(xs)) { rm(R, 'kr'); return; } if (!R.kr) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; R.kr = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); R.kr.scale.set(1.3, .32, 1); R.kr.position.y = 2.75; R.kr.renderOrder = 9; R.kr.userData.c = c; av.holder.add(R.kr); }
        const s = '⏱️ ' + fmt(xs[0]) + (xs[1] ? '' : ' ⏸'); if (R.kr.userData.s !== s) { R.kr.userData.s = s; const c = R.kr.userData.c, g = c.getContext('2d'); g.clearRect(0, 0, 256, 64); g.fillStyle = 'rgba(18,22,30,.8)'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 248, 56, 22) : g.rect(4, 4, 248, 56); g.fill(); g.fillStyle = '#e8f0ff'; g.font = 'bold 30px ui-monospace,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 34); R.kr.material.map.needsUpdate = true; } };
      it.netClear = R => rm(R, 'kr'); }
    { const it = Fi('olcum'), d2 = it.down2; it.down2 = function () { const n0 = this.marks.length; d2.call(this); if (this.b0 && this.marks.length > n0 && this.a) { const b = this.marks[this.marks.length - 3] && this.marks[this.marks.length - 3].position; if (b) netEv('ol', this.a.x, this.a.y, this.a.z, b.x, b.y, b.z); } }; }
    NEVH.ol = a => { const A0 = V3(a[0], a[1], a[2]), B0 = V3(a[3], a[4], a[5]), bm = beamM(0x7dff8a); H.kSet(bm, A0, B0); A.scene.add(bm); const s = textSprite(A0.distanceTo(B0).toFixed(2) + ' m', '#7dff8a'); s.position.copy(A0).lerp(B0, .5); s.position.y += .3; A.scene.add(s); setTimeout(() => { detach(bm); detach(s); }, 20000); }; }
  window.__sftEsya2 = { ITEMS, BUBS, HOOPS, SLIDES, POOLS, LEV };
  console.log('🎒 esyalar2.js: ' + ITEMS.length + ' yeni eşya');
}
})();
