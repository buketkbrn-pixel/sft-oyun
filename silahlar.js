/* 🔫 S.F.T · silahlar.js — envanterde silahların yanına 10 yeni, her biri farklı çalışan 3D silah (tasarımlar bu oyuna özgüdür).
   ⚡ Yıldırım Mızrağı   — basılı tut: güç topla, bırak: fırlat; düştüğü yere gökten yıldırım iner · sağ tık / R: mızrağı geri çağır (dönerken önüne çıkanı vurur)
   🌀 Dönen Disk        — fırlat: hedeften hedefe seker (en çok 4), sonra eline döner · sağ tık / R: duvarlardan seken atış
   ⚒️ Yerçekimi Çekici  — yerde: yere vur, şok dalgası · havada: aşağı dal, ne kadar yüksekten inersen dalga o kadar büyük · sağ tık / R: basılı tut, bırak: süper zıplama
   ❄️ Buz Arbaleti      — buz oku: vurduğunu buz kalıbına hapseder (birkaç saniye) · sağ tık / R: önüne buz sütunlarından duvar (üstüne çıkılır, sonra erir)
   🌪️ Hava Topu         — hava halkası: önündekileri uzağa iter · sağ tık / R: kendini ters yöne fırlat (aşağı bakarsan havalanırsın)
   🕳️ Kara Delik Bombası — at: yere düşünce açılır, çevresindekileri içine çeker, sonra patlayıp savurur · sağ tık / R: erken patlat
   💫 Işınlanma Hançeri — fırlat: saplandığı yere · sağ tık / R: hançerin yanına ışınlan (hançer elinde değilse kısa ışınlanma atılışı)
   🪢 Plazma Kırbacı    — önündeki geniş yayı kırbaçlar · sağ tık / R (basılı): kement — insanı / topu kendine çeker, duvara / ağaca / deve tutunursa seni oraya çeker
   🔆 Işın Tüfeği       — basılı tut: sürekli ışın, duvardan bir kez yansır, ısınır (aşırı ısınınca soğuması beklenir) · sağ tık / R: her şeyi delen şarjlı atış
   🎆 Havai Fişek Atar  — hedef arayan roket: canavar, taş devin ensesi, insan; renkli patlar · sağ tık / R: gökyüzüne havai fişek gösterisi
   İnsanlar asla ölmez: düşer, donar, sersemler, kalkar. Canavarlara, Taş Deve (boss) ve Surlu Şehrin taş devlerine işler. Okulda silah yok (okul kuralı).
   Telefonda: saldırı düğmesi = sol tık, sağdaki mor düğme = sağ tık. Arkadaşlar elindeki silahı ve büyük efektleri (yıldırım, dalga, kara delik, havai fişek, ışınlanma) görür. */
(() => {
'use strict';
const boot = () => {
  const G = window.__sftG, E = window.__sftEsya;
  if (!G || !G.fx || !G.THREE || !G.scene || !E || !E.H) return setTimeout(boot, 400);
  try { init(G, E); } catch (e) { console.error('silahlar.js', e); }
};
boot();

function init(G, E) {
  const F = G.fx, A = F.api, T = G.THREE, H = E.H, N = A.net, PI = Math.PI, TAU = PI * 2;
  const { mat, MET, GLOSS, MATTE, glow, Bx, Cy, Sp, Co, To, Gp, beep, hiss, loopSnd, bit, burst, launch, dropProj, eachNpc, knock, wobble, stars, getLight, freeLight, ONAREA, aim, hand, worldOf, AR, aimArm, swingArm, throwArm, kRayNpc, sabreStrip } = H;
  const tr = s => (G.adT ? G.adT(s) : s), V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), tv = V3(), tv2 = V3(), tv3 = V3();
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, pick = a => a[Math.floor(Math.random() * a.length)];
  const msg = (t, d = 1.6) => { try { A.showMsg(t, d); } catch (e) {} }, sfx = (id, o) => { try { A.play(id, o || {}); } catch (e) {} };
  const dev = () => window.__devler && window.__devler.D && window.__devler.D.on ? window.__devler : null;
  const r2 = v => Math.round(v * 100) / 100, a3 = v => [r2(v.x), r2(v.y), r2(v.z)], v3 = a => V3(a[0], a[1], a[2]);
  const ORANGE = 0xff7a1a, DARK = 0x262b33, STEEL = 0xd5dde6, NAVY = 0x1f3556;

  /* ---------- 🎯 hedefler: insanlar (zararsız), canavarlar, Taş Dev, Surlu Şehrin devleri ---------- */
  function monsIn(p, R, f) { for (const m of A.monsters) { if (!A.monAlive(m)) continue; const q = m.holder.position, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < R + .8 && p.y > q.y - R - .5 && p.y < q.y + 2.8 + R) f(m, d, q); } }
  function bossIn(p, R) { const b = A.bossInfo(); if (!b) return null; const d = Math.hypot(b.x - p.x, b.z - p.z) - b.R; return d < R && p.y > b.y - R && p.y < b.y + b.H + R ? b : null; }
  function strike(p, R, o = {}) {
    let n = 0; const dmg = o.dmg ?? 40, push = o.push ?? 6, up = o.up ?? 4;
    eachNpc(p, R, (nn, d, q) => { const dir = V3(q.x - p.x, 0, q.z - p.z); if (dir.lengthSq() < 1e-4) dir.set(rnd(-1, 1), 0, rnd(-1, 1)); dir.normalize(); if (o.npc) o.npc(nn, dir, d); else knock(nn, dir, push * (1 - d / R * .5), up); n++; });
    monsIn(p, R, (m, d, q) => { const dir = V3(q.x - p.x, 0, q.z - p.z).normalize(); if (o.mon) o.mon(m, dir, d); else A.hurtMon(m, dmg * (1 - Math.min(1, d / (R + .8)) * .5), dir); n++; });
    if (bossIn(p, R)) { A.hitBoss(dmg * (o.bossK ?? 1), p); n++; }
    const D = dev(); if (D) { try { if (D.hit(p, Math.max(.8, R * (o.devK ?? .5)), o.dev || 'hit')) n++; } catch (e) {} }
    return n;
  }
  // ışın: dünya (A.web.ray: engel, yer, araç, arena canavarı, Taş Dev) + insanlar
  function wRay(o, d, max = 300) {
    const r = A.web.ray(o, d, max); let t = r.t, kind = 'world', ref = null, n = r.n;
    if (r.kind === 'sky') kind = 'sky'; else if (r.kind === 'mon') { kind = 'mon'; ref = r.mon; } else if (r.ob && r.ob.giant) { kind = 'giant'; ref = r.ob.giant; }
    const hn = kRayNpc(o, d, t); if (hn) { t = hn.t; kind = 'npc'; ref = hn.n; n = null; }
    return { t, p: o.clone().addScaledVector(d, t), kind, ref, n };
  }
  function hitOne(h, dir, o = {}) {   // tek hedefe vuruş (ışın / mermi)
    if (!h) return; dir = dir.clone().setY(0).normalize();
    if (h.kind === 'npc' && h.ref) { if (o.npc) o.npc(h.ref, dir); else knock(h.ref, dir, o.push ?? 5, o.up ?? 3); }
    else if (h.kind === 'mon' && h.ref) { if (o.mon) o.mon(h.ref, dir); else A.hurtMon(h.ref, o.dmg ?? 40, dir); }
    else if (h.kind === 'giant') { const D = dev(); if (D) D.hit(h.p, o.devR ?? .9, o.dev || 'hit'); }
  }
  const camRay = (max = 300) => { const o = A.camera.position.clone(), d = aim(V3()).normalize(); return { o, d, h: wRay(o, d, max) }; };
  // 🏹 hızlı mermiler kare atlamasın: son konumdan bu kareye kadar olan çizgi boyunca insan / canavar / Taş Dev / dev ara
  function sweep(pr) {
    const p = pr.m.position; if (!pr.lp) { pr.lp = p.clone(); return null; } const dir = V3().subVectors(p, pr.lp), L = dir.length(); if (L < 1e-4) return null; dir.multiplyScalar(1 / L);
    const a = pr.lp.clone(); pr.lp.copy(p); const hn = kRayNpc(a.clone().addScaledVector(dir, -.6), dir, L + .6); let best = hn ? { kind: 'npc', ref: hn.n, t: hn.t - .6 } : null;
    for (let s = 0; s <= L + .01; s += .6) { if (best && s > best.t) break; const q = a.clone().addScaledVector(dir, Math.min(s, L)); let hit = null;
      monsIn(q, .15, m => { hit = hit || { kind: 'mon', ref: m }; }); if (!hit && bossIn(q, .1)) hit = { kind: 'boss' };
      if (!hit) { const D = dev(); if (D) { const g = D.near(q, .15).find(gg => q.y < gg.H * 1.05 + gg.pos.y && q.y > gg.pos.y - .5); if (g) hit = { kind: 'giant', ref: g }; } }
      if (hit) { hit.t = Math.min(s, L); best = hit; break; } }
    if (best) { best.p = a.clone().addScaledVector(dir, Math.max(0, best.t)); best.dir = dir; } return best;
  }
  const tipOf = (it, o = V3()) => { const t = it.model && it.model.userData.tip; if (t && it.model.parent) return worldOf(t, o); return hand(o); };

  /* ---------- ✨ efektler (ışık havuzundan tek ışık) ---------- */
  const FXL = [];
  const addM = (c, op = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false });
  function fx(m, life, upd) { A.scene.add(m); const f = { m, t: 0, life, upd }; FXL.push(f); return f; }
  function fxEnd(f) { if (f.m.parent) f.m.parent.remove(f.m); f.m.traverse(o => { if (o.isMesh && o.material && o.material.userData.own) o.material.dispose(); }); }
  const own = m => { m.userData.own = true; return m; };
  const FL = { t: 0, dur: 0, I: 0 };
  function flash(p, c, I = 6, dur = .35, dist = 30) { const l = getLight('silah'); if (!l) return; l.color.setHex(c); l.position.copy(p); l.distance = dist; l.intensity = I; FL.t = 0; FL.dur = dur; FL.I = I; FL.l = l; }
  const GEO = { sph: new T.SphereGeometry(1, 16, 12), ring: new T.RingGeometry(.86, 1, 56).rotateX(-PI / 2), tor: new T.TorusGeometry(1, .14, 8, 36), cyl: new T.CylinderGeometry(1, 1, 1, 8, 1, true), box: new T.BoxGeometry(1, 1, 1), cone: new T.ConeGeometry(1, 1, 6) };
  function ring(p, R, c = 0xffffff, dur = .6, y = .08) {
    const m = new T.Mesh(GEO.ring, own(addM(c, .85))); m.position.set(p.x, p.y + y, p.z);
    fx(m, dur, (f, dt, k) => { const s = .4 + R * (1 - Math.pow(1 - k, 2.2)); m.scale.set(s, 1, s); m.material.opacity = .85 * (1 - k); });
  }
  function ball(p, r, c, dur = .4) { const m = new T.Mesh(GEO.sph, own(addM(c, .9))); m.position.copy(p); fx(m, dur, (f, dt, k) => { m.scale.setScalar(r * (.3 + k)); m.material.opacity = .9 * (1 - k); }); }
  function dustRing(p, R, n = 24, c = 0xcdbb96) { for (let i = 0; i < n; i++) { const a = i / n * TAU; A.spawnDust(p.x + Math.cos(a) * R * .5, p.y + .2, p.z + Math.sin(a) * R * .5, R * .25, 1.6, Math.cos(a) * 3, Math.sin(a) * 3, c); } }
  function segMesh(a, b, r, m) { const g = new T.Mesh(GEO.cyl, m); setSeg(g, a, b, r); return g; }
  function setSeg(g, a, b, r) { tv.subVectors(b, a); const L = tv.length(); g.position.copy(a).addScaledVector(tv, .5); g.scale.set(r, Math.max(.001, L), r); if (L > 1e-5) g.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, tv.multiplyScalar(1 / L)); }
  // ⚡ yıldırım (yalnızca görüntü)
  function boltFx(p) {
    const g = new T.Group(), core = own(addM(0xffffff, 1)), glo = own(addM(0x7fd8ff, .5)); let a = V3(p.x + rnd(-6, 6), p.y + 70, p.z + rnd(-6, 6));
    for (let i = 1; i <= 9; i++) { const k = i / 9, b = V3(lerp(a.x, p.x, .35) + (i < 9 ? rnd(-2.2, 2.2) * (1 - k) : 0), lerp(p.y + 70, p.y, k), lerp(a.z, p.z, .35) + (i < 9 ? rnd(-2.2, 2.2) * (1 - k) : 0)); if (i === 9) b.copy(p);
      g.add(segMesh(a, b, .22, core), segMesh(a, b, .9, glo)); if (i % 3 === 1) { const c = V3(b.x + rnd(-5, 5), b.y - rnd(4, 10), b.z + rnd(-5, 5)); g.add(segMesh(b, c, .06, core)); } a = b; }
    fx(g, .38, (f, dt, k) => { core.opacity = k < .15 || (k > .3 && k < .45) ? 1 : .25 * (1 - k); glo.opacity = .5 * (1 - k); });
    flash(p.clone().setY(p.y + 4), 0xbfe6ff, 10, .45, 60); ring(p, 6, 0x9fe0ff, .55); ball(p.clone().setY(p.y + .5), 3, 0xbfe6ff, .3);
    beep(90, 40, .9, 'sawtooth', .35); hiss(.9, .45, 900, .5, 'lowpass'); hiss(.15, .35, 5000, 1); sfx('boom', { at: p, gain: .7 });
    A.shake = Math.max(A.shake || 0, .3 * Math.max(0, 1 - p.distanceTo(A.pos) / 60));
  }
  function shockFx(p, R, c = 0xb48cff) { ring(p, R, c, .7); ring(p, R * .6, 0xffffff, .45); dustRing(p, R, 30); flash(p.clone().setY(p.y + 1.5), c, 6, .35, R * 2.5); sfx('slam', { at: p, gain: .8 }); beep(70, 35, .6, 'sine', .45); }
  function fwFx(p, big) {   // 🎆 renkli patlama
    const cols = [0xff4d6d, 0xffd166, 0x4dd6ff, 0x7dff8a, 0xc77dff, 0xff9f1c], c1 = pick(cols), c2 = pick(cols), n = big ? 70 : 40, sp = big ? 16 : 10;
    for (let i = 0; i < n; i++) { const u = rnd(-1, 1), th = rnd(0, TAU), s = Math.sqrt(1 - u * u), v = sp * rnd(.75, 1); bit(p.x, p.y, p.z, Math.cos(th) * s * v, u * v, Math.sin(th) * s * v, { c: i % 3 ? c1 : c2, s: big ? .14 : .1, g: 3, drag: 1.4, life: big ? 1.8 : 1.1, glow: 2.5 }); }
    ball(p, big ? 6 : 3, c1, .35); flash(p, c1, big ? 9 : 6, .5, big ? 90 : 40); sfx('pop', { at: p, gain: .8 }); beep(big ? 140 : 260, 60, .5, 'triangle', .3); hiss(.6, .3, 2400, .7);
  }
  function blinkFx(p) { for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), u = rnd(-.2, 1); bit(p.x, p.y + 1, p.z, Math.cos(a) * 4, u * 4, Math.sin(a) * 4, { c: 0x5ff6e0, s: .07, g: 0, drag: 3, life: .6, glow: 2 }); } ball(p.clone().setY(p.y + 1), 1.4, 0x5ff6e0, .3); beep(1800, 400, .25, 'sine', .15); }

  /* ---------- 🌐 arkadaşlara büyük efektler ---------- */
  const netOn = () => { try { return N.on; } catch (e) { return false; } };
  const send = (ty, p, x) => { if (!netOn()) return; try { N.send(Object.assign({ k: 'zfx', ty, p: a3(p), a: A.curKey }, x || {})); } catch (e) {} };
  const prevIn = N.hook.in;
  N.hook.in = m => {
    if (!m || m.k !== 'zfx') { if (prevIn) prevIn(m); return; }
    if (m.a !== A.curKey) return; const p = v3(m.p);
    if (m.ty === 'zap') boltFx(p); else if (m.ty === 'shock') shockFx(p, m.R || 7); else if (m.ty === 'fw') fwFx(p, !!m.big); else if (m.ty === 'blink') blinkFx(p);
    else if (m.ty === 'bh') bhVisual(p, 3.5); else if (m.ty === 'pop') { ball(p, 8, 0xc77dff, .4); ring(p, 9, 0xc77dff, .6); }
    else if (m.ty === 'vortex') vortexVisual(p, v3(m.d));
  };

  /* ---------- 🖥️ nişangâh, ısı çubuğu, telefon için sağ tık düğmesi ---------- */
  const st = document.createElement('style');
  st.textContent = `#slX{position:fixed;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid rgba(255,255,255,.9);border-radius:50%;z-index:6;pointer-events:none;display:none;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
#slX:after{content:'';position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;background:#ff7a1a;border-radius:50%}#slX.on{border-color:#ff9a3a;transform:scale(1.15)}
#slHeat{position:fixed;left:50%;top:calc(50% + 22px);width:70px;height:6px;margin-left:-35px;background:rgba(0,0,0,.45);border-radius:4px;z-index:6;pointer-events:none;display:none;overflow:hidden}#slHeat i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4dd6ff,#ffd166,#ff4d4d)}
#slAlt{position:fixed;right:calc(12px + env(safe-area-inset-right));top:30%;width:64px;height:64px;border-radius:50%;border:2px solid #fff;background:rgba(120,60,200,.6);color:#fff;font:800 11px system-ui,sans-serif;z-index:7;display:none;touch-action:none;-webkit-user-select:none;user-select:none}#slAlt.on{background:rgba(200,140,255,.75)}`;
  document.head.appendChild(st);
  const cross = document.createElement('div'); cross.id = 'slX'; document.body.appendChild(cross);
  const heat = document.createElement('div'); heat.id = 'slHeat'; heat.innerHTML = '<i></i>'; document.body.appendChild(heat);
  const alt = document.createElement('button'); alt.id = 'slAlt'; document.body.appendChild(alt); let altIt = null;
  alt.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); alt.classList.add('on'); if (altIt && altIt.down2) { altIt.held2 = true; altIt.down2(A); } });
  const altUp = e => { e.preventDefault(); e.stopPropagation(); alt.classList.remove('on'); if (altIt && altIt.up2 && altIt.held2) { altIt.held2 = false; altIt.up2(A); } };
  alt.addEventListener('pointerup', altUp); alt.addEventListener('pointercancel', altUp); alt.addEventListener('contextmenu', e => e.preventDefault());
  for (const ev of ['mousedown', 'touchstart', 'click']) alt.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  function eqOn(it, label) { A.FXS.aim = true; cross.style.display = 'block'; altIt = it; alt.textContent = label; alt.style.display = A.touch ? 'block' : 'none'; it.cd = 0; it.cd2 = 0; }
  function eqOff(it) { A.FXS.aim = false; cross.style.display = 'none'; heat.style.display = 'none'; if (altIt === it) { altIt = null; alt.style.display = 'none'; } }
  const ITEMS = []; let prevId = 'bat';
  // ortak: R tuşu = sağ tık (dokunmatik fare / tek tuşlu fare için)
  const keyR = function (code) { if (code !== 'KeyR' || !this.down2) return false; this.held2 = true; this.down2(A); setTimeout(() => { if (this.held2) { this.held2 = false; if (this.up2) this.up2(A); } }, this.rHold || 120); return true; };
  function add(def) { def.after = prevId; def.key = def.key || keyR; const r = F.add(def); if (r) { ITEMS.push(r); prevId = r.id; try { E.ITEM_IDS && E.ITEM_IDS.add(r.id); } catch (e) {} } return r; }   // ITEM_IDS: arkadaşlar elindekini görsün
  const meshOf = (build) => { const m = build(); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); return m; };
  const along = (m) => { const g = new T.Group(); m.rotation.x = PI / 2; g.add(m); return g; };   // +Y modeli +Z'ye çevirir (uçuş yönü)

  /* ======================= ⚡ YILDIRIM MIZRAĞI ======================= */
  const spearModel = () => {
    const g = Gp(Cy(.017, .017, 1.6, DARK, 0, .35, 0, 0, 0, 0, MET), Cy(.021, .021, .22, NAVY, 0, 0, 0, 0, 0, 0, MATTE), Co(.024, .06, DARK, 0, -.48, 0, PI, 0, 0, MET));
    for (const y of [.5, .85, -.2]) g.add(To(.02, .006, ORANGE, 0, y, 0, PI / 2, 0, 0, GLOSS));
    const tipM = mat(0xdff6ff, glow(0x55c8ff, 1.6)), coilM = mat(0x8fe3ff, glow(0x2fb7ff, 2.2));
    g.add(Cy(.03, .022, .08, STEEL, 0, 1.17, 0, 0, 0, 0, MET), Co(.035, .3, tipM, 0, 1.36, 0, 0, 0, 0), Co(.016, .16, tipM, .045, 1.27, 0, 0, 0, -.35), Co(.016, .16, tipM, -.045, 1.27, 0, 0, 0, .35));
    for (let i = 0; i < 3; i++) g.add(To(.03, .005, coilM, 0, 1.08 + i * .035, 0, PI / 2 + .3, i, 0));
    const core = Sp(.022, coilM, 0, 1.2, 0); g.add(core); g.userData.core = core; g.userData.coilM = coilM; return g;
  };
  add({ id: 'yildirim', name: 'Yıldırım Mızrağı', icon: '⚡', desc: 'Basılı tut: güç topla, bırak: fırlat. Düştüğü yere gökten yıldırım iner, çevresini savurur. Sağ tık / R: mızrağı geri çağır (dönerken önüne çıkanı vurur).',
    build() { return spearModel(); },
    arms(ap) { if (this.ch != null) return { R: [-2.75, -.3, -1.25], k: 18 }; if (this.thT != null && this.thT < .4) return throwArm(this.thT) || AR.shoulder; return this.out ? AR.rest : { R: [-1.05, .15, -.55], k: 12 }; },
    on() { eqOn(this, 'GERİ'); this.ch = null; },
    off() { eqOff(this); this.ch = null; if (this.out) this.catchBack(true); if (this.ld) { this.ld.stop(); this.ld = null; } },
    down() { if (!A.canAct || this.out) { if (this.out) this.recall(); return; } this.ch = 0; this.ld = loopSnd('sawtooth', .025, 120); },
    up() { if (this.ch == null) return; const k = Math.min(1, this.ch / 1.1); this.ch = null; if (this.ld) { this.ld.stop(); this.ld = null; } this.throw(k); },
    down2() { this.recall(); }, rHold: 60,
    throw(k) {
      const { o, d, h } = camRay(400), p = tipOf(this, V3()); p.y = Math.max(p.y, A.pos.y + 1.2); const v = h.p.clone().sub(p).normalize().multiplyScalar(30 + k * 32); v.y += 2 + (1 - k) * 2;
      const m = along(meshOf(spearModel)); this.model.visible = false; this.thT = 0; sfx('throw', { gain: .7 }); hiss(.3, .25, 1800, 1);
      const self = this, hitMon = pr => { let hit = false; monsIn(pr.m.position, .3, () => { hit = true; }); if (!hit && bossIn(pr.m.position, .2)) hit = true; return hit; };
      this.out = launch(m, p, v, { g: 11, r: .12, life: 30, face: true, k,
        onNpc(n, pr) { self.land(pr); return false; }, onGround(pr) { self.land(pr); return 'stick'; }, onWall(pr) { self.land(pr); return 'stick'; },
        tick(pr, dt) { if (!pr.landed) { const sw = sweep(pr); if (sw) { pr.m.position.copy(sw.p); if (sw.kind === 'npc') pr.m.position.y = A.groundAt(sw.p.x, sw.p.z, sw.p.y) + .3; self.land(pr); pr.stuck = true; } else if (hitMon(pr)) { self.land(pr); pr.stuck = true; } else if (Math.random() < dt * 40) bit(pr.m.position.x, pr.m.position.y, pr.m.position.z, 0, 0, 0, { c: 0x8fe3ff, s: .05, g: 0, life: .3, glow: 2 }); } else if (pr.t - pr.landT > 7) { self.recall(); } } });
    },
    land(pr) {
      if (pr.landed) return; pr.landed = true; pr.landT = pr.t; pr.stuck = true; const p = pr.m.position.clone(); const gy = A.groundAt(p.x, p.z, p.y + .5); if (p.y < gy + .3) p.y = gy;
      boltFx(p); send('zap', p); strike(p, 5.5, { dmg: 90 + pr.k * 60, push: 8, up: 7, devK: .45 });
    },
    recall() {
      const pr = this.out; if (!pr || this.ret) return; this.ret = true; const m = pr.m, i = E.PROJ.indexOf(pr); if (i >= 0) E.PROJ.splice(i, 1);
      const hits = new Set(), self = this; sfx('zoom', { gain: .4 }); beep(300, 900, .4, 'sawtooth', .06);
      fx(m, 6, (f, dt) => { const tg = hand(V3()); tv.subVectors(tg, m.position); const d = tv.length(); if (d < 1.2) { f.t = f.life; self.catchBack(); return; }
        tv.multiplyScalar(1 / d); m.position.addScaledVector(tv, Math.min(d, 55 * dt)); m.lookAt(tg);
        eachNpc(m.position, 1.2, n => { if (!hits.has(n)) { hits.add(n); knock(n, tv.clone().setY(0).normalize(), 5, 3); } });
        monsIn(m.position, .6, mm => { if (!hits.has(mm)) { hits.add(mm); A.hurtMon(mm, 45, tv.clone().setY(0).normalize()); } });
        const D = dev(); if (D && !hits.has('d')) { const g = D.near(m.position, .4).find(gg => m.position.y < gg.H); if (g) { hits.add('d'); D.hit(m.position, .8); } }
        if (Math.random() < dt * 50) bit(m.position.x, m.position.y, m.position.z, 0, 0, 0, { c: 0x8fe3ff, s: .05, g: 0, life: .25, glow: 2 }); });
    },
    catchBack(silent) { if (this.out) { const pr = this.out; if (!this.ret) dropProj(pr); else if (pr.m.parent) pr.m.parent.remove(pr.m); } this.out = null; this.ret = false; this.model.visible = true; if (!silent) { sfx('robohit', { gain: .35 }); beep(900, 1400, .12, 'sine', .08); } },
    tick(dt) {
      if (this.thT != null) { this.thT += dt; if (this.thT > .5) this.thT = null; }
      if (this.out && !this.ret && !E.PROJ.includes(this.out)) this.catchBack(true);   // kaybolduysa eline geri gelir
      if (this.ch != null) { this.ch += dt; const k = Math.min(1, this.ch / 1.1); const u = this.model.userData; u.coilM.emissiveIntensity = 2.2 + k * 6 + Math.sin(A.time * 40) * k * 2; if (this.ld) this.ld.set(.025 + k * .05, 120 + k * 500); if (Math.random() < dt * 30 * k) { const p = worldOf(u.core, V3()); bit(p.x, p.y, p.z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), { c: 0xbff0ff, s: .03, g: 0, life: .2, glow: 3 }); } }
      else if (this.model.userData.coilM) this.model.userData.coilM.emissiveIntensity = 2.2;
    } });

  /* ======================= 🌀 DÖNEN DİSK ======================= */
  const diskModel = () => {
    const g = Gp(To(.15, .02, STEEL, 0, 0, 0, 0, 0, 0, MET), To(.11, .008, ORANGE, 0, 0, 0, 0, 0, 0, GLOSS), Cy(.045, .045, .03, DARK, 0, 0, 0, PI / 2, 0, 0, MET), Sp(.026, mat(0xffb36b, glow(ORANGE, 2.2)), 0, 0, 0, 1, 1, .6), Bx(.2, .025, .02, NAVY, 0, 0, 0, 0, 0, 0, MATTE));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, t = Co(.03, .07, STEEL, Math.cos(a) * .175, Math.sin(a) * .175, 0, 0, 0, a - PI / 2, MET, 3); t.scale.z = .25; g.add(t); }
    return g;
  };
  add({ id: 'donendisk', name: 'Dönen Disk', icon: '🌀', desc: 'Fırlat: hedeften hedefe seker (en çok 4 hedef), sonra eline döner. Sağ tık / R: duvarlardan, yerden seken atış.',
    build() { const g = diskModel(); g.rotation.y = PI / 2; return Gp(g); },
    arms() { return this.thT != null && this.thT < .4 ? throwArm(this.thT) || AR.chest : this.D ? AR.rest : AR.chest; },
    on() { eqOn(this, 'SEKME'); }, off() { eqOff(this); if (this.D) { this.D.f.t = this.D.f.life; this.D = null; } this.model.visible = true; },
    down() { this.throw('seek'); }, down2() { this.throw('bounce'); },
    throw(mode) {
      if (!A.canAct || this.D) return; const { h } = camRay(200), p = tipOf(this, V3()); const dir = h.p.clone().sub(p).normalize();
      const m = meshOf(diskModel); m.rotation.x = PI / 2; const holder = new T.Group(); holder.add(m); holder.position.copy(p);
      const S = { pos: holder.position, v: dir.multiplyScalar(36), hits: new Set(), n: 0, bnc: 0, mode, back: false, trav: 0 }, self = this;
      this.model.visible = false; this.thT = 0; sfx('throw', { gain: .6 }); hiss(.25, .2, 3200, 2);
      const lp = loopSnd('sawtooth', .02, 300);
      const f = fx(holder, 12, (ff, dt) => {
        m.rotation.z += dt * 30; const P = S.pos, sp = S.v.length(), step = sp * dt;
        if (S.back) { tv.subVectors(hand(V3()), P); const d = tv.length(); if (d < 1) { ff.t = ff.life; return; } S.v.copy(tv.multiplyScalar(1 / d)).multiplyScalar(Math.min(44, 12 + d * 3)); }
        const r = A.web.ray(P.clone(), S.v.clone().normalize(), step + .2);
        if (!S.back && r.kind !== 'sky' && r.t <= step + .2 && !(r.ob && r.ob.giant)) {
          if (S.mode === 'bounce' && S.bnc < 6 && r.n) { const n = r.n; S.v.addScaledVector(n, -2 * S.v.dot(n)); S.bnc++; sfx('robohit', { at: P, gain: .35 }); for (let i = 0; i < 6; i++) bit(r.p.x, r.p.y, r.p.z, rnd(-3, 3), rnd(0, 3), rnd(-3, 3), { c: 0xffd28a, s: .03, g: 9, life: .35, glow: 2 }); }
          else { S.back = true; sfx('robohit', { at: P, gain: .3 }); }
        }
        P.addScaledVector(S.v, dt); S.trav += step; if (!S.back && S.trav > (S.mode === 'bounce' ? 90 : 42)) S.back = true;
        if (lp) lp.set(.02, 300 + sp * 8);
        // 🎯 değdiği hedef
        const tryHit = (key, fn) => { if (S.hits.has(key)) return false; S.hits.add(key); fn(); S.n++; sfx('hit', { at: P, gain: .5 }); for (let i = 0; i < 8; i++) bit(P.x, P.y, P.z, rnd(-4, 4), rnd(0, 4), rnd(-4, 4), { c: 0xffc06b, s: .035, g: 9, life: .4, glow: 2 }); return true; };
        let got = false; const dirN = S.v.clone().setY(0).normalize();
        eachNpc(P, 1.1, (n, d, q) => { if (!got && P.y > q.y - .2 && P.y < q.y + 2.1) got = tryHit(n, () => knock(n, dirN, 5, 3)); });
        monsIn(P, .4, mm => { if (!got) got = tryHit(mm, () => A.hurtMon(mm, 50, dirN)); });
        if (!got && bossIn(P, .4)) got = tryHit('boss', () => A.hitBoss(50, P));
        const D = dev(); if (!got && D) { const g = D.near(P, .3).find(gg => P.y < gg.H * 1.05 + gg.pos.y); if (g) got = tryHit(g, () => D.hit(P, 1.1)); }
        if (got && !S.back) { if (S.mode === 'seek' && S.n < 4) { const nx = nextTarget(P, S.hits, 18); if (nx) S.v.copy(nx.sub(P).normalize().multiplyScalar(38)); else S.back = true; } else if (S.n >= 4) S.back = true; }
        if (Math.random() < dt * 40) bit(P.x, P.y, P.z, 0, 0, 0, { c: 0xffb36b, s: .04, g: 0, life: .18, glow: 2 });
      });
      f.onEnd = () => {}; S.f = f; this.D = S; const end = f.upd; f.upd = (ff, dt, k) => { end(ff, dt, k); if (ff.t >= ff.life) { if (lp) lp.stop(); self.D = null; self.model.visible = true; beep(700, 1100, .1, 'sine', .07); } };
      S.f = f;
    },
    tick(dt) { if (this.thT != null) { this.thT += dt; if (this.thT > .5) this.thT = null; } } });
  function nextTarget(p, used, R) {   // en yakın vurulmamış hedef (göğüs hizası)
    let best = null, bd = R;
    eachNpc(p, R, (n, d, q) => { if (!used.has(n) && d < bd) { bd = d; best = V3(q.x, q.y + 1.1, q.z); } });
    monsIn(p, R, (m, d, q) => { if (!used.has(m) && d < bd) { bd = d; best = V3(q.x, q.y + 1.2, q.z); } });
    const D = dev(); if (D) for (const g of D.near(p, R)) { if (used.has(g)) continue; const d = Math.hypot(g.pos.x - p.x, g.pos.z - p.z); if (d < bd) { bd = d; best = V3(g.pos.x, g.H * .45, g.pos.z); } }
    return best;
  }

  /* ======================= ⚒️ YERÇEKİMİ ÇEKİCİ ======================= */
  const hammerModel = () => {
    const pur = mat(0xd9b8ff, glow(0x9a5cff, 2.2)), g = Gp(Cy(.022, .024, .95, DARK, 0, .3, 0, 0, 0, 0, MET), Cy(.027, .027, .2, NAVY, 0, -.05, 0, 0, 0, 0, MATTE), Sp(.03, DARK, 0, -.17, 0, 1, 1, 1, MET));
    for (const y of [.12, .36]) g.add(To(.025, .006, ORANGE, 0, y, 0, PI / 2, 0, 0, GLOSS));
    g.add(Cy(.12, .12, .36, 0x3a3f4a, 0, .86, 0, PI / 2, 0, 0, MET), Cy(.13, .13, .04, DARK, 0, .86, .19, PI / 2, 0, 0, MET), Cy(.13, .13, .04, DARK, 0, .86, -.19, PI / 2, 0, 0, MET));
    for (const z of [-.1, 0, .1]) g.add(To(.123, .012, pur, 0, .86, z, 0, 0, 0));
    g.add(Cy(.07, .07, .02, pur, 0, .86, .215, PI / 2, 0, 0), Cy(.07, .07, .02, pur, 0, .86, -.215, PI / 2, 0, 0), Sp(.05, pur, 0, .99, 0, 1, .6, 1));
    g.userData.pur = pur; return g;
  };
  add({ id: 'cekimcekic', name: 'Yerçekimi Çekici', icon: '⚒️', desc: 'Yerde: yere vur, şok dalgası çevreyi savurur. Havada: aşağı dal — ne kadar yüksekten inersen dalga o kadar büyük. Sağ tık / R (basılı tut, bırak): süper zıplama.',
    build() { return hammerModel(); }, rHold: 450,
    arms() { if (this.dive) return { R: [-2.9, -.1, -.4], k: 20 }; if (this.jc != null) return { R: [-.4, .3, -.9], k: 12 }; return this.act ? swingArm(this.act.t, this.act.dur) || AR.shoulder : AR.shoulder; },
    on() { eqOn(this, 'ZIPLA'); this.dive = null; this.jc = null; }, off() { eqOff(this); this.dive = null; this.jc = null; },
    down() {
      if (!A.canAct || (this.cd || 0) > 0) return;
      if (!A.onGround && A.pos.y - A.groundAt(A.pos.x, A.pos.z, A.pos.y) > 2.2) { this.dive = { y0: A.pos.y }; A.vel.x *= .4; A.vel.z *= .4; A.vy = -45; sfx('whoosh', { gain: .7 }); beep(500, 80, .5, 'sawtooth', .08); return; }
      this.cd = .7; sfx('swing', { heavy: true }); this.act = { t: 0, dur: .6, done: false };
    },
    down2() { if (!A.canAct || !A.onGround) return; this.jc = 0; },
    up2() { if (this.jc == null) return; const k = Math.min(1, this.jc / .9); this.jc = null; A.vy = 13 + k * 14; A.onGround = false; const p = A.pos.clone(); ring(p, 3 + k * 3, 0xb48cff, .45); dustRing(p, 4, 18); sfx('boing', { gain: .6 }); beep(200, 700, .3, 'sine', .12); },
    slam(R, k) { const p = A.pos.clone(); p.y = A.groundAt(p.x, p.z, p.y + .5); shockFx(p, R); send('shock', p, { R }); A.shake = Math.max(A.shake || 0, .25 + k * .3);
      strike(p, R, { dmg: 55 * k + 25, push: 7 + 6 * k, up: 6 + 4 * k, devK: .4, mon: (m, dir, d) => { A.hurtMon(m, (55 * k + 25) * (1 - d / (R + 1) * .5), dir); m.vel.addScaledVector(dir, 8); } });
      for (const b of E.BALLS) { const q = b.m.position, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < R) { tv.set(q.x - p.x, 0, q.z - p.z).normalize(); b.v.x += tv.x * 9; b.v.z += tv.z * 9; b.v.y += 7; } } },
    tick(dt) {
      this.cd = (this.cd || 0) - dt; const pm = this.model.userData.pur;
      if (this.act) { this.act.t += dt; if (!this.act.done && this.act.t > .3) { this.act.done = true; this.slam(7, 1); } if (this.act.t > this.act.dur) this.act = null; }
      if (this.dive) { A.vy = Math.min(A.vy, -45); if (Math.random() < dt * 40) bit(A.pos.x, A.pos.y + 1, A.pos.z, rnd(-.5, .5), 4, rnd(-.5, .5), { c: 0xb48cff, s: .06, g: 0, life: .3, glow: 2 });
        if (A.onGround) { const h = Math.max(0, this.dive.y0 - A.pos.y); this.dive = null; this.cd = .5; this.slam(Math.min(24, 6 + h * .35), Math.min(2.2, 1 + h / 30)); } }
      if (this.jc != null) { this.jc += dt; if (Math.random() < dt * 20) A.spawnDust(A.pos.x, A.pos.y + .1, A.pos.z, .8, .6, 0, 0, 0xb48cff); }
      if (pm) pm.emissiveIntensity = 2.2 + (this.dive ? 4 : 0) + (this.jc != null ? Math.min(1, this.jc) * 4 : 0) + Math.sin(A.time * 5) * .5;
    } });

  /* ======================= ❄️ BUZ ARBALETİ ======================= */
  const ICE = new T.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: .55, roughness: .08, metalness: .1, emissive: 0x3a8fc0, emissiveIntensity: .35, depthWrite: false });
  const ICE2 = new T.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .8, roughness: .12, emissive: 0x2a7fb0, emissiveIntensity: .3, flatShading: true });
  const boltModel = () => Gp(Cy(.008, .008, .4, 0xbfeaff, 0, 0, 0, 0, 0, 0, glow(0x5fc8ff, 1.2)), Co(.02, .07, 0xe8fbff, 0, .23, 0, 0, 0, 0, glow(0x8fe3ff, 2)), Bx(.03, .05, .002, 0x8fe3ff, 0, -.18, 0, 0, 0, 0, glow(0x5fc8ff, 1)), Bx(.002, .05, .03, 0x8fe3ff, 0, -.18, 0, 0, 0, 0, glow(0x5fc8ff, 1)));
  const xbowModel = () => {
    const g = Gp(Bx(.05, .06, .42, 0x2c3e55, 0, .04, .06, 0, 0, 0, MATTE), Bx(.04, .1, .05, DARK, 0, -.02, -.02, -.3, 0, 0, MATTE), Bx(.045, .07, .16, 0x2c3e55, 0, .02, -.2, 0, 0, 0, MATTE),
      Bx(.01, .015, .36, ORANGE, 0, .075, .08, 0, 0, 0, GLOSS));
    for (const s of [-1, 1]) { g.add(Bx(.26, .025, .03, 0x9fdcff, s * .13, .07, .27, 0, s * -.35, 0, glow(0x4fb8ff, .6))); g.add(Sp(.016, 0xe8fbff, s * .25, .07, .2, 1, 1, 1, glow(0x8fe3ff, 2))); }
    g.add(Bx(.48, .004, .004, 0xffffff, 0, .07, .17, 0, 0, 0, MATTE));
    const b = boltModel(); b.rotation.x = PI / 2; b.position.set(0, .085, .2); g.add(b); g.userData.bolt = b;
    const tip = new T.Object3D(); tip.position.set(0, .085, .42); g.add(tip); g.userData.tip = tip; return g;
  };
  const FROZEN = [];
  function freezeNpc(n) {
    if (FROZEN.some(f => f.n === n)) return; const blk = new T.Mesh(GEO.box, ICE); blk.scale.set(1.1, 2.15, 1.1); A.scene.add(blk);
    FROZEN.push({ n, blk, t: 0, dur: 3.6, npc: true }); beep(2400, 1200, .3, 'triangle', .1); hiss(.4, .25, 6000, 2);
  }
  function freezeMon(m) { if (FROZEN.some(f => f.n === m)) return; const blk = new T.Mesh(GEO.box, ICE); blk.scale.set(1.8, 2.8, 1.8); A.scene.add(blk); FROZEN.push({ n: m, blk, t: 0, dur: 3, mon: true }); beep(2400, 1200, .3, 'triangle', .1); }
  function tickFrozen(dt) {
    for (let i = FROZEN.length - 1; i >= 0; i--) {
      const f = FROZEN[i], n = f.n, q = n.holder.position; f.t += dt;
      f.blk.position.set(q.x, q.y + f.blk.scale.y / 2 - .05, q.z);
      if (f.npc) { n.vel && n.vel.set(0, 0, 0); if (n.state !== 'thrown' && n.state !== 'held') { n.state = 'idle'; n.timer = Math.max(n.timer || 0, .5); } }
      if (f.mon) { if (!A.monAlive(n)) f.t = f.dur; else { n.vel.set(0, 0, 0); n.state = 'hurt'; n.t = 0; } }
      if (f.t >= f.dur) { A.scene.remove(f.blk); FROZEN.splice(i, 1); for (let k = 0; k < 18; k++) bit(q.x, q.y + 1, q.z, rnd(-3, 3), rnd(1, 4), rnd(-3, 3), { c: 0xcff3ff, s: .06, geo: 'b', g: 14, life: .8, floor: true }); sfx('splash', { at: q, gain: .3 }); beep(3000, 1500, .15, 'triangle', .08); if (f.npc) wobble(n, 1.5); }
    }
  }
  const WALLS = [];
  function iceWall(p, d) {
    if (WALLS.length >= 3) meltWall(WALLS[0]); const sx = -d.z, sz = d.x, W = { obs: [], g: new T.Group(), t: 0 };
    for (let i = -2; i <= 2; i++) { const x = p.x + sx * i * 1.15, z = p.z + sz * i * 1.15, gy = A.groundAt(x, z, p.y + 2), h = 3.4 + rnd(-.3, .5);
      const m = new T.Mesh(GEO.cone, ICE2); m.scale.set(.68, h, .68); m.position.set(x, gy + h / 2 - h, z); m.userData.y = gy + h / 2; m.rotation.y = rnd(0, 6); m.castShadow = true; W.g.add(m);
      const top = gy + h * .8; W.obs.push({ x, z, r: .62, h: top, top, stand: false, pass: false, ice: true }); }
    A.scene.add(W.g); for (const o of W.obs) G.obstacles.push(o); WALLS.push(W); sfx('slam', { at: p, gain: .4 }); hiss(.6, .3, 4000, 1); beep(1800, 900, .4, 'triangle', .08);
  }
  function meltWall(W) { const i = WALLS.indexOf(W); if (i >= 0) WALLS.splice(i, 1); A.scene.remove(W.g); for (const o of W.obs) { const k = G.obstacles.indexOf(o); if (k >= 0) G.obstacles.splice(k, 1); } }
  function tickWalls(dt) { for (const W of WALLS.slice()) { W.t += dt; for (const m of W.g.children) { const y = m.userData.y; if (W.t < .35) m.position.y = lerp(y - m.scale.y, y, W.t / .35); else if (W.t > 13) m.position.y = y - (W.t - 13) * 2; else m.position.y = y; } if (W.t > 13) for (const o of W.obs) o.pass = true; if (W.t > 15) meltWall(W); } }
  add({ id: 'buzarbalet', name: 'Buz Arbaleti', icon: '❄️', desc: 'Buz oku: vurduğun kişiyi / canavarı birkaç saniye buz kalıbına hapseder (kimse zarar görmez), taş devi dondurur. Sağ tık / R: önüne buz sütunlarından duvar — üstüne çıkılır, sonra erir.',
    build() { return xbowModel(); }, arms(ap) { return aimArm(ap, 16); },
    on() { eqOn(this, 'DUVAR'); }, off() { eqOff(this); },
    down() { this.fire(); this.auto = .5; },
    fire() {
      if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .42; const { h } = camRay(300), p = tipOf(this, V3()), v = h.p.clone().sub(p).normalize().multiplyScalar(75);
      const m = along(meshOf(boltModel)); sfx('thwip', { gain: .6 }); beep(900, 300, .12, 'triangle', .08); this.model.userData.bolt.visible = false; setTimeout(() => { if (this.model) this.model.userData.bolt.visible = true; }, 300);
      const icy = (pr) => { const q = pr.m.position; for (let i = 0; i < 10; i++) bit(q.x, q.y, q.z, rnd(-2, 2), rnd(0, 3), rnd(-2, 2), { c: 0xcff3ff, s: .04, geo: 'b', g: 10, life: .5 }); };
      launch(m, p, v, { g: 3, r: .06, life: 4, face: true,
        onNpc(n, pr) { freezeNpc(n); icy(pr); return true; },
        onGround(pr) { icy(pr); const q = pr.m.position; for (let i = 0; i < 3; i++) { const s = new T.Mesh(GEO.cone, ICE2), h = rnd(.3, .7); s.scale.set(.12, h, .12); s.position.set(q.x + rnd(-.4, .4), q.y + h / 2 - .1, q.z + rnd(-.4, .4)); s.rotation.set(rnd(-.4, .4), 0, rnd(-.4, .4)); fx(s, 5, (f, dt, k) => { if (k > .8) s.scale.y = h * (1 - (k - .8) * 5); }); } return 'end'; },
        onWall(pr) { icy(pr); return 'end'; },
        tick(pr) { const sw = sweep(pr); if (sw) { pr.m.position.copy(sw.p); const dir = sw.dir.clone().setY(0).normalize();
            if (sw.kind === 'npc') freezeNpc(sw.ref); else if (sw.kind === 'mon') { freezeMon(sw.ref); A.hurtMon(sw.ref, 25, dir); } else if (sw.kind === 'boss') A.hitBoss(30, sw.p); else { const D = dev(); if (D) { D.hit(sw.p, 1.5, 'freeze'); D.hit(sw.p, .3); } }
            icy(pr); return true; }
          const q = pr.m.position; let hit = null; monsIn(q, .2, mm => { hit = hit || mm; }); if (hit) { freezeMon(hit); A.hurtMon(hit, 25, pr.v.clone().setY(0).normalize()); icy(pr); return true; }
          if (bossIn(q, .2)) { A.hitBoss(30, q); icy(pr); return true; } const D = dev(); if (D && D.near(q, .2).some(g => q.y < g.H * 1.05)) { D.hit(q, 1.5, 'freeze'); D.hit(q, .3); icy(pr); return true; } } });
    },
    down2() { if (!A.canAct || (this.cd2 || 0) > 0) return; this.cd2 = 1.2; const { d, h } = camRay(30); const p = h.t < 30 ? h.p : A.camera.position.clone().addScaledVector(d, 12); const fd = V3(d.x, 0, d.z).normalize(); if (h.t < 2.5) p.copy(A.pos).addScaledVector(fd, 2.5); iceWall(p, fd); },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.cd2 = (this.cd2 || 0) - dt; if (this.held) { this.auto -= dt; if (this.auto <= 0) { this.auto = .45; this.fire(); } } } });

  /* ======================= 🌪️ HAVA TOPU ======================= */
  const airModel = () => {
    const g = Gp(Cy(.055, .055, .26, 0x3d8fb8, 0, .06, .02, PI / 2, 0, 0, GLOSS), Sp(.07, 0xd9e2ea, 0, .06, -.15, 1, 1, 1.1, MET), Bx(.035, .1, .05, DARK, 0, -.03, -.03, -.3, 0, 0, MATTE),
      Cy(.12, .06, .14, 0xe8eef3, 0, .06, .21, PI / 2, 0, 0, GLOSS), To(.12, .01, ORANGE, 0, .06, .28, 0, 0, 0, GLOSS), To(.055, .008, ORANGE, 0, .06, -.04, 0, 0, 0, GLOSS));
    const fan = new T.Group(); fan.position.set(0, .06, .2); for (let i = 0; i < 5; i++) { const b = Bx(.085, .016, .004, DARK, 0, 0, 0, 0, 0, i / 5 * TAU, MATTE); b.position.set(Math.cos(i / 5 * TAU) * .045, Math.sin(i / 5 * TAU) * .045, 0); b.rotation.set(.5, 0, i / 5 * TAU); fan.add(b); } g.add(fan); g.userData.fan = fan;
    const tip = new T.Object3D(); tip.position.set(0, .06, .3); g.add(tip); g.userData.tip = tip; return g;
  };
  function vortexVisual(p, d) { const m = new T.Mesh(GEO.tor, own(addM(0xeaf6ff, .7))); m.position.copy(p); m.lookAt(p.clone().add(d)); const S = { p: m.position, d: d.clone() };
    fx(m, .8, (f, dt, k) => { S.p.addScaledVector(S.d, 38 * dt); const s = .5 + k * 1.9; m.scale.set(s, s, s); m.rotateZ(dt * 9); m.material.opacity = .7 * (1 - k); }); return S; }
  add({ id: 'havatopu', name: 'Hava Topu', icon: '🌪️', desc: 'Hava halkası fırlatır: önündeki insanları (zararsız), topları, canavarları uzağa iter, devleri sendeletir. Sağ tık / R: kendini baktığın yönün tersine fırlat — aşağı bakarsan havalanırsın.',
    build() { return airModel(); }, arms(ap) { return aimArm(ap, 16); },
    on() { eqOn(this, 'UÇ'); }, off() { eqOff(this); },
    down() { this.blast(); this.auto = .65; },
    blast() {
      if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .55; const { h } = camRay(60), p = tipOf(this, V3()), d = h.p.clone().sub(p).normalize();
      const S = vortexVisual(p, d), hits = new Set(); send('vortex', p, { d: a3(d) }); this.spin = 1; sfx('whoosh', { gain: .8 }); hiss(.5, .45, 700, .6); A.vel.x -= d.x * 3; A.vel.z -= d.z * 3;
      fx(new T.Object3D(), .8, (f, dt, k) => { const P = S.p, R = .6 + k * 1.9, dir = d.clone().setY(0).normalize();
        eachNpc(P, R + .4, (n, dd, q) => { if (!hits.has(n) && P.y > q.y - R && P.y < q.y + 2 + R) { hits.add(n); knock(n, dir, 14, 6); } });
        monsIn(P, R, m => { if (!hits.has(m)) { hits.add(m); A.hurtMon(m, 18, dir); m.vel.addScaledVector(dir, 14); } });
        for (const b of E.BALLS) if (!hits.has(b) && b.m.position.distanceTo(P) < R + .5) { hits.add(b); b.v.addScaledVector(d, 18); b.v.y += 4; }
        const D = dev(); if (D && !hits.has('d')) { const gg = D.near(P, R).find(g => P.y < g.H); if (gg) { hits.add('d'); D.hit(P, R, 'push'); } } });
    },
    down2() { if (!A.canAct || (this.cd2 || 0) > 0) return; this.cd2 = .7; const d = aim(V3()).normalize(); A.vel.x = A.vel.x * .3 - d.x * 24; A.vel.z = A.vel.z * .3 - d.z * 24; A.vy = Math.max(A.vy * .3, -d.y * 24 + 5); A.onGround = false; try { A.web.W.fling = true; } catch (e) {}
      const p = A.pos.clone(); ring(p, 4, 0xeaf6ff, .4); for (let i = 0; i < 16; i++) bit(p.x, p.y + .4, p.z, rnd(-3, 3) + d.x * 6, rnd(-1, 2) + d.y * 6, rnd(-3, 3) + d.z * 6, { c: 0xffffff, s: .08, g: 0, drag: 3, life: .5, grow: 3 }); sfx('whoosh', { gain: .9 }); hiss(.4, .5, 500, .5); this.spin = 1; },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.cd2 = (this.cd2 || 0) - dt; if (this.held) { this.auto -= dt; if (this.auto <= 0) { this.auto = .6; this.blast(); } } this.spin = Math.max(0, (this.spin || 0) - dt * .8); const fan = this.model.userData.fan; if (fan) fan.rotation.z += dt * (2 + this.spin * 60); } });

  /* ======================= 🕳️ KARA DELİK BOMBASI ======================= */
  const bhDiskTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 30, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.28, 'rgba(255,170,80,1)'); gr.addColorStop(.45, 'rgba(200,90,255,.9)'); gr.addColorStop(.75, 'rgba(90,40,200,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(255,255,255,${Math.random() * .25})`; x.beginPath(); x.arc(128, 128, 40 + Math.random() * 80, Math.random() * 6, Math.random() * 6 + 1); x.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const orbModel = () => Gp(Sp(.085, 0x0b0b12, 0, 0, 0, 1, 1, 1, { roughness: .1, metalness: .6 }), To(.1, .012, 0xd9b8ff, 0, 0, 0, PI / 2.3, 0, 0, glow(0x9a5cff, 2.4)), Sp(.03, 0xffc58a, 0, 0, .075, 1, 1, .4, glow(ORANGE, 2)));
  function bhVisual(p, dur) {
    const g = new T.Group(); g.position.copy(p).setY(p.y + 1.6); const core = new T.Mesh(GEO.sph, new T.MeshBasicMaterial({ color: 0x000000 }));
    const disk = new T.Mesh(new T.PlaneGeometry(1, 1), own(new T.MeshBasicMaterial({ map: bhDiskTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })));
    disk.rotation.x = -PI / 2 + .35; g.add(core, disk); core.material.userData.own = true;
    fx(g, dur, (f, dt, k) => { const s = k < .1 ? k / .1 : k > .92 ? (1 - k) / .08 : 1; core.scale.setScalar(.9 * s + Math.sin(f.t * 20) * .05); disk.scale.setScalar(7 * s); disk.rotation.z += dt * 3;
      if (Math.random() < dt * 60) { const a = rnd(0, TAU), r = rnd(3, 7), P = g.position; bit(P.x + Math.cos(a) * r, P.y + rnd(-1, 1), P.z + Math.sin(a) * r, -Math.cos(a) * r * 1.6 + Math.sin(a) * 6, 0, -Math.sin(a) * r * 1.6 - Math.cos(a) * 6, { c: pick([0xc77dff, 0xffb36b, 0x7f5cff]), s: .05, g: 0, life: .55, glow: 2.5 }); } });
    return g;
  }
  add({ id: 'karadelik', name: 'Kara Delik Bombası', icon: '🕳️', desc: 'At: yere düşünce küçük bir kara delik açılır, çevresindeki insanları, topları ve canavarları içine çeker, sonra patlayıp hepsini savurur. Kimse zarar görmez. Sağ tık / R: erken patlat.',
    build() { return orbModel(); }, arms() { return this.thT != null && this.thT < .4 ? throwArm(this.thT) || AR.chest : AR.chest; },
    on() { eqOn(this, 'PATLAT'); }, off() { eqOff(this); },
    down() {
      if (!A.canAct || (this.cd || 0) > 0 || this.B) return; this.cd = 1; this.thT = 0; const { h } = camRay(80), p = tipOf(this, V3()), d = h.p.clone().sub(p).normalize(), self = this;
      const v = d.multiplyScalar(22); v.y += 4; sfx('throw', { gain: .6 }); this.model.visible = false;
      const pr = launch(meshOf(orbModel), p, v, { g: 16, r: .1, life: 8, bounce: .35, onGround: () => 'bounce', onWall: () => undefined, tick(pr2) { if (pr2.t > 1.15) { self.open(pr2.m.position.clone()); return true; } } });
      this.B = { pr, open: false };
    },
    open(p) {
      const gy = A.groundAt(p.x, p.z, p.y + .5); p.y = gy; this.model.visible = true; const B = this.B || {}; B.open = true; B.p = p; B.t = 0; B.dur = 3.6; this.B = B;
      bhVisual(p, B.dur); send('bh', p); flash(p.clone().setY(p.y + 2), 0x9a5cff, 5, .4, 30); beep(160, 40, 1.6, 'sawtooth', .15); hiss(3.4, .2, 300, .7, 'lowpass');
      const C = p.clone().setY(p.y + 1.2); eachNpc(p, 14, (n, d, q) => { tv.set(C.x - q.x, 0, C.z - q.z); const L = tv.length() || 1; A.fling(n, tv.multiplyScalar(Math.min(12, L * 1.1) / L), 5); });
    },
    pop() { const B = this.B; if (!B || !B.open) return; const p = B.p; this.B = null; this.cd = 2.5; ball(p.clone().setY(p.y + 1.6), 9, 0xc77dff, .45); ring(p, 10, 0xc77dff, .7); flash(p.clone().setY(p.y + 2), 0xffb36b, 9, .45, 50); send('pop', p); sfx('boom', { at: p, gain: .9 }); beep(80, 30, .8, 'sine', .4);
      strike(p, 9, { dmg: 70, push: 11, up: 8, devK: .35 }); A.shake = Math.max(A.shake || 0, .3 * Math.max(0, 1 - p.distanceTo(A.pos) / 40)); },
    down2() { const B = this.B; if (!B) return; if (B.open) this.pop(); else if (B.pr) { const p = B.pr.m.position.clone(); dropProj(B.pr); this.open(p); B.t = B.dur - .25; } },
    tick(dt) {
      this.cd = (this.cd || 0) - dt; if (this.thT != null) { this.thT += dt; if (this.thT > .5) this.thT = null; }
      const B = this.B; if (!B || !B.open) return; B.t += dt; const p = B.p, C = V3(p.x, p.y + 1.2, p.z);
      monsIn(p, 14, (m, d, q) => { tv.set(C.x - q.x, 0, C.z - q.z); if (d > .8) q.addScaledVector(tv.normalize(), Math.min(d, 7 * dt)); m.vel.set(0, 0, 0); B.mt = (B.mt || 0) + dt; });
      if ((B.mt || 0) > .25) { B.mt = 0; monsIn(p, 3, (m, d, q) => A.hurtMon(m, 8, tv.set(q.x - p.x, 0, q.z - p.z).normalize())); }
      for (const b of E.BALLS) { const q = b.m.position, d = q.distanceTo(C); if (d < 14 && d > .4) { tv.subVectors(C, q).normalize(); b.v.addScaledVector(tv, 30 * dt); b.v.multiplyScalar(Math.exp(-dt * 1.5)); } }
      const D = dev(); if (D) for (const g of D.near(p, 10)) g.stagT = .3;
      if (B.t >= B.dur) this.pop();
    } });

  /* ======================= 💫 IŞINLANMA HANÇERİ ======================= */
  const dagModel = () => { const gem = mat(0x9ffff0, glow(0x2fe0c8, 2.4)), g = Gp(sabreStrip(.3, .06, .03, .036, 0, .78, .007, H.SAB_M.blade), sabreStrip(.3, .06, .03, .036, .7, 1, .006, H.SAB_M.edge),
      Cy(.016, .018, .11, NAVY, 0, 0, 0, 0, 0, 0, MATTE), To(.03, .006, gem, 0, .055, 0, PI / 2, 0, 0), Sp(.017, gem, 0, -.065, 0)); g.userData.gem = gem; return g; };
  add({ id: 'isinhancer', name: 'Işınlanma Hançeri', icon: '💫', desc: 'Fırlat: saplandığı yerde bekler. Sağ tık / R: hançerin yanına ışınlan (duvar, ağaç, deve saplanmışsa oraya). Hançer elindeyse sağ tık: baktığın yöne kısa ışınlanma atılışı.',
    build() { return dagModel(); }, arms() { return this.thT != null && this.thT < .4 ? throwArm(this.thT) || AR.sword : AR.sword; },
    on() { eqOn(this, 'IŞIN'); }, off() { eqOff(this); this.back(); },
    down() {
      if (!A.canAct || (this.cd || 0) > 0 || this.out) return; this.cd = .35; this.thT = 0; const { h } = camRay(300), p = tipOf(this, V3()), d = h.p.clone().sub(p).normalize();
      const m = along(meshOf(dagModel)); this.model.visible = false; sfx('throw', { gain: .5 }); hiss(.2, .2, 4000, 2); const self = this;
      this.out = launch(m, p, d.multiplyScalar(58), { g: 5, r: .05, life: 30, face: true,
        onNpc(n, pr) { knock(n, pr.v.clone().setY(0).normalize(), 3, 2); pr.stuck = true; pr.m.position.y = A.groundAt(pr.m.position.x, pr.m.position.z, pr.m.position.y) + .05; self.ding(pr); return false; },
        onGround(pr) { self.ding(pr); return 'stick'; }, onWall(pr, n) { pr.wn = n.clone(); self.ding(pr); return 'stick'; },
        tick(pr) { if (pr.stuck) { if (pr.gref) { if (pr.gref.alive) pr.m.position.copy(pr.gref.pos).add(pr.goff); else { pr.gref = null; self.back(); } } return; } const sw = sweep(pr); if (sw) { pr.m.position.copy(sw.p); const dir = sw.dir.clone().setY(0).normalize(); pr.stuck = true;
            if (sw.kind === 'npc') { knock(sw.ref, dir, 3, 2); pr.m.position.y = A.groundAt(sw.p.x, sw.p.z, sw.p.y) + .05; } else if (sw.kind === 'mon') A.hurtMon(sw.ref, 45, dir); else if (sw.kind === 'boss') A.hitBoss(45, sw.p); else { const D = dev(); if (D) D.hit(sw.p, .6); pr.gref = sw.ref; pr.goff = sw.p.clone().sub(sw.ref.pos); }
            self.ding(pr); return; }
          const q = pr.m.position; let hit = null; monsIn(q, .15, mm => { hit = hit || mm; }); if (hit) { A.hurtMon(hit, 45, pr.v.clone().setY(0).normalize()); pr.stuck = true; self.ding(pr); }
          else if (bossIn(q, .1)) { A.hitBoss(45, q); pr.stuck = true; self.ding(pr); } } });
    },
    ding(pr) { sfx('robohit', { at: pr.m.position, gain: .3 }); const q = pr.m.position; for (let i = 0; i < 6; i++) bit(q.x, q.y, q.z, rnd(-1, 1), rnd(0, 2), rnd(-1, 1), { c: 0x5ff6e0, s: .03, g: 4, life: .4, glow: 2 }); },
    back() { if (this.out) { dropProj(this.out); this.out = null; } if (this.model) this.model.visible = true; },
    down2() {
      if (!A.canAct || (this.cd2 || 0) > 0) return; this.cd2 = .5; const P0 = A.pos.clone(); blinkFx(P0); send('blink', P0);
      if (this.out) { const pr = this.out, q = pr.m.position.clone(); if (pr.wn) q.addScaledVector(pr.wn, .5); else { tv.copy(pr.v).setY(0); if (tv.lengthSq() > 1e-4) q.addScaledVector(tv.normalize(), -.6); }
        const gy = A.groundAt(q.x, q.z, q.y + .3); A.pos.set(q.x, Math.max(gy, q.y - 1), q.z); A.vel.set(0, 0, 0); A.vy = 3; A.onGround = false; this.back(); }
      else { const d = aim(V3()); d.y = Math.max(-.3, d.y); d.normalize(); const r = A.web.ray(A.pos.clone().setY(A.pos.y + 1), d, 10), L = Math.max(0, Math.min(9, r.t - .8)); A.pos.addScaledVector(d, L); const gy = A.groundAt(A.pos.x, A.pos.z, A.pos.y + .5); if (A.pos.y < gy) A.pos.y = gy; A.vel.multiplyScalar(.5); }
      blinkFx(A.pos.clone()); send('blink', A.pos); try { if (A.FPT.on) A.FPT.z = 1.25; } catch (e) {}
    },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.cd2 = (this.cd2 || 0) - dt; if (this.thT != null) { this.thT += dt; if (this.thT > .5) this.thT = null; } const g = this.model.userData.gem; if (g) g.emissiveIntensity = 2 + Math.sin(A.time * 6) * .8 + (this.out ? 2 : 0); if (this.out && !E.PROJ.includes(this.out)) this.back(); } });

  /* ======================= 🪢 PLAZMA KIRBACI ======================= */
  const WHIP_M = addM(0xff5fd2, 1), WHIP_G = addM(0xffb0ec, .35);
  const whipModel = () => { const pm = mat(0xffb0ec, glow(0xff3fc8, 2)), g = Gp(Cy(.02, .022, .2, NAVY, 0, 0, 0, 0, 0, 0, MATTE), Cy(.026, .02, .05, DARK, 0, .12, 0, 0, 0, 0, MET), To(.024, .006, ORANGE, 0, .1, 0, PI / 2, 0, 0, GLOSS), Sp(.018, pm, 0, .15, 0));
    for (let i = 0; i < 3; i++) g.add(To(.07 - i * .008, .007, pm, .06, .03 - i * .03, 0, 0, PI / 2, 0)); g.userData.pm = pm; return g; };
  function whipCurve(a, b, sag, wave, t) { const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * PI) * sag; p.x += Math.sin(k * 9 - t * 30) * wave * k; p.z += Math.cos(k * 7 - t * 30) * wave * k; pts.push(p); } return pts; }
  function drawWhip(S, pts) {
    if (!S.g) { S.g = new T.Group(); S.segs = []; for (let i = 0; i < 16; i++) { const c = new T.Mesh(GEO.cyl, WHIP_M), o = new T.Mesh(GEO.cyl, WHIP_G); S.g.add(c, o); S.segs.push([c, o]); } A.scene.add(S.g); }
    for (let i = 0; i < 16; i++) { const r = .022 * (1 - i / 22); setSeg(S.segs[i][0], pts[i], pts[i + 1], r); setSeg(S.segs[i][1], pts[i], pts[i + 1], r * 3.5); }
    S.g.visible = true;
  }
  add({ id: 'plazmakirbac', name: 'Plazma Kırbacı', icon: '🪢', desc: 'Sol tık: önündeki geniş yayı kırbaçlar (9 m). Sağ tık / R (basılı): kement — insanı, topu, canavarı kendine çeker; duvara, ağaca, taş deve dolanırsa seni oraya çeker.',
    build() { return whipModel(); }, rHold: 700,
    arms() { if (this.L) return { R: [-PI / 2 + .1, .1, -.1], k: 18 }; if (this.lash) { const t = this.lash.t; return t < .12 ? { R: [-2.6, -.6, -.9], k: 28 } : { R: [-1.2, .7, -.1], torso: .2, k: 26 }; } return AR.rest; },
    on() { eqOn(this, 'ÇEK'); this.W = {}; }, off() { eqOff(this); this.lash = null; this.L = null; if (this.W && this.W.g) this.W.g.visible = false; },
    down() { if (!A.canAct || (this.cd || 0) > 0 || this.L) return; this.cd = .45; this.lash = { t: 0, hit: false }; sfx('swing', { gain: .6 }); },
    down2() {
      if (!A.canAct || this.L) return; const { d, h } = camRay(26); const reach = Math.min(26, h.t), tgt = h.t < 26 ? h : null;
      this.L = { t: 0, d, end: A.camera.position.clone().addScaledVector(d, reach), h: tgt, out: 0, reach, grab: null }; sfx('thwip', { gain: .6 }); hiss(.25, .25, 3000, 2);
    },
    up2() { if (this.L) { this.L = null; if (this.W.g) this.W.g.visible = false; } },
    tick(dt) {
      this.cd = (this.cd || 0) - dt; const W = this.W || (this.W = {}), hp = hand(V3()), pm = this.model.userData.pm; if (pm) pm.emissiveIntensity = 2 + Math.sin(A.time * 14) * .6;
      if (this.lash) {
        const S = this.lash; S.t += dt; const k = Math.min(1, S.t / .32), yaw = Math.atan2(aim(tv3).x, tv3.z), sw = lerp(1.1, -1.1, k * k * (3 - 2 * k)), R = 8.5 * Math.sin(Math.min(1, S.t / .12) * PI / 2);
        const tip = V3(A.pos.x + Math.sin(yaw + sw) * R, A.pos.y + 1.1 + Math.sin(k * PI) * .6, A.pos.z + Math.cos(yaw + sw) * R); drawWhip(W, whipCurve(hp, tip, 1.2 * (1 - k), .25, S.t));
        if (Math.random() < dt * 60) bit(tip.x, tip.y, tip.z, 0, 0, 0, { c: 0xff7fe0, s: .05, g: 0, life: .2, glow: 2.5 });
        if (!S.hit && S.t > .16) { S.hit = true; hiss(.09, .5, 6000, 3); beep(3000, 800, .07, 'square', .06); const P = A.pos, fd = V3(Math.sin(yaw), 0, Math.cos(yaw));
          const inArc = q => { const dx = q.x - P.x, dz = q.z - P.z, dd = Math.hypot(dx, dz); return dd < 9.2 && (dd < 1 || (dx * fd.x + dz * fd.z) / dd > .5); };
          eachNpc(P, 9.5, (n, d, q) => { if (inArc(q)) knock(n, V3(q.x - P.x, 0, q.z - P.z).normalize(), 7, 3); });
          monsIn(P, 9.2, (m, d, q) => { if (inArc(q)) A.hurtMon(m, 40, V3(q.x - P.x, 0, q.z - P.z).normalize()); });
          { const b = A.bossInfo(); if (b && Math.hypot(b.x - P.x, b.z - P.z) - b.R < 9 && inArc(V3(b.x, 0, b.z))) A.hitBoss(40, V3(b.x, P.y, b.z)); }
          const D = dev(); if (D) { const o = A.camera.position.clone(), dd = aim(V3()).normalize(); for (let s = 2; s <= 9; s += 1.2) if (D.hit(o.clone().addScaledVector(dd, s), .6)) break; } }
        if (S.t > .4) { this.lash = null; W.g && (W.g.visible = false); }
        return;
      }
      const L = this.L; if (!L) return; L.t += dt;
      if (!L.grab) { L.out = Math.min(L.reach, L.out + dt * 70); const tip = A.camera.position.clone().addScaledVector(L.d, L.out); drawWhip(W, whipCurve(hp, tip, .3, .12, L.t));
        if (L.out >= L.reach) { if (!L.h) { L.grab = 'miss'; } else { const h = L.h; L.grab = h.kind; L.ref = h.ref; L.pt = h.p.clone(); hiss(.08, .4, 5000, 3); beep(2400, 1200, .08, 'square', .05);
          if (h.kind === 'npc') { const q = h.ref.holder.position; tv.set(A.pos.x - q.x, 0, A.pos.z - q.z); const d = tv.length() || 1; A.fling(h.ref, tv.multiplyScalar(Math.min(14, d * 1.3) / d), 5); L.grab = 'done'; }
          else if (h.kind === 'mon') { A.hurtMon(h.ref, 25, tv.set(A.pos.x - h.p.x, 0, A.pos.z - h.p.z).normalize()); }
          for (const b of E.BALLS) if (b.m.position.distanceTo(h.p) < 1.5) { tv.subVectors(A.pos, b.m.position).normalize(); b.v.copy(tv.multiplyScalar(16)); b.v.y += 5; L.grab = 'done'; } } } }
      else {
        let end = L.pt || A.camera.position.clone().addScaledVector(L.d, L.reach);
        if (L.grab === 'mon' && L.ref) { const q = L.ref.holder.position; end = V3(q.x, q.y + 1.2, q.z); tv.set(A.pos.x - q.x, 0, A.pos.z - q.z); const d = tv.length(); if (d > 2) q.addScaledVector(tv.normalize(), Math.min(d - 2, 12 * dt)); if (!A.monAlive(L.ref)) L.grab = 'done'; }
        if (L.grab === 'giant' && L.ref) { end = L.pt; }
        if (L.grab === 'world' || L.grab === 'giant') { tv.subVectors(end, A.pos); tv.y -= 1; const d = tv.length(); if (d < 2) { this.up2(); A.vy = Math.max(A.vy, 5); return; } tv.normalize(); const zs = Math.min(40, Math.max(22, d)); A.vel.x = tv.x * zs; A.vel.z = tv.z * zs; A.vy = tv.y * zs + 2; A.onGround = false; }
        if (L.grab === 'miss' || L.grab === 'done') { L.out = Math.max(0, L.out - dt * 80); end = A.camera.position.clone().addScaledVector(L.d, L.out); if (L.out <= 0) { this.L = null; W.g && (W.g.visible = false); return; } }
        drawWhip(W, whipCurve(hp, end, .15, .05, L.t));
      }
    } });

  /* ======================= 🔆 IŞIN TÜFEĞİ ======================= */
  const BEAM_C = addM(0xffffff, 1), BEAM_G = addM(0x4dd6ff, .45);
  const beamModel = () => {
    const finM = new T.MeshStandardMaterial({ color: 0x4a5462, roughness: .4, metalness: .6, emissive: 0x4dd6ff, emissiveIntensity: .3 });
    const g = Gp(Bx(.05, .07, .3, 0xe8edf2, 0, .05, .03, 0, 0, 0, GLOSS), Bx(.04, .1, .05, DARK, 0, -.02, -.03, -.3, 0, 0, MATTE), Bx(.045, .06, .14, DARK, 0, .04, -.17, 0, 0, 0, MATTE),
      Cy(.016, .016, .22, 0x2b3440, 0, .06, .28, PI / 2, 0, 0, MET), Cy(.03, .022, .05, 0xe8edf2, 0, .06, .4, PI / 2, 0, 0, GLOSS), Bx(.012, .012, .22, ORANGE, .027, .06, .05, 0, 0, 0, GLOSS));
    for (let i = 0; i < 3; i++) g.add(To(.022, .005, 0x9fe8ff, 0, .06, .2 + i * .05, 0, 0, 0, glow(0x4dd6ff, 2)));
    for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.BoxGeometry(.075, .004, .05), finM); f.position.set(0, .1 + i * .012, .02); g.add(f); }
    g.add(Bx(.02, .03, .08, DARK, 0, .1 + .06, .0, 0, 0, 0, MATTE)); const lens = Sp(.018, 0xdffbff, 0, .06, .43, 1, 1, .5, glow(0x4dd6ff, 3)); g.add(lens);
    const tip = new T.Object3D(); tip.position.set(0, .06, .45); g.add(tip); g.userData.tip = tip; g.userData.fin = finM; g.userData.lens = lens; return g;
  };
  add({ id: 'isintufek', name: 'Işın Tüfeği', icon: '🔆', desc: 'Basılı tut: sürekli ışın — duvardan bir kez yansır, canavarları eritir, insanların gözünü kamaştırır (sersemler, zarar yok). Isınır: aşırı ısınınca soğuması beklenir. Sağ tık / R: her şeyi delen şarjlı atış.',
    build() { return beamModel(); }, arms(ap) { return aimArm(ap, 18); },
    on() { eqOn(this, 'ŞARJ'); heat.style.display = 'block'; this.heat = this.heat || 0; this.B = this.B || {}; }, off() { eqOff(this); this.stopBeam(); },
    stopBeam() { const B = this.B || {}; if (B.g) B.g.visible = false; if (this.hum) { this.hum.stop(); this.hum = null; } },
    seg(i) { const B = this.B; if (!B.g) { B.g = new T.Group(); B.s = []; for (let k = 0; k < 2; k++) { const c = new T.Mesh(GEO.cyl, BEAM_C), o = new T.Mesh(GEO.cyl, BEAM_G); B.g.add(c, o); B.s.push([c, o]); } A.scene.add(B.g); } return B.s[i]; },
    down2() {
      if (!A.canAct || (this.cd2 || 0) > 0 || this.over || (this.heat || 0) > .5) { if (this.over || this.heat > .5) beep(200, 150, .15, 'square', .05); return; } this.cd2 = .8; this.heat = (this.heat || 0) + .55;
      const { o, d } = camRay(), p = tipOf(this, V3()), r = A.web.ray(o.clone(), d, 220); let end = o.clone().addScaledVector(d, r.kind === 'sky' ? 220 : r.t);
      const P0 = p.clone(), dir = end.clone().sub(P0).normalize(), L = P0.distanceTo(end), hits = new Set();
      for (const n of A.npcs) { if (!n.holder) continue; const q = n.holder.position; tv.set(q.x - P0.x, q.y + 1 - P0.y, q.z - P0.z); const t = tv.dot(dir); if (t < 0 || t > L) continue; tv2.copy(P0).addScaledVector(dir, t); if (Math.hypot(tv2.x - q.x, tv2.z - q.z) < .9 && tv2.y > q.y - .3 && tv2.y < q.y + 2.2) { try { knock(n, dir.clone().setY(0).normalize(), 6, 3); } catch (e) {} } }
      for (const m of A.monsters) { if (!A.monAlive(m)) continue; const q = m.holder.position; tv.set(q.x - P0.x, q.y + 1.2 - P0.y, q.z - P0.z); const t = tv.dot(dir); if (t < 0 || t > L) continue; tv2.copy(P0).addScaledVector(dir, t); if (Math.hypot(tv2.x - q.x, tv2.z - q.z) < 1.3) A.hurtMon(m, 120, dir.clone().setY(0).normalize()); }
      if (r.kind === 'mon' && r.mon && r.mon.bossProxy) A.hitBoss(140, end);
      const D = dev(); if (D) for (let s = 1; s < L; s += 1.2) if (D.hit(P0.clone().addScaledVector(dir, s), .7) === 'nape') break;
      const g = new T.Group(), c = segMesh(P0, end, .09, own(addM(0xffffff, 1))), gl = segMesh(P0, end, .45, own(addM(0x4dd6ff, .6))); g.add(c, gl);
      fx(g, .45, (f, dt, k) => { c.material.opacity = 1 - k; gl.material.opacity = .6 * (1 - k); gl.scale.x = gl.scale.z = .45 * (1 + k * 2); });
      flash(end, 0x9fe8ff, 6, .3, 25); ball(end, 1.5, 0x9fe8ff, .3); sfx('gun', { gain: .5 }); beep(1800, 200, .45, 'sawtooth', .14); hiss(.4, .3, 3000, 1); A.shake = Math.max(A.shake || 0, .08);
    },
    tick(dt) {
      this.cd2 = (this.cd2 || 0) - dt; const u = this.model.userData;
      const firing = this.held && A.canAct && !this.over;
      if (firing) this.heat = Math.min(1, (this.heat || 0) + dt / 3.2); else this.heat = Math.max(0, (this.heat || 0) - dt / (this.over ? 1.8 : 1.4));
      if (this.heat >= 1 && !this.over) { this.over = true; msg('🔥 ' + tr('Aşırı ısındı! Soğuyor…'), 1.4); hiss(1.2, .3, 2500, .8); }
      if (this.over && this.heat <= .05) { this.over = false; beep(800, 1200, .1, 'sine', .08); }
      if (this.over && Math.random() < dt * 25) { const q = tipOf(this, V3()); bit(q.x, q.y, q.z, rnd(-.3, .3), 1.5, rnd(-.3, .3), { c: 0xeeeeee, s: .05, g: -1, drag: 1, life: .8, grow: 3 }); }
      heat.firstChild.style.width = Math.round((this.heat || 0) * 100) + '%'; if (u.fin) u.fin.emissive.setHSL(lerp(.53, 0, this.heat || 0), 1, .5), u.fin.emissiveIntensity = .3 + (this.heat || 0) * 2;
      if (!firing) { this.stopBeam(); return; }
      if (!this.hum) this.hum = loopSnd('sawtooth', .035, 160);
      const B = this.B, o = A.camera.position.clone(), d = aim(V3()).normalize(), p = tipOf(this, V3());
      const r1 = A.web.ray(o.clone(), d, 140), e1 = o.clone().addScaledVector(d, r1.kind === 'sky' ? 140 : r1.t); let hn = kRayNpc(o, d, r1.t), end1 = e1, kind = r1.kind, ref = r1.mon || (r1.ob && r1.ob.giant) || null;
      if (hn) { end1 = o.clone().addScaledVector(d, hn.t); kind = 'npc'; ref = hn.n; }
      const s1 = this.seg(0); setSeg(s1[0], p, end1, .035); setSeg(s1[1], p, end1, .13 + Math.sin(A.time * 60) * .02); B.g.visible = true;
      // ↩️ yansıma (duvar, yer)
      const s2 = this.seg(1); let end2 = null;
      if ((kind === 'obs' || kind === 'ground' || kind === 'veh') && r1.n) { const n = r1.n, rd = d.clone().addScaledVector(n, -2 * d.dot(n)).normalize(), o2 = end1.clone().addScaledVector(rd, .05), r2 = A.web.ray(o2, rd, 60); end2 = o2.clone().addScaledVector(rd, r2.kind === 'sky' ? 60 : r2.t); const h2 = kRayNpc(o2, rd, r2.t); if (h2) end2 = o2.clone().addScaledVector(rd, h2.t);
        setSeg(s2[0], end1, end2, .03); setSeg(s2[1], end1, end2, .11); s2[0].visible = s2[1].visible = true; B.r2 = { h2, mon: r2.mon, ob: r2.ob, p: end2 }; } else { s2[0].visible = s2[1].visible = false; B.r2 = null; }
      if (Math.random() < dt * 50) { for (const q of [end1, end2]) if (q) bit(q.x, q.y, q.z, rnd(-2, 2), rnd(0, 3), rnd(-2, 2), { c: pick([0xffffff, 0x9fe8ff]), s: .03, g: 9, life: .3, glow: 3 }); }
      if (u.lens) u.lens.scale.setScalar(1 + Math.sin(A.time * 50) * .2);
      this.dmgT = (this.dmgT || 0) - dt; if (this.dmgT > 0) return; this.dmgT = .1; const dir = d.clone().setY(0).normalize();
      const apply = (k, rf, pt) => {
        if (k === 'npc' && rf) { if (!rf.__dz || rf.__dz < A.time) { rf.__dz = A.time + 1.6; wobble(rf, 1.6); stars(rf, 1.6); try { rf.state = 'flee'; rf.timer = 2; } catch (e) {} } }
        else if (k === 'mon' && rf) { if (rf.bossProxy) A.hitBoss(9, pt); else A.hurtMon(rf, 9, dir); }
        else if (rf && rf.H) { const D = dev(); if (D) D.hit(pt, .6); }
      };
      apply(kind, ref, end1); if (B.r2) apply(B.r2.h2 ? 'npc' : B.r2.mon ? 'mon' : 'x', B.r2.h2 ? B.r2.h2.n : B.r2.mon || (B.r2.ob && B.r2.ob.giant) || null, B.r2.p);
    } });

  /* ======================= 🎆 HAVAİ FİŞEK ATAR ======================= */
  const rocketModel = (c) => Gp(Cy(.035, .035, .3, c, 0, 0, 0, 0, 0, 0, GLOSS), Co(.035, .1, 0xffffff, 0, .2, 0, 0, 0, 0, GLOSS), Cy(.036, .036, .03, 0xffd166, 0, .08, 0, 0, 0, 0, GLOSS),
    Bx(.11, .06, .006, 0xffd166, 0, -.14, 0, 0, 0, 0, MATTE), Bx(.006, .06, .11, 0xffd166, 0, -.14, 0, 0, 0, 0, MATTE));
  const fwModel = () => {
    const g = Gp(Bx(.04, .1, .05, DARK, 0, -.03, -.03, -.3, 0, 0, MATTE), Bx(.13, .03, .3, NAVY, 0, .04, .02, 0, 0, 0, MATTE));
    const cs = [0xe63946, 0xffd166, 0x2f80ed]; for (let i = 0; i < 3; i++) { const x = (i - 1) * .042; g.add(Cy(.02, .02, .42, cs[i], x, .085, .08, PI / 2, 0, 0, GLOSS), To(.02, .004, 0xffffff, x, .085, .29, 0, 0, 0, GLOSS), To(.02, .004, 0xffffff, x, .085, -.06, 0, 0, 0, GLOSS)); }
    g.add(Bx(.015, .04, .03, ORANGE, 0, .13, .2, 0, 0, 0, GLOSS)); const tip = new T.Object3D(); tip.position.set(0, .085, .3); g.add(tip); g.userData.tip = tip; return g;
  };
  function pickTarget(o, d) {   // önündeki 25°lik konide en iyi hedef: canavar > Taş Dev > taş devin ensesi > insan
    let best = null, bs = -1; const C = Math.cos(25 * PI / 180);
    const cand = (p, w, ref) => { tv.subVectors(p, o); const L = tv.length(); if (L < 2 || L > 95) return; const c = tv.dot(d) / L; if (c < C) return; const s = c * w - L * .002; if (s > bs) { bs = s; best = { p: p.clone(), ref }; } };
    for (const m of A.monsters) if (A.monAlive(m)) cand(V3(m.holder.position.x, m.holder.position.y + 1.2, m.holder.position.z), 1.3, m);
    const b = A.bossInfo(); if (b) cand(V3(b.x, b.y + b.H * .6, b.z), 1.25, 'boss');
    const D = dev(); if (D) for (const g of D.D.giants) if (g.alive && g.st !== 'rise') { const np = g.nape.getWorldPosition(V3()); cand(np, 1.2, { giant: g }); }
    for (const n of A.npcs) { if (!n.holder || !H.human(n)) continue; const q = n.holder.position; cand(V3(q.x, q.y + 1.1, q.z), 1, n); }
    return best;
  }
  function rocket(p, dir, tg, show) {
    const c = pick([0xe63946, 0x2f80ed, 0x9b5de5, 0x2ec4b6]), m = along(meshOf(() => rocketModel(c))); m.position.copy(p); const S = { v: dir.clone().multiplyScalar(show ? 26 : 30), t: 0, tg };
    sfx('whoosh', { gain: .5 }); hiss(.5, .25, 2000, 1);
    const f = fx(m, show ? 1.6 + rnd(0, .5) : 4, (ff, dt, k) => {
      S.t += dt; const P = m.position;
      if (!show) { const sp = Math.min(50, S.v.length() + dt * 30); if (S.tg) { let tp = S.tg.p; if (S.tg.ref && S.tg.ref.holder) tp = V3(S.tg.ref.holder.position.x, S.tg.ref.holder.position.y + 1.1, S.tg.ref.holder.position.z); else if (S.tg.ref && S.tg.ref.giant) tp = S.tg.ref.giant.nape.getWorldPosition(V3()); else if (S.tg.ref === 'boss') { const b = A.bossInfo(); if (b) tp = V3(b.x, b.y + b.H * .6, b.z); }
          S.tgp = tp; tv.subVectors(tp, P).normalize(); const cur = S.v.clone().normalize(); const ang = Math.acos(clamp(cur.dot(tv), -1, 1)), mx = 3.8 * dt; if (ang > 1e-3) cur.lerp(tv, Math.min(1, mx / ang)).normalize(); S.v.copy(cur.multiplyScalar(sp)); if (P.distanceTo(tp) < 1.3) { ff.t = ff.life; return boom(P, S); } }
        else S.v.setLength(sp);
        const r = A.web.ray(P.clone(), S.v.clone().normalize(), S.v.length() * dt + .3); if (r.kind !== 'sky' && r.t < S.v.length() * dt + .3 && S.t > .08) { ff.t = ff.life; return boom(P, S); }
        if (A.monsters.some(mm => A.monAlive(mm) && mm.holder.position.distanceTo(P) < 1.6)) { ff.t = ff.life; return boom(P, S); }
        if (ff.t + dt >= ff.life) return boom(P, S);
      } else { S.v.y -= 4 * dt; if (ff.t + dt >= ff.life) { fwFx(P.clone(), true); send('fw', P, { big: 1 }); } }
      P.addScaledVector(S.v, dt); m.lookAt(P.clone().add(S.v));
      if (Math.random() < dt * 60) bit(P.x, P.y, P.z, -S.v.x * .05 + rnd(-.3, .3), -S.v.y * .05 + rnd(-.3, .3), -S.v.z * .05 + rnd(-.3, .3), { c: 0xbbbbbb, s: .06, g: -.4, drag: 1.5, life: .7, grow: 2.5 });
      if (Math.random() < dt * 40) bit(P.x, P.y, P.z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), { c: 0xffd166, s: .03, g: 5, life: .35, glow: 3 });
    });
    function boom(P, S2) { if (S2.done) return; S2.done = true; const q = P.clone(); fwFx(q, false); send('fw', q); strike(q, 4, { dmg: 80, push: 6, up: 5, devK: .55 }); if (S2.tg && S2.tg.ref && S2.tg.ref.giant) { const D = dev(); if (D) D.hit(S2.tgp || q, 1.2); } A.shake = Math.max(A.shake || 0, .15 * Math.max(0, 1 - q.distanceTo(A.pos) / 30)); }
    return f;
  }
  add({ id: 'havaifisek', name: 'Havai Fişek Atar', icon: '🎆', desc: 'Hedef arayan roket: önündeki canavarı, Taş Devi, taş devin ensesini ya da insanı bulur, renkli patlar (insanlar sadece düşer). Sağ tık / R: gökyüzüne havai fişek gösterisi.',
    build() { return fwModel(); }, arms(ap) { return aimArm(ap, 16); },
    on() { eqOn(this, 'ŞOV'); }, off() { eqOff(this); },
    down() { this.fire(); this.auto = .75; },
    fire() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .65; const { o, d, h } = camRay(200), p = tipOf(this, V3()), tg = pickTarget(o, d); const dir = (tg ? tg.p : h.p).clone().sub(p).normalize(); dir.y += .08; dir.normalize();
      rocket(p, dir, tg, false); if (tg) msg('🎯 ' + tr('Hedef kilitlendi'), .6); },
    down2() { if (!A.canAct || (this.cd2 || 0) > 0) return; this.cd2 = 3; const p = tipOf(this, V3()); for (let i = 0; i < 5; i++) setTimeout(() => { const d = V3(rnd(-.25, .25), 1, rnd(-.25, .25)).normalize(); rocket(tipOf(this, V3()), d, null, true); }, i * 260); msg('🎆 ' + tr('Havai fişek gösterisi!'), 1.2); },
    tick(dt) { this.cd = (this.cd || 0) - dt; this.cd2 = (this.cd2 || 0) - dt; if (this.held) { this.auto -= dt; if (this.auto <= 0) { this.auto = .7; this.fire(); } } } });

  /* ---------- 🔁 her kare + bölge değişince temizlik ---------- */
  F.onTick(dt => {
    for (let i = FXL.length - 1; i >= 0; i--) { const f = FXL[i]; f.t += dt; if (f.upd) try { f.upd(f, dt, Math.min(1, f.t / f.life)); } catch (e) { console.warn(e); } if (f.t >= f.life) { FXL.splice(i, 1); fxEnd(f); } }
    if (FL.l && FL.dur) { FL.t += dt; const k = FL.t / FL.dur; if (k >= 1) { freeLight('silah'); FL.l = null; FL.dur = 0; } else FL.l.intensity = FL.I * (1 - k) * (1 - k); }
    tickFrozen(dt); tickWalls(dt);
    const it = ITEMS.find(o => o.id === A.eq); if (it && cross.style.display === 'block') { cross.classList.toggle('on', !!(it.held || it.ch != null)); }
  });
  ONAREA.push(() => {
    for (const f of FXL) { if (f.upd) try { f.t = f.life; f.upd(f, 0, 1); } catch (e) {} fxEnd(f); } FXL.length = 0;
    for (const f of FROZEN) A.scene.remove(f.blk); FROZEN.length = 0; for (const W of WALLS.slice()) meltWall(W);
    for (const it of ITEMS) { if (it.out) { try { it.catchBack ? it.catchBack(true) : it.back && it.back(); } catch (e) {} } it.out = null; it.B = it.id === 'isintufek' ? it.B : null; it.D = null; it.L = null; it.dive = null; if (it.model) it.model.visible = true; }
    freeLight('silah'); FL.l = null;
  });

  window.__sftSilah = { ITEMS, strike, wRay, FROZEN, WALLS, FXL };
}
})();
