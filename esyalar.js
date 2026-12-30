/* 🎒 esyalar.js — S.F.T'nin 50 özel eşyası.
   Her eşyanın kendi 3D modeli (elde ve envanter kartında), kendi tutuşu ve kendi işi var:
   balta ağaç keser, olta balık tutar, kürek kazar, dedektör hazine arar, çekiç blok çakar, merdivenle çatıya çıkılır…
   İnsanlara zarar yok: en fazla devrilip kalkarlar, sersemlerler, ıslanırlar ya da kaçarlar. Okulda eşya kullanılmaz (okul.js). */
(() => {
  'use strict';
  const boot = () => {
    const G = window.__sftG;
    if (!G || !G.fx || !G.THREE || !G.scene || !G.player) return setTimeout(boot, 300);
    try { init(G); } catch (e) { console.error(e); if (window.__sftErr) window.__sftErr('esyalar.js: ' + (e && e.message || e)); }
  };

  function init(G) {
    const F = G.fx, A = F.api, T = G.THREE, PI = Math.PI, TAU = PI * 2;
    const tr = s => (G.adT ? G.adT(s) : s);
    const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    const tv = V3(), tv2 = V3(), tv3 = V3(), tq = new T.Quaternion(), te = new T.Euler();
    const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
    const msg = (t, d = 1.6) => { try { A.showMsg(t, d); } catch (e) {} };
    const sfx = (id, o) => { try { A.play(id, o || {}); } catch (e) {} };

    /* ---------- 💾 kayıt (odun, balık, kelebek, bayrak, rekorlar) ---------- */
    const SV = (() => { try { return Object.assign({ wood: 0, fish: {}, bugs: {}, flag: null, golf: 0, dart: 0, photos: 0 }, JSON.parse(localStorage.getItem('sftEsyaData') || '{}')); } catch (e) { return { wood: 0, fish: {}, bugs: {}, flag: null, golf: 0, dart: 0, photos: 0 }; } })();
    const save = () => { try { localStorage.setItem('sftEsyaData', JSON.stringify(SV)); } catch (e) {} };

    /* ---------- 🎨 malzemeler ve 3D parça yapıcılar ---------- */
    const MC = new Map();
    const mat = (c, o) => { const k = c + '|' + (o ? JSON.stringify(o) : ''); let m = MC.get(k); if (!m) { m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .6, metalness: 0 }, o || {})); MC.set(k, m); } return m; };
    const MET = { metalness: .85, roughness: .25 }, GLOSS = { roughness: .25 }, MATTE = { roughness: .95 };
    const glow = (c, i = 1.4) => ({ emissive: c, emissiveIntensity: i, roughness: .5 });
    const P = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o) => { const m = new T.Mesh(geo, c && c.isMaterial ? c : mat(c, o)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; return m; };
    const Bx = (w, h, d, c, x, y, z, rx, ry, rz, o) => P(new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz, o);
    const Cy = (r1, r2, h, c, x, y, z, rx, ry, rz, o, seg = 16) => P(new T.CylinderGeometry(r1, r2, h, seg), c, x, y, z, rx, ry, rz, o);
    const Sp = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, o) => { const m = P(new T.SphereGeometry(r, 18, 14), c, x, y, z, 0, 0, 0, o); m.scale.set(sx, sy, sz); return m; };
    const Co = (r, h, c, x, y, z, rx, ry, rz, o, seg = 16) => P(new T.ConeGeometry(r, h, seg), c, x, y, z, rx, ry, rz, o);
    const To = (R, r, c, x, y, z, rx, ry, rz, o, arc = TAU) => P(new T.TorusGeometry(R, r, 10, 28, arc), c, x, y, z, rx, ry, rz, o);
    const Gp = (...a) => { const g = new T.Group(); for (const m of a) if (m) g.add(m); return g; };
    const lathe = (pts, c, o, seg = 20) => P(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), c, 0, 0, 0, 0, 0, 0, o);
    const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const texMat = (tex, o) => new T.MeshStandardMaterial(Object.assign({ map: tex, roughness: .6 }, o || {}));
    // Renkler
    const WOOD = 0x9b6a3c, DWOOD = 0x6b4423, LWOOD = 0xc89b63, STEEL = 0xc9d1da, DARK = 0x2b2f36, BLACK = 0x17191d, RED = 0xe63946,
      ORANGE = 0xff8c1a, YEL = 0xffd166, GREEN = 0x3fa34d, BLUE = 0x2f80ed, WHITE = 0xf4f4f4, GOLD = 0xd4a537, RUBBER = 0x222222, PINK = 0xff8fb1;

    /* ---------- 🔊 ses: oyunun sesleri + küçük sentezleyici (enstrümanlar, bip, tıslama) ---------- */
    const au = () => { const a = A.AU; return a && a.ctx && a.out ? a : null; };
    const vol = () => { const a = A.AU; return a && a.vol ? (a.vol.sfx ?? 1) : 1; };
    let NB = null;
    const noiseBuf = c => { if (NB) return NB; NB = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return NB; };
    /* ---------- 🪞 yansı: elindeki eşyanın çıkardığı ses, parçacık, fırlattığı şey ve toplar çok oyunculuda arkadaşlarda da görünür / duyulur ---------- */
    const MIR = { ctx: 0, replay: 0, skip: 0, budget: 12, bitN: 0 }, WTYPE = ['sine', 'square', 'sawtooth', 'triangle'], FTYPE = ['bandpass', 'lowpass', 'highpass'], GEOK = ['s', 'b', 'p'];
    function r2(x) { return Math.round(x * 100) / 100; }
    const mirOK = (c = 1) => { if (MIR.ctx <= 0 || MIR.replay || MIR.skip || MIR.budget < c) return false; try { if (!(A.net && A.net.on)) return false; } catch (e) { return false; } MIR.budget -= c; return true; };
    function beep(f0, f1, dur, type = 'sine', g = .2, delay = 0) {
      if (g > .012 && mirOK(.6)) netEv('bp', f0 | 0, (f1 || 0) | 0, r2(dur), Math.max(0, WTYPE.indexOf(type)), Math.round(g * 1000) / 1000, r2(delay));
      const a = au(); if (!a) return; const c = a.ctx, t = c.currentTime + .005 + delay, o = c.createOscillator(), e = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * vol(), t + .008); e.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(e); e.connect(a.out); o.start(t); o.stop(t + dur + .05);
    }
    function hiss(dur, g = .2, freq = 1500, q = .8, ftype = 'bandpass', delay = 0) {
      if (g > .015 && mirOK(.6)) netEv('hs', r2(dur), Math.round(g * 1000) / 1000, freq | 0, r2(q), Math.max(0, FTYPE.indexOf(ftype)), r2(delay));
      const a = au(); if (!a) return; const c = a.ctx, t = c.currentTime + .005 + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), e = c.createGain();
      s.buffer = noiseBuf(c); s.loop = true; f.type = ftype; f.frequency.value = freq; f.Q.value = q;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * vol(), t + .01); e.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f); f.connect(e); e.connect(a.out); s.start(t, Math.random()); s.stop(t + dur + .05);
    }
    function loopSnd(kind, g, freq = 1200) {   // basılı tutulan aletler: üfleyici, köpük, sprey, uğultu, pervane
      const a = au(); if (!a) return { set() {}, stop() {} }; const c = a.ctx, e = c.createGain(); e.gain.value = 0; e.connect(a.out);
      let src, f;
      if (kind === 'noise') { src = c.createBufferSource(); src.buffer = noiseBuf(c); src.loop = true; f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .7; src.connect(f); f.connect(e); }
      else { src = c.createOscillator(); src.type = kind; src.frequency.value = freq; f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq * 3; src.connect(f); f.connect(e); }
      src.start(); e.gain.linearRampToValueAtTime(g * vol(), c.currentTime + .08);
      return { set(v, fq) { e.gain.setTargetAtTime(v * vol(), c.currentTime, .05); if (fq && src.frequency) src.frequency.setTargetAtTime(fq, c.currentTime, .05); }, stop() { try { e.gain.setTargetAtTime(0, c.currentTime, .06); src.stop(c.currentTime + .4); } catch (x) {} } };
    }
    const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);   // MIDI → Hz
    function mallet(n, g = .22) { const f = NOTE(n); beep(f, f, .9, 'sine', g); beep(f * 4, f * 4, .25, 'sine', g * .25); beep(f * 2.01, f * 2, .45, 'triangle', g * .2); }
    function drumHit(low) { if (low) { beep(140, 48, .45, 'sine', .55); hiss(.08, .18, 900, .6); } else { beep(220, 120, .15, 'triangle', .25); hiss(.16, .35, 3200, .5, 'highpass'); } }
    function bong() { beep(520, 505, 1.1, 'sine', .3); beep(1310, 1290, .7, 'sine', .14); beep(2150, 2100, .35, 'triangle', .07); }
    function knockWood() { beep(380, 220, .09, 'triangle', .28); hiss(.05, .2, 1800, 1.5); }

    /* ---------- ✨ parçacıklar (su, köpük, ateş, talaş, tüy, konfeti, kar…) ---------- */
    const BITS = [], BG = { s: new T.SphereGeometry(1, 6, 4), b: new T.BoxGeometry(1, 1, 1), p: new T.PlaneGeometry(1, 1) };
    function bit(x, y, z, vx, vy, vz, o = {}) {
      if (!MIR.skip && MIR.ctx > 0 && (++MIR.bitN % 3 === 0) && !(A.net && A.net.low) && mirOK(.5)) netEv('pt', x, y, z, vx, vy, vz, typeof o.c === 'number' ? o.c : 0xffffff, o.s || .05, o.g ?? 9, o.life || 1, Math.max(0, GEOK.indexOf(o.geo || 's')), o.glow || 0, o.floor ? 1 : 0);
      if (BITS.length > 700) { const old = BITS.shift(); A.scene.remove(old.m); }
      const m = new T.Mesh(BG[o.geo || 's'], mat(o.c ?? WHITE, o.glow ? glow(o.c, o.glow) : MATTE));
      m.position.set(x, y, z); m.scale.setScalar(o.s || .05); if (o.geo === 'p' || o.geo === 'b') m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
      if (o.sx) m.scale.x *= o.sx;
      A.scene.add(m); BITS.push({ m, v: V3(vx, vy, vz), t: 0, life: o.life || 1, g: o.g ?? 9, drag: o.drag || 0, s0: m.scale.clone(), spin: o.spin || 0, grow: o.grow || 0, floor: !!o.floor });
    }
    function burst(x, y, z, n, o = {}) {   // her yöne
      const sp = o.sp ?? 3, up = o.up ?? 2;
      if (mirOK(1)) netEv('pb', x, y, z, Math.min(n, 40), typeof o.c === 'number' ? o.c : 0xffffff, o.s || .05, o.g ?? 9, o.life || 1, sp, up, Math.max(0, GEOK.indexOf(o.geo || 's')), o.glow || 0, o.floor ? 1 : 0, o.drag || 0, o.spin || 0);
      MIR.skip++; try { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random(); bit(x, y, z, Math.cos(a) * sp * r, up * (.4 + Math.random()), Math.sin(a) * sp * r, o); } } finally { MIR.skip--; }
    }
    function tickBits(dt) {
      for (let i = BITS.length - 1; i >= 0; i--) {
        const b = BITS[i], m = b.m; b.t += dt;
        if (b.t >= b.life) { A.scene.remove(m); BITS.splice(i, 1); continue; }
        b.v.y -= b.g * dt; if (b.drag) b.v.multiplyScalar(Math.exp(-b.drag * dt));
        m.position.addScaledVector(b.v, dt);
        if (b.floor) { const gy = A.groundAt(m.position.x, m.position.z, m.position.y + .5); if (m.position.y < gy + .02) { m.position.y = gy + .02; b.v.set(0, 0, 0); b.g = 0; } }
        if (b.spin) { m.rotation.x += b.spin * dt; m.rotation.y += b.spin * .7 * dt; }
        const fade = b.t > b.life * .65 ? 1 - (b.t - b.life * .65) / (b.life * .35) : 1, gr = 1 + b.grow * b.t;
        m.scale.copy(b.s0).multiplyScalar(Math.max(.001, fade * gr));
      }
    }

    /* ---------- 😀 kafa üstü emoji balonları ve yazı tabelaları ---------- */
    const TXC = new Map();
    const emoTex = (e, col) => { const k = e + (col || ''); let t = TXC.get(k); if (!t) { t = canvasTex(128, 128, (x, w, h) => { if (col) { x.font = '900 54px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.strokeText(e, w / 2, h / 2); x.fillStyle = col; x.fillText(e, w / 2, h / 2); } else { x.font = '92px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, w / 2, h / 2 + 6); } }); TXC.set(k, t); } return t; };
    const SPR = [];
    function bubble(parent, e, dur = 1.6, h = 2.25, size = .55, col) {
      if (!parent) return null; const s = new T.Sprite(new T.SpriteMaterial({ map: emoTex(e, col), transparent: true, depthWrite: false }));
      s.scale.setScalar(size); s.position.set(0, h, 0); s.renderOrder = 5; parent.add(s); SPR.push({ s, t: 0, dur, h, parent }); return s;
    }
    function worldText(p, e, dur = 1.4, size = 1, col = '#ffd166') { const g = new T.Group(); g.position.copy(p); A.scene.add(g); bubble(g, e, dur, 0, size, col); setTimeout(() => A.scene.remove(g), dur * 1000 + 100); }
    function tickSpr(dt) {
      for (let i = SPR.length - 1; i >= 0; i--) {
        const b = SPR[i]; b.t += dt;
        if (b.t >= b.dur || !b.s.parent) { if (b.s.parent) b.s.parent.remove(b.s); b.s.material.dispose(); SPR.splice(i, 1); continue; }
        b.s.position.y = b.h + Math.min(.3, b.t * .6); b.s.material.opacity = b.t > b.dur - .3 ? (b.dur - b.t) / .3 : Math.min(1, b.t * 6);
      }
    }

    /* ---------- 👥 insanlara tepkiler (zararsız) ---------- */
    const human = n => { try { return A.npcHuman(n) && A.npcSolid(n) && n.holder.visible !== false; } catch (e) { return false; } };
    function eachNpc(p, R, f, all) { for (const n of A.npcs) { if (!n.holder || (!all && !human(n))) continue; const q = n.holder.position, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < R && Math.abs(q.y - p.y) < 4) f(n, d, q); } }
    function inCone(q, p, dir, R, deg) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); return d < R && (d < .3 || (dx * dir.x + dz * dir.z) / d > Math.cos(deg * PI / 180)); }
    function knock(n, dir, f = 6, up = 3.5) { try { A.hitNPC(n, dir); n.vel.set(dir.x * f, 0, dir.z * f); n.vy = up; } catch (e) {} }
    function flee(n, t = 3) { if (!human(n)) return; n.state = 'flee'; n.timer = t; }
    function goTo(n, x, z, t = 12, run = false) { if (!human(n)) return; n.state = 'walk'; n.target.set(x, 0, z); n.timer = t; n.run = run; n.stuckT = 0; if (n.last) n.last.copy(n.holder.position); }
    function faceMe(n, t = 2) { if (!human(n)) return; n.state = 'idle'; n.timer = t; n.vel.set(0, 0, 0); const q = n.holder.position, P0 = A.pos; n.facing = Math.atan2(P0.x - q.x, P0.z - q.z); }
    function hop(n, v = 3.8) { if (!human(n)) return; const q = n.holder.position; if (q.y <= A.groundAt(q.x, q.z, q.y + .5) + .05) n.vy = v; }
    const WOB = [];   // sersemleme / titreme / silkelenme: gövde sallanır
    function wobble(n, dur = 2.5, amp = .22, sp = 9) { if (!n.body) return; const w = WOB.find(o => o.n === n); if (w) { w.t = 0; w.dur = dur; return; } WOB.push({ n, t: 0, dur, amp, sp }); }
    function tickWob(dt) { for (let i = WOB.length - 1; i >= 0; i--) { const w = WOB[i]; w.t += dt; if (w.t >= w.dur || w.n.state === 'down') { w.n.body.rotation.z = 0; WOB.splice(i, 1); continue; } w.n.body.rotation.z = Math.sin(w.t * w.sp) * w.amp * (1 - w.t / w.dur); } }
    const STARS = [];   // tava: başın etrafında dönen yıldızlar
    function stars(n, dur = 3) { const g = new T.Group(); g.position.y = 2.05; for (let i = 0; i < 3; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: emoTex('⭐'), transparent: true, depthWrite: false })); s.scale.setScalar(.28); s.position.set(Math.cos(i * TAU / 3) * .32, 0, Math.sin(i * TAU / 3) * .32); g.add(s); } n.holder.add(g); STARS.push({ g, t: 0, dur }); }
    function tickStars(dt) { for (let i = STARS.length - 1; i >= 0; i--) { const s = STARS[i]; s.t += dt; s.g.rotation.y += dt * 6; if (s.t > s.dur) { if (s.g.parent) s.g.parent.remove(s.g); STARS.splice(i, 1); } } }
    const npcName = n => { if (n.name) return n.name; const N = ['Ahmet', 'Ayşe', 'Mehmet', 'Elif', 'Can', 'Zeynep', 'Emre', 'Defne', 'Burak', 'Selin', 'Kerem', 'Ece', 'Murat', 'Deniz', 'Oğuz', 'Naz', 'Mert', 'İpek', 'Barış', 'Su']; const i = A.npcs.indexOf(n); return N[(i < 0 ? 0 : i) % N.length]; };

    /* ---------- 🏹 atılan şeyler (top, ok, dart, kartopu, su balonu, kemik, zar…) ---------- */
    const PROJ = [];
    function launch(m, p, v, o = {}) { if (o.net && !o.ghost && netOn()) netSend({ k: 'pj', n: o.net, p: v2a(p), v: v2a(v), a: A.curKey }); else if (!o.net && !o.ghost && mirOK(1)) { const D = shapeOf(m); netEv('lg', p.x, p.y, p.z, v.x, v.y, v.z, o.g ?? 20, Math.min(o.life ?? 10, 8), D[0], D[1], D[2], D[3], D[4], o.spin || 0); } if (MIR.replay) o.ghost = true; m.position.copy(p); A.scene.add(m); const pr = Object.assign({ m, v: v.clone(), t: 0, g: 20, r: .1, life: 10, drag: 0 }, o); PROJ.push(pr); return pr; }
    function dropProj(pr) { const i = PROJ.indexOf(pr); if (i >= 0) PROJ.splice(i, 1); if (pr.m.parent) pr.m.parent.remove(pr.m); if (pr.onEnd) pr.onEnd(pr); }
    function tickProj(dt) {
      for (let i = PROJ.length - 1; i >= 0; i--) {
        const pr = PROJ[i], m = pr.m; pr.t += dt;
        if (pr.t > pr.life) { dropProj(pr); continue; }
        if (pr.stuck) { if (pr.tick) pr.tick(pr, dt); continue; }
        if (pr.held) { if (pr.tick) pr.tick(pr, dt); continue; }
        pr.v.y -= pr.g * dt; if (pr.drag) pr.v.multiplyScalar(Math.exp(-pr.drag * dt));
        if (pr.curve) { tv.set(-pr.v.z, 0, pr.v.x).normalize(); pr.v.addScaledVector(tv, pr.curve * dt); }
        m.position.addScaledVector(pr.v, dt);
        if (pr.spin) m.rotateOnAxis(pr.spinAx || T.Object3D.DEFAULT_UP, pr.spin * dt);
        if (pr.face) { tv.copy(m.position).add(pr.v); m.lookAt(tv); }
        if (pr.tick && pr.tick(pr, dt) === true) { dropProj(pr); continue; }
        if (pr.onNpc && pr.t > .05) { let hit = null; eachNpc(m.position, pr.r + .5, (n, d, q) => { if (!hit && m.position.y > q.y - .1 && m.position.y < q.y + 1.95) hit = n; }); if (hit && pr.onNpc(hit, pr) !== false) { dropProj(pr); continue; } }
        tv.copy(m.position); if (G.collideObstacles) G.collideObstacles(tv, pr.r);
        if (tv.distanceToSquared(m.position) > 1e-6 && m.position.y < 60) {   // duvar / ağaç / ev
          tv2.subVectors(tv, m.position).setY(0).normalize(); m.position.copy(tv);
          if (pr.onWall) { const r = pr.onWall(pr, tv2); if (r === 'stick') { pr.stuck = true; continue; } if (r === 'end') { dropProj(pr); continue; } }
          const dn = pr.v.x * tv2.x + pr.v.z * tv2.z; if (dn < 0) { pr.v.x -= 2 * dn * tv2.x; pr.v.z -= 2 * dn * tv2.z; pr.v.multiplyScalar(pr.wallK ?? .6); }
        }
        const gy = A.groundAt(m.position.x, m.position.z, m.position.y + .6);
        if (m.position.y - pr.r <= gy) {
          m.position.y = gy + pr.r;
          const r = pr.onGround ? pr.onGround(pr, gy) : 'end';
          if (r === 'stick') pr.stuck = true;
          else if (r === 'bounce' && Math.abs(pr.v.y) > 1.6) { pr.v.y = -pr.v.y * (pr.bounce ?? .45); pr.v.x *= .75; pr.v.z *= .75; }
          else if (r === 'bounce' || r === 'roll') { pr.v.y = 0; pr.v.x *= Math.exp(-3 * dt); pr.v.z *= Math.exp(-3 * dt); if (Math.hypot(pr.v.x, pr.v.z) < .15 && pr.onRest) { pr.onRest(pr); } }
          else if (r === 'keep') {}
          else { dropProj(pr); }
        }
      }
    }

    /* ---------- ⚽ fizikli toplar (futbol, bowling, tenis, golf) ---------- */
    const BALLS = [];
    function addBall(m, p, o = {}) { m.position.copy(p); A.scene.add(m); const b = Object.assign({ m, v: V3(), r: .11, bounce: .6, fric: 1.1, kick: true, npcHit: 7, key: A.curKey, roll: true, t: 0 }, o); if (MIR.replay) b.remote = true; else if (MIR.ctx > 0 && !o.noMir) b.mir = { id: (Math.random() * 1e6) | 0, D: shapeOf(m) }; BALLS.push(b); return b; }
    function shapeOf(m) { const bb = new T.Box3().setFromObject(m), sz = bb.getSize(new T.Vector3()); let col = 0xffffff, sh = 1; m.traverse(o => { if (o.isMesh && col === 0xffffff && o.material && o.material.color) col = o.material.color.getHex(); }); const g = m.isMesh ? m.geometry : null; if (g && g.type === 'SphereGeometry') sh = 0; else if (g && g.type === 'CylinderGeometry') sh = 2; return [sh, r2(Math.max(.02, sz.x)), r2(Math.max(.02, sz.y)), r2(Math.max(.02, sz.z)), col]; }
    function shapeMesh(D) { const [sh, x, y, z, col] = D; const g = sh === 0 ? new T.SphereGeometry(.5, 14, 10) : sh === 2 ? new T.CylinderGeometry(.5, .5, 1, 16) : new T.BoxGeometry(1, 1, 1); const m = new T.Mesh(g, mat(col, GLOSS)); m.scale.set(x, y, z); m.castShadow = true; return m; }
    function dropBall(b) { const i = BALLS.indexOf(b); if (i >= 0) BALLS.splice(i, 1); if (b.m.parent) b.m.parent.remove(b.m); }
    function tickBalls(dt) {
      const P0 = A.pos, pv = A.vel;
      for (let i = BALLS.length - 1; i >= 0; i--) {
        const b = BALLS[i], m = b.m, p = m.position; b.t += dt;
        if (b.hold) { if (b.tick) b.tick(b, dt); continue; }
        b.v.y -= 20 * dt; p.addScaledVector(b.v, dt);
        tv.copy(p); if (G.collideObstacles) G.collideObstacles(tv, b.r);
        if (tv.distanceToSquared(p) > 1e-6) { tv2.subVectors(tv, p).setY(0).normalize(); p.copy(tv); const dn = b.v.x * tv2.x + b.v.z * tv2.z; if (dn < 0) { b.v.x -= 1.8 * dn * tv2.x; b.v.z -= 1.8 * dn * tv2.z; if (b.onWall) b.onWall(b); if (-dn > 3) sfx('kick', { at: p, gain: .3 }); } }
        const gy = A.groundAt(p.x, p.z, p.y + .4);
        if (p.y - b.r < gy) { p.y = gy + b.r; if (b.v.y < -2) { b.v.y = -b.v.y * b.bounce; if (b.onBounce) b.onBounce(b); } else { b.v.y = 0; const k = Math.exp(-b.fric * dt); b.v.x *= k; b.v.z *= k; } }
        const sp = Math.hypot(b.v.x, b.v.z);
        if (b.roll && sp > .01) { tv.set(b.v.z, 0, -b.v.x).normalize(); m.rotateOnWorldAxis(tv, sp * dt / b.r); }
        if (b.kick) {   // koşarak çarpınca sürükle / vur
          const dx = p.x - P0.x, dz = p.z - P0.z, d = Math.hypot(dx, dz), min = b.r + .42;
          if (d < min && d > 1e-3 && Math.abs(p.y - P0.y - .2) < 1.1) {
            const nx = dx / d, nz = dz / d; p.x = P0.x + nx * min; p.z = P0.z + nz * min;
            const rel = pv.x * nx + pv.z * nz; if (rel > .3) { b.v.x += nx * (rel * 1.2 + 1); b.v.z += nz * (rel * 1.2 + 1); b.v.y += rel * .12; if (rel > 4) sfx('kick', { at: p, gain: .5 }); }
          }
        }
        if (sp > b.npcHit) eachNpc(p, b.r + .5, (n, d, q) => { if (p.y < q.y + 1.8) { tv.set(b.v.x, 0, b.v.z).normalize(); if (b.onNpc) b.onNpc(b, n); else knock(n, tv, sp * .45, 3); b.v.multiplyScalar(.55); } });
        if (b.tick) b.tick(b, dt);
      }
    }

    /* ---------- 🏗️ yere konan şeyler (blok, duba, tabela, çadır, ateş, trambolin, merdiven…) ---------- */
    const PROPS = []; let NET_OWNER = null, NET_QUIET = false;   // NET_OWNER: arkadaşın kurduğu şey (çok oyunculu)
    function addProp(m, kind, o = {}) {
      A.scene.add(m); const p = Object.assign({ m, kind, key: A.curKey, t: 0, owner: NET_OWNER }, o);
      if (p.obs) A.obstacles.push(p.obs);
      PROPS.push(p);
      if (o.max) { const same = PROPS.filter(q => q.kind === kind && q.key === p.key && q.owner === p.owner); while (same.length > o.max) removeProp(same.shift()); }
      return p;
    }
    function removeProp(p) { const i = PROPS.indexOf(p); if (i < 0) return; PROPS.splice(i, 1); if (p.nid && !p.owner && !NET_QUIET) netSend({ k: 'rm', id: p.nid }); if (p.m.parent) p.m.parent.remove(p.m); if (p.obs) { const j = A.obstacles.indexOf(p.obs); if (j >= 0) A.obstacles.splice(j, 1); } if (p.onRemove) try { p.onRemove(p); } catch (e) {} }
    const propsOf = kind => PROPS.filter(p => p.kind === kind && p.key === A.curKey && !p.owner);   // yalnızca benimkiler
    const propsAll = kind => PROPS.filter(p => p.kind === kind && p.key === A.curKey);              // arkadaşlarınki dahil (tırmanma, zıplama)

    /* ---------- 🌐 çok oyunculu: elindeki eşya, kurduğun şeyler, attıkların ve kol fırlatıcı arkadaşlarında da görünür ---------- */
    const NETO = A.net, MK = {}, PJ = {}, NETR = new Map(), KT = []; let netSeq = 0;
    const v2a = v => [r2(v.x), r2(v.y), r2(v.z)], a2v = a => V3(+a[0] || 0, +a[1] || 0, +a[2] || 0);
    const netOn = () => { try { return !!(NETO && NETO.on); } catch (e) { return false; } };
    function netSend(m) { if (netOn()) try { NETO.send(m); } catch (e) {} }
    const netId = pr => pr.nid || (pr.nid = NETO.me + ':' + (++netSeq) + ':' + Math.floor(Math.random() * 1e4));
    function netSpawn(kind, d) { const pr = MK[kind](d); if (!pr) return pr; pr.nd = { kind, d }; if (netOn()) netSend({ k: 'add', id: netId(pr), kind, d, a: A.curKey }); return pr; }
    function netUp(pr, o) { if (pr && pr.nd && !pr.owner && netOn()) netSend(Object.assign({ k: 'up', id: netId(pr) }, o)); }
    function netSyncTo(id) { const list = PROPS.filter(q => !q.owner && q.nd && q.key === A.curKey).map(q => ({ id: netId(q), kind: q.nd.kind, d: q.nd.d, a: q.key })); if (list.length) try { NETO.to(id, { k: 'sync', list }); } catch (e) {} }
    const nearest = (list, p, R) => { let best = null, bd = R; for (const q of list) { const d = Math.hypot(q.m.position.x - p.x, q.m.position.z - p.z); if (d < bd) { bd = d; best = q; } } return best; };
    function tickProps(dt) { for (let i = PROPS.length - 1; i >= 0; i--) { const p = PROPS[i]; p.t += dt; if (p.life && p.t > p.life) { removeProp(p); continue; } if (p.tick) try { if (p.tick(p, dt) === true) removeProp(p); } catch (e) { removeProp(p); } } }

    /* ---------- 🖌️ yer izleri: boya, köpük, çukur (süpürge temizler) ---------- */
    const MARKS = [];
    function addMark(m, kind, life = 120) { A.scene.add(m); MARKS.push({ m, kind, t: 0, life, key: A.curKey }); if (MARKS.length > 400) { const o = MARKS.shift(); if (o.m.parent) o.m.parent.remove(o.m); } }
    function tickMarks(dt) { for (let i = MARKS.length - 1; i >= 0; i--) { const k = MARKS[i]; k.t += dt; if (k.t > k.life) { if (k.m.parent) k.m.parent.remove(k.m); MARKS.splice(i, 1); } else if (k.t > k.life - 2) k.m.scale.setScalar(Math.max(.01, (k.life - k.t) / 2)); } }
    function cleanMarks(p, R) { let n = 0; for (let i = MARKS.length - 1; i >= 0; i--) { const k = MARKS[i]; if (Math.hypot(k.m.position.x - p.x, k.m.position.z - p.z) < R) { if (k.m.parent) k.m.parent.remove(k.m); MARKS.splice(i, 1); n++; } } return n + cleanPaint(p, R); }
    // Sprey boya: binlerce leke tek çizimde (InstancedMesh)
    const PAINT = { im: null, n: 0, cap: 2400, pos: [] };
    function paintMesh() { if (PAINT.im) return PAINT.im; const im = new T.InstancedMesh(new T.CircleGeometry(.09, 12), new T.MeshStandardMaterial({ roughness: .85, polygonOffset: true, polygonOffsetFactor: -2 }), PAINT.cap); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; A.scene.add(im); PAINT.im = im; return im; }
    const pM = new T.Matrix4(), pS = V3(), pC = new T.Color(), pZ = V3(0, 0, 1);
    function paintDot(p, nrm, col, s) { const im = paintMesh(), i = PAINT.n % PAINT.cap; tq.setFromUnitVectors(pZ, nrm); pS.setScalar(s); pM.compose(p, tq, pS); im.setMatrixAt(i, pM); im.setColorAt(i, pC.setHex(col)); PAINT.pos[i] = [p.x, p.z]; PAINT.n++; im.count = Math.min(PAINT.cap, PAINT.n); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    function cleanPaint(p, R) { const im = PAINT.im; if (!im) return 0; let n = 0; pS.setScalar(0); for (let i = 0; i < im.count; i++) { const q = PAINT.pos[i]; if (q && Math.hypot(q[0] - p.x, q[1] - p.z) < R) { im.getMatrixAt(i, pM); tv.setFromMatrixPosition(pM); pM.compose(tv, tq.identity(), pS); im.setMatrixAt(i, pM); PAINT.pos[i] = null; n++; } } if (n) im.instanceMatrix.needsUpdate = true; return n; }
    function resetPaint() { if (PAINT.im) { PAINT.im.count = 0; PAINT.n = 0; PAINT.pos = []; } }

    /* ---------- 💎 gömülü hazineler (dedektör + kürek) ---------- */
    const TREAS = { key: null, list: [] };
    function treasures() {
      if (TREAS.key !== A.curKey) { TREAS.key = A.curKey; TREAS.list = []; }
      while (TREAS.list.length < 6) { const P0 = A.pos, a = Math.random() * TAU, r = rnd(8, 45); const x = P0.x + Math.cos(a) * r, z = P0.z + Math.sin(a) * r; tv.set(x, 0, z); const ok = (() => { const q = tv.clone(); if (G.collideObstacles) G.collideObstacles(q, .6); return q.distanceToSquared(tv) < .01; })(); if (ok) TREAS.list.push({ x, z, v: pick([15, 20, 25, 30, 40, 60]), kind: pick(['sandık', 'sandık', 'antika para', 'altın yüzük', 'eski saat']) }); else if (Math.random() < .3) TREAS.list.push({ x: P0.x + rnd(-6, 6), z: P0.z + rnd(-6, 6), v: 15, kind: 'antika para' }); }
      return TREAS.list;
    }

    /* ---------- 🧭 ortak yardımcılar ---------- */
    const fwd = o => A.fwd(o), aim = o => A.aimDir(o), hand = o => A.handPos(o);
    const front = (d, o = V3()) => { fwd(tv3); const P0 = A.pos; o.set(P0.x + tv3.x * d, 0, P0.z + tv3.z * d); o.y = A.groundAt(o.x, o.z, P0.y + 1.2); return o; };
    const faceYaw = () => A.facing;
    const AR = {
      rest: { R: [-.45, 0, -.6], k: 10 }, low: { R: [-.22, 0, -.3], k: 10 }, sword: { R: [-.55, .05, -.7], k: 10 },
      shoulder: { R: [-1.0, -.35, -2.2], k: 10 }, up: { R: [-2.85, -.12, -.25], k: 12 }, mouth: { R: [-2.0, .55, -2.25], k: 14 },
      chest: { R: [-1.15, .35, -1.35], k: 12 },
    };
    const aimArm = (ap, k = 14) => ({ R: [-PI / 2 + ap, .06, -.08], k });
    const swingArm = (t, d) => t < d * .32 ? { R: [-2.75, -.45, -.7], k: 26 } : t < d * .62 ? { R: [-.75, .6, -.12], torso: .15, k: 30 } : null;
    const throwArm = t => t < .14 ? { R: [-2.7, -.25, -1.3], k: 30 } : t < .36 ? { R: [-.9, .25, -.15], k: 26 } : null;
    const can = it => { if (!A.canAct) return false; if (it.cd && it.cdT > 0) return false; return true; };
    // Basit eylem zamanlayıcı: it.act = { t, dur, at, done }
    function act(it, dur, at, fn) { it.act = { t: 0, dur, at, fn, done: false }; }
    function tickAct(it, dt) { const a = it.act; if (!a) return; a.t += dt; if (!a.done && a.t >= a.at) { a.done = true; try { a.fn && a.fn(); } catch (e) { console.warn(e); } } if (a.t >= a.dur) it.act = null; }
    // Gövdeye takılan parçalar (davul, ksilofon, zıp zıp, kızak, gözlük…)
    const body = () => G.charHolder || A.player;
    function attach(parent, m) { parent.add(m); return m; }
    function detach(m) { if (m && m.parent) m.parent.remove(m); }
    // yalnızca envanter kartı resminde görünen parça (davulun kendisi, uçurtma…)
    const thumbOnly = (m, x = 0, y = 0, z = 0, s = 1, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.setScalar(s); m.visible = false; m.userData.thumbOnly = true; return m; };
    // Elin üstüne tutulan kayıt: öğenin içindeki bir nokta (olta ucu vb.)
    const worldOf = (o, out = V3()) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(out); };
    // Basit DOM kutusu (tabela yazısı)
    function askText(title, def, cb) {
      const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(5,8,15,.65)';
      ov.innerHTML = `<div style="width:min(380px,92vw);background:#17213a;border:1px solid #ffd166;border-radius:16px;padding:16px;color:#fff;font:15px system-ui,sans-serif;text-align:center"><b>${title}</b><input maxlength="60" style="display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:11px;border-radius:10px;border:1px solid #fff5;background:#fff1;color:#fff;font:600 16px system-ui,sans-serif;text-align:center"><div style="display:flex;gap:8px"><button data-k="x" style="flex:1;padding:10px;border-radius:10px;border:0;background:#fff3;color:#fff;font-weight:700">✖ ${tr('Vazgeç')}</button><button data-k="ok" style="flex:1;padding:10px;border-radius:10px;border:0;background:#ffd166;color:#111;font-weight:800">✔ ${tr('Tamam')}</button></div></div>`;
      const inp = ov.querySelector('input'); inp.value = def || '';
      const done = ok => { const v = inp.value.trim(); ov.remove(); if (ok && v) cb(v); };
      ov.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest && e.target.closest('[data-k]'); if (b) done(b.dataset.k === 'ok'); });
      for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'keyup']) ov.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown' && e.key === 'Enter') done(true); if (ev === 'keydown' && e.key === 'Escape') done(false); });
      try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
      document.body.appendChild(ov); setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) {} }, 50);
    }

    /* ---------- 🔁 her kare: sistemler + bölge değişince temizlik ---------- */
    let lastKey = A.curKey; const ONAREA = [];
    F.onTick(dt => {
      if (A.curKey !== lastKey) {
        lastKey = A.curKey;
        NET_QUIET = true; try { for (const p of PROPS.slice()) removeProp(p); } finally { NET_QUIET = false; } for (const b of BALLS.slice()) dropBall(b); for (const pr of PROJ.slice()) dropProj(pr);
        for (const k of MARKS) if (k.m.parent) k.m.parent.remove(k.m); MARKS.length = 0; resetPaint();
        for (const b of BITS) A.scene.remove(b.m); BITS.length = 0;
        for (const f of ONAREA) try { f(); } catch (e) {}
      }
      tickBits(dt); tickSpr(dt); tickWob(dt); tickStars(dt); tickProj(dt); tickBalls(dt); tickProps(dt); tickMarks(dt);
      for (const f of GLOBAL) try { f(dt); } catch (e) { console.warn(e); }
    });
    const GLOBAL = [];   // eşya elde olmasa da çalışan şeyler (merdivenden tırmanma, trambolin, uçurtma…)

    /* ======================================================================
       EŞYALAR
       ====================================================================== */
    const ITEMS = [];
    const def = o => { ITEMS.push(o); return o; };

    /* 💡 Işık havuzu: ışık sayısı hiç değişmesin diye (değişirse bütün malzemeler yeniden derlenir, oyun takılır) 4 ışık baştan sahnede, kapalı durur */
    const LP = []; for (let i = 0; i < 4; i++) { const l = new T.PointLight(0xffffff, 0, 12, 1.6); l.position.set(0, -500, 0); A.scene.add(l); LP.push({ l, owner: null }); }
    function getLight(owner) { let s = LP.find(o => o.owner === owner) || LP.find(o => !o.owner); if (!s) return null; s.owner = owner; return s.l; }
    function freeLight(owner) { for (const s of LP) if (s.owner === owner) { s.owner = null; s.l.intensity = 0; s.l.position.set(0, -500, 0); } }
    ONAREA.push(() => { for (const s of LP) { s.owner = null; s.l.intensity = 0; } });

    /* ======================= 🌳 DOĞA & BAHÇE ======================= */

    // 🪓 BALTA — ağaç keser (3 vuruşta devrilir → odun), tahta sandık kırar
    const TFX = [];   // ağaç sallanma / devrilme
    function treeFx(h, mode, dir) { let f = TFX.find(o => o.h === h); if (!f) { f = { h, q0: h.quaternion.clone(), s0: h.scale.clone() }; TFX.push(f); } f.mode = mode; f.t = 0; f.ang = 0; f.w = 0; if (dir) f.ax = V3(dir.z, 0, -dir.x).normalize(); return f; }
    GLOBAL.push(dt => {
      for (let i = TFX.length - 1; i >= 0; i--) {
        const f = TFX[i], h = f.h; f.t += dt;
        if (f.mode === 'shake') { const a = Math.sin(f.t * 40) * .05 * Math.max(0, 1 - f.t / .35); tq.setFromAxisAngle(f.ax || T.Object3D.DEFAULT_UP, a); h.quaternion.copy(tq).multiply(f.q0); if (f.t > .35) { h.quaternion.copy(f.q0); TFX.splice(i, 1); } }
        else if (f.mode === 'fall') {
          f.w += dt * (1.2 + f.ang * 4.5); f.ang = Math.min(PI / 2 - .04, f.ang + f.w * dt);
          tq.setFromAxisAngle(f.ax, f.ang); h.quaternion.copy(tq).multiply(f.q0);
          if (f.ang >= PI / 2 - .04 && !f.landed) { f.landed = true; f.lt = f.t; const P0 = h.position; for (let k = 0; k < 30; k++) A.spawnDust(P0.x + f.ax.z * -3 + rnd(-1, 1), P0.y, P0.z + f.ax.x * 3 + rnd(-1, 1), 1, 1.6, 0, 0, 0x6b4f2a); A.shake = Math.max(A.shake, .35); sfx('slam', { at: P0, gain: .6 }); beep(70, 40, .4, 'sine', .4); }
          if (f.landed && f.t - f.lt > 1.4) { f.mode = 'logs'; logsFrom(h, f); }
        } else if (f.mode === 'logs') { if (f.t > 90) { f.mode = 'grow'; f.t = 0; h.visible = true; h.quaternion.copy(f.q0); h.scale.copy(f.s0).multiplyScalar(.05); } }
        else if (f.mode === 'grow') { const k = Math.min(1, f.t / 2.2); h.scale.copy(f.s0).multiplyScalar(.05 + .95 * (1 - Math.pow(1 - k, 3))); if (k >= 1) { h.userData.felled = false; h.userData.flying = false; if (h.userData.obs) h.userData.obs.pass = false; TFX.splice(i, 1); } }
      }
    });
    function logsFrom(h, f) {
      const P0 = h.position.clone(); h.visible = false;
      const n = h.userData.slot === 'crate' ? 0 : 3;
      for (let k = 0; k < n; k++) {
        const L = Gp(Cy(.16, .16, 1.1, DWOOD, 0, 0, 0, 0, 0, PI / 2, MATTE), Cy(.155, .155, .02, 0xd9b07a, .56, 0, 0, 0, 0, PI / 2, MATTE), Cy(.155, .155, .02, 0xd9b07a, -.56, 0, 0, 0, 0, PI / 2, MATTE));
        const d = 1.2 + k * 1.6, x = P0.x - f.ax.z * d + rnd(-.3, .3), z = P0.z + f.ax.x * d + rnd(-.3, .3);
        L.position.set(x, A.groundAt(x, z, P0.y + 3) + .16, z); L.rotation.y = Math.atan2(f.ax.x, f.ax.z) + rnd(-.3, .3);
        addProp(L, 'log', { loose: true, life: 150, tick(p) { const Q = A.pos, q = p.m.position; if (Math.hypot(Q.x - q.x, Q.z - q.z) < 1.1 && Math.abs(Q.y - q.y) < 1.5) { SV.wood++; save(); sfx('pop', { gain: .5 }); burst(q.x, q.y + .2, q.z, 8, { c: 0xd9b07a, s: .04, geo: 'b', life: .6 }); msg('🪵 ' + tr('Odun') + ': ' + SV.wood, 1.1); return true; } } });
      }
      msg(n ? '🪵 ' + tr('Ağaç odun oldu — üstlerinden geçip topla') : '📦 ' + tr('Sandık kırıldı'), 1.8);
    }
    def({ id: 'balta', name: 'Balta', icon: '🪓', desc: 'Ağaç keser: 3 vuruşta ağaç devrilir, odunları toplarsın. Tahta sandıkları kırar.',
      build() { return Gp(Cy(.021, .025, .8, DWOOD, 0, .3, 0), Cy(.027, .027, .17, 0x3a2416, 0, .02, 0, 0, 0, 0, MATTE), Bx(.04, .12, .19, STEEL, 0, .63, .08, 0, 0, 0, MET), Bx(.014, .2, .05, 0xf2f6fa, 0, .63, .19, 0, 0, 0, MET), Bx(.05, .07, .06, DARK, 0, .63, -.045, 0, 0, 0, MET)); },
      arms() { return this.act ? swingArm(this.act.t, this.act.dur) || AR.shoulder : AR.shoulder; },
      down() { if (!can(this) || this.act) return; sfx('swing', { heavy: true }); act(this, .6, .24, () => this.chop()); },
      tick(dt) { tickAct(this, dt); this.cdT = (this.cdT || 0) - dt; },
      chop() {
        const P0 = A.pos; fwd(tv3); let best = null, bd = 3.1;
        for (const sl of ['tree', 'pine', 'crate']) for (const h of (G.slotHolders[sl] || [])) {
          if (!h.parent || h.visible === false || h.userData.flying || h.userData.felled) continue;
          const q = h.position; if (Math.abs(q.y - P0.y) > 3) continue; const dx = q.x - P0.x, dz = q.z - P0.z, d = Math.hypot(dx, dz);
          if (d < bd && (d < .6 || (dx * tv3.x + dz * tv3.z) / d > .35)) { bd = d; best = h; }
        }
        if (!best) { sfx('swing'); if ((this.hintT || 0) < A.time) { this.hintT = A.time + 8; msg('🪓 ' + tr('Önünde ağaç yok — köydeki ağaçlara git'), 1.6); } return; }
        const q = best.position, dir = V3(q.x - P0.x, 0, q.z - P0.z).normalize(), crate = best.userData.slot === 'crate';
        knockWood(); sfx('hit', { at: q, gain: .5 });
        burst(q.x - dir.x * .3, q.y + (crate ? .4 : 1.0), q.z - dir.z * .3, 14, { c: crate ? 0xb5834a : 0xd9b07a, s: .045, geo: 'b', life: .8, sp: 2.5, up: 2.5, spin: 8, floor: true });
        best.userData.chops = (best.userData.chops || 0) + 1;
        if (crate || best.userData.chops >= 3) {
          best.userData.chops = 0; best.userData.felled = true; best.userData.flying = true; if (best.userData.obs) best.userData.obs.pass = true;
          if (crate) { burst(q.x, q.y + .4, q.z, 26, { c: 0xb5834a, s: .07, geo: 'b', life: 1.4, sp: 4, up: 4, spin: 10, floor: true }); sfx('slam', { at: q, gain: .4 }); const f = treeFx(best, 'logs', dir); f.t = 30; logsFrom(best, f); SV.wood++; save(); }
          else { treeFx(best, 'fall', dir); sfx('uproot', { at: q }); msg('🌲 ' + tr('Ağaç devriliyor!'), 1.2); }
        } else { treeFx(best, 'shake', dir); msg('🪓 ' + best.userData.chops + '/3', .7); }
      } });

    // 🌱 TOHUM KESESİ — önüne çiçek ya da fidan eker
    const FLOWERS = [[RED, 'lale'], [0xff4fa0, 'lale'], [YEL, 'lale'], [0x9b59ff, 'lale'], [WHITE, 'papatya'], [0xffffff, 'papatya'], [YEL, 'ayçiçeği'], [0xe0153a, 'gül'], [0, 'fidan'], [0, 'fidan']];
    function plantModel(kind, col) {
      const g = new T.Group(), bloom = new T.Group(); let H = .34;
      if (kind === 'fidan') { H = 2.2; g.add(Cy(.05, .08, 1.3, DWOOD, 0, .65, 0, 0, 0, 0, MATTE)); bloom.add(Sp(.55, 0x3f9b3a, 0, 1.55, 0, 1, .9, 1, MATTE), Sp(.42, 0x4caf50, .3, 1.85, .1, 1, .9, 1, MATTE), Sp(.38, 0x358f31, -.28, 1.8, -.15, 1, .9, 1, MATTE)); }
      else if (kind === 'ayçiçeği') { H = 1.1; g.add(Cy(.02, .025, 1.0, GREEN, 0, .5, 0), Sp(.08, GREEN, .08, .45, 0, 1.6, .25, .8), Sp(.08, GREEN, -.08, .65, 0, 1.6, .25, .8)); bloom.add(Cy(.12, .12, .04, 0x5b3a1a, 0, 1.05, .03, PI / 2.4, 0, 0, MATTE)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, p = Sp(.05, YEL, Math.cos(a) * .17, 1.05 + Math.sin(a) * .15, .03 + Math.sin(a) * .04, 1.6, .55, .25); p.rotation.z = a; bloom.add(p); } }
      else { g.add(Cy(.008, .011, .32, GREEN, 0, .16, 0), Sp(.05, GREEN, .045, .07, 0, .9, .25, .45), Sp(.05, GREEN, -.045, .11, 0, .9, .25, .45));
        if (kind === 'papatya') { bloom.add(Sp(.03, YEL, 0, .34, 0, 1, .55, 1)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; bloom.add(Sp(.022, col || WHITE, Math.cos(a) * .045, .335, Math.sin(a) * .045, 1.7, .3, .7)); } }
        else if (kind === 'gül') { bloom.add(Sp(.045, col, 0, .36, 0, 1, 1.05, 1, GLOSS), To(.035, .014, col, 0, .37, 0, PI / 2, 0, 0, GLOSS), To(.045, .012, col, 0, .345, 0, PI / 2, 0, 0, GLOSS)); }
        else { bloom.add(Sp(.05, col, 0, .37, 0, 1, 1.3, 1, GLOSS)); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; bloom.add(Sp(.03, col, Math.cos(a) * .03, .41, Math.sin(a) * .03, 1, 1.5, 1, GLOSS)); } } }
      g.add(bloom); g.userData.bloom = bloom; g.userData.H = H; return g;
    }
    function plantNet(p, kind, col, gr) { if (!kind) { const f = pick(FLOWERS); kind = f[1]; col = f[0]; } const pr = netSpawn('plant', { p: v2a(p), kind, col, g: gr || 0 }); return pr; }
    MK.plant = d => { const pr = plant(a2v(d.p), d.kind, d.col); if (pr && d.g) pr.grow = d.g; return pr; };
    function plant(p, kind, col) {
      if (!kind) { const f = pick(FLOWERS); kind = f[1]; col = f[0]; }
      const g = plantModel(kind, col); g.position.copy(p); g.rotation.y = Math.random() * TAU; g.scale.setScalar(.06);
      const tree = kind === 'fidan', T0 = tree ? 55 : 28;
      return addProp(g, 'plant', { max: 40, grow: 0, water: 0, pk: kind, tick(pp, dt) {
        if (pp.grow >= 1) return; pp.water = Math.max(0, pp.water - dt); pp.grow = Math.min(1, pp.grow + dt / T0 * (pp.water > 0 ? 9 : 1));
        const k = pp.grow, s = .06 + .94 * (1 - Math.pow(1 - k, 2)); pp.m.scale.setScalar(s); pp.m.userData.bloom.visible = k > .55; pp.m.userData.bloom.scale.setScalar(Math.min(1, (k - .55) / .3 + .05));
        if (pp.water > 0 && Math.random() < dt * 6) bit(pp.m.position.x + rnd(-.2, .2), pp.m.position.y + .2, pp.m.position.z + rnd(-.2, .2), 0, 1.2, 0, { c: 0x9cff9c, glow: 1, s: .025, g: 0, life: .7 });
        if (k >= 1) { burst(pp.m.position.x, pp.m.position.y + (tree ? 1.6 : .35), pp.m.position.z, 14, { c: tree ? 0x8cff8c : YEL, glow: 1, s: .03, g: 1, life: .9 }); sfx('ding', { gain: .3 }); if (tree) pp.obs = null; }
      } });
      for (let i = 0; i < 8; i++) A.spawnDust(p.x, p.y, p.z, .25, .6, 0, 0, 0x6b4f2a);
    }
    def({ id: 'tohum', name: 'Tohum kesesi', icon: '🌱', desc: 'Önüne lale, papatya, gül, ayçiçeği ya da fidan eker. Sularsan hızla büyür.',
      build() { return Gp(Sp(.075, 0xc8a46e, 0, .07, 0, 1, 1.15, 1, MATTE), Cy(.028, .045, .035, 0x8a6a3a, 0, .155, 0, 0, 0, 0, MATTE), To(.03, .006, 0x5b3d1e, 0, .15, 0, PI / 2, 0, 0), Sp(.012, 0x6b4f2a, .01, .185, 0), Sp(.012, 0x7a5a32, -.012, .18, .008), Co(.01, .05, GREEN, 0, .215, 0)); },
      arms() { return this.act ? (this.act.t < .2 ? { R: [-1.2, .2, -.5], k: 24 } : { R: [-.55, 0, -.3], k: 20 }) : AR.rest; },
      down() { if (!can(this) || this.act) return; if (A.curArea && A.curArea.box) { msg('🌱 ' + tr('İçeride ekilmez — dışarı çık'), 1.4); return; } act(this, .45, .2, () => { plantNet(front(1.6)); msg('🌱 ' + tr('Ekildi! Sulama kabıyla sularsan çabuk büyür'), 1.4); }); sfx('pop', { gain: .35 }); },
      tick(dt) { tickAct(this, dt); } });

    // 🚿 SULAMA KABI — su döker; ektiklerin çok hızlı büyür, çimende yabani çiçek açar
    def({ id: 'sulama', name: 'Sulama kabı', icon: '🚿', desc: 'Basılı tut: su döker. Ektiklerin hızla büyür, çimende yabani çiçekler açar; ıslanan zıplar.',
      build() { const W = { metalness: .35, roughness: .45 }; const g = Gp(Cy(.085, .095, .17, 0x3fa34d, 0, -.1, .04, 0, 0, 0, W), To(.085, .008, 0x2f7d3a, 0, -.015, .04, PI / 2, 0, 0, W), To(.07, .012, 0x2f7d3a, 0, -.04, -.03, 0, PI / 2, 0, W, PI), Cy(.012, .022, .3, 0x2f7d3a, 0, -.06, .21, PI / 2 - .55, 0, 0, W), Cy(.042, .02, .03, 0x2f7d3a, 0, .03, .33, PI / 2 - .55, 0, 0, W)); const tip = new T.Object3D(); tip.position.set(0, .045, .35); g.add(tip); g.userData.tip = tip; return g; },
      arms(ap) { return this.held ? { R: [-1.05, .15, -.35], k: 10 } : AR.rest; },
      down() { this.snd = 0; }, up() {},
      tick(dt) {
        if (!this.held || !A.canAct) return;
        const tip = worldOf(this.model.userData.tip, tv2); fwd(tv3);
        for (let i = 0; i < 3; i++) bit(tip.x, tip.y, tip.z, tv3.x * 1.6 + rnd(-.4, .4), rnd(-.5, .4), tv3.z * 1.6 + rnd(-.4, .4), { c: 0x7fd6ff, s: .022, g: 9, life: .7 });
        const wp = front(1.25); this.snd -= dt; if (this.snd <= 0) { this.snd = .8; sfx('pour', { gain: .5 }); }
        for (const pp of propsOf('plant')) if (Math.hypot(pp.m.position.x - wp.x, pp.m.position.z - wp.z) < 1.4) pp.water = 5;
        eachNpc(wp, 1.1, n => { if ((n.__wetT || 0) < A.time) { n.__wetT = A.time + 2.5; bubble(n.holder, '💦', 1.2); hop(n, 4); flee(n, 1.5); } });
        this.wild = (this.wild || 0) + dt; if (this.wild > .7 && !(A.curArea && A.curArea.box)) { this.wild = 0; if (Math.random() < .45) { const p = wp.clone(); p.x += rnd(-.6, .6); p.z += rnd(-.6, .6); p.y = A.groundAt(p.x, p.z, p.y + 1); const f = Gp(Cy(.005, .006, .14, GREEN, 0, .07, 0), Sp(.02, pick([WHITE, YEL, PINK, 0x9b59ff, 0x6ec6ff]), 0, .15, 0, 1, .6, 1)); f.position.copy(p); f.scale.setScalar(.1); addProp(f, 'wild', { max: 60, life: 240, tick(q, d2) { if (q.t < 1) q.m.scale.setScalar(.1 + .9 * q.t); } }); } }
      } });

    // 🧹 SÜPÜRGE — boya, köpük, çukur izlerini temizler; toz kaldırır
    def({ id: 'supurge', name: 'Süpürge', icon: '🧹', desc: 'Basılı tut: süpürürsün. Sprey boyaları, köpükleri, çukurları ve su izlerini temizler.',
      build() { const b = Co(.17, .3, 0xd9b45a, 0, -1.02, 0, 0, 0, 0, MATTE, 10); b.scale.z = .32; return Gp(Cy(.016, .016, 1.15, LWOOD, 0, -.3, 0), Bx(.2, .06, .07, 0xb2442a, 0, -.86, 0, 0, 0, 0, MATTE), b, To(.075, .008, 0x5b2a1a, 0, -.93, 0, PI / 2, 0, 0, MATTE)); },
      arms() { const t = A.time; return this.held ? { R: [-.85 + Math.sin(t * 9) * .38, .25 + Math.sin(t * 9) * .1, -.35], k: 16 } : { R: [-.35, .1, -.25], k: 10 }; },
      down() { this.sw = 0; },
      tick(dt) {
        if (!this.held || !A.canAct) return; this.sw -= dt; if (this.sw > 0) return; this.sw = .22;
        const p = front(1.05), n = cleanMarks(p, 1.35); sfx('sweep', { gain: .45 });
        for (let i = 0; i < 4; i++) A.spawnDust(p.x + rnd(-.4, .4), p.y, p.z + rnd(-.4, .4), .3, .5, 0, 0, 0xcdbb96);
        if (n > 0) { burst(p.x, p.y + .2, p.z, 6, { c: 0xffffff, glow: 1, s: .025, g: 0, life: .5, sp: 1, up: 1 }); if ((this.cl = (this.cl || 0) + n) > 12) { this.cl = 0; msg('✨ ' + tr('Tertemiz!'), .9); } }
        eachNpc(p, 1.15, (m, d, q) => { fwd(tv3); q.x += tv3.x * 1.5 * dt * 5; q.z += tv3.z * 1.5 * dt * 5; if ((m.__swT || 0) < A.time) { m.__swT = A.time + 3; bubble(m.holder, '😤', 1.1); } });
      } });

    // 🍂 YAPRAK ÜFLEYİCİ — güçlü rüzgar: insanları, topları, yaprakları iter; ateşi harlar
    def({ id: 'ufleyici', name: 'Yaprak üfleyici', icon: '🍂', desc: 'Basılı tut: güçlü rüzgar üfler. İnsanları ve topları geri iter, kamp ateşini harlar, yaprak uçurur.',
      build() { const g = Gp(Bx(.13, .16, .22, ORANGE, 0, -.11, -.04, 0, 0, 0, GLOSS), Cy(.07, .07, .05, DARK, .085, -.11, -.07, 0, 0, PI / 2, MET), Bx(.03, .03, .13, DARK, 0, .0, -.03), Bx(.03, .06, .02, DARK, 0, -.03, -.1), Bx(.03, .06, .02, DARK, 0, -.03, .04), Cy(.042, .034, .62, 0x2d2d2d, 0, -.13, .38, PI / 2 + .12, 0, 0), Cy(.036, .05, .07, ORANGE, 0, -.17, .7, PI / 2 + .12, 0, 0, GLOSS), Bx(.135, .02, .05, 0x111111, 0, -.02, -.04)); const tip = new T.Object3D(); tip.position.set(0, -.18, .74); g.add(tip); g.userData.tip = tip; return g; },
      arms(ap) { return this.held ? { R: [-1.3 + ap * .5, .08, -.12], k: 14 } : AR.rest; },
      down() { if (!A.canAct) return; this.loop = loopSnd('noise', .2, 900); this.eng = loopSnd('sawtooth', .05, 92); },
      up() { if (this.loop) this.loop.stop(); if (this.eng) this.eng.stop(); this.loop = this.eng = null; },
      off() { this.up(); },
      tick(dt) {
        if (!this.held || !A.canAct) { if (this.loop) this.up(); return; }
        const tip = worldOf(this.model.userData.tip, tv2); aim(tv3); tv3.y = Math.max(-.25, Math.min(.3, tv3.y)); tv3.normalize();
        for (let i = 0; i < 2; i++) bit(tip.x, tip.y, tip.z, tv3.x * 11 + rnd(-1.5, 1.5), tv3.y * 11 + rnd(0, 2), tv3.z * 11 + rnd(-1.5, 1.5), { geo: 'p', c: pick([0xd2691e, 0xe8a33a, 0xb5412b, 0xf2c14e]), s: .06, g: 2, drag: 1.6, life: 1.1, spin: 9 });
        if (Math.random() < .5) A.spawnDust(tip.x + tv3.x * 3, A.pos.y, tip.z + tv3.z * 3, .4, .5, tv3.x * 4, tv3.z * 4, 0xcdbb96);
        const P0 = A.pos;
        eachNpc(P0, 8, (n, d, q) => { if (!inCone(q, P0, tv3, 8, 28)) return; const k = (8 - d) * .95; q.x += tv3.x * k * dt; q.z += tv3.z * k * dt; if ((n.__blT || 0) < A.time) { n.__blT = A.time + 2.5; bubble(n.holder, pick(['🌬️', '😵‍💫', '😮']), 1.2); if (d < 3.2 && Math.random() < .5) knock(n, tv3, 4, 2.2); } });
        for (const b of BALLS) { const q = b.m.position; if (inCone(q, P0, tv3, 12, 30)) { const d = Math.hypot(q.x - P0.x, q.z - P0.z); b.v.addScaledVector(tv3, (12 - d) * 2.2 * dt * 6 / Math.max(.3, b.mass || 1)); } }
        for (const pr of PROJ) { const q = pr.m.position; if (!pr.stuck && !pr.held && inCone(q, P0, tv3, 10, 30)) pr.v.addScaledVector(tv3, 9 * dt); }
        for (const f of propsOf('fire')) if (inCone(f.m.position, P0, tv3, 7, 35)) f.boost = 1;
      } });

    // 🎣 OLTA — fırlat, şamandıra batınca çek: balık tut (sihirli olta: attığın yerde küçük gölet açılır)
    const FISH = [{ n: 'Hamsi', c: 0x6f8fa8, s: .45, kg: [.02, .06], p: 26 }, { n: 'Levrek', c: 0x9aa7b0, s: .85, kg: [.5, 2.6], p: 20 }, { n: 'Alabalık', c: 0x8c9a6a, s: .8, kg: [.3, 1.8], p: 16, spots: 1 }, { n: 'Sazan', c: 0xb08a3c, s: 1, kg: [1, 6], p: 12 },
      { n: 'Palamut', c: 0x3d5a80, s: .95, kg: [1, 3], p: 9 }, { n: 'Lüfer', c: 0x7a8fa0, s: .9, kg: [.5, 2.2], p: 8 }, { n: 'Altın balık', c: 0xffa31a, s: .4, kg: [.05, .2], p: 3 }, { n: 'Eski bot', junk: 'boot', p: 4 }, { n: 'Teneke kutu', junk: 'can', p: 3 }];
    function fishModel(f) {
      if (f.junk === 'boot') return Gp(Bx(.12, .26, .12, 0x4a3426, 0, .1, 0, 0, 0, 0, MATTE), Bx(.13, .1, .26, 0x4a3426, 0, -.02, .07, 0, 0, 0, MATTE), Bx(.14, .025, .28, BLACK, 0, -.07, .07));
      if (f.junk === 'can') return Gp(Cy(.05, .05, .14, 0x9aa1a8, 0, 0, 0, .4, 0, 1.2, MET), Cy(.051, .051, .05, RED, 0, 0, 0, .4, 0, 1.2));
      const s = f.s * .32, g = Gp(Sp(s, f.c, 0, 0, 0, 1.9, .8, .55, GLOSS), Sp(s * .85, 0xeef2f5, 0, -s * .25, 0, 1.7, .5, .5, GLOSS), Co(s * .55, s * .7, f.c, -s * 2.0, 0, 0, 0, 0, PI / 2, GLOSS), Co(s * .3, s * .5, f.c, 0, s * .75, 0, 0, 0, 0, GLOSS), Sp(s * .13, WHITE, s * 1.45, s * .2, s * .45), Sp(s * .13, WHITE, s * 1.45, s * .2, -s * .45), Sp(s * .07, BLACK, s * 1.52, s * .2, s * .52), Sp(s * .07, BLACK, s * 1.52, s * .2, -s * .52));
      if (f.spots) for (let i = 0; i < 6; i++) g.add(Sp(s * .08, 0x3b2a1a, rnd(-s, s), rnd(0, s * .5), s * .5));
      return g;
    }
    def({ id: 'olta', name: 'Olta', icon: '🎣', desc: 'Bas: fırlat. Şamandıra batınca (❗) hemen bas: balığı çek! 9 çeşit balık ve çöp koleksiyonu.',
      build() { const g = Gp(Cy(.022, .024, .24, 0xc8a46e, 0, 0, 0, 0, 0, 0, MATTE), Cy(.016, .016, .06, DARK, 0, .14, 0), Cy(.04, .04, .03, STEEL, -.045, .07, 0, 0, 0, PI / 2, MET), Cy(.006, .006, .06, DARK, -.075, .07, .03, PI / 2, 0, 0), Cy(.006, .016, 1.35, 0x1c1c1c, 0, .84, 0, 0, 0, 0, GLOSS)); for (const y of [.45, .75, 1.05, 1.35]) g.add(To(.012, .003, STEEL, 0, y, .02, 0, 0, 0, MET)); const tip = new T.Object3D(); tip.position.set(0, 1.52, 0); g.add(tip); g.userData.tip = tip; return g; },
      arms() { const a = this.act; if (a && a.kind === 'cast') return a.t < .26 ? { R: [-2.6, -.2, -.6], k: 22 } : { R: [-1.15, .1, -.3], k: 20 }; if (a && a.kind === 'reel') return { R: [-2.2, .1, -.7], k: 18 }; return { R: [-.95, .15, -.45], k: 10 }; },
      on() { this.st = 'idle'; },
      off() { this.reset(); },
      reset() { if (this.bob) dropProj(this.bob); this.bob = null; if (this.line) { detach(this.line); this.line = null; } if (this.pond) { detach(this.pond); this.pond = null; } this.st = 'idle'; },
      down() {
        if (!A.canAct || this.act) return;
        if (this.st === 'idle') {
          act(this, .55, .28, () => {
            const tip = worldOf(this.model.userData.tip, V3()); fwd(tv3);
            const bob = Gp(Sp(.045, RED, 0, .02, 0, 1, .7, 1, GLOSS), Sp(.044, WHITE, 0, -.012, 0, 1, .7, 1, GLOSS), Cy(.005, .005, .08, YEL, 0, .07, 0));
            this.bob = launch(bob, tip, V3(tv3.x * 8.5, 5, tv3.z * 8.5), { g: 14, r: .04, life: 999, onGround: (pr, gy) => { this.land(gy); return 'stick'; } });
            const lg = new T.BufferGeometry().setFromPoints([V3(), V3()]); this.line = new T.Line(lg, new T.LineBasicMaterial({ color: 0xf0f0f0 })); this.line.frustumCulled = false; A.scene.add(this.line);
            this.st = 'fly'; beep(800, 200, .35, 'sine', .08); hiss(.3, .1, 3000, 1);
          }); this.act.kind = 'cast';
        } else if (this.st === 'bite') { this.catchFish(); }
        else if (this.st === 'wait') { msg('🎣 ' + tr('Erken çektin — balık ürktü'), 1.3); this.reset(); }
      },
      land(gy) {
        this.st = 'wait'; this.waitT = rnd(2.2, 5.5); const p = this.bob.m.position;
        const pond = Gp(P(new T.CircleGeometry(1.0, 28), mat(0x2f7fc0, { roughness: .15, metalness: .2 }), 0, .015, 0, -PI / 2), To(.95, .05, 0x7a6a4a, 0, .02, 0, PI / 2, 0, 0, MATTE)); pond.position.set(p.x, gy, p.z); A.scene.add(pond); this.pond = pond;
        burst(p.x, gy + .05, p.z, 14, { c: 0x9fdcff, s: .03, life: .6, sp: 1.4, up: 2.2 }); sfx('splash', { gain: .4 });
      },
      catchFish() {
        let tot = 0; for (const f of FISH) tot += f.p; let r = Math.random() * tot, f = FISH[0]; for (const x of FISH) { r -= x.p; if (r <= 0) { f = x; break; } }
        const kg = f.junk ? 0 : +(rnd(f.kg[0], f.kg[1])).toFixed(2), from = this.bob.m.position.clone();
        const fm = fishModel(f); fm.position.copy(from); A.scene.add(fm); const P0 = A.pos;
        const to = V3(P0.x, P0.y + 2.4, P0.z); let t = 0; sfx('splash'); burst(from.x, from.y, from.z, 22, { c: 0x9fdcff, s: .035, life: .8, sp: 2, up: 4 });
        const fly = dt => { t += dt; const k = Math.min(1, t / .7); fm.position.lerpVectors(from, to, k); fm.position.y += Math.sin(k * PI) * 2.5; fm.rotation.z = Math.sin(t * 22) * .5; fm.rotation.y += dt * 4;
          if (t > 2.6) { A.scene.remove(fm); return true; } if (k >= 1) { fm.position.set(A.pos.x, A.pos.y + 2.35, A.pos.z); } };
        GLOBAL.push(function g2(dt) { if (fly(dt)) GLOBAL.splice(GLOBAL.indexOf(g2), 1); });
        const was = SV.fish[f.n]; SV.fish[f.n] = Math.max(SV.fish[f.n] || 0, kg || .001); save();
        const have = Object.keys(SV.fish).length;
        msg((f.junk ? '🥾 ' : '🐟 ') + tr(f.n) + (f.junk ? ' ' + tr('çıktı! 😅') : ' ' + tr('yakaladın!') + ' ' + kg + ' kg') + ' · ' + tr('Koleksiyon') + ' ' + have + '/' + FISH.length, 2.4);
        if (!was && !f.junk) A.progAdd(10, null, 'balık');
        this.act = { t: 0, dur: .5, at: 9, kind: 'reel' }; this.reset();
      },
      tick(dt) {
        tickAct(this, dt);
        if (this.line && this.bob) { const tip = worldOf(this.model.userData.tip, tv2), b = this.bob.m.position, pa = this.line.geometry.attributes.position; pa.setXYZ(0, tip.x, tip.y, tip.z); pa.setXYZ(1, b.x, b.y + .02, b.z); pa.needsUpdate = true; }
        if (this.st === 'wait') { this.waitT -= dt; if (this.bob) this.bob.m.position.y += Math.sin(A.time * 3) * .0015; if (this.waitT <= 0) { this.st = 'bite'; this.biteT = 1.5; sfx('ding'); beep(1400, 1400, .12, 'square', .06); bubble(this.bob.m, '❗', 1.4, .5, .6); msg('❗ ' + tr('Vurdu! Hemen bas!'), 1.2); } }
        else if (this.st === 'bite') { this.biteT -= dt; const b = this.bob.m.position; b.y += Math.sin(A.time * 30) * .02; if (Math.random() < dt * 20) bit(b.x, b.y, b.z, rnd(-1, 1), rnd(1, 2.5), rnd(-1, 1), { c: 0x9fdcff, s: .02, life: .4 }); if (this.biteT <= 0) { this.st = 'wait'; this.waitT = rnd(2, 4.5); msg('🐟 ' + tr('Kaçtı… bekle'), 1); } }
      } });

    // 🦋 KELEBEK AĞI — elindeyken etrafta kelebekler uçuşur (gece ateş böcekleri); ağla yakala
    const BUGS = [{ n: 'Mavi kelebek', c: 0x3d8bff }, { n: 'Limon kelebeği', c: 0xffe14d }, { n: 'Monark', c: 0xff8c1a, vein: 1 }, { n: 'Lekeli kelebek', c: 0xf4f4f4, spots: 1 }, { n: 'Pembe kelebek', c: 0xff7fbf }, { n: 'Zümrüt kelebek', c: 0x2ecc71 }, { n: 'Gece kelebeği', c: 0x8a6a4a, night: 1 }, { n: 'Ateş böceği', c: 0xd8ff4a, night: 1, fly: 1 }];
    const wingTex = b => canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); const c = '#' + b.c.toString(16).padStart(6, '0'); x.fillStyle = c; x.beginPath(); x.ellipse(70, 42, 52, 36, -.4, 0, TAU); x.fill(); x.beginPath(); x.ellipse(60, 96, 36, 26, .5, 0, TAU); x.fill(); x.strokeStyle = b.vein ? '#111' : 'rgba(0,0,0,.35)'; x.lineWidth = b.vein ? 5 : 3; x.stroke(); if (b.vein) { x.beginPath(); x.moveTo(10, 64); x.lineTo(110, 22); x.moveTo(10, 64); x.lineTo(95, 70); x.stroke(); } if (b.spots) { x.fillStyle = '#111'; for (const [a, c2] of [[70, 35], [90, 50], [55, 95]]) { x.beginPath(); x.arc(a, c2, 7, 0, TAU); x.fill(); } } x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(95, 30, 5, 0, TAU); x.fill(); });
    function bugModel(b) {
      const g = new T.Group(), body = Cy(.008, .006, .07, 0x2a2018, 0, 0, 0, PI / 2, 0, 0); g.add(body);
      if (b.fly) { g.add(Sp(.018, b.c, 0, 0, -.03, 1, 1, 1.4, glow(b.c, 2.2))); return g; }
      const m = new T.MeshStandardMaterial({ map: wingTex(b), transparent: true, side: T.DoubleSide, alphaTest: .3, roughness: .7 });
      const L = new T.Group(), R = new T.Group(), wl = new T.Mesh(new T.PlaneGeometry(.11, .11), m), wr = wl.clone(); wl.position.set(-.055, 0, 0); wr.position.set(.055, 0, 0); wr.scale.x = -1; wl.rotation.x = wr.rotation.x = -PI / 2; L.add(wl); R.add(wr); g.add(L, R); g.userData.L = L; g.userData.R = R; return g;
    }
    def({ id: 'kelebekagi', name: 'Kelebek ağı', icon: '🦋', desc: 'Elindeyken etrafta kelebekler uçuşur (gece ateş böcekleri). Ağı savur, yakala: 8 türlük koleksiyon.',
      build() { const net = P(new T.ConeGeometry(.14, .3, 16, 1, true), mat(WHITE, { transparent: true, opacity: .45, side: T.DoubleSide, roughness: 1 }), 0, 1.04, -.15, -PI / 2, 0, 0); const g = Gp(Cy(.011, .013, .95, LWOOD, 0, .42, 0), To(.14, .008, STEEL, 0, 1.04, 0, 0, 0, 0, MET), net); const hoop = new T.Object3D(); hoop.position.set(0, 1.04, 0); g.add(hoop); g.userData.hoop = hoop; return g; },
      arms() { return this.act ? swingArm(this.act.t, this.act.dur) || { R: [-.7, .1, -.55], k: 10 } : { R: [-.7, .1, -.55], k: 10 }; },
      on() { this.bugs = []; }, off() { for (const b of this.bugs || []) b.leave = true; },
      down() { if (!A.canAct || this.act) return; sfx('swing'); act(this, .5, .2, () => this.sweep()); },
      sweep() {
        const h = worldOf(this.model.userData.hoop, tv2); let got = 0;
        for (const b of this.bugs) { if (b.leave || b.caught) continue; const d = b.m.position.distanceTo(h); const front2 = (() => { fwd(tv3); const dx = b.m.position.x - A.pos.x, dz = b.m.position.z - A.pos.z, dd = Math.hypot(dx, dz); return dd < 2.4 && (dx * tv3.x + dz * tv3.z) / Math.max(.01, dd) > .3 && Math.abs(b.m.position.y - A.pos.y - 1.3) < 1.4; })(); if (d < 1.5 || front2) { b.caught = true; got++; SV.bugs[b.sp.n] = (SV.bugs[b.sp.n] || 0) + 1; burst(b.m.position.x, b.m.position.y, b.m.position.z, 10, { c: b.sp.c, glow: 1, s: .025, g: 0, life: .6, sp: 1, up: .5 }); beep(1200, 1600, .15, 'sine', .12); msg('🦋 ' + tr(b.sp.n) + ' ' + tr('yakalandı!') + ' · ' + tr('Koleksiyon') + ' ' + Object.keys(SV.bugs).length + '/' + BUGS.length, 2); } }
        if (got) save();
      },
      tick(dt) {
        tickAct(this, dt); const night = A.night, P0 = A.pos;
        const want = 6, live = this.bugs.filter(b => !b.leave && !b.caught).length;
        if (live < want && Math.random() < dt * 2) { const pool = BUGS.filter(b => !!b.night === night); const sp = pick(pool), m = bugModel(sp); const a = Math.random() * TAU, r = rnd(4, 9); m.position.set(P0.x + Math.cos(a) * r, P0.y + rnd(.8, 2.4), P0.z + Math.sin(a) * r); A.scene.add(m); this.bugs.push({ m, sp, tgt: m.position.clone(), ph: Math.random() * 9, t: 0 }); }
        for (let i = this.bugs.length - 1; i >= 0; i--) {
          const b = this.bugs[i], m = b.m; b.t += dt; b.ph += dt * 14;
          if (b.caught) { m.scale.multiplyScalar(Math.exp(-dt * 8)); const hp = worldOf(this.model.userData.hoop, tv2); m.position.lerp(hp, 1 - Math.exp(-10 * dt)); if (m.scale.x < .05) { A.scene.remove(m); this.bugs.splice(i, 1); } continue; }
          if (b.leave) { m.position.y += dt * 3; m.position.x += dt * 2; if (b.t > 30 || m.position.y > P0.y + 25) { A.scene.remove(m); this.bugs.splice(i, 1); } b.t += dt * 2; }
          else { if (m.position.distanceTo(b.tgt) < .4 || Math.random() < dt * .2) { const a = Math.random() * TAU, r = rnd(2.5, 8); b.tgt.set(P0.x + Math.cos(a) * r, P0.y + rnd(.7, 2.6), P0.z + Math.sin(a) * r); } tv.subVectors(b.tgt, m.position); const d = tv.length(); if (d > .01) m.position.addScaledVector(tv.normalize(), Math.min(d, (b.sp.fly ? 1.1 : 1.7) * dt)); m.position.y += Math.sin(b.ph * .3) * dt * .6; m.lookAt(tv2.copy(m.position).add(tv)); }
          if (m.userData.L) { const f = Math.sin(b.ph) * 1.1; m.userData.L.rotation.z = f; m.userData.R.rotation.z = -f; }
          else if (b.sp.fly) m.children[1].material.emissiveIntensity = 1.2 + Math.sin(b.ph * .3) * 1.1;
        }
      } });
    ONAREA.push(() => { const it = ITEMS.find(o => o.id === 'kelebekagi'); if (it && it.bugs) { for (const b of it.bugs) A.scene.remove(b.m); it.bugs = []; } });

    // 🪏 KÜREK — çukur kazar, toprak yığar; gömülü hazineyi çıkarır
    function chestModel() { return Gp(Bx(.5, .3, .34, 0x7a4a22, 0, .15, 0, 0, 0, 0, MATTE), Bx(.52, .04, .36, GOLD, 0, .02, 0, 0, 0, 0, MET), Bx(.52, .04, .36, GOLD, 0, .29, 0, 0, 0, 0, MET), Bx(.06, .08, .02, GOLD, 0, .2, .18, 0, 0, 0, MET)); }
    function lidModel() { const l = Gp(Bx(.5, .12, .34, 0x8a5a2a, 0, .06, .17, 0, 0, 0, MATTE), Bx(.52, .03, .36, GOLD, 0, .01, .17, 0, 0, 0, MET)); return l; }
    function digAt(p, it) {
      if (A.curArea && A.curArea.box) { msg('🪏 ' + tr('Burada kazamazsın 🙂'), 1.2); return; }
      let hole = null; for (const k of MARKS) if (k.kind === 'hole' && Math.hypot(k.m.position.x - p.x, k.m.position.z - p.z) < .7) hole = k;
      for (let i = 0; i < 14; i++) A.spawnDust(p.x, p.y, p.z, .4, 1.2, rnd(-1, 1), rnd(-1, 1), 0x6b4f2a);
      burst(p.x, p.y + .1, p.z, 12, { c: 0x5a3e22, s: .05, geo: 'b', life: 1, sp: 2, up: 3.5, floor: true }); hiss(.25, .25, 500, .6); knockWood();
      if (hole) { hole.lv = Math.min(3, (hole.lv || 1) + 1); hole.m.scale.setScalar(1 + hole.lv * .18); hole.t = 0; }
      else { const g = Gp(P(new T.CircleGeometry(.45, 20), mat(0x2b1c10, MATTE), 0, .025, 0, -PI / 2), P(new T.CircleGeometry(.3, 16), mat(0x150d07, MATTE), 0, .03, 0, -PI / 2), To(.45, .06, 0x6b4a2a, 0, .03, 0, PI / 2, 0, 0, MATTE), Co(.36, .26, 0x6b4a2a, .75, .12, .1, 0, 0, 0, MATTE, 10)); g.position.copy(p); g.rotation.y = A.facing; addMark(g, 'hole', 160); }
      const L = treasures(); let tr0 = null; for (const t of L) if (Math.hypot(t.x - p.x, t.z - p.z) < 1.5) tr0 = t;
      if (tr0) {
        L.splice(L.indexOf(tr0), 1);
        const ch = chestModel(), lid = lidModel(); lid.position.set(0, .3, -.17); ch.add(lid); ch.position.set(p.x, p.y - .4, p.z); ch.rotation.y = A.facing + PI; A.scene.add(ch);
        let t = 0; GLOBAL.push(function g3(dt) { t += dt; ch.position.y = p.y - .4 + Math.min(1, t / .6) * .45; if (t > .6) lid.rotation.x = -Math.min(1.9, (t - .6) * 4); if (t > .8 && t < .85) { burst(p.x, p.y + .4, p.z, 40, { c: GOLD, glow: .6, s: .04, geo: 'b', life: 1.6, sp: 2.5, up: 5, spin: 12, floor: true }); sfx('coin'); A.progAdd(tr0.v, null, 'hazine'); msg('💰 ' + tr(tr0.kind) + ' ' + tr('buldun!') + ' +' + tr0.v + ' 🪙', 2.2); } if (t > 6) { A.scene.remove(ch); GLOBAL.splice(GLOBAL.indexOf(g3), 1); } });
      } else if (Math.random() < .12) { const f = pick([['🪱', 'Solucan!'], ['🥔', 'Patates çıktı!'], ['🦴', 'Eski bir kemik!'], ['🪨', 'Taş…'], ['🔩', 'Paslı vida']]); worldText(V3(p.x, p.y + .6, p.z), f[0], 1.4, .7); msg(f[0] + ' ' + tr(f[1]), 1.2); }
    }
    def({ id: 'kurek', name: 'Kürek', icon: '🪏', desc: 'Önünü kazar: çukur ve toprak yığını. Gömülü hazinenin üstünde kazarsan sandık çıkar (dedektörle bul).',
      build() { const tip = Co(.1, .08, STEEL, 0, -1.29, .022, PI, 0, 0, MET, 4); tip.scale.z = .2; return Gp(To(.045, .01, DARK, 0, .085, 0, 0, 0, 0, MET), Cy(.012, .012, .09, DARK, 0, .04, 0, 0, 0, PI / 2), Cy(.017, .017, 1.0, WOOD, 0, -.45, 0), Cy(.024, .02, .08, DARK, 0, -.97, 0, 0, 0, 0, MET), Bx(.2, .25, .02, STEEL, 0, -1.12, .02, .12, 0, 0, MET), tip); },
      arms() { const a = this.act; if (a) return a.t < .3 ? { R: [-1.35, .25, -.35], k: 22 } : { R: [-.5, .1, -1.35], k: 20 }; return { R: [-.4, .1, -.3], k: 10 }; },
      down() { if (!can(this) || this.act) return; act(this, .7, .3, () => digAt(front(1.2), this)); },
      tick(dt) { tickAct(this, dt); } });

    // 📡 METAL DEDEKTÖRÜ — gizli hazineye yaklaştıkça bip hızlanır, ekranı kızarır
    let detHud = null;
    def({ id: 'dedektor', name: 'Metal dedektörü', icon: '📡', desc: 'Yerdeki gizli hazineleri arar: yaklaştıkça bip hızlanır. Tam üstündeyken kürekle kaz! Basınca yön söyler.',
      build() { const g = Gp(Cy(.012, .012, 1.2, DARK, 0, -.2, .38, PI / 2 + .42, 0, 0, MET), Bx(.08, .06, .12, 0x2a3a50, 0, .02, .04), To(.045, .01, DARK, 0, .03, -.2, 0, 0, 0, MET, PI), Cy(.018, .018, .12, RUBBER, 0, .0, -.06, PI / 2, 0, 0, MATTE), To(.12, .014, 0xffb400, 0, -.43, .93, PI / 2 - .15, 0, 0, GLOSS), Cy(.115, .115, .012, 0x222222, 0, -.43, .93, -.15, 0, 0)); const scr = Bx(.06, .004, .075, 0x39ff6a, 0, .052, .04, 0, 0, 0, glow(0x39ff6a, 1.4)); scr.material = scr.material.clone(); g.add(scr); g.userData.scr = scr; return g; },
      arms(ap) { return { R: [-.95 + ap * .2, .05, -.2], k: 10 }; },
      on() { if (!detHud) { detHud = document.createElement('div'); detHud.style.cssText = 'position:fixed;left:50%;top:calc(26px + env(safe-area-inset-top));transform:translateX(-50%);z-index:30;font:800 14px system-ui,sans-serif;color:#fff;background:rgba(10,20,30,.7);padding:5px 12px;border-radius:12px;pointer-events:none;letter-spacing:1px'; document.body.appendChild(detHud); } detHud.style.display = 'block'; this.bt = 0; this.near = false; },
      off() { if (detHud) detHud.style.display = 'none'; },
      down() { const L = treasures(), P0 = A.pos; let best = null, bd = 1e9; for (const t of L) { const d = Math.hypot(t.x - P0.x, t.z - P0.z); if (d < bd) { bd = d; best = t; } } if (!best) return; const ang = Math.atan2(best.x - P0.x, best.z - P0.z) - A.facing, a = ((ang % TAU) + TAU) % TAU; const dirs = ['önünde ⬆️', 'sağ önünde ↗️', 'sağında ➡️', 'sağ arkanda ↘️', 'arkanda ⬇️', 'sol arkanda ↙️', 'solunda ⬅️', 'sol önünde ↖️'], i = Math.round(a / (TAU / 8)) % 8; msg('📡 ' + tr('En yakın sinyal') + ' ~' + Math.round(bd) + ' m ' + tr(dirs[(8 - i) % 8]), 2); beep(600, 900, .2, 'sine', .1); },
      tick(dt) {
        const L = treasures(), cw = worldOf(this.model, tv2), P0 = A.pos; let bd = 1e9; for (const t of L) bd = Math.min(bd, Math.hypot(t.x - P0.x, t.z - P0.z));
        const k = clamp(1 - bd / 25, 0, 1); this.bt -= dt;
        if (this.bt <= 0) { this.bt = clamp(.07 + bd * .045, .07, 1.4); beep(800 + k * 900, 800 + k * 900, .06, 'sine', .07 + k * .06); }
        const sc = this.model.userData.scr; sc.material.color.setHSL(.33 - k * .33, 1, .5); sc.material.emissive.setHSL(.33 - k * .33, 1, .45);
        if (detHud) { const n = Math.round(k * 8); detHud.textContent = '📡 ' + '▮'.repeat(n) + '▯'.repeat(8 - n) + (bd < 1.4 ? '  ⛏️ ' + tr('KAZ!') : ''); detHud.style.background = bd < 1.4 ? 'rgba(160,40,20,.8)' : 'rgba(10,20,30,.7)'; }
        if (bd < 1.4 && !this.near) { this.near = true; msg('⛏️ ' + tr('Tam burası! Kürekle kaz'), 1.6); } else if (bd > 3) this.near = false;
      } });

    // ⛺ ÇADIR — kurarsın; yanında basınca uyursun: gece ↔ sabah olur, canın dolar
    function tentModel() {
      const C = 0xf08a24, D = 0xc96a10, g = new T.Group(), h = 1.5, w = 1.0, L = 2.6, sl = Math.hypot(w, h), ang = Math.atan2(h, w);
      g.add(Bx(sl, .03, L, C, -w / 2, h / 2, 0, 0, 0, ang, MATTE), Bx(sl, .03, L, C, w / 2, h / 2, 0, 0, 0, -ang, MATTE), Bx(2.1, .02, L, 0x3a5a3a, 0, .01, 0, 0, 0, 0, MATTE));
      const tri = (z, col, open) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(0, h); s.lineTo(-w, 0); if (open) { const hl = new T.Path(); hl.moveTo(-.4, 0); hl.lineTo(.4, 0); hl.lineTo(0, 1.05); hl.lineTo(-.4, 0); s.holes.push(hl); } const m = new T.Mesh(new T.ShapeGeometry(s), mat(col, { side: T.DoubleSide, roughness: .9 })); m.position.z = z; return m; };
      g.add(tri(-L / 2, D), tri(L / 2, D, true), tri(L / 2 - .2, 0x241a10));
      g.add(Cy(.02, .02, 1.6, 0x888888, 0, .78, L / 2 + .02), Cy(.02, .02, 1.6, 0x888888, 0, .78, -L / 2 - .02), Cy(.015, .015, L + .2, 0x888888, 0, h + .02, 0, PI / 2, 0, 0));
      for (const [x, z] of [[-1.5, 1.6], [1.5, 1.6], [-1.5, -1.6], [1.5, -1.6]]) { g.add(Cy(.015, .005, .2, 0x777777, x, .08, z)); const ln = new T.Line(new T.BufferGeometry().setFromPoints([V3(x, .15, z), V3(0, h, Math.sign(z) * L / 2)]), new T.LineBasicMaterial({ color: 0xdddddd })); g.add(ln); }
      return g;
    }
    let sleeping = false;
    function sleepNow() {
      if (sleeping) return; sleeping = true; const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:99980;background:#000;opacity:0;transition:opacity .7s;display:flex;align-items:center;justify-content:center;color:#fff;font:800 34px system-ui,sans-serif;pointer-events:none'; ov.textContent = '💤 Zzz…'; document.body.appendChild(ov);
      requestAnimationFrame(() => ov.style.opacity = '1'); sfx('sleep');
      setTimeout(() => { const night = A.night; try { A.DAY.t = night ? 7.5 : 21; A.DAY.goto = null; } catch (e) {} A.hp = A.HPMAX; ov.style.opacity = '0'; msg(night ? '☀️ ' + tr('Günaydın! Canın doldu') : '🌙 ' + tr('İyi geceler! Canın doldu'), 2); setTimeout(() => { ov.remove(); sleeping = false; }, 800); }, 2000);
    }
    def({ id: 'cadir', name: 'Çadır', icon: '⛺', desc: 'Önüne çadır kurar. Çadırın yanında basınca uyursun: gece ↔ sabah olur, canın dolar. Uzakta basarsan çadırı taşırsın.',
      build() { return Gp(Cy(.075, .075, .46, 0x3b7a3b, 0, -.06, .04, 0, 0, PI / 2, MATTE), To(.078, .01, 0x222222, .13, -.06, .04, 0, PI / 2, 0), To(.078, .01, 0x222222, -.13, -.06, .04, 0, PI / 2, 0), Cy(.008, .008, .5, 0x999999, .02, -.0, .0, 0, 0, PI / 2), Bx(.02, .08, .02, 0x222222, 0, .0, .0)); },
      arms() { return AR.low; },
      down() {
        if (!A.canAct) return; const t = propsOf('tent')[0], P0 = A.pos;
        if (t && Math.hypot(t.m.position.x - P0.x, t.m.position.z - P0.z) < 3.6) { sleepNow(); return; }
        if (A.curArea && A.curArea.box) { msg('⛺ ' + tr('İçeride çadır kurulmaz'), 1.3); return; }
        if (t) removeProp(t); const p = front(3.2); netSpawn('tent', { p: v2a(p), ry: r2(A.facing + PI) });
        for (let i = 0; i < 16; i++) A.spawnDust(p.x + rnd(-1, 1), p.y, p.z + rnd(-1, 1), .5, .8); sfx('door', { gain: .5 }); msg('⛺ ' + tr('Çadır kuruldu — yanında bas: uyu'), 1.8);
      } });

    MK.tent = d => { const p = a2v(d.p), m = tentModel(); m.position.copy(p); m.rotation.y = d.ry; return addProp(m, 'tent', { max: 1, obs: { box: true, x: p.x, z: p.z, hx: 1.05, hz: 1.05, r: 1.6, h: p.y + 1.4, top: p.y + 1.4, stand: false, pass: false } }); };

    // 🔥 KAMP ATEŞİ — çıtır çıtır yanar, ışık ve duman; yakındakiler gelip ısınır
    function fireModel() {
      const g = new T.Group();
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const s = Sp(.13, pick([0x8a8a8a, 0x777777, 0x9a9690]), Math.cos(a) * .6, .06, Math.sin(a) * .6, 1, .6, .85, MATTE); s.rotation.y = a; g.add(s); }
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, l = Cy(.05, .05, .8, DWOOD, Math.cos(a) * .18, .25, Math.sin(a) * .18, 0, 0, 0, MATTE); l.rotation.set(Math.sin(a) * .65, 0, -Math.cos(a) * .65); g.add(l); }
      g.add(Cy(.32, .32, .04, 0x1a1410, 0, .02, 0, 0, 0, 0, MATTE));
      const fl = new T.Group(); fl.add(Co(.2, .62, ORANGE, 0, .4, 0, 0, 0, 0, glow(0xff6a00, 2.2), 8), Co(.13, .48, YEL, .04, .34, .02, 0, 0, 0, glow(0xffc400, 2.6), 8), Co(.08, .32, 0xfff2b0, -.03, .28, -.02, 0, 0, 0, glow(0xfff2b0, 3), 8)); for (const m of fl.children) m.castShadow = false; g.add(fl); g.userData.fl = fl; return g;
    }
    function fireOut(f, why, quiet) { if (!f.lit) return; f.lit = false; if (!quiet) netUp(f, { lit: 0 }); f.outT = 0; f.m.userData.fl.visible = false; freeLight(f); const p = f.m.position; for (let i = 0; i < 24; i++) A.spawnDust(p.x + rnd(-.4, .4), p.y + .3, p.z + rnd(-.4, .4), .4, 2.5, 0, 0, 0xdddddd); hiss(1.2, .3, 3000, .5); if (!quiet && !f.owner) msg('💨 ' + tr('Ateş söndü') + (why ? ' (' + tr(why) + ')' : ''), 1.4); }
    function fireLight(f, quiet) { if (!quiet) netUp(f, { lit: 1 }); f.lit = true; f.life = Math.max(f.life || 0, f.t + 90); f.m.userData.fl.visible = true; sfx('torch'); }
    MK.fire = d => { const p = a2v(d.p), m = fireModel(); m.position.copy(p); m.userData.fl.visible = true; return addProp(m, 'fire', { max: 1, lit: true, life: d.life, warm: [], obs: { x: p.x, z: p.z, r: .55, h: .25, top: .25, stand: false, pass: false }, onRemove: q => { freeLight(q); for (const n of q.warm) n.__warm = 0; },
          tick(q, dt) {
            const fl = q.m.userData.fl, P1 = A.pos, d = Math.hypot(P1.x - p.x, P1.z - p.z);
            if (q.lit) {
              q.boost = Math.max(0, (q.boost || 0) - dt * .8); const bk = 1 + (q.boost || 0) * .8;
              fl.scale.set(1 + Math.sin(q.t * 23) * .08, (1 + Math.sin(q.t * 17) * .15 + Math.random() * .08) * bk, 1 + Math.cos(q.t * 19) * .08); fl.rotation.y += dt * 2;
              const L = getLight(q); if (L) { L.color.setHex(0xff8a3c); L.position.set(p.x, p.y + 1.1, p.z); L.distance = 14; L.intensity = (2.4 + Math.sin(q.t * 31) * .4 + Math.random() * .3) * bk; }
              if (Math.random() < dt * 9 * bk) bit(p.x + rnd(-.2, .2), p.y + .5, p.z + rnd(-.2, .2), rnd(-.3, .3), rnd(1.5, 3), rnd(-.3, .3), { c: pick([0xff7a00, 0xffc400]), glow: 2.5, s: .018, g: -.5, life: 1.4 });
              if (Math.random() < dt * 3) A.spawnDust(p.x, p.y + 1.2, p.z, .2, 1.6, 0, 0, 0x7a7a7a);
              if (d < 16 && Math.random() < dt * 4) hiss(.04, .12 * (1 - d / 16), rnd(1500, 4000), 2);
              if (d < 3.5 && A.night && Math.random() < dt) A.hp = A.hp + 2;
              if (q.t > q.life) fireOut(q, 'odun bitti');
              q.callT = (q.callT || 0) - dt;
              if (q.callT <= 0) { q.callT = 2; if (q.warm.length < 4) eachNpc(p, 26, n => { if (q.warm.length < 4 && !n.__warm && !n.city) { n.__warm = 1; q.warm.push(n); const a = Math.random() * TAU; n.__wa = a; goTo(n, p.x + Math.cos(a) * 2.3, p.z + Math.sin(a) * 2.3, 14); } }); }
              for (const n of q.warm) { if (!human(n) || n.state === 'flee') continue; const qq = n.holder.position, dd = Math.hypot(qq.x - p.x, qq.z - p.z); if (dd < 2.9 && n.state !== 'down') { n.state = 'idle'; n.timer = 3; n.vel.set(0, 0, 0); n.facing = Math.atan2(p.x - qq.x, p.z - qq.z); if (Math.random() < dt * .15) bubble(n.holder, pick(['🔥😊', '🙌', '😌']), 1.6); } }
            } else { freeLight(q); q.outT += dt; if (Math.random() < dt * 2 && q.outT < 8) A.spawnDust(p.x, p.y + .4, p.z, .2, 1.4, 0, 0, 0x9a9a9a); for (const n of q.warm) n.__warm = 0; q.warm.length = 0; if (q.outT > 90) return true; }
          } }); };
    def({ id: 'kampates', name: 'Kamp ateşi', icon: '🔥', desc: 'Önüne kamp ateşi yakar: ışık, duman, çıtırtı. Yakındaki insanlar gelip ısınır. Odun atarsan uzun yanar; suyla/köpükle söner.',
      build() { const g = new T.Group(); for (let i = 0; i < 3; i++) g.add(Cy(.03, .03, .38, DWOOD, (i - 1) * .065, -.05 + (i === 1 ? .055 : 0), .04, 0, 0, PI / 2, MATTE)); g.add(To(.075, .008, 0xb58a50, 0, -.02, .04, 0, PI / 2, 0, MATTE)); return g; },
      arms() { return AR.low; },
      down() {
        if (!A.canAct) return; const P0 = A.pos, f0 = propsOf('fire')[0];
        if (f0 && Math.hypot(f0.m.position.x - P0.x, f0.m.position.z - P0.z) < 2.8) { if (!f0.lit) { fireLight(f0); msg('🔥 ' + tr('Ateş yeniden yandı'), 1.2); } else if (SV.wood > 0) { SV.wood--; save(); f0.life += 60; sfx('throw'); msg('🪵 ' + tr('Ateşe odun attın: +60 sn') + ' (' + SV.wood + ')', 1.4); } else msg('🔥 ' + tr('Odun yok — baltayla ağaç kes'), 1.4); return; }
        if (A.curArea && A.curArea.box) { msg('🔥 ' + tr('İçeride ateş yakılmaz!'), 1.4); return; }
        if (f0) removeProp(f0);
        const F0 = netSpawn('fire', { p: v2a(front(2.3)), life: 90 + (SV.wood > 0 ? 60 : 0) });;
        F0.m.userData.fl.visible = true; sfx('torch'); if (SV.wood > 0) { SV.wood--; save(); msg('🔥 ' + tr('Ateş yandı! (1 odun: daha uzun yanar)'), 1.6); } else msg('🔥 ' + tr('Ateş yandı!'), 1.4);
      } });

    // 🧭 PUSULA — ibre bayrağını / meydanı / en yakın hazineyi gösterir; ekranda yön oku
    let cmpHud = null;
    const faceTex = () => canvasTex(256, 256, (x, w) => { x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, w, w); x.strokeStyle = '#3a2a1a'; x.lineWidth = 4; x.beginPath(); x.arc(128, 128, 118, 0, TAU); x.stroke(); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r1 = i % 8 ? 104 : 92; x.lineWidth = i % 8 ? 2 : 5; x.beginPath(); x.moveTo(128 + Math.sin(a) * r1, 128 - Math.cos(a) * r1); x.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116); x.stroke(); } x.font = '900 34px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c0392b'; x.fillText('K', 128, 58); x.fillStyle = '#3a2a1a'; x.fillText('G', 128, 198); x.fillText('D', 198, 128); x.fillText('B', 58, 128); });
    def({ id: 'pusula', name: 'Pusula', icon: '🧭', desc: 'İbresi hedefi gösterir: bayrağın, köy meydanı ya da en yakın gömülü hazine. Basınca hedef değişir; ekranda yön oku.',
      build() {
        const g = new T.Group(), body = new T.Group(); body.add(Cy(.065, .065, .022, GOLD, 0, 0, 0, 0, 0, 0, MET)); const face = new T.Mesh(new T.CircleGeometry(.058, 32), texMat(faceTex(), { roughness: .8 })); face.rotation.x = -PI / 2; face.position.y = .0115; body.add(face);
        const nd = new T.Group(); nd.position.y = .016; nd.add(Co(.008, .05, RED, 0, 0, .025, PI / 2, 0, 0, GLOSS, 4), Co(.008, .05, WHITE, 0, 0, -.025, -PI / 2, 0, 0, GLOSS, 4), Cy(.006, .006, .006, GOLD, 0, 0, 0, 0, 0, 0, MET)); body.add(nd);
        body.add(P(new T.CylinderGeometry(.058, .058, .004, 32), mat(0xd8f0ff, { transparent: true, opacity: .25, roughness: .05 }), 0, .02, 0));
        const lid = new T.Group(); lid.position.set(0, .011, -.065); lid.add(Cy(.065, .065, .01, GOLD, 0, 0, .065, 0, 0, 0, MET)); lid.rotation.x = -1.9; body.add(lid); body.add(To(.012, .004, GOLD, 0, 0, .075, PI / 2, 0, 0, MET));
        body.position.set(0, .03, .06); g.add(body); g.userData.body = body; g.userData.nd = nd; return g;
      },
      arms() { return AR.chest; },
      on() { this.mode = this.mode || 0; if (!cmpHud) { cmpHud = document.createElement('div'); cmpHud.style.cssText = 'position:fixed;left:50%;top:calc(26px + env(safe-area-inset-top));transform:translateX(-50%);z-index:30;font:800 14px system-ui,sans-serif;color:#fff;background:rgba(10,20,30,.7);padding:5px 12px;border-radius:12px;pointer-events:none;display:flex;gap:8px;align-items:center'; cmpHud.innerHTML = '<span style="display:inline-block;transition:transform .1s">⬆️</span><b></b>'; document.body.appendChild(cmpHud); } cmpHud.style.display = 'flex'; },
      off() { if (cmpHud) cmpHud.style.display = 'none'; },
      target() {
        const P0 = A.pos, m = this.mode % 3;
        if (m === 0 && SV.flag && SV.flag.key === A.curKey) return { x: SV.flag.x, z: SV.flag.z, n: '🚩 ' + tr('Bayrağın') };
        if (m === 2) { let b = null, bd = 1e9; for (const t of treasures()) { const d = Math.hypot(t.x - P0.x, t.z - P0.z); if (d < bd) { bd = d; b = t; } } if (b) return { x: b.x, z: b.z, n: '💰 ' + tr('Hazine') }; }
        const ar = A.curArea || { cx: 0, cz: 0 }; return { x: ar.cx, z: ar.cz, n: '🏠 ' + tr('Meydan') };
      },
      down() { this.mode = ((this.mode || 0) + 1) % 3; if (this.mode === 0 && !(SV.flag && SV.flag.key === A.curKey)) this.mode = 1; const t = this.target(); msg('🧭 ' + tr('Hedef') + ': ' + t.n, 1.3); beep(900, 1200, .1, 'triangle', .1); },
      tick(dt) {
        const t = this.target(), P0 = A.pos, d = Math.hypot(t.x - P0.x, t.z - P0.z), bearing = Math.atan2(t.x - P0.x, t.z - P0.z);
        const body = this.model.userData.body; body.updateWorldMatrix(true, false); body.parent.getWorldQuaternion(tq); tq.invert(); body.quaternion.copy(tq);   // hep yere paralel
        this.model.userData.nd.rotation.y = lerp(this.model.userData.nd.rotation.y, bearing + Math.sin(A.time * 3) * .04, 1 - Math.exp(-6 * dt));
        if (cmpHud) { const rel = bearing - (A.yaw + PI); cmpHud.firstChild.style.transform = 'rotate(' + (-rel) + 'rad)'; cmpHud.lastChild.textContent = t.n + ' · ' + (d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'); }
      } });

    /* ======================= 🍳 MUTFAK ======================= */

    // 🍳 TAVA — BONG! vurduğun sersemler, başının üstünde yıldızlar döner (devrilmez)
    def({ id: 'tava', name: 'Tava', icon: '🍳', desc: 'BONG! Vurduğun kişi sersemler, başının üstünde yıldızlar döner (devrilmez). Tavadaki yumurta her vuruşta takla atar.',
      build() { const egg = Gp(Sp(.07, WHITE, 0, 0, 0, 1, .9, .14, GLOSS), Sp(.03, 0xffb000, .015, .01, .012, 1, 1, .55, GLOSS)); egg.position.set(.01, .4, .03); const g = Gp(Cy(.017, .021, .3, BLACK, 0, .1, 0, 0, 0, 0, MATTE), To(.018, .005, DARK, 0, -.06, 0, 0, 0, 0, MET), Cy(.16, .13, .045, DARK, 0, .4, -.005, PI / 2, 0, 0, { metalness: .6, roughness: .35 }), Cy(.145, .145, .004, 0x3a3f47, 0, .4, .019, PI / 2, 0, 0, { metalness: .7, roughness: .2 }), egg); g.userData.egg = egg; return g; },
      arms() { return this.act ? swingArm(this.act.t, this.act.dur) || AR.sword : AR.sword; },
      down() { if (!can(this) || this.act) return; sfx('swing'); act(this, .55, .22, () => this.hit()); this.flip = 0; },
      hit() {
        const P0 = A.pos; fwd(tv3); let best = null, bd = 2.0;
        eachNpc(P0, 2.0, (n, d, q) => { if (d < bd && inCone(q, P0, tv3, 2.0, 55)) { bd = d; best = n; } });
        if (!best) return; bong(); sfx('hit', { at: best.holder.position, gain: .6 });
        faceMe(best, 3.2); stars(best, 3.2); wobble(best, 3.2, .26, 9); bubble(best.holder, '😵', 1.4, 2.5);
        const q = best.holder.position; burst(q.x, q.y + 1.75, q.z, 10, { c: YEL, glow: 1.5, s: .03, g: 0, life: .5, sp: 2, up: 1 }); A.shake = Math.max(A.shake, .2);
      },
      tick(dt) { tickAct(this, dt); if (this.flip !== undefined && this.flip < 1) { this.flip = Math.min(1, this.flip + dt * 2.5); const e = this.model.userData.egg; e.rotation.y = this.flip * TAU; e.position.z = .03 + Math.sin(this.flip * PI) * .25; } } });

    // 🌶️ ACI BİBER — yersin: 3 sn ağzından ateş püskürür, kulaklarından duman
    const BURN = { t: 0 };
    def({ id: 'biber', name: 'Acı biber', icon: '🌶️', desc: 'Yersin: 3 saniye ağzından ateş püskürür, kulaklarından duman çıkar! Önündekiler kaçar, kamp ateşini yakar. Dondurma söndürür.',
      build() { const c = new T.CatmullRomCurve3([V3(0, 0, 0), V3(.005, .07, .01), V3(.02, .14, .03), V3(.05, .2, .03), V3(.085, .23, .015)]); const g = Gp(P(new T.TubeGeometry(c, 20, .027, 10), RED, 0, 0, 0, 0, 0, 0, GLOSS), Sp(.027, RED, 0, 0, 0, 1, 1, 1, GLOSS), Co(.026, .05, RED, .1, .235, .01, 0, 0, -1.4, GLOSS), Cy(.009, .014, .05, 0x2f7d3a, 0, -.035, 0), Sp(.03, 0x2f7d3a, 0, -.012, 0, 1, .4, 1)); g.position.y = .03; return g; },
      arms() { return this.act ? AR.mouth : AR.rest; },
      down() { if (!A.canAct || this.act || BURN.t > 0 || this.noHeld) return; sfx('eat'); act(this, .8, .55, () => { this.noHeld = true; this.regrow = 7; BURN.t = 3.2; hiss(3.2, .32, 600, .4); beep(90, 60, 1, 'sawtooth', .12); msg('🌶️🔥 ' + tr('ACI!!!'), 1.4); }); },
      tick(dt) { tickAct(this, dt); if (this.noHeld) { this.regrow -= dt; if (this.regrow <= 0 && BURN.t <= 0) this.noHeld = false; } } });
    GLOBAL.push(dt => {
      if (BURN.t <= 0) return; BURN.t -= dt;
      const head = A.playerRig && A.playerRig.head ? worldOf(A.playerRig.head, tv2) : tv2.copy(A.pos).setY(A.pos.y + 1.6); fwd(tv3);
      for (let i = 0; i < 4; i++) bit(head.x + tv3.x * .25, head.y - .05, head.z + tv3.z * .25, tv3.x * rnd(5, 8) + rnd(-1, 1), rnd(-.3, 1.2), tv3.z * rnd(5, 8) + rnd(-1, 1), { c: pick([0xff3b00, 0xff7a00, 0xffc400]), glow: 2.6, s: .07, g: -1.5, drag: 1.5, life: .55, grow: 3 });
      if (Math.random() < dt * 12) { const sd = Math.random() < .5 ? 1 : -1; A.spawnDust(head.x + tv3.z * .14 * sd, head.y + .05, head.z - tv3.x * .14 * sd, .05, 1.8, tv3.z * sd, -tv3.x * sd, 0xffffff); }
      A.shake = Math.max(A.shake, .08);
      eachNpc(A.pos, 6, (n, d, q) => { if (inCone(q, A.pos, tv3, 6, 32) && (n.__fireT || 0) < A.time) { n.__fireT = A.time + 3; flee(n, 3); bubble(n.holder, '😱', 1.4); } });
      for (const f of propsOf('fire')) if (inCone(f.m.position, A.pos, tv3, 5, 35)) { if (!f.lit) { fireLight(f); msg('🔥 ' + tr('Ateşi ağzınla yaktın!'), 1.4); } f.boost = 1; }
      if (BURN.t <= 0) msg('🥵 ' + tr('Su! Su!'), 1.2);
    });

    // 🧃 ENERJİ İÇECEĞİ — içersin: 12 sn çok hızlı koşarsın
    const BOOST = { t: 0, cd: 0 }; let boostEl = null;
    GLOBAL.push(dt => {
      BOOST.cd -= dt; if (BOOST.t <= 0) return; BOOST.t -= dt; A.FXS.spd = 1.85;
      const v = A.vel, sp = Math.hypot(v.x, v.z); if (sp > 4 && Math.random() < dt * 30) A.spawnDust(A.pos.x - v.x * .05, A.pos.y + .3, A.pos.z - v.z * .05, .15, .2, -v.x * .2, -v.z * .2, pick([0x6ec6ff, 0xffffff, 0xffe14d]));
      if (boostEl) boostEl.style.opacity = String(clamp(sp / 12, 0, .8));
      if (BOOST.t <= 0) { A.FXS.spd = 1; if (boostEl) boostEl.style.opacity = '0'; msg('😮‍💨 ' + tr('Enerji bitti'), 1.2); }
    });
    def({ id: 'enerji', name: 'Enerji içeceği', icon: '🧃', desc: 'İçersin: 12 saniye çok hızlı koşarsın, arkanda hız izi kalır. Bir kutu yeter — 15 sn sonra tekrar.',
      build() { return Gp(Cy(.034, .034, .125, 0x1fb6ff, 0, .06, 0, 0, 0, 0, { metalness: .7, roughness: .25 }), Cy(.0345, .0345, .045, YEL, 0, .065, 0, 0, 0, 0, GLOSS), Bx(.012, .04, .002, BLACK, 0, .07, .0355, 0, 0, .5), Bx(.012, .04, .002, BLACK, .008, .058, .0355, 0, 0, -.6), Cy(.03, .034, .008, STEEL, 0, .127, 0, 0, 0, 0, MET), Bx(.02, .002, .012, STEEL, 0, .132, .008, 0, 0, 0, MET)); },
      arms() { return this.act ? { R: [-2.1, .55, -2.35], k: 14 } : AR.rest; },
      down() { if (!A.canAct || this.act) return; if (BOOST.t > 0 || BOOST.cd > 0) { msg('🧃 ' + tr('Bir kutu yeter 🙂'), 1.1); return; } sfx('sip'); act(this, 1.0, .9, () => { BOOST.t = 12; BOOST.cd = 27; if (!boostEl) { boostEl = document.createElement('div'); boostEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .2s;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,.0) 0deg 4deg,rgba(255,255,255,.18) 4deg 5deg);-webkit-mask:radial-gradient(circle,transparent 40%,#000 75%);mask:radial-gradient(circle,transparent 40%,#000 75%)'; document.body.appendChild(boostEl); } msg('⚡ ' + tr('HIZ! 12 sn'), 1.4); beep(300, 1200, .4, 'sawtooth', .08); }); setTimeout(() => sfx('sip'), 450); },
      tick(dt) { tickAct(this, dt); } });

    // 🍦 DONDURMA — yalarsın: can dolar ama beyin donması! ateş püskürmeyi söndürür
    let frostEl = null;
    def({ id: 'dondurma', name: 'Dondurma', icon: '🍦', desc: 'Yalarsın: her yalama +12 can. Her 3 yalamada beyin donması! 🥶 Acı biberin ateşini söndürür. Bitince 20 sn sonra yenisi.',
      build() { const cone = Co(.046, .17, 0xd9a05b, 0, -.02, 0, PI, 0, 0, MATTE, 12); cone.material = texMat(canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#d9a05b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8703a'; x.lineWidth = 3; for (let i = -64; i < 128; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } }), { roughness: .9 }); const s1 = Sp(.052, PINK, 0, .085, 0, 1, .9, 1, MATTE), s2 = Sp(.048, 0xfff3d6, 0, .155, 0, 1, .9, 1, MATTE), ch = Gp(Sp(.016, RED, 0, .205, 0, 1, 1, 1, GLOSS), Cy(.002, .002, .03, 0x5a3a1a, .004, .225, 0)); const g = Gp(cone, s1, s2, ch, Sp(.012, PINK, .045, .07, .02, 1, 1.6, 1, MATTE), Sp(.011, 0xfff3d6, -.04, .14, .02, 1, 1.6, 1, MATTE)); g.position.y = .06; g.userData.s = [s1, s2, ch, cone]; return g; },
      arms() { return this.act ? AR.mouth : AR.rest; },
      on() { this.lk = this.lk || 0; },
      down() {
        if (!A.canAct || this.act) return; if (this.lk >= 9) { msg('🍦 ' + tr('Bitti — biraz bekle'), 1); return; }
        sfx('eat', { gain: .5 }); act(this, .45, .25, () => {
          this.lk++; A.hp = A.hp + 12; const [s1, s2, ch, cone] = this.model.userData.s;
          if (this.lk === 1) ch.visible = false; s2.scale.setScalar(Math.max(0, 1 - this.lk / 4)); s2.visible = this.lk < 4; if (this.lk >= 4) { s1.scale.setScalar(Math.max(.01, 1 - (this.lk - 4) / 4)); s1.visible = this.lk < 8; } if (this.lk >= 9) { cone.visible = false; this.refill = 20; msg('😋 ' + tr('Bitti! 20 sn sonra yenisi'), 1.4); }
          if (BURN.t > 0) { BURN.t = 0; msg('🔥➡️❄️ ' + tr('Ateş söndü'), 1.2); }
          if (this.lk % 3 === 0) { if (!frostEl) { frostEl = document.createElement('div'); frostEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .25s;background:radial-gradient(circle,rgba(160,220,255,0) 35%,rgba(160,220,255,.75) 100%);box-shadow:inset 0 0 120px 40px rgba(220,245,255,.9)'; document.body.appendChild(frostEl); } frostEl.style.opacity = '1'; setTimeout(() => frostEl.style.opacity = '0', 1300); A.shake = Math.max(A.shake, .25); beep(1800, 600, .6, 'sine', .06); msg('🥶 ' + tr('Beyin dondu!'), 1.3); }
          else msg('😋 +12 ❤️', .7);
        });
      },
      tick(dt) { tickAct(this, dt); if (this.refill > 0) { this.refill -= dt; if (this.refill <= 0) { this.lk = 0; for (const m of this.model.userData.s) { m.visible = true; m.scale.setScalar(1); } this.model.userData.s[0].scale.set(1, .9, 1); this.model.userData.s[1].scale.set(1, .9, 1); msg('🍦 ' + tr('Yeni dondurma!'), 1); } } } });

    /* ======================= ⚽ SPOR ======================= */

    // ⚽ FUTBOL TOPU — yere koy, koşup sür, yanındayken bas: şut! İnsanlar sana geri atar
    const ballTex = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#f7f7f7'; x.fillRect(0, 0, w, h); x.fillStyle = '#151515'; const pent = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); }; for (const [a, b] of [[32, 64], [96, 64], [160, 64], [224, 64], [0, 12], [64, 12], [128, 12], [192, 12], [256, 12], [0, 116], [64, 116], [128, 116], [192, 116], [256, 116]]) pent(a, b, 15); x.strokeStyle = '#9a9a9a'; x.lineWidth = 1.5; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 16, 128); x.stroke(); } });
    const soccer = (r = .11) => P(new T.SphereGeometry(r, 24, 16), texMat(ballTex, { roughness: .45 }));
    def({ id: 'futbol', name: 'Futbol topu', icon: '⚽', desc: 'Bas: topu yere koy. Koşarak sür, yanındayken bas: ŞUT! Uzun bas: top sana gelsin. İnsanlar topu sana geri atar.',
      build() { const g = Gp(soccer()); g.children[0].position.set(0, .02, .1); return g; },
      arms() { return this.act ? throwArm(this.act.t) || AR.rest : (this.ball ? null : AR.rest); },
      off() {},
      down() {
        if (!A.canAct) return; const P0 = A.pos;
        if (!this.ball || !BALLS.includes(this.ball)) { const p = front(1.0); p.y += .35; this.ball = addBall(soccer(), p, { r: .11, bounce: .62, fric: .9, npcHit: 9, onNpc: (b, n) => { knock(n, tv.set(b.v.x, 0, b.v.z).normalize(), 3, 2.5); bubble(n.holder, '⚽😵', 1.2); }, tick: (b, dt) => this.npcKick(b, dt) }); this.noHeld = true; msg('⚽ ' + tr('Top yerde! Koşarak sür, yanındayken bas: şut'), 1.8); return; }
        this.hT = 0;
        const b = this.ball, d = Math.hypot(b.m.position.x - P0.x, b.m.position.z - P0.z);
        if (d < 2.4) { aim(tv3); tv3.y = Math.max(.12, tv3.y + .25); tv3.normalize(); b.v.copy(tv3).multiplyScalar(19); sfx('kick'); A.shake = Math.max(A.shake, .1); msg('⚽ ' + tr('Şut!'), .7); }
        else msg('⚽ ' + tr('Topa yaklaş') + ' (' + Math.round(d) + ' m) · ' + tr('uzun bas: top gelsin'), 1.4);
      },
      npcKick(b, dt) { b.cd = (b.cd || 0) - dt; if (b.cd > 0 || Math.hypot(b.v.x, b.v.z) > 1.5) return; eachNpc(b.m.position, 1.0, n => { if (b.cd > 0 || n.state === 'flee') return; b.cd = 2.5; const P0 = A.pos; tv.set(P0.x - b.m.position.x, 0, P0.z - b.m.position.z); const d = tv.length(); tv.normalize(); b.v.set(tv.x * Math.min(13, 4 + d * .8), 3 + d * .08, tv.z * Math.min(13, 4 + d * .8)); sfx('kick', { at: b.m.position }); bubble(n.holder, '⚽', 1); faceMe(n, 1); }); },
      tick(dt) { tickAct(this, dt); if (this.ball && !BALLS.includes(this.ball)) { this.ball = null; this.noHeld = false; } if (this.held && this.ball) { this.hT = (this.hT || 0) + dt; if (this.hT > .6) { const b = this.ball; tv.set(A.pos.x - b.m.position.x, 0, A.pos.z - b.m.position.z); const d = tv.length(); if (d > 1.5) { tv.normalize(); b.v.x = tv.x * Math.min(14, d * 2); b.v.z = tv.z * Math.min(14, d * 2); if (b.v.y < 1 && Math.random() < dt * 3) b.v.y = 3; } } } } });

    // 🎾 TENİS RAKETİ — topu hızlı ve düz vurursun; duvardan dönünce yine vur: ralli!
    const strTex = canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.5; for (let i = 4; i < w; i += 7) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } });
    const tball = () => Gp(Sp(.034, 0xd7ff3a, 0, 0, 0, 1, 1, 1, { roughness: .95 }), To(.034, .003, WHITE, 0, 0, 0, .6, 0, 0, MATTE));
    def({ id: 'tenis', name: 'Tenis raketi', icon: '🎾', desc: 'Bas: topu atıp vurursun, hızlı ve düz gider, seker. Top duvardan sana dönünce yine vur: ralli sayılır!',
      build() { const head = To(.125, .011, BLUE, 0, .47, 0, 0, 0, 0, GLOSS); head.scale.set(1, 1.28, 1); const str = new T.Mesh(new T.PlaneGeometry(.235, .3), new T.MeshBasicMaterial({ map: strTex, transparent: true, side: T.DoubleSide })); str.position.set(0, .47, 0); return Gp(Cy(.017, .019, .24, 0x222222, 0, .06, 0, 0, 0, 0, MATTE), Cy(.0195, .0195, .14, WHITE, 0, .04, 0, 0, 0, 0, MATTE), Bx(.012, .17, .012, BLUE, .035, .26, 0, 0, 0, -.25, GLOSS), Bx(.012, .17, .012, BLUE, -.035, .26, 0, 0, 0, .25, GLOSS), head, str); },
      arms() { return this.act ? (this.act.t < .17 ? { R: [-1.6, -1.1, -1.4], k: 26, torso: -.2 } : this.act.t < .3 ? { R: [-1.3, .9, -.25], k: 34, torso: .25 } : null) || AR.sword : AR.sword; },
      down() { if (!A.canAct || this.act) return; sfx('swing'); act(this, .42, .17, () => this.hit()); },
      hit() {
        const P0 = A.pos; aim(tv3); tv3.y = clamp(tv3.y + .06, -.05, .35); tv3.normalize();
        let b = BALLS.find(o => o.kind === 'tennis' && o.m.position.distanceTo(tv.set(P0.x, P0.y + 1, P0.z)) < 2.6);
        if (b) { this.rally = (this.rally || 0) + 1; if (this.rally > 1) msg('🎾 ' + tr('Ralli') + ' ' + this.rally + '!', .9); }
        else { this.rally = 1; const ts = BALLS.filter(o => o.kind === 'tennis'); if (ts.length >= 3) dropBall(ts[0]); hand(tv2); b = addBall(tball(), tv2.add(tv.set(0, .3, 0)), { kind: 'tennis', r: .034, bounce: .74, fric: .5, kick: false, npcHit: 8, onNpc: (bb, n) => { bubble(n.holder, '🤕', 1.1); wobble(n, 1, .15, 14); }, tick: bb => { if (bb.t > 18) dropBall(bb); } }); }
        b.v.copy(tv3).multiplyScalar(23); b.v.y += 2.2; b.t = 0; beep(950, 700, .05, 'square', .09); sfx('kick', { gain: .35 });
      },
      tick(dt) { tickAct(this, dt); } });

    // ⛳ GOLF SOPASI — tee'ye top koy, vur: çok uzağa uçar, mesafe yazar; bayrağının yanına düşerse "Deliğe girdi!"
    def({ id: 'golf', name: 'Golf sopası', icon: '⛳', desc: 'Bas: önüne top koyar. Tekrar bas: vuruş! Top çok uzağa uçar, mesafe ve rekor yazar. Bayrağının dibine düşerse: Delik! 🏆',
      build() { return Gp(Cy(.016, .016, .26, BLACK, 0, -.05, 0, 0, 0, 0, MATTE), Cy(.0055, .0075, .95, STEEL, 0, -.65, 0, 0, 0, 0, MET), Cy(.009, .012, .05, DARK, 0, -1.12, 0, 0, 0, 0, MET), Bx(.035, .045, .11, 0x8a9099, 0, -1.16, .035, 0, 0, 0, MET), Bx(.002, .04, .1, 0x5a6068, .018, -1.16, .035), thumbOnly(Sp(.1, 0xffffff, 0, 0, 0, 1, 1, 1, { roughness: .4 }), .02, -1.12, .2), thumbOnly(Cy(.02, .008, .12, ORANGE, 0, 0, 0, 0, 0, 0, MATTE), .02, -1.27, .2)); },
      arms() { const a = this.act; if (!a) return { R: [-.32, .15, -.28], L: [-.32, -.25, -.28], k: 10 }; return a.t < .38 ? { R: [-2.3, .9, -.9], L: [-2.1, .4, -1.2], torso: -.25, k: 12 } : a.t < .48 ? { R: [-.4, -.2, -.25], L: [-.4, -.3, -.3], k: 40 } : { R: [-2.0, -.9, -1.3], L: [-1.8, -1.1, -1.2], torso: .35, k: 16 }; },
      down() {
        if (!A.canAct || this.act) return;
        if (this.fly && BALLS.includes(this.fly)) { msg('⛳ ' + tr('Top hâlâ uçuyor…'), .8); return; }
        if (!this.tee || !PROPS.includes(this.tee)) { const p = front(.75), g = Gp(Cy(.012, .006, .06, 0xffffff, 0, .03, 0), Sp(.022, WHITE, 0, .083, 0, 1, 1, 1, GLOSS)); g.position.copy(p); this.tee = addProp(g, 'tee', { max: 1 }); msg('⛳ ' + tr('Top hazır — bas: vuruş!'), 1.3); return; }
        act(this, 1.0, .43, () => {
          const t0 = this.tee; if (!t0 || !PROPS.includes(t0)) return; const p = t0.m.position.clone(); p.y += .09; removeProp(t0); this.tee = null;
          fwd(tv3); const hook = rnd(-.08, .08), dir = V3(tv3.x * Math.cos(hook) - tv3.z * Math.sin(hook), 0, tv3.x * Math.sin(hook) + tv3.z * Math.cos(hook));
          const start = p.clone(); sfx('kick'); beep(1500, 900, .06, 'square', .1);
          this.fly = addBall(Sp(.022, WHITE, 0, 0, 0, 1, 1, 1, GLOSS), p, { r: .022, bounce: .35, fric: 1.6, kick: false, npcHit: 12, onNpc: (b, n) => { bubble(n.holder, '🤕', 1.2); wobble(n, 1.2, .2, 12); }, tick: (b, dt) => {
            if (b.t < 6 && Math.random() < dt * 25) bit(b.m.position.x, b.m.position.y, b.m.position.z, 0, 0, 0, { c: WHITE, glow: .6, s: .02, g: 0, life: 1.2 });
            if (b.t > 1 && b.v.length() < .25 && !b.done) { b.done = true; const d = Math.hypot(b.m.position.x - start.x, b.m.position.z - start.z), dm = Math.round(d * 1.4); let s = '⛳ ' + dm + ' m!'; if (dm > (SV.golf || 0)) { SV.golf = dm; save(); s += ' 🏆 ' + tr('Rekor!'); } if (SV.flag && SV.flag.key === A.curKey && Math.hypot(b.m.position.x - SV.flag.x, b.m.position.z - SV.flag.z) < 4) { s = '🏆 ' + tr('DELİĞE GİRDİ!') + ' (' + dm + ' m) +25 🪙'; A.progAdd(25, null, 'golf'); burst(b.m.position.x, b.m.position.y + .3, b.m.position.z, 40, { c: pick([RED, YEL, BLUE, GREEN]), s: .04, geo: 'p', life: 2, sp: 3, up: 5, spin: 8 }); } msg(s, 2.4); worldText(V3(b.m.position.x, b.m.position.y + .8, b.m.position.z), dm + ' m', 3, 1.2); setTimeout(() => dropBall(b), 6000); }
          } });
          this.fly.v.set(dir.x * 36, 17, dir.z * 36);
        });
      },
      tick(dt) { tickAct(this, dt); } });

    // 🥏 FRİZBİ — süzülerek uçar; insanlar yakalayıp sana geri atar, köpekler getirir
    const discModel = () => { const g = new T.Group(); g.add(lathe([[0, .012], [.1, .01], [.12, .0], [.125, -.012], [.118, -.018], [.11, -.01], [0, -.006]], 0xff5a5f, GLOSS, 28), To(.06, .004, WHITE, 0, .013, 0, PI / 2, 0, 0)); return g; };
    def({ id: 'frizbi', name: 'Frizbi', icon: '🥏', desc: 'Bas: süzülerek uçan frizbi. Yakındaki biri yakalayıp sana geri atar, köpekler koşup getirir. Sana gelince otomatik yakalarsın.',
      build() { const g = discModel(); g.position.set(0, .02, .12); return Gp(g); },
      arms() { return this.act ? throwArm(this.act.t) || AR.rest : AR.rest; },
      down() { if (!A.canAct || this.act || this.out) return; act(this, .45, .14, () => this.throwIt()); },
      throwIt() {
        hand(tv2); aim(tv3); tv3.y = clamp(tv3.y, -.1, .25); tv3.normalize(); this.out = true; this.noHeld = true; sfx('throw'); hiss(.4, .08, 2500, 1);
        const me = this, pr = launch(discModel(), tv2, V3(tv3.x * 15, tv3.y * 15 + 3, tv3.z * 15), { g: 3.2, drag: .12, curve: rnd(-2, 2), r: .1, life: 30, spin: 18,
          onNpc(n, p) { if (p.noCatch === n || p.dog || n.state === 'flee' || n.state === 'down' || p.t < .3) return false; p.held = n; p.heldT = 0; faceMe(n, 1.4); bubble(n.holder, '🥏', 1.2); return false; },
          tick(p, dt) {
            const P0 = A.pos;
            if (p.held) { const n = p.held, q = n.holder.position; p.heldT += dt; p.m.position.set(q.x, q.y + 1.3, q.z); if (p.heldT > .9) { const d = Math.hypot(P0.x - q.x, P0.z - q.z), tt = clamp(d / 12, .5, 2); p.v.set((P0.x - q.x) / tt, 3.2 * tt / 2 + 1.2, (P0.z - q.z) / tt); p.g = 3.2; p.curve = 0; p.noCatch = n; p.held = null; p.t = 0; sfx('throw', { at: q }); } return; }
            if (p.dog) { const dg = p.dog, h = dg.rig && dg.rig.head ? worldOf(dg.rig.head, tv) : dg.holder.position; p.m.position.copy(h); dg.goto = { x: P0.x, z: P0.z, spd: 6 }; if (Math.hypot(P0.x - dg.holder.position.x, P0.z - dg.holder.position.z) < 1.7) { dg.goto = null; dg.happy = 3; sfx('bark', { at: dg.holder.position }); bubble(dg.holder, '❤️', 1.4, 1); me.caught('🐕 ' + tr('Köpek frizbiyi getirdi!')); return true; } return; }
            if (p.t > .45 && p.m.position.distanceTo(tv.set(P0.x, P0.y + 1.1, P0.z)) < 1.4) { me.caught(); return true; }
            if (p.rest && !p.dog) { const dog = (A.PETS || []).find(o => o.kind === 'dog' && o.holder.visible && Math.hypot(o.holder.position.x - p.m.position.x, o.holder.position.z - p.m.position.z) < 40); if (dog) { dog.goto = { x: p.m.position.x, z: p.m.position.z, spd: 7 }; if (Math.hypot(dog.holder.position.x - p.m.position.x, dog.holder.position.z - p.m.position.z) < .8) p.dog = dog; } else if (p.t > 6) { me.caught('🥏 ' + tr('Frizbi geri geldi')); return true; } }
          },
          onGround() { this.rest = true; return 'roll'; }, onEnd() { if (me.out) { me.out = false; me.noHeld = false; } } });
        this.pr = pr;
      },
      caught(t) { this.out = false; this.noHeld = false; this.pass = (this.pass || 0) + 1; sfx('pop', { gain: .5 }); msg(t || ('🥏 ' + tr('Yakaladın!') + ' (' + this.pass + ' ' + tr('pas') + ')'), 1.3); },
      tick(dt) { tickAct(this, dt); } });

    // 🎳 BOWLING SETİ — önüne 10 lobut dizer, topu yuvarla: STRIKE!
    const pinGeo = new T.LatheGeometry([[0, 0], [.045, 0], [.06, .05], [.07, .12], [.055, .2], [.035, .26], [.03, .3], [.045, .35], [.04, .4], [.02, .43], [0, .44]].map(p => new T.Vector2(p[0] * 1.5, p[1] * 1.5)), 18);
    const pinModel = () => Gp(P(pinGeo, WHITE, 0, 0, 0, 0, 0, 0, GLOSS), Cy(.047, .051, .025, RED, 0, .43, 0, 0, 0, 0, GLOSS), Cy(.052, .057, .025, RED, 0, .475, 0, 0, 0, 0, GLOSS));
    const bowlBall = (r = .11) => { const g = Gp(Sp(r, 0x5b2bd9, 0, 0, 0, 1, 1, 1, { metalness: .3, roughness: .12 })); for (const [a, b] of [[.3, .2], [-.3, .2], [0, .55]]) { const h = Cy(r * .12, r * .12, r * .3, BLACK, Math.sin(a) * r * .85, Math.cos(a) * r * .75, b * r * .5); h.lookAt(0, 0, 0); h.rotateX(PI / 2); g.add(h); } return g; };
    def({ id: 'bowling', name: 'Bowling seti', icon: '🎳', desc: 'Bas: önüne 10 lobut dizer. Tekrar bas: topu yuvarla! Lobutlar devrilir: STRIKE! Puanı yazar, lobutlar kendini yeniden dizer.',
      build() { const g = bowlBall(); g.position.set(0, .02, .1); return Gp(g); },
      arms() { const a = this.act; if (a) return a.t < .4 ? { R: [.7, .1, -.15], k: 16 } : { R: [-1.0, .1, -.3], k: 24 }; return AR.low; },
      setup() { for (const p of this.pins || []) removeProp(p); this.pins = []; fwd(tv3); const P0 = A.pos, c = V3(P0.x + tv3.x * 9, 0, P0.z + tv3.z * 9), sx = V3(tv3.z, 0, -tv3.x); let k = 0; for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) { const x = c.x + tv3.x * row * .42 + sx.x * (i - row / 2) * .45, z = c.z + tv3.z * row * .42 + sx.z * (i - row / 2) * .45; const m = pinModel(); m.position.set(x, A.groundAt(x, z, P0.y + 2), z); this.pins.push(addProp(m, 'pin', { up: true, ang: 0, w: 0, home: V3(x, m.position.y, z), idx: k++ })); } this.score = null; },
      down() {
        if (!A.canAct || this.act) return; const P0 = A.pos;
        const ok = this.pins && this.pins.length && this.pins.every(p => PROPS.includes(p)) && Math.hypot(this.pins[0].home.x - P0.x, this.pins[0].home.z - P0.z) < 30;
        if (!ok) { this.setup(); msg('🎳 ' + tr('Lobutlar dizildi! Bas: topu yuvarla'), 1.6); sfx('ui'); return; }
        if (this.ball && BALLS.includes(this.ball)) return;
        act(this, .7, .45, () => { const p = front(.8); p.y += .12; fwd(tv3); this.noHeld = true; this.rollT = 0;
          this.ball = addBall(bowlBall(), p, { r: .11, bounce: .2, fric: .22, kick: false, npcHit: 4, mass: 3, onNpc: (b, n) => { knock(n, tv.set(b.v.x, 0, b.v.z).normalize(), 5, 2.5); bubble(n.holder, '🎳', 1.2); } });
          aim(tv); this.ball.v.set(tv3.x * 13 + tv.x * 2, 0, tv3.z * 13 + tv.z * 2); hiss(2.5, .12, 220, .7, 'lowpass'); });
      },
      tick(dt) {
        tickAct(this, dt);
        const pins = (this.pins || []).filter(p => PROPS.includes(p));
        if (this.ball && BALLS.includes(this.ball)) {
          const b = this.ball, bp = b.m.position; this.rollT += dt;
          for (const p of pins) { if (!p.up) continue; const q = p.m.position; if (Math.hypot(q.x - bp.x, q.z - bp.z) < .22) { p.up = false; p.ax = V3(b.v.z, 0, -b.v.x).normalize(); p.v = V3(b.v.x * .4, 0, b.v.z * .4); knockWood(); } }
          if (this.rollT > 4.5 || Math.hypot(b.v.x, b.v.z) < .3) { const down = pins.filter(p => !p.up).length; this.result(down); dropBall(b); this.ball = null; this.noHeld = false; setTimeout(() => this.resetPins(), 2200); }
        }
        for (const p of pins) {
          if (p.up) continue; p.w = Math.min(10, (p.w || 0) + dt * 14); p.ang = Math.min(PI / 2, (p.ang || 0) + p.w * dt);
          tq.setFromAxisAngle(p.ax, p.ang); p.m.quaternion.copy(tq); if (p.v) { p.m.position.addScaledVector(p.v, dt); p.v.multiplyScalar(Math.exp(-3 * dt)); }
          if (p.ang > .5) { const L = .66 * Math.sin(p.ang); for (const o of pins) { if (!o.up || o === p) continue; const q = o.m.position; tv.set(-p.ax.z, 0, p.ax.x); const tip = tv2.copy(p.m.position).addScaledVector(tv, -L * .7); if (Math.hypot(q.x - tip.x, q.z - tip.z) < .2) { o.up = false; o.ax = p.ax.clone(); o.ax.applyAxisAngle(T.Object3D.DEFAULT_UP, rnd(-.6, .6)); o.v = p.v ? p.v.clone().multiplyScalar(.7) : V3(); knockWood(); } } }
        }
      },
      result(n) { const t = n === 10 ? '🎳 STRIKE!!! 🎉' : n >= 7 ? '🎳 ' + n + ' ' + tr('lobut! Güzel') : n > 0 ? '🎳 ' + n + ' ' + tr('lobut') : '🎳 ' + tr('Iska 😅'); msg(t, 2.2); if (n === 10 && this.pins[0]) { const q = this.pins[0].home; burst(q.x, q.y + 1, q.z, 50, { c: pick([RED, YEL, BLUE, GREEN, PINK]), s: .045, geo: 'p', life: 2.2, sp: 4, up: 6, spin: 9 }); sfx('goal'); } },
      resetPins() { for (const p of this.pins || []) { if (!PROPS.includes(p)) continue; p.up = true; p.ang = 0; p.w = 0; p.v = null; p.m.quaternion.identity(); p.m.position.copy(p.home); } } });

    // 🥊 BOKS ELDİVENİ — iki elde eldiven: sağ-sol-aparkat kombosu, son vuruş POW!
    const glove = () => Gp(Sp(.075, RED, 0, .0, .05, 1, .85, 1.25, GLOSS), Sp(.03, RED, .058, .0, .035, .9, 1, 1.35, GLOSS), Cy(.056, .05, .07, WHITE, 0, 0, -.045, PI / 2, 0, 0, MATTE), Bx(.012, .004, .06, WHITE, 0, .062, .03));
    def({ id: 'boks', name: 'Boks eldiveni', icon: '🥊', desc: 'İki elinde boks eldiveni: bas bas bas → sağ, sol, APARKAT! Son vuruş POW! ile devirir. Kombo sayar.',
      build() { return glove(); },
      on() { const el = A.playerRig && A.playerRig.armL && A.playerRig.armL.el; if (el && !this.lg) { this.lg = glove(); this.lg.position.set(0, -.33, -.05); this.lg.rotation.set(PI / 2, 0, 0); this.lg.scale.x = -1; el.add(this.lg); } this.step = 0; },
      off() { detach(this.lg); this.lg = null; },
      arms() { const g = { R: [-1.35, .5, -2.05], L: [-1.35, -.5, -2.05], k: 14 }, a = this.act; if (!a) return g; const s = a.step;
        if (s === 0) return a.t < .16 ? { R: [-1.55, .12, -.12], L: g.L, k: 40 } : g; if (s === 1) return a.t < .16 ? { R: g.R, L: [-1.55, -.12, -.12], k: 40 } : g; return a.t < .12 ? { R: [-.6, .3, -1.6], L: g.L, k: 30 } : a.t < .3 ? { R: [-2.6, .35, -.9], L: g.L, torso: .2, k: 40 } : g; },
      down() {
        if (!can(this) || this.act) return; const now = A.time; this.step = now - (this.lastT || 0) < .85 ? ((this.step || 0) + 1) % 3 : 0; this.lastT = now; const s = this.step;
        sfx('punch'); act(this, s === 2 ? .45 : .28, s === 2 ? .18 : .1, () => this.hit(s)); this.act.step = s;
        if (!this.lg) this.on();
      },
      hit(s) {
        const P0 = A.pos; fwd(tv3); let best = null, bd = 1.95; eachNpc(P0, 1.95, (n, d, q) => { if (d < bd && inCone(q, P0, tv3, 1.95, 50)) { bd = d; best = n; } }); if (!best) return;
        const q = best.holder.position; sfx('hit', { at: q, gain: .7 });
        if (s < 2) { wobble(best, .6, .15, 16); bubble(best.holder, '💥', .8, 2.2, .45); faceMe(best, 1); best.vel.set(tv3.x * 3, 0, tv3.z * 3); this.combo = (this.combo || 0) + 1; }
        else { knock(best, tv3, 5, 7); worldText(V3(q.x, q.y + 2.2, q.z), 'POW!', 1.1, 1.2, '#ffdd33'); A.shake = Math.max(A.shake, .3); burst(q.x, q.y + 1.6, q.z, 16, { c: YEL, glow: 1.5, s: .035, g: 0, life: .5, sp: 3, up: 1 }); this.combo = (this.combo || 0) + 1; if (this.combo >= 3) msg('🥊 ' + tr('KOMBO') + ' x' + this.combo + '!', 1.2); this.combo = 0; }
      },
      tick(dt) { tickAct(this, dt); } });

    // 🏹 OYUNCAK YAY — basılı tut: ger; bırak: vantuzlu ok kavisle uçar, değdiği yere yapışır
    let powEl = null;
    const arrowModel = () => { const g = Gp(Cy(.006, .006, .62, LWOOD, 0, 0, .24, PI / 2, 0, 0), Cy(.022, .012, .03, RED, 0, 0, .56, PI / 2, 0, 0, GLOSS), Cy(.025, .025, .006, 0xc0392b, 0, 0, .577, PI / 2, 0, 0, GLOSS)); const fm = mat(YEL, { side: T.DoubleSide }); for (const r of [0, PI / 2]) { const f = new T.Mesh(new T.PlaneGeometry(.06, .09), fm); f.position.set(0, 0, -.03); f.rotation.set(PI / 2, r, 0); g.add(f); } return g; };
    def({ id: 'yay', name: 'Oyuncak yay', icon: '🏹', desc: 'Basılı tut: yayı ger (güç çubuğu dolar). Bırak: vantuzlu ok kavisle uçar, ağaca/duvara/yere yapışır. İnsana değerse kafasına yapışır 😳',
      build() {
        const g = new T.Group(), inner = To(.42, .013, 0x8b4513, 0, 0, 0, 0, 0, -.95, GLOSS, 1.9), mid = new T.Group(); mid.rotation.y = -PI / 2; mid.position.z = -.42; mid.add(inner); g.add(mid, Cy(.02, .02, .12, 0x5a3a20, 0, 0, 0, 0, 0, 0, MATTE));
        const sg = new T.BufferGeometry().setFromPoints([V3(0, .341, -.175), V3(0, 0, -.175), V3(0, -.341, -.175)]); const str = new T.Line(sg, new T.LineBasicMaterial({ color: 0xffffff })); g.add(str); g.userData.str = str;
        const ar = arrowModel(); ar.visible = false; g.add(ar); g.userData.ar = ar; return g;
      },
      arms(ap) { return this.draw > 0 ? { R: [-PI / 2 + ap, .06, -.08], L: [-PI / 2 + ap + .12, -.75, -2.1], k: 16 } : { R: [-.25, 0, -.2], k: 10 }; },
      down() { if (!A.canAct) return; this.draw = .01; beep(160, 140, .3, 'triangle', .06); },
      up() {
        const d = this.draw || 0; this.draw = 0; this.setStr(0); if (powEl) powEl.style.display = 'none';
        if (d < .15 || !A.canAct) return;
        hand(tv2); aim(tv3); const v = tv3.clone().multiplyScalar(12 + 26 * d);
        beep(180, 110, .25, 'triangle', .25); hiss(.15, .12, 2600, 1);
        launch(arrowModel(), tv2, v, { g: 12, r: .03, life: 18, face: true,
          onGround() { this.stuck = true; this.v.set(0, 0, 0); sfx('pop', { at: this.m.position, gain: .4 }); return 'stick'; },
          onWall() { this.v.set(0, 0, 0); sfx('pop', { at: this.m.position, gain: .4 }); return 'stick'; },
          onNpc(n, p) { const a = arrowModel(), q = n.holder.position; n.holder.add(a); a.position.set(0, 1.75, 0); a.lookAt(tv.copy(q).add(V3(0, 1.75, 0)).sub(p.v)); a.position.set(0, 1.85, 0); setTimeout(() => detach(a), 12000); bubble(n.holder, '😳', 1.4, 2.4); wobble(n, .8, .12, 14); sfx('pop', { at: q, gain: .6 }); return true; } });
      },
      setStr(k) { const pa = this.model.userData.str.geometry.attributes.position; pa.setZ(1, -.175 - .33 * k); pa.needsUpdate = true; const ar = this.model.userData.ar; ar.visible = k > 0; ar.position.z = -.175 - .33 * k + .03; },
      off() { this.draw = 0; if (powEl) powEl.style.display = 'none'; },
      tick(dt) {
        if (this.draw > 0) { if (!this.held) { this.draw = 0; this.setStr(0); return; } this.draw = Math.min(1, this.draw + dt * 1.1); this.setStr(this.draw);
          if (!powEl) { powEl = document.createElement('div'); powEl.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);width:160px;height:10px;border-radius:6px;background:rgba(0,0,0,.5);overflow:hidden;z-index:30;pointer-events:none'; powEl.innerHTML = '<div style="height:100%;width:0;background:linear-gradient(90deg,#ffd166,#e63946)"></div>'; document.body.appendChild(powEl); }
          powEl.style.display = 'block'; powEl.firstChild.style.width = Math.round(this.draw * 100) + '%'; }
      } });

    // 🎯 DART SETİ — önüne dart tahtası kurar; at, puanını gör (tam orta 50!)
    const SECT = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    const boardTex = canvasTex(512, 512, (x, w) => {
      const c = w / 2, R = w / 2 * .84, rr = f => R * f; x.fillStyle = '#141414'; x.fillRect(0, 0, w, w);
      for (let i = 0; i < 20; i++) { const a0 = (i - .5) / 20 * TAU - PI / 2, a1 = (i + .5) / 20 * TAU - PI / 2, dark = i % 2 === 0;
        const ring = (r0, r1, col) => { x.beginPath(); x.arc(c, c, rr(r1), a0, a1); x.arc(c, c, rr(r0), a1, a0, true); x.closePath(); x.fillStyle = col; x.fill(); };
        ring(.094, .582, dark ? '#1b1b1b' : '#f1e6c8'); ring(.582, .629, dark ? '#d62828' : '#2a9d4b'); ring(.629, .953, dark ? '#1b1b1b' : '#f1e6c8'); ring(.953, 1, dark ? '#d62828' : '#2a9d4b');
        x.save(); x.translate(c, c); x.rotate((i / 20) * TAU); x.fillStyle = '#fff'; x.font = '700 30px system-ui'; x.textAlign = 'center'; x.fillText(String(SECT[i]), 0, -R - 14); x.restore(); }
      x.beginPath(); x.arc(c, c, rr(.094), 0, TAU); x.fillStyle = '#2a9d4b'; x.fill(); x.beginPath(); x.arc(c, c, rr(.037), 0, TAU); x.fillStyle = '#d62828'; x.fill();
      x.strokeStyle = '#bbb'; x.lineWidth = 1.2; for (const f of [.094, .582, .629, .953, 1]) { x.beginPath(); x.arc(c, c, rr(f), 0, TAU); x.stroke(); }
    });
    const dartModel = () => { const g = Gp(Co(.004, .05, STEEL, 0, 0, .215, PI / 2, 0, 0, MET, 6), Cy(.008, .008, .08, 0xb08d57, 0, 0, .15, PI / 2, 0, 0, MET), Cy(.004, .004, .09, BLACK, 0, 0, .065, PI / 2, 0, 0)); const fm = mat(RED, { side: T.DoubleSide }); for (const r of [0, PI / 2]) { const f = new T.Mesh(new T.PlaneGeometry(.045, .06), fm); f.position.z = .0; f.rotation.set(PI / 2, r, 0); g.add(f); } return g; };
    MK.dartboard = d => { const p = a2v(d.p), g = new T.Group(); const face = new T.Mesh(new T.CylinderGeometry(.45, .45, .05, 40), [mat(BLACK), texMat(boardTex, { roughness: .8 }), mat(BLACK)]); face.rotation.x = PI / 2; face.position.y = 1.73; g.add(face, Bx(.08, 1.5, .06, WOOD, 0, .75, -.06, 0, 0, 0, MATTE), Bx(.6, .05, .4, WOOD, 0, .025, -.06, 0, 0, 0, MATTE)); g.position.copy(p); g.rotation.y = d.ry; return addProp(g, 'dartboard', { max: 1, obs: { x: p.x, z: p.z, r: .3, h: 2.2, top: 2.2, stand: false, pass: false } }); };
    def({ id: 'dart', name: 'Dart seti', icon: '🎯', desc: 'İlk basış: önüne dart tahtası kurar. Sonra nişan al ve at: 3 okluk tur, puan (üçlü, ikili, tam orta 50) ve rekor yazar.',
      build() { const g = dartModel(); g.position.set(0, .03, -.02); return Gp(g); },
      arms(ap) { return this.act ? (this.act.t < .14 ? { R: [-2.0 + ap, .3, -2.2], k: 30 } : { R: [-PI / 2 + ap, .06, -.08], k: 34 }) : { R: [-1.7 + ap, .25, -1.6], k: 12 }; },
      board() { const b = propsOf('dartboard')[0]; return b && Math.hypot(b.m.position.x - A.pos.x, b.m.position.z - A.pos.z) < 22 ? b : null; },
      down() {
        if (!A.canAct || this.act) return; let b = this.board();
        if (!b) { for (const o of propsOf('dartboard')) removeProp(o); b = netSpawn('dartboard', { p: v2a(front(4.5)), ry: r2(A.facing + PI) });; this.round = []; msg('🎯 ' + tr('Tahta kuruldu! Nişan al ve at (3 ok)'), 1.6); sfx('door', { gain: .4 }); return; }
        act(this, .35, .14, () => this.throwDart(b));
      },
      throwDart(b) {
        hand(tv2); aim(tv3); const mv = Math.hypot(A.vel.x, A.vel.z), sp = .012 + mv * .01; tv3.x += rnd(-sp, sp); tv3.y += rnd(-sp, sp); tv3.normalize();
        const C = V3(0, 1.73, 0).applyMatrix4(b.m.matrixWorld), N = V3(0, 0, 1).applyQuaternion(b.m.quaternion), Rt = V3(1, 0, 0).applyQuaternion(b.m.quaternion), me = this; let prevS = null;
        launch(dartModel(), tv2, tv3.clone().multiplyScalar(17), { g: 6, r: .015, life: 8, face: true,
          tick(p) { const s = tv.subVectors(p.m.position, C).dot(N); if (prevS !== null && prevS > 0 && s <= 0) { const k = prevS / (prevS - s); p.m.position.addScaledVector(p.v, -(1 - k) * DT()); tv.subVectors(p.m.position, C); const u = tv.dot(Rt), vv = tv.y; const r = Math.hypot(u, vv); if (r < .45) { p.m.position.copy(C).addScaledVector(Rt, u).add(V3(0, vv, 0)).addScaledVector(N, .03); p.stuck = true; p.v.set(0, 0, 0); me.score(r / (.45 * .84), Math.atan2(u, vv), p); return; } } prevS = s; },
          onGround() { me.score(-1, 0, this); return 'stick'; }, onWall() { me.score(-1, 0, this); return 'stick'; } });
        beep(2000, 1400, .05, 'sine', .05);
      },
      score(rn, ang, p) {
        let pts = 0, t = tr('Iska');
        if (rn >= 0) { knockWood(); const i = Math.round((((ang / TAU) * 20) % 20 + 20) % 20) % 20, s = SECT[i];
          if (rn < .037) { pts = 50; t = '🎯 ' + tr('TAM ORTA') + ' 50!'; } else if (rn < .094) { pts = 25; t = '25'; } else if (rn > .582 && rn < .629) { pts = s * 3; t = tr('Üçlü') + ' ' + s + ' = ' + pts; } else if (rn > .953 && rn <= 1) { pts = s * 2; t = tr('İkili') + ' ' + s + ' = ' + pts; } else if (rn <= 1) { pts = s; t = String(s); } else { pts = 0; t = tr('Tahtaya değdi'); } }
        this.round = this.round || []; this.round.push(p); this.sum = (this.round.length === 1 ? 0 : this.sum || 0) + pts;
        worldText(V3(p.m.position.x, p.m.position.y + .35, p.m.position.z), pts ? String(pts) : '✗', 1.2, .8, pts >= 50 ? '#ffdd33' : '#ffffff');
        if (this.round.length >= 3) { let s2 = '🎯 ' + t + ' · ' + tr('Tur') + ': ' + this.sum; if (this.sum > (SV.dart || 0)) { SV.dart = this.sum; save(); s2 += ' 🏆 ' + tr('Rekor!'); } msg(s2, 2.4); const rr = this.round; this.round = []; setTimeout(() => { for (const q of rr) dropProj(q); }, 1600); }
        else msg('🎯 ' + t + ' · ' + tr('Tur') + ': ' + this.sum + ' (' + this.round.length + '/3)', 1.6);
      },
      tick(dt) { tickAct(this, dt); } });
    const DT = () => A.dt || 1 / 60;

    // 🦘 ZIP ZIP SOPASI — üstüne binersin: sürekli zıplarsın; basılı tut, bırak: süper zıplama
    const pogoModel = () => { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 6; pts.push(V3(Math.cos(a) * .035, .08 + i / 60 * .24, Math.sin(a) * .035)); } const spring = P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .006, 6), STEEL, 0, 0, 0, 0, 0, 0, MET); const g = Gp(Cy(.018, .018, 1.15, 0xdc2626, 0, .78, 0, 0, 0, 0, GLOSS), Cy(.014, .014, .44, BLACK, 0, 1.33, 0, 0, 0, PI / 2), Cy(.02, .02, .1, RUBBER, .19, 1.33, 0, 0, 0, PI / 2, MATTE), Cy(.02, .02, .1, RUBBER, -.19, 1.33, 0, 0, 0, PI / 2, MATTE), Bx(.12, .02, .07, BLACK, .08, .34, 0), Bx(.12, .02, .07, BLACK, -.08, .34, 0), Cy(.012, .012, .3, STEEL, 0, .2, 0, 0, 0, 0, MET), Cy(.03, .035, .06, RUBBER, 0, .03, 0, 0, 0, 0, MATTE)); g.add(spring); g.userData.spring = spring; return g; };
    def({ id: 'pogo', name: 'Zıp zıp sopası', icon: '🦘', desc: 'Eline alınca üstüne binersin ve hep zıplarsın! Basılı tut (güç dolar), bırak: SÜPER ZIPLAMA.',
      build() { const g = pogoModel(); g.scale.setScalar(.55); g.position.set(0, -.45, .1); return Gp(g); },
      arms() { return { R: [-.85, .45, -.55], L: [-.85, -.45, -.55], k: 14 }; },
      on() { this.noHeld = true; if (!this.ride) { this.ride = pogoModel(); this.ride.position.set(0, -.34, .02); } body().add(this.ride); this.sq = 0; },
      off() { detach(this.ride); this.noHeld = false; },
      down() { this.charge = 0; }, up() { if (this.charge > .15) this.superK = this.charge; this.charge = 0; },
      tick(dt) {
        if (!this.ride || !this.ride.parent) this.on();
        if (this.held) this.charge = Math.min(1, (this.charge || 0) + dt * 1.2);
        if (A.onGround && A.vy <= .1 && A.canAct) {
          const sk = this.superK || 0; A.vy = sk ? 7 + 13 * sk : this.held ? 3.6 : 7.2; A.onGround = false; this.superK = 0; this.sq = 1;
          sfx('boing', { gain: sk ? .9 : .45 }); if (sk) { msg('🦘 ' + tr('SÜPER ZIPLAMA!'), 1); for (let i = 0; i < 14; i++) A.spawnDust(A.pos.x, A.pos.y, A.pos.z, .5, 1.2); }
        }
        this.sq = Math.max(0, (this.sq || 0) - dt * 5); const s = this.ride.userData.spring; s.scale.y = 1 - this.sq * .5 - (this.held ? (this.charge || 0) * .3 : 0);
      } });

    // 🛷 KIZAK — üstüne binersin: kaygan kayış, yokuşta hızlanır, buzda uçar gider
    const sledModel = () => { const run = s => { const c = new T.CatmullRomCurve3([V3(s * .2, .04, -.45), V3(s * .2, .02, .2), V3(s * .2, .06, .42), V3(s * .2, .18, .5), V3(s * .2, .26, .44)]); return P(new T.TubeGeometry(c, 20, .015, 6), STEEL, 0, 0, 0, 0, 0, 0, MET); }; const g = Gp(run(1), run(-1)); for (let i = 0; i < 5; i++) g.add(Bx(.5, .025, .13, 0xb5322f, 0, .14, -.36 + i * .16, 0, 0, 0, { roughness: .5 })); for (const z of [-.3, .1]) for (const x of [-.2, .2]) g.add(Cy(.012, .012, .1, DARK, x, .08, z)); g.add(Bx(.04, .04, .9, DWOOD, .25, .17, 0), Bx(.04, .04, .9, DWOOD, -.25, .17, 0)); return g; };
    def({ id: 'kizak', name: 'Kızak', icon: '🛷', desc: 'Eline alınca kızağa binersin: kaygan kayarsın, yokuş aşağı hızlanırsın. Buz diyarında uçar gidersin! Arkanda kar tozu.',
      build() { const g = sledModel(); g.scale.setScalar(.5); g.position.set(0, -.1, .05); g.rotation.x = -.6; return Gp(g); },
      arms() { return { R: [-.5, .4, -.4], L: [-.5, -.4, -.4], k: 10 }; },
      on() { this.noHeld = true; if (!this.ride) { this.ride = sledModel(); this.ride.position.set(0, -.12, 0); } body().add(this.ride); this.snd = loopSnd('noise', 0, 700); },
      off() { detach(this.ride); this.noHeld = false; A.FXS.grip = 1; A.FXS.spd = 1; if (this.snd) this.snd.stop(); this.snd = null; },
      tick(dt) {
        if (!this.ride || !this.ride.parent) this.on();
        const ice = A.curKey === 'ice'; A.FXS.grip = ice ? .05 : .12; A.FXS.spd = ice ? 1.6 : 1.3;
        const P0 = A.pos, v = A.vel;
        if (A.onGround) { const g0 = A.groundAt(P0.x, P0.z, P0.y + .5), gx = (A.groundAt(P0.x + .8, P0.z, P0.y + 1) - A.groundAt(P0.x - .8, P0.z, P0.y + 1)) / 1.6, gz = (A.groundAt(P0.x, P0.z + .8, P0.y + 1) - A.groundAt(P0.x, P0.z - .8, P0.y + 1)) / 1.6; if (Math.abs(gx) < 2 && Math.abs(gz) < 2) { v.x -= gx * 16 * dt; v.z -= gz * 16 * dt; } }
        const sp = Math.hypot(v.x, v.z); if (sp > 24) { v.x *= 24 / sp; v.z *= 24 / sp; }
        if (sp > 2.5 && A.onGround && Math.random() < dt * 35) bit(P0.x + rnd(-.2, .2), P0.y + .05, P0.z + rnd(-.2, .2), -v.x * .15 + rnd(-.5, .5), rnd(.8, 1.8), -v.z * .15 + rnd(-.5, .5), { c: 0xffffff, s: .03, life: .6, g: 6 });
        if (this.snd) this.snd.set(A.onGround ? clamp(sp / 18, 0, .22) : 0, 500 + sp * 40);
        if (sp > .5) this.ride.rotation.z = lerp(this.ride.rotation.z, clamp((v.x * Math.cos(A.facing) - v.z * Math.sin(A.facing)) * -.03, -.25, .25), .1);
      } });

    // 🤸 TRAMBOLİN — kurarsın; üstüne zıplayınca çok yükseğe fırlarsın
    const trampModel = () => { const g = Gp(To(1.35, .07, BLUE, 0, .62, 0, PI / 2, 0, 0, { roughness: .5 }), Cy(1.22, 1.22, .02, 0x151515, 0, .6, 0, 0, 0, 0, MATTE)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.add(Cy(.03, .03, .62, 0x8a8a8a, Math.cos(a) * 1.35, .31, Math.sin(a) * 1.35, 0, 0, 0, MET)); } for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; const s = Cy(.01, .01, .14, STEEL, Math.cos(a) * 1.28, .61, Math.sin(a) * 1.28, 0, 0, PI / 2, MET); s.rotation.set(0, -a, PI / 2); g.add(s); } g.userData.mat = g.children[1]; return g; };
    MK.tramp = d => { const p = a2v(d.p), m = trampModel(); m.position.copy(p); return addProp(m, 'tramp', { max: 3, dip: 0, obs: { x: p.x, z: p.z, r: 1.3, h: p.y + .62, top: p.y + .62, stand: true, pass: false } }); };
    def({ id: 'trambolin', name: 'Trambolin', icon: '🤸', desc: 'Önüne trambolin kurar (en fazla 3). Üstüne zıpla: çok yükseğe fırlarsın! Zıplama tuşuna basılıyken daha da yüksek.',
      build() { const g = trampModel(); g.scale.setScalar(.13); g.position.set(0, -.08, .08); g.rotation.x = -1.1; return Gp(g); },
      arms() { return AR.low; },
      down() { if (!A.canAct) return; if (A.curArea && A.curArea.box) { msg('🤸 ' + tr('İçeride kurulmaz'), 1.2); return; } netSpawn('tramp', { p: v2a(front(3.4)) });; sfx('boing', { gain: .4 }); msg('🤸 ' + tr('Trambolin kuruldu — üstüne zıpla!'), 1.5); } });
    GLOBAL.push(dt => {
      const P0 = A.pos;
      for (const t of propsAll('tramp')) {
        const q = t.m.position, mt = t.m.userData.mat; t.dip = Math.max(0, t.dip - dt * 3); mt.position.y = .6 - Math.sin(t.dip * PI) * .14;
        if (Math.hypot(P0.x - q.x, P0.z - q.z) < 1.2 && P0.y <= q.y + .7 && P0.y > q.y + .4 && A.vy <= .5) {
          A.vy = A.keys && A.keys.Space ? 22 : 16.5; A.onGround = false; t.dip = 1; sfx('boing'); for (let i = 0; i < 8; i++) A.spawnDust(P0.x, q.y + .6, P0.z, .4, .6);
        }
      }
    });

    // 🪁 UÇURTMA — elindeyken ipiyle havada süzülür; koşunca yükselir, bas: çek (yükselir, takla atar)
    function kiteModel() {
      const geo = new T.BufferGeometry(), v = [0, .7, 0, -.5, 0, 0, 0, 0, 0, 0, .7, 0, 0, 0, 0, .5, 0, 0, -.5, 0, 0, 0, -.9, 0, 0, 0, 0, 0, 0, 0, 0, -.9, 0, .5, 0, 0], c = [];
      const cols = [[.9, .2, .25], [1, .82, .2], [.2, .5, .95], [.25, .75, .35]]; for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) c.push(...cols[i]);
      geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); geo.computeVertexNormals();
      const g = new T.Group(); g.add(new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .6 })), Cy(.008, .008, 1.6, DWOOD, 0, -.1, .01), Cy(.008, .008, 1.0, DWOOD, 0, 0, .01, 0, 0, PI / 2)); return g;
    }
    def({ id: 'ucurtma', name: 'Uçurtma', icon: '🪁', desc: 'Elindeyken uçurtman ipinin ucunda süzülür, kuyruğu dalgalanır. Koşunca yükselir. Bas: çek (yükselip takla atar).',
      build() { return Gp(Cy(.05, .05, .07, LWOOD, 0, .0, .05, 0, 0, PI / 2, MATTE), Cy(.042, .042, .072, WHITE, 0, 0, .05, 0, 0, PI / 2, MATTE), To(.05, .006, DWOOD, .036, 0, .05, 0, PI / 2, 0), To(.05, .006, DWOOD, -.036, 0, .05, 0, PI / 2, 0), thumbOnly(kiteModel(), 0, .42, .05, .42)); },
      arms() { return { R: [-1.6, .2, -.4], k: 10 }; },
      on() { this.make(); },
      make() { if (this.kite) return; this.kite = kiteModel(); const P0 = A.pos; this.kite.position.set(P0.x, P0.y + 6, P0.z); A.scene.add(this.kite); this.tail = []; for (let i = 0; i < 9; i++) { const b = Gp(Co(.06, .09, pick([RED, YEL, BLUE]), .045, 0, 0, 0, 0, PI / 2), Co(.06, .09, pick([RED, YEL, BLUE]), -.045, 0, 0, 0, 0, -PI / 2)); b.position.copy(this.kite.position); A.scene.add(b); this.tail.push(b); } this.line = new T.Line(new T.BufferGeometry().setFromPoints([V3(), V3()]), new T.LineBasicMaterial({ color: 0xffffff })); this.line.frustumCulled = false; A.scene.add(this.line); this.tl = new T.Line(new T.BufferGeometry().setFromPoints(new Array(10).fill(0).map(() => V3())), new T.LineBasicMaterial({ color: 0xdddddd })); this.tl.frustumCulled = false; A.scene.add(this.tl); this.loopT = 0; },
      off() { for (const o of [this.kite, this.line, this.tl, ...(this.tail || [])]) if (o) A.scene.remove(o); this.kite = null; this.tail = []; },
      down() { this.loopT = 2.2; sfx('swing'); },
      tick(dt) {
        if (!this.kite) this.make(); const P0 = A.pos, sp = Math.hypot(A.vel.x, A.vel.z), t = A.time; fwd(tv3);
        this.h = lerp(this.h || 7, 7 + Math.min(1, sp / 7) * 9 + (this.loopT > 0 ? 5 : 0), dt * .7);
        const dst = tv.set(P0.x - tv3.x * 10 + Math.sin(t * 1.3) * 1.5 * tv3.z, P0.y + this.h + Math.sin(t * 2.1) * .5, P0.z - tv3.z * 10 - Math.sin(t * 1.3) * 1.5 * tv3.x);
        if (this.loopT > 0) { this.loopT -= dt; const a = (2.2 - this.loopT) * 4; dst.y += Math.sin(a) * 2.5; dst.x += Math.cos(a) * 2.5 * tv3.z; dst.z -= Math.cos(a) * 2.5 * tv3.x; }
        const K = this.kite; K.position.lerp(dst, 1 - Math.exp(-1.8 * dt)); K.lookAt(P0.x, P0.y + 1.5, P0.z); K.rotateZ(Math.sin(t * 2.3) * .3);
        let prev = K.position; const tp = this.tl.geometry.attributes.position; tp.setXYZ(0, prev.x, prev.y - .85, prev.z);
        for (let i = 0; i < this.tail.length; i++) { const b = this.tail[i]; tv2.copy(b.position); tv2.y -= dt * 2; tv2.x += (prev.x - tv2.x) * .0; const d = tv2.distanceTo(prev), L0 = i === 0 ? .95 : .32; if (d > L0) tv2.sub(prev).multiplyScalar(L0 / d).add(prev); tv2.x += Math.sin(t * 5 + i) * .01; b.position.copy(tv2); b.lookAt(prev); prev = b.position; tp.setXYZ(i + 1, prev.x, prev.y, prev.z); } tp.needsUpdate = true;
        const hp = hand(tv2), la = this.line.geometry.attributes.position; la.setXYZ(0, hp.x, hp.y, hp.z); la.setXYZ(1, K.position.x, K.position.y, K.position.z); la.needsUpdate = true;
      } });
    ONAREA.push(() => { const it = ITEMS.find(o => o.id === 'ucurtma'); if (it && it.kite) it.off(); });

    /* ======================= 🎵 MÜZİK ======================= */

    // 🥁 DAVUL — vurdukça güm güm; çevredekiler ritimle zıplayıp dans eder (basılı tut: trampet)
    const stick = () => Gp(Cy(.008, .011, .38, LWOOD, 0, .17, 0, 0, 0, 0, MATTE), Sp(.012, LWOOD, 0, .36, 0));
    function danceNear(p, R, k = .6, emo) { eachNpc(p, R, n => { if (n.state === 'flee' || n.state === 'down') return; if (Math.random() < k) { hop(n, 3.4); faceMe(n, 2.5); n.facing += rnd(-.6, .6); } if (emo && Math.random() < .12) bubble(n.holder, pick(emo), 1.2); }); for (const pt of A.PETS || []) if (pt.kind === 'dog' && pt.holder.visible && pt.holder.position.distanceTo(p) < R && Math.random() < .05) sfx('bark', { at: pt.holder.position, gain: .5 }); }
    function ring(p, col = 0xffd166, R = 6) { const m = P(new T.RingGeometry(.9, 1, 40), mat(col, { transparent: true, opacity: .7, side: T.DoubleSide, emissive: col, emissiveIntensity: .8 }), p.x, p.y + .06, p.z, -PI / 2); m.castShadow = false; A.scene.add(m); let t = 0; GLOBAL.push(function g4(dt) { t += dt; m.scale.setScalar(1 + t * R * 1.6); m.material.opacity = .7 * (1 - t / .6); if (t > .6) { A.scene.remove(m); m.material.dispose(); GLOBAL.splice(GLOBAL.indexOf(g4), 1); } }); }
    def({ id: 'davul', name: 'Davul', icon: '🥁', desc: 'Belinde davul, ellerinde baget. Bas: güm! Basılı tut: trampet. Çevredeki insanlar ritimle zıplayıp dans eder.',
      build() { return Gp(stick(), thumbOnly(this.drumModel(), 0, -.2, -.05, 1, .7, 0, 0)); },
      drumModel() { const g = Gp(Cy(.22, .22, .16, RED, 0, 0, 0, 0, 0, 0, GLOSS), Cy(.215, .215, .006, 0xf6f1e6, 0, .083, 0, 0, 0, 0, MATTE), To(.22, .012, STEEL, 0, .08, 0, PI / 2, 0, 0, MET), To(.22, .012, STEEL, 0, -.08, 0, PI / 2, 0, 0, MET)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.add(Cy(.005, .005, .16, STEEL, Math.cos(a) * .228, 0, Math.sin(a) * .228, 0, 0, 0, MET)); } g.add(Bx(.04, .55, .01, 0x222222, -.1, .3, -.2, .6, 0, .3)); g.position.set(0, .88, .34); g.rotation.x = .3; return g; },
      on() { if (!this.drum) this.drum = this.drumModel(); body().add(this.drum); const el = A.playerRig && A.playerRig.armL && A.playerRig.armL.el; if (el && !this.ls) { this.ls = stick(); this.ls.position.set(0, -.33, -.05); this.ls.rotation.set(PI / 2, 0, 0); el.add(this.ls); } this.side = 0; },
      off() { detach(this.drum); detach(this.ls); this.ls = null; },
      arms() { const base = { R: [-1.0, .35, -1.5], L: [-1.0, -.35, -1.5], k: 22 }, h = this.hitT > 0; if (!h) return base; return this.side ? { R: base.R, L: [-.72, -.35, -1.25], k: 40 } : { R: [-.72, .35, -1.25], L: base.L, k: 40 }; },
      down() { if (!A.canAct) return; if (!this.drum || !this.drum.parent) this.on(); this.hit(true); this.rollT = 0; },
      hit(big) { this.side = this.side ? 0 : 1; this.hitT = .09; drumHit(big || this.side === 0); const p = A.pos.clone(); if (big) ring(p, pick([0xffd166, 0x6ec6ff, 0xff7fbf]), 5); danceNear(p, 14, big ? .6 : .25, ['🎶', '🕺', '💃', '🥳']); this.drum.scale.y = .92; },
      tick(dt) { this.hitT = (this.hitT || 0) - dt; if (this.drum) this.drum.scale.y = lerp(this.drum.scale.y, 1, .3); if (this.held && this.heldT > .3) { this.rollT = (this.rollT || 0) - dt; if (this.rollT <= 0) { this.rollT = .11; this.hit(false); } } } });

    // 🎹 KSİLOFON — her basışta şarkının sıradaki notası (uzun bas: şarkı değiştir)
    const SONGS = [{ n: 'Daha Dün Annemizin', s: [60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0, 67, 67, 65, 65, 64, 64, 62, 0, 67, 67, 65, 65, 64, 64, 62, 0, 60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60] },
      { n: 'Neşeye Övgü', s: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62, 0, 64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 62, 60, 60] }, { n: 'Do Re Mi', s: [60, 62, 64, 65, 67, 69, 71, 72, 72, 71, 69, 67, 65, 64, 62, 60] }];
    const BARS = [60, 62, 64, 65, 67, 69, 71, 72], BARC = [0xe63946, 0xff8c1a, 0xffd166, 0x3fa34d, 0x2ec4b6, 0x2f80ed, 0x6a4cff, 0xd34fd8];
    def({ id: 'ksilofon', name: 'Ksilofon', icon: '🎹', desc: 'Göğsünde renkli ksilofon, elinde tokmak. Her basış şarkının sıradaki notasını çalar (Daha Dün Annemizin, Neşeye Övgü, Do Re Mi). Uzun bas: şarkı değiştir.',
      build() { return Gp(Cy(.007, .009, .3, LWOOD, 0, .13, 0, 0, 0, 0, MATTE), Sp(.022, 0xff7043, 0, .29, 0, 1, 1, 1, MATTE), thumbOnly(this.xyModel(), 0, -.12, -.05, 1, 1.1, 0, 0)); },
      xyModel() { const g = Gp(Bx(.04, .03, .62, DWOOD, .14, 0, 0, 0, 0, 0, MATTE), Bx(.04, .03, .62, DWOOD, -.14, 0, 0, 0, 0, 0, MATTE)); this.bars = []; for (let i = 0; i < 8; i++) { const L = .34 - i * .02, b = Bx(L, .022, .055, BARC[i], 0, .025, -.25 + i * .072, 0, 0, 0, { roughness: .35, emissive: BARC[i], emissiveIntensity: 0 }); b.material = b.material.clone(); g.add(b, Cy(.012, .012, .1 + (7 - i) * .012, STEEL, 0, -.06, -.25 + i * .072, 0, 0, 0, MET)); this.bars.push(b); } g.position.set(0, 1.0, .4); g.rotation.set(.55, PI / 2, 0); return g; },
      on() { if (!this.xy) this.xy = this.xyModel(); body().add(this.xy); this.song = this.song || 0; this.i = this.i || 0; },
      off() { detach(this.xy); },
      arms() { const b = this.bi ?? 3, hit = (this.hitT || 0) > 0; return { R: [hit ? -.82 : -1.12, .05 + b * .045 - .15, -1.15], L: [-1.0, -.35, -1.45], k: hit ? 40 : 18 }; },
      down() { if (!A.canAct) return; if (!this.xy || !this.xy.parent) this.on(); this.lp = false; },
      up() { if (this.lp) return; const S = SONGS[this.song].s; let n = S[this.i % S.length]; if (n === 0) { this.i++; n = S[this.i % S.length]; } this.i++; this.play(n); if (this.i >= S.length) { this.i = 0; setTimeout(() => { msg('👏 ' + tr('Şarkı bitti!') + ' — ' + SONGS[this.song].n, 1.6); eachNpc(A.pos, 14, m => { faceMe(m, 2); bubble(m.holder, '👏', 1.6); }); }, 500); } },
      play(n) { const bi = Math.max(0, BARS.indexOf(n)); this.bi = bi; this.hitT = .12; mallet(n + 12); const b = this.bars[bi]; if (b) { b.material.emissiveIntensity = 1.2; setTimeout(() => b.material.emissiveIntensity = 0, 180); } const hp = A.pos; const s = new T.Sprite(new T.SpriteMaterial({ map: emoTex(pick(['🎵', '🎶'])), transparent: true, depthWrite: false })); s.scale.setScalar(.35); s.position.set(hp.x + rnd(-.4, .4), hp.y + 1.6, hp.z + rnd(-.4, .4)); A.scene.add(s); let t = 0; GLOBAL.push(function g5(dt) { t += dt; s.position.y += dt * .9; s.material.opacity = 1 - t / 1.4; if (t > 1.4) { A.scene.remove(s); s.material.dispose(); GLOBAL.splice(GLOBAL.indexOf(g5), 1); } }); eachNpc(hp, 12, m => { if (Math.random() < .12) { faceMe(m, 2); bubble(m.holder, pick(['😊', '🎶', '🥰']), 1.2); } }); },
      tick(dt) { this.hitT = (this.hitT || 0) - dt; if (this.held && !this.lp && this.heldT > .7) { this.lp = true; this.song = (this.song + 1) % SONGS.length; this.i = 0; msg('🎼 ' + tr('Şarkı') + ': ' + SONGS[this.song].n, 1.4); beep(700, 900, .1, 'triangle', .08); } } });

    // 🪈 FLÜT — çalarken köpekler ve kediler peşinden gelir (Fareli Köyün Kavalcısı)
    const FLUTE = [72, 74, 76, 79, 76, 74, 72, 69, 72, 74, 76, 74, 72, 0, 79, 81, 79, 76, 74, 76, 72, 0];
    def({ id: 'flut', name: 'Flüt', icon: '🪈', desc: 'Basılı tut: flüt çalarsın. Köydeki köpekler ve kediler peşinden gelir (Fareli Köyün Kavalcısı gibi). Bırakınca dağılırlar.',
      build() { const g = Gp(Cy(.014, .018, .34, 0xf3ead2, 0, 0, .14, PI / 2, 0, 0, GLOSS), Cy(.02, .016, .05, 0xf3ead2, 0, .0, -.04, PI / 2, 0, 0, GLOSS), Cy(.02, .014, .03, 0xe0d3b5, 0, 0, .315, PI / 2, 0, 0, GLOSS)); for (let i = 0; i < 6; i++) g.add(Cy(.004, .004, .004, 0x3a2a1a, 0, .016, .04 + i * .038)); return g; },
      arms() { return this.held ? { R: [-1.75, .55, -2.15], L: [-1.55, -.35, -1.95], k: 12 } : AR.rest; },
      down() { this.ni = 0; this.nt = 0; this.warned = false; },
      up() { for (const p of A.PETS || []) if (p.__fl) { p.goto = null; p.__fl = false; if (p.kind === 'dog') p.follow = 8; } },
      off() { this.up(); },
      tick(dt) {
        if (!this.held || !A.canAct) return; this.nt -= dt;
        if (this.nt <= 0) { this.nt = .28; const n = FLUTE[this.ni++ % FLUTE.length]; if (n) { const f = NOTE(n); beep(f, f * 1.003, .3, 'sine', .14); beep(f * 2, f * 2, .2, 'triangle', .025); hiss(.25, .025, f * 2, 6); if (Math.random() < .5) { const hp = hand(tv2); bit(hp.x, hp.y + .1, hp.z, rnd(-.3, .3), .8, rnd(-.3, .3), { geo: 'p', c: pick([0xffd166, 0x6ec6ff]), glow: 1, s: .05, g: 0, life: 1 }); } } }
        const P0 = A.pos; fwd(tv3); let any = 0;
        for (const p of A.PETS || []) { if (!p.holder.visible) continue; const d = p.holder.position.distanceTo(P0); if (d < 45) { any++; p.__fl = true; const i = (A.PETS.indexOf(p) % 6) - 2.5; p.goto = { x: P0.x - tv3.x * (2.2 + Math.abs(i) * .5) + tv3.z * i * .7, z: P0.z - tv3.z * (2.2 + Math.abs(i) * .5) - tv3.x * i * .7, spd: d > 6 ? 6 : 3.4 }; } }
        if (!any && !this.warned) { this.warned = true; msg('🐕 ' + tr('Hayvanlar köyde — orada çal'), 1.6); }
        if (Math.random() < dt * .6) eachNpc(P0, 10, m => { if (Math.random() < .3) { faceMe(m, 2); bubble(m.holder, pick(['😊', '🎶']), 1.2); } });
      } });

    /* ======================= 🔨 ATÖLYE ======================= */

    // 🔨 ÇEKİÇ — önüne tahta blok çakar; üst üste koy: basamak, kule, köprü; üstüne çık. Uzun bas: sök
    const plankTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#b07a43'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#a06c38' : '#b8834b'; x.fillRect(0, i * 32, w, 31); x.fillStyle = '#6b4423'; x.fillRect(0, i * 32 + 31, w, 2); for (let k = 0; k < 6; k++) { x.strokeStyle = 'rgba(80,50,20,.25)'; x.beginPath(); x.moveTo(0, i * 32 + 5 + k * 4); x.bezierCurveTo(40, i * 32 + 8 + k * 4, 80, i * 32 + 2 + k * 4, w, i * 32 + 6 + k * 4); x.stroke(); } x.fillStyle = '#333'; x.beginPath(); x.arc(8, i * 32 + 16, 2, 0, TAU); x.arc(w - 8, i * 32 + 16, 2, 0, TAU); x.fill(); } });
    const blockMat = texMat(plankTex, { roughness: .85 }), BH = .34, BS = .6;
    MK.block = d => { const x = d.x, z = d.z, base = d.b; const top = base + BH, m = new T.Mesh(new T.BoxGeometry(BS, BH, BS), blockMat); m.castShadow = m.receiveShadow = true; m.position.set(x, base + BH / 2, z); return addProp(m, 'block', { max: 90, top, obs: { box: true, x, z, hx: BS / 2, hz: BS / 2, r: BS * .7, h: top, top, stand: true, pass: false } }); };
    def({ id: 'cekic', name: 'Çekiç', icon: '🔨', desc: 'Bas: önüne tahta blok çakar (ızgaraya oturur). Üst üste koy: basamak, kule, köprü yap, üstüne çık! Uzun bas: önündeki bloğu sök.',
      build() { return Gp(Cy(.017, .021, .38, WOOD, 0, .12, 0, 0, 0, 0, MATTE), Bx(.045, .05, .17, DARK, 0, .33, .02, 0, 0, 0, MET), Cy(.028, .028, .02, STEEL, 0, .33, .11, PI / 2, 0, 0, MET), Bx(.012, .012, .08, DARK, .012, .325, -.09, .4, 0, 0, MET), Bx(.012, .012, .08, DARK, -.012, .325, -.09, .4, 0, 0, MET)); },
      arms() { const a = this.act; if (a) return a.t < .25 ? { R: [-2.3, -.1, -1.3], k: 26 } : { R: [-.9, .15, -.6], k: 34 }; return AR.sword; },
      down() { if (!can(this) || this.act) return; this.rm = false; act(this, .5, .28, () => { if (!this.rm) this.place(); }); },
      tick(dt) { tickAct(this, dt); if (this.held && !this.rm && this.heldT > .55) { this.rm = true; this.remove(); } },
      cell() { const p = front(1.25); let x = Math.round(p.x / BS) * BS, z = Math.round(p.z / BS) * BS; if (Math.hypot(x - A.pos.x, z - A.pos.z) < .55) { fwd(tv3); x = Math.round((A.pos.x + tv3.x * 1.9) / BS) * BS; z = Math.round((A.pos.z + tv3.z * 1.9) / BS) * BS; } return { x, z }; },
      place() {
        if (A.curArea && A.curArea.box) { msg('🔨 ' + tr('İçeride blok çakılmaz'), 1.2); return; }
        const { x, z } = this.cell(), same = propsOf('block').filter(b => Math.abs(b.m.position.x - x) < .05 && Math.abs(b.m.position.z - z) < .05);
        const g0 = A.groundAt(x, z, A.pos.y + 1.5 + same.length * BH); let base = same.length ? Math.max(...same.map(b => b.top)) : A.groundAt(x, z, A.pos.y + .5);
        if (!same.length && Math.abs(g0 - base) > 2) base = g0;
        if (same.length >= 14) { msg('🔨 ' + tr('Bu kule yeterince yüksek'), 1.1); return; }
        netSpawn('block', { x: r2(x), z: r2(z), b: r2(base) });;
        knockWood(); setTimeout(knockWood, 110); sfx('ding', { gain: .15 }); burst(x, base + BH, z, 6, { c: 0xd9b07a, s: .03, geo: 'b', life: .5, sp: 1.2, up: 1.5 });
        if (!this.told) { this.told = true; msg('🔨 ' + tr('Blok! Üst üste koy, basamak yap — uzun bas: sök'), 2); }
      },
      remove() { const p = front(1.3); let best = null, bd = 1.6; for (const b of propsOf('block')) { const d = Math.hypot(b.m.position.x - p.x, b.m.position.z - p.z) + Math.abs(b.m.position.y - A.pos.y - .5) * .3; if (d < bd || (best && Math.abs(d - bd) < .05 && b.top > best.top)) { bd = d; best = b; } } if (!best) { msg('🔨 ' + tr('Sökecek blok yok'), 1); return; } const col = propsOf('block').filter(b => Math.abs(b.m.position.x - best.m.position.x) < .05 && Math.abs(b.m.position.z - best.m.position.z) < .05); const t = col.reduce((a, b) => b.top > a.top ? b : a, col[0]); const q = t.m.position; burst(q.x, q.y, q.z, 14, { c: 0xb07a43, s: .05, geo: 'b', life: .9, sp: 2, up: 3, floor: true }); removeProp(t); sfx('pop', { gain: .5 }); } });

    // 🪜 MERDİVEN — önündeki yüksek yere dayar; içine yürüyünce tırmanırsın (çatılara çık!)
    function ladderModel(H) { const g = new T.Group(), AL = 0xb8bcc2; g.add(Bx(.035, H, .035, AL, .22, H / 2, 0, 0, 0, 0, MET), Bx(.035, H, .035, AL, -.22, H / 2, 0, 0, 0, 0, MET)); for (let y = .25; y < H - .05; y += .3) g.add(Cy(.014, .014, .44, AL, 0, y, 0, 0, 0, PI / 2, MET)); return g; }
    MK.ladder = d => { const dir = V3(d.dx, 0, d.dz).normalize(), base = V3(d.x, d.gy, d.z);
      if (d.w) { const g = ladderModel(d.H / Math.cos(d.lean)); g.position.copy(base); g.rotation.order = 'YXZ'; g.rotation.y = d.yaw; g.rotation.x = d.lean; return addProp(g, 'ladder', { max: 2, base, dir, top: d.top, wallD: d.wd }); }
      const H = 3.0, g = ladderModel(H); g.add(Bx(.7, .06, .7, 0xb8bcc2, 0, H, .32, 0, 0, 0, MET), Bx(.035, H, .035, 0xb8bcc2, .22, H / 2, .64, 0, 0, 0, MET), Bx(.035, H, .035, 0xb8bcc2, -.22, H / 2, .64, 0, 0, 0, MET)); g.position.copy(base); g.rotation.y = d.yaw;
      const px = d.x + dir.x * .32, pz = d.z + dir.z * .32; return addProp(g, 'ladder', { max: 2, base, dir, top: d.gy + H, wallD: .32, obs: { box: true, x: px, z: pz, hx: .35, hz: .35, r: .5, h: d.gy + H + .03, top: d.gy + H + .03, stand: true, pass: false } }); };
    def({ id: 'merdiven', name: 'Merdiven', icon: '🪜', desc: 'Bas: önündeki duvara/çatıya merdiven dayar (yoksa platformlu merdiven kurar). Merdivene doğru yürü: tırmanırsın, tepede üstüne çıkarsın. Yanındayken bas: topla.',
      build() { const g = ladderModel(.75); g.scale.setScalar(.75); g.position.set(0, -.25, .05); return Gp(g); },
      arms() { return AR.low; },
      down() {
        if (!A.canAct) return; const P0 = A.pos; const near = nearest(propsOf('ladder'), P0, 2.4); if (near) { removeProp(near); msg('🪜 ' + tr('Merdiveni topladın'), 1.1); sfx('door', { gain: .4 }); return; }
        if (A.curArea && A.curArea.box) { msg('🪜 ' + tr('İçeride gerek yok 🙂'), 1.1); return; }
        fwd(tv3); const gy = A.groundAt(P0.x, P0.z, P0.y + .5); let wall = 0, wh = 0;
        for (let d = .7; d < 3.6; d += .2) { const x = P0.x + tv3.x * d, z = P0.z + tv3.z * d, h = A.groundAt(x, z, 999) - gy; if (h > 1.4 && h < 22) { wall = d; wh = h; break; } }
        const yaw = Math.atan2(tv3.x, tv3.z);
        if (wall) { const H = wh + .9, lean = Math.min(.35, .9 / H * 1.6), base = wall - .1 - Math.sin(lean) * H; const x = P0.x + tv3.x * base, z = P0.z + tv3.z * base; netSpawn('ladder', { w: 1, x: r2(x), z: r2(z), gy: r2(gy), yaw: r2(yaw), H: r2(H), lean: r2(lean), top: r2(gy + wh), wd: r2(wall - base), dx: r2(tv3.x), dz: r2(tv3.z) });; msg('🪜 ' + tr('Merdiven dayandı — ona doğru yürü: tırman!'), 1.8); }
        else { const x = P0.x + tv3.x * 1.3, z = P0.z + tv3.z * 1.3; netSpawn('ladder', { w: 0, x: r2(x), z: r2(z), gy: r2(gy), yaw: r2(yaw), dx: r2(tv3.x), dz: r2(tv3.z) });; msg('🪜 ' + tr('Platformlu merdiven kuruldu — tırman!'), 1.8); }
        sfx('door', { gain: .45 });
      } });
    GLOBAL.push(dt => {   // tırmanma: hangi eşya elde olursa olsun
      const P0 = A.pos, v = A.vel;
      for (const L of propsAll('ladder')) {
        const b = L.base, d = L.dir, rx = P0.x - b.x, rz = P0.z - b.z, along = rx * d.x + rz * d.z, side = rx * d.z - rz * d.x;
        if (Math.abs(side) > .5 || along < -.7 || along > L.wallD + .3 || P0.y > L.top + .3 || P0.y < b.y - .5) continue;
        const into = v.x * d.x + v.z * d.z > .4 || (A.keys && (A.keys.KeyW || A.keys.ArrowUp));
        if (!into) continue;
        const k = clamp((P0.y - b.y) / Math.max(1, L.top - b.y), 0, 1);
        P0.x = lerp(P0.x, b.x + d.x * (L.wallD * k - .25), .25); P0.z = lerp(P0.z, b.z + d.z * (L.wallD * k - .25), .25);
        A.vy = 3.8; A.onGround = false; L.cl = (L.cl || 0) + dt; if (L.cl > .25) { L.cl = 0; beep(1500, 1300, .05, 'triangle', .04); }
        if (P0.y >= L.top - .15) { P0.x += d.x * .9; P0.z += d.z * .9; A.vy = 2.5; }
      }
    });

    // 🧲 MIKNATIS — basılı tut: toplar, kütükler, dubalar, oklar gibi gevşek şeyleri çeker; bırakınca fırlatır
    def({ id: 'miknatis', name: 'Mıknatıs', icon: '🧲', desc: 'Basılı tut: önündeki topları, odunları, dubaları, frizbiyi, okları kendine çeker ve havada tutar. Bırakınca hepsini ileri fırlatır!',
      build() { const g = new T.Group(), u = To(.075, .028, RED, 0, 0, .12, -PI / 2, 0, 0, GLOSS, PI); g.add(u, Cy(.028, .028, .05, STEEL, .075, 0, .145, PI / 2, 0, 0, MET), Cy(.028, .028, .05, STEEL, -.075, 0, .145, PI / 2, 0, 0, MET), Cy(.018, .018, .1, RUBBER, 0, 0, 0, PI / 2, 0, 0, MATTE)); const f = new T.Group(); for (let i = 0; i < 3; i++) f.add(To(.09 + i * .05, .004, 0x6ec6ff, 0, 0, .19 + i * .03, 0, 0, 0, glow(0x6ec6ff, 1.5), PI)); f.visible = false; g.add(f); g.userData.f = f; return g; },
      arms(ap) { return this.held ? { R: [-PI / 2 + ap, .06, -.08], k: 14 } : AR.rest; },
      down() { if (!A.canAct) return; this.hum = loopSnd('sine', .07, 70); this.got = new Set(); this.model.userData.f.visible = true; },
      up() { if (this.hum) this.hum.stop(); this.hum = null; this.model.userData.f.visible = false; aim(tv3); let n = 0; for (const o of this.got || []) { n++; if (o.v) { o.v.copy(tv3).multiplyScalar(16); o.v.y += 3; if (o.stuck) o.stuck = false; } else if (o.m && PROPS.includes(o)) { const m = o.m; removeProp(o); o.m = m; m.removeFromParent(); launch(m, m.position.clone(), tv3.clone().multiplyScalar(14).add(V3(0, 3, 0)), { g: 18, r: .2, life: 30, spin: 6, spinAx: V3(1, 0, 0), onGround: function () { const mm = this.m; this.m = new T.Group(); mm.rotation.x = 0; mm.position.y = A.groundAt(mm.position.x, mm.position.z, mm.position.y + 1) + (o.kind === 'log' ? .16 : 0); addProp(mm, o.kind, { loose: true, tick: o.tick, obs: o.obs ? Object.assign(o.obs, { x: mm.position.x, z: mm.position.z }) : null }); return 'end'; } }); } } if (n) { sfx('throw'); msg('🧲 ' + tr('Fırlat!') + ' (' + n + ')', .9); } this.got = null; },
      off() { if (this.held) this.up(); },
      tick(dt) {
        if (!this.held || !this.got) return; const f = this.model.userData.f; f.rotation.z += dt * 6; for (const r of f.children) r.material.emissiveIntensity = 1 + Math.sin(A.time * 12 + r.position.z * 40) * .6;
        aim(tv3); const hp = hand(tv2).addScaledVector(tv3, 1.3), P0 = A.pos;
        const pull = (pos, setV, o) => { const d = pos.distanceTo(hp); if (d > 14 || !inCone(pos, P0, tv3, 14, 40)) return; this.got.add(o); tv.subVectors(hp, pos); if (d < .8) { setV(tv.multiplyScalar(6)); } else setV(tv.normalize().multiplyScalar(Math.min(14, 4 + (14 - d)))); };
        for (const b of BALLS) pull(b.m.position, v => { b.v.lerp(v, .25); }, b);
        for (const pr of PROJ) if (!pr.held && !pr.dog) pull(pr.m.position, v => { pr.stuck = false; pr.v.lerp(v, .25); pr.g = 0; }, pr);
        for (const p of PROPS) if (p.loose && p.key === A.curKey) pull(p.m.position, v => { p.m.position.addScaledVector(v, dt); if (p.obs) { p.obs.x = p.m.position.x; p.obs.z = p.m.position.z; p.obs.pass = true; } }, p);
        if (Math.random() < dt * 20) { const a = Math.random() * TAU; bit(hp.x + Math.cos(a) * .4, hp.y + Math.sin(a) * .4, hp.z, -Math.cos(a), -Math.sin(a), 0, { c: 0x6ec6ff, glow: 2, s: .015, g: 0, life: .4 }); }
      } });

    // 🧯 YANGIN SÖNDÜRÜCÜ — köpük sıkar; ateşleri söndürür, yerde köpük kalır, köpükte insanlar kayar
    def({ id: 'sondurucu', name: 'Yangın söndürücü', icon: '🧯', desc: 'Basılı tut: beyaz köpük sıkar. Kamp ateşini söndürür. Yere köpük birikir: üstünden geçen insanlar kayıp düşer (sen de kayarsın!).',
      build() { const hose = new T.CatmullRomCurve3([V3(0, .0, .03), V3(0, -.05, .12), V3(0, -.06, .24), V3(0, -.05, .33)]); const lbl = Cy(.0605, .0605, .1, WHITE, 0, -.24, 0, 0, 0, 0, MATTE); const g = Gp(Cy(.06, .06, .34, RED, 0, -.22, 0, 0, 0, 0, GLOSS), Sp(.06, RED, 0, -.05, 0, 1, .5, 1, GLOSS), lbl, Bx(.05, .06, .07, DARK, 0, .0, 0, 0, 0, 0, MET), Bx(.02, .012, .1, BLACK, 0, .045, .02, -.2, 0, 0), Cy(.018, .018, .01, WHITE, .035, -.01, 0, 0, 0, PI / 2), P(new T.TubeGeometry(hose, 12, .011, 6), BLACK), Co(.02, .06, BLACK, 0, -.05, .37, PI / 2, 0, 0)); const tip = new T.Object3D(); tip.position.set(0, -.05, .41); g.add(tip); g.userData.tip = tip; return g; },
      arms(ap) { return this.held ? { R: [-1.3 + ap * .5, .1, -.15], k: 14 } : AR.rest; },
      down() { if (!A.canAct) return; this.loop = loopSnd('noise', .22, 2400); this.pt = 0; },
      up() { if (this.loop) this.loop.stop(); this.loop = null; }, off() { this.up(); },
      tick(dt) {
        if (!this.held || !A.canAct) { if (this.loop) this.up(); return; }
        const tip = worldOf(this.model.userData.tip, tv2); aim(tv3);
        for (let i = 0; i < 4; i++) bit(tip.x, tip.y, tip.z, tv3.x * 9 + rnd(-1.2, 1.2), tv3.y * 9 + rnd(-.6, 1.2), tv3.z * 9 + rnd(-1.2, 1.2), { c: 0xffffff, s: .06, g: 6, drag: 1.4, life: .9, grow: 1.4 });
        this.pt -= dt; if (this.pt > 0) return; this.pt = .14;
        const fwdK = clamp(3 + tv3.y * 6, 1.5, 4.5), p = front(fwdK);
        const f = Sp(rnd(.25, .4), 0xffffff, 0, 0, 0, 1, .22, 1, { roughness: 1 }); f.castShadow = false; f.position.copy(p).add(V3(rnd(-.4, .4), .03, rnd(-.4, .4))); addMark(f, 'foam', 45);
        for (const fi of propsOf('fire')) if (fi.m.position.distanceTo(p) < 2.2 && fi.lit) fireOut(fi, 'köpük');
        eachNpc(p, 1.4, n => { if ((n.__fmT || 0) < A.time) { n.__fmT = A.time + 2; bubble(n.holder, '😮', 1); if (Math.random() < .4) { knock(n, tv3, 2, 1.5); bubble(n.holder, '😵', 1.2, 1.4); } } });
      } });
    GLOBAL.push(dt => {   // köpük kaygan: insanlar düşer, sen kayarsın
      let onFoam = false; const P0 = A.pos;
      for (const k of MARKS) { if (k.kind !== 'foam') continue; const q = k.m.position; if (Math.hypot(P0.x - q.x, P0.z - q.z) < .45 && Math.abs(P0.y - q.y) < .4) onFoam = true; if (Math.random() < dt * 2) eachNpc(q, .5, n => { if (Math.hypot(n.vel.x, n.vel.z) > 1 && (n.__slT || 0) < A.time) { n.__slT = A.time + 3; tv.set(n.vel.x, 0, n.vel.z).normalize(); knock(n, tv, 2.5, 1.2); bubble(n.holder, '😵', 1.2, 1.3); } }); }
      const ski = ITEMS.find(o => o.id === 'kizak'); if (!(ski && A.eq === 'kizak')) A.FXS.grip = onFoam ? .1 : 1;
    });

    // 🎨 SPREY BOYA — yere ve duvarlara renkli boya sıkarsın (grafiti); her yeni basışta renk değişir
    const PCOL = [[0xe63946, 'Kırmızı'], [0xff8c1a, 'Turuncu'], [0xffd166, 'Sarı'], [0x3fa34d, 'Yeşil'], [0x2ec4b6, 'Turkuaz'], [0x2f80ed, 'Mavi'], [0x6a4cff, 'Mor'], [0xff5fa2, 'Pembe'], [0xffffff, 'Beyaz'], [0x111111, 'Siyah']];
    def({ id: 'sprey', name: 'Sprey boya', icon: '🎨', desc: 'Basılı tut: yere ve duvarlara boya sıkarsın, grafiti yap! Her yeni basışta renk değişir (10 renk). Süpürge temizler.',
      build() { this.cm = new T.MeshStandardMaterial({ color: PCOL[0][0], metalness: .5, roughness: .3 }); const g = Gp(Cy(.033, .033, .18, this.cm, 0, -.02, 0), Cy(.0335, .0335, .06, WHITE, 0, -.03, 0, 0, 0, 0, MATTE), Cy(.03, .033, .02, STEEL, 0, .078, 0, 0, 0, 0, MET), Cy(.022, .026, .035, this.cm, 0, .104, 0), Bx(.012, .012, .014, WHITE, 0, .122, .014)); const tip = new T.Object3D(); tip.position.set(0, .122, .025); g.add(tip); g.userData.tip = tip; return g; },
      arms(ap) { return this.held ? { R: [-PI / 2 + ap, .06, -.08], k: 16 } : AR.rest; },
      on() { this.ci = this.ci || 0; },
      down() { if (!A.canAct) return; if (A.time - (this.lastUp || -9) > .6 && this.used) { this.ci = ((this.ci || 0) + 1) % PCOL.length; this.cm.color.setHex(PCOL[this.ci][0]); msg('🎨 ' + tr('Renk') + ': ' + tr(PCOL[this.ci][1]), .9); } this.used = true; this.loop = loopSnd('noise', .12, 5200); },
      up() { this.lastUp = A.time; if (this.loop) this.loop.stop(); this.loop = null; }, off() { this.up(); },
      tick(dt) {
        if (!this.held || !A.canAct) { if (this.loop) this.up(); return; }
        const col = PCOL[this.ci || 0][0], tip = worldOf(this.model.userData.tip, tv2); aim(tv3);
        for (let i = 0; i < 2; i++) bit(tip.x, tip.y, tip.z, tv3.x * 6 + rnd(-.5, .5), tv3.y * 6 + rnd(-.5, .5), tv3.z * 6 + rnd(-.5, .5), { c: col, s: .02, g: 1, drag: 2, life: .45, grow: 2 });
        const p = tv.copy(tip); let hit = null, nrm = V3(0, 1, 0);
        for (let s = 0; s < 50 && !hit; s++) { p.addScaledVector(tv3, .15); const gy = A.groundAt(p.x, p.z, p.y + .3); if (p.y <= gy + .01) { p.y = gy + .012; hit = p; break; } const q = tv2.copy(p); if (G.collideObstacles) G.collideObstacles(q, .04); if (q.distanceToSquared(p) > 1e-6) { nrm = q.sub(p).setY(0).normalize(); p.addScaledVector(nrm, .015); hit = p; } }
        if (hit) for (let i = 0; i < 3; i++) { const j = V3(rnd(-.13, .13), rnd(-.13, .13), rnd(-.13, .13)); if (nrm.y > .5) j.y = 0; else j.addScaledVector(nrm, -j.dot(nrm)); paintDot(tv2.copy(hit).add(j), nrm, col, rnd(.5, 1.2)); }
      } });

    // 🚧 TRAFİK DUBASI — önüne sıra halinde duba diker; insanlar etrafından dolaşır, toplar devirir. Uzun bas: topla
    const coneModel = () => Gp(Bx(.32, .03, .32, BLACK, 0, .015, 0, 0, 0, 0, MATTE), Co(.13, .5, ORANGE, 0, .27, 0, 0, 0, 0, GLOSS, 20), Cy(.083, .098, .06, WHITE, 0, .22, 0, 0, 0, 0, GLOSS, 20), Cy(.048, .062, .05, WHITE, 0, .38, 0, 0, 0, 0, GLOSS, 20));
    MK.cone = d => { const p = a2v(d.p), m = coneModel(); m.position.copy(p); m.rotation.y = d.ry; return addProp(m, 'cone', { max: 40, loose: true, obs: { x: p.x, z: p.z, r: .2, h: p.y + .5, top: p.y + .5, stand: false, pass: false }, tick: (c, dt) => { if (c.fall) { c.fall = Math.min(1, c.fall + dt * 4); c.m.rotation.x = c.fall * 1.4; return; } for (const b of BALLS) if (Math.hypot(b.v.x, b.v.z) > 3 && b.m.position.distanceTo(c.m.position) < .4) { c.fall = .01; if (c.obs) c.obs.pass = true; c.m.rotation.order = 'YXZ'; c.m.rotation.y = Math.atan2(b.v.x, b.v.z); knockWood(); } } }); };
    def({ id: 'dubalar', name: 'Trafik dubası', icon: '🚧', desc: 'Bas: önüne duba diker; art arda basınca baktığın yöne sıra halinde dizer. İnsanlar etrafından dolaşır, toplar devirir. Uzun bas: hepsini topla.',
      build() { const g = coneModel(); g.scale.setScalar(.6); g.position.set(0, -.3, .05); return Gp(g); },
      arms() { return AR.low; },
      down() { this.lp = false; },
      up() { if (this.lp || !A.canAct) return; if (A.curArea && A.curArea.box) { msg('🚧 ' + tr('İçeride gerek yok'), 1); return; } fwd(tv3); let p;
        if (this.last && A.time - this.lastT < 6 && this.last.distanceTo(A.pos) < 9) { p = this.last.clone().addScaledVector(this.dir, 1.3); p.y = A.groundAt(p.x, p.z, p.y + 1); } else { p = front(1.6); this.dir = tv3.clone(); }
        netSpawn('cone', { p: v2a(p), ry: r2(Math.random() * TAU) });;
        this.last = p.clone(); this.lastT = A.time; sfx('pop', { gain: .35 }); knockWood(); },
      tick(dt) { if (this.held && !this.lp && this.heldT > .6) { this.lp = true; const L = propsOf('cone'); for (const c of L) removeProp(c); msg('🚧 ' + tr('Dubalar toplandı') + ' (' + L.length + ')', 1.2); sfx('sweep'); } } });

    // 🪧 TABELA — yere diker, üstüne istediğin yazıyı yazarsın
    const signTex = (txt, w = 512, h = 300) => canvasTex(w, h, (x) => { x.fillStyle = '#c89b63'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? 'rgba(90,55,20,.12)' : 'rgba(255,240,200,.08)'; x.fillRect(0, i * h / 5, w, h / 5); } x.strokeStyle = '#6b4423'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); x.fillStyle = '#3a2412'; x.textAlign = 'center'; x.textBaseline = 'middle'; const words = String(txt).split(/\s+/), lines = []; let cur = ''; let fs = 74; x.font = '900 ' + fs + 'px system-ui,sans-serif'; for (const wd of words) { const t2 = cur ? cur + ' ' + wd : wd; if (x.measureText(t2).width > w - 60 && cur) { lines.push(cur); cur = wd; } else cur = t2; } if (cur) lines.push(cur); while (lines.length > 3) { lines[2] = lines[2] + ' ' + lines.pop(); } let mw = 0; for (const l of lines) mw = Math.max(mw, x.measureText(l).width); fs = Math.min(fs, Math.floor(fs * (w - 60) / Math.max(1, mw)), Math.floor((h - 50) / lines.length / 1.15)); x.font = '900 ' + fs + 'px system-ui,sans-serif'; lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.15)); });
    MK.sign = d => { const p = a2v(d.p), txt = String(d.txt || '').slice(0, 80); const fm = texMat(signTex(txt), { roughness: .8 }), board = new T.Mesh(new T.BoxGeometry(1.4, .82, .06), [mat(LWOOD), mat(LWOOD), mat(LWOOD), mat(LWOOD), fm, mat(LWOOD)]); board.position.y = 1.55; board.castShadow = true;
          const g = Gp(Cy(.05, .06, 1.6, DWOOD, 0, .8, -.05, 0, 0, 0, MATTE), board); g.position.copy(p); g.rotation.y = d.ry; return addProp(g, 'sign', { max: 12, obs: { x: p.x, z: p.z, r: .2, h: p.y + 2, top: p.y + 2, stand: false, pass: false } }); };
    def({ id: 'tabela', name: 'Tabela', icon: '🪧', desc: 'Bas: ne yazmak istediğini sorar, yazdığın tabelayı önüne diker (en fazla 12). Elindeki tabelada son yazdığın görünür.',
      build() { this.bm = texMat(signTex('S.F.T', 256, 160), { roughness: .8 }); const board = new T.Mesh(new T.BoxGeometry(.36, .22, .022), [mat(LWOOD), mat(LWOOD), mat(LWOOD), mat(LWOOD), this.bm, mat(LWOOD)]); board.position.set(0, .52, 0); board.castShadow = true; return Gp(Cy(.015, .018, .55, DWOOD, 0, .16, 0, 0, 0, 0, MATTE), board); },
      arms() { return { R: [-.7, .1, -.5], k: 10 }; },
      down() {
        if (!A.canAct) return; if (A.curArea && A.curArea.box) { msg('🪧 ' + tr('İçeride tabela dikilmez'), 1.1); return; }
        const yaw = A.facing, p = front(1.9);
        askText('🪧 ' + tr('Tabelaya ne yazalım?'), this.last || '', txt => {
          this.last = txt; this.bm.map = signTex(txt, 256, 160); this.bm.needsUpdate = true;
          netSpawn('sign', { p: v2a(p), ry: r2(yaw + PI), txt: String(txt).slice(0, 80) });; knockWood(); setTimeout(knockWood, 150); msg('🪧 ' + tr('Tabela dikildi'), 1.1);
        });
      } });

    // 🚩 BAYRAK — diktiğin yer kayıt noktan olur; uzun bas: oraya ışınlan (başka bölgeden bile)
    const flagTex = canvasTex(256, 170, (x, w, h) => { x.fillStyle = '#d62828'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 64px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('S.F.T', w / 2, h / 2 + 4); });
    const clothGeo = (w, h) => { const g = new T.PlaneGeometry(w, h, 12, 6); g.translate(w / 2, 0, 0); g.userData.base = g.attributes.position.array.slice(); return g; };
    function waveCloth(geo, t, amp) { const a = geo.attributes.position, b = geo.userData.base; for (let i = 0; i < a.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; a.setZ(i, Math.sin(x * 6 - t * 7 + y * 2) * amp * x); } a.needsUpdate = true; geo.computeVertexNormals(); }
    function flagWorld() { const geo = clothGeo(1.2, .8), cl = new T.Mesh(geo, texMat(flagTex, { side: T.DoubleSide, roughness: .8 })); cl.position.set(.04, 2.55, 0); cl.castShadow = true; const g = Gp(Cy(.035, .045, 3.0, 0xdfe4ec, 0, 1.5, 0, 0, 0, 0, MET), Sp(.07, GOLD, 0, 3.03, 0, 1, 1, 1, MET), cl); g.userData.cl = cl; return g; }
    function flagSpawn() { const f = SV.flag; for (const o of propsOf('flag')) removeProp(o); if (!f || f.key !== A.curKey) return; netSpawn('flag', { x: r2(f.x), z: r2(f.z), y: r2(f.y || 0) }); }
    MK.flag = d => { const g = flagWorld(); g.position.set(d.x, A.groundAt(d.x, d.z, (d.y || 0) + 2), d.z); return addProp(g, 'flag', { max: 1, obs: { x: d.x, z: d.z, r: .12, h: 99, top: 99, stand: false, pass: false }, tick: (q) => waveCloth(q.m.userData.cl.geometry, A.time, .1) }); };
    ONAREA.push(() => setTimeout(flagSpawn, 400)); setTimeout(flagSpawn, 1500);
    def({ id: 'bayrak', name: 'Bayrak', icon: '🚩', desc: 'Kısa bas: bayrağı önüne dikersin — burası kayıt noktan olur (pusula gösterir, golf topu deliğe girer). Uzun bas: nerede olursan ol bayrağa ışınlan!',
      build() { const geo = clothGeo(.42, .28), cl = new T.Mesh(geo, texMat(flagTex, { side: T.DoubleSide, roughness: .8 })); cl.position.set(.01, .72, 0); const g = Gp(Cy(.009, .009, 1.0, 0xdfe4ec, 0, .36, 0, 0, 0, 0, MET), Sp(.022, GOLD, 0, .87, 0, 1, 1, 1, MET), cl); g.userData.cl = cl; return g; },
      arms() { return { R: [-.75, .1, -.45], k: 10 }; },
      down() { this.lp = false; },
      up() { if (this.lp || !A.canAct) return; if (A.curArea && A.curArea.box) { msg('🚩 ' + tr('İçeride bayrak dikilmez'), 1.1); return; } const p = front(1.4); SV.flag = { key: A.curKey, x: p.x, z: p.z, y: p.y, yaw: A.facing }; save(); flagSpawn(); sfx('ding'); burst(p.x, p.y + 1, p.z, 16, { c: RED, s: .04, geo: 'p', life: 1.2, sp: 2, up: 3, spin: 8 }); msg('🚩 ' + tr('Bayrak dikildi! Uzun bas: buraya ışınlan'), 1.8); },
      tick(dt) { waveCloth(this.model.userData.cl.geometry, A.time * 1.3, .05);
        if (this.held && !this.lp && this.heldT > .6) { this.lp = true; const f = SV.flag; if (!f) { msg('🚩 ' + tr('Önce bayrak dik (kısa bas)'), 1.3); return; } if (f.key === A.curKey && Math.hypot(f.x - A.pos.x, f.z - A.pos.z) < 3) { msg('🚩 ' + tr('Zaten bayrağın yanındasın'), 1); return; } burst(A.pos.x, A.pos.y + 1, A.pos.z, 20, { c: 0xffd166, glow: 1.5, s: .03, g: -1, life: .8 }); sfx('portal'); try { A.teleportTo(f.key, f.x + Math.sin(f.yaw) * -1.2, f.z + Math.cos(f.yaw) * -1.2, f.yaw, '🚩 ' + tr('Bayrağına ışınlandın')); } catch (e) { console.warn(e); } } } });

    /* ======================= 📸 TEKNOLOJİ ======================= */

    // 📸 FOTOĞRAF MAKİNESİ — flaşla fotoğraf çeker; baktığın insanlar poz verir; önizleme + indir
    let polaEl = null;
    def({ id: 'foto', name: 'Fotoğraf makinesi', icon: '📸', desc: 'Bas: baktığın yöndeki insanlar poz verir (✌️), flaş patlar, fotoğraf çekilir. Köşede önizleme çıkar: ⬇️ ile indir.',
      build() { const fl = Bx(.04, .022, .02, WHITE, -.04, .085, .0, 0, 0, 0, { emissive: 0xffffff, emissiveIntensity: 0 }); fl.material = fl.material.clone(); const g = Gp(Bx(.15, .095, .065, BLACK, 0, .03, 0, 0, 0, 0, { roughness: .4 }), Bx(.035, .09, .07, DARK, .065, .03, .0, 0, 0, 0, MATTE), Cy(.034, .038, .07, DARK, 0, .03, .065, PI / 2, 0, 0, MET), Cy(.027, .027, .005, 0x1a3a6a, 0, .03, .102, PI / 2, 0, 0, { metalness: .9, roughness: .05 }), Cy(.008, .008, .006, RED, .05, .081, 0), Cy(.014, .014, .008, STEEL, -.05, .081, -.01, 0, 0, 0, MET), fl); g.userData.fl = fl; return g; },
      arms(ap) { return { R: [-1.75 + ap, .5, -1.95], L: [-1.75 + ap, -.5, -1.95], k: 14 }; },
      down() {
        if (!A.canAct || this.busy) return; this.busy = true; aim(tv3); const P0 = A.pos;
        eachNpc(P0, 18, (n, d, q) => { if (inCone(q, P0, tv3, 18, 24)) { faceMe(n, 3); bubble(n.holder, pick(['✌️', '😁', '😎', '🤩']), 1.6); } });
        setTimeout(() => this.shoot(), 380);
      },
      shoot() {
        this.busy = false; const fl = this.model.userData.fl; fl.material.emissiveIntensity = 4; setTimeout(() => fl.material.emissiveIntensity = 0, 120);
        const L = getLight('foto'); if (L) { L.color.setHex(0xffffff); L.distance = 18; L.intensity = 8; L.position.copy(A.camera.position); setTimeout(() => freeLight('foto'), 120); }
        let url = null; try { A.renderer.render(A.scene, A.camera); url = A.renderer.domElement.toDataURL('image/jpeg', .9); } catch (e) {}
        sfx('shutter'); const fe = document.createElement('div'); fe.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99970;pointer-events:none;opacity:1;transition:opacity .45s'; document.body.appendChild(fe); requestAnimationFrame(() => requestAnimationFrame(() => fe.style.opacity = '0')); setTimeout(() => fe.remove(), 600);
        SV.photos = (SV.photos || 0) + 1; save();
        if (!url) return; if (!polaEl) { polaEl = document.createElement('div'); polaEl.style.cssText = 'position:fixed;left:12px;bottom:110px;z-index:99960;background:#fff;padding:8px 8px 6px;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.45);transform:rotate(-4deg) translateX(-130%);transition:transform .35s;font:700 11px system-ui,sans-serif;color:#333;text-align:center'; polaEl.innerHTML = '<img style="display:block;width:170px;height:auto;border:1px solid #ddd"><div style="margin-top:5px;display:flex;gap:6px;align-items:center;justify-content:space-between"><span></span><span><button data-k="dl" style="border:0;border-radius:6px;background:#2f80ed;color:#fff;font-weight:800;padding:4px 8px">⬇️</button> <button data-k="x" style="border:0;border-radius:6px;background:#ddd;padding:4px 7px">✖</button></span></div>'; polaEl.addEventListener('pointerdown', e => e.stopPropagation()); polaEl.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest && e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === 'dl') { const a = document.createElement('a'); a.href = polaEl.firstChild.src; a.download = 'SFT-foto-' + Date.now() + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); } polaEl.style.transform = 'rotate(-4deg) translateX(-130%)'; }); document.body.appendChild(polaEl); }
        polaEl.firstChild.src = url; const d = new Date(); polaEl.querySelector('span').textContent = 'S.F.T · ' + d.toLocaleDateString('tr-TR') + ' ' + d.toTimeString().slice(0, 5); polaEl.style.transform = 'rotate(-4deg) translateX(0)'; clearTimeout(this.pt); this.pt = setTimeout(() => { if (polaEl) polaEl.style.transform = 'rotate(-4deg) translateX(-130%)'; }, 6000);
      } });

    // 🛸 OYUNCAK DRONE — havalanır, peşinden uçar; bas: drone kamerası (kuş bakışı) aç/kapa; uzun bas: indir
    function droneModel() { const g = Gp(Bx(.13, .035, .13, DARK, 0, 0, 0, 0, 0, 0, GLOSS), Sp(.06, 0xf4f4f4, 0, .02, 0, 1, .45, 1, GLOSS), Sp(.018, BLACK, 0, -.03, .04, 1, 1, 1, GLOSS), Sp(.008, 0x3a7aff, 0, -.03, .058, 1, 1, 1, { emissive: 0x3a7aff, emissiveIntensity: 1 })); g.userData.rot = []; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = Math.cos(a) * .12, z = Math.sin(a) * .12; const arm = Bx(.17, .012, .02, DARK, Math.cos(a) * .06, 0, Math.sin(a) * .06); arm.rotation.y = -a; g.add(arm, Cy(.014, .014, .025, BLACK, x, .015, z)); const r = Gp(Bx(.12, .003, .014, 0x9aa0a8, 0, 0, 0, 0, 0, 0, { transparent: true, opacity: .75 })); r.position.set(x, .03, z); g.add(r); g.userData.rot.push(r); } g.add(Sp(.008, 0x39ff6a, .09, .0, .09, 1, 1, 1, glow(0x39ff6a, 2)), Sp(.008, 0xff2a2a, -.09, .0, -.09, 1, 1, 1, glow(0xff2a2a, 2))); return g; }
    def({ id: 'drone', name: 'Oyuncak drone', icon: '🛸', desc: 'Bas: drone havalanır ve peşinden uçar. Tekrar bas: drone kamerası (kuş bakışı) açılır/kapanır. Uzun bas: drone eline geri iner.',
      build() { const g = droneModel(); g.position.set(0, .04, .1); return Gp(g); },
      arms() { return this.fly ? { R: [-1.2, .2, -.6], k: 10 } : AR.rest; },
      down() { this.lp = false; },
      up() { if (this.lp || !A.canAct) return; if (!this.fly) { this.launch(); return; } this.cam = !this.cam; A.setCam(this.cam ? dt => this.camFn(dt) : null); msg(this.cam ? '🛸 ' + tr('Drone kamerası açık') : '🛸 ' + tr('Normal kamera'), 1); beep(900, 1300, .1, 'sine', .08); },
      launch() { const hp = hand(V3()); this.fly = droneModel(); this.fly.position.copy(hp); A.scene.add(this.fly); this.noHeld = true; this.buzz = loopSnd('sawtooth', .04, 190); msg('🛸 ' + tr('Drone havada! Bas: drone kamerası'), 1.5); this.vel = V3(); },
      land() { if (!this.fly) return; A.scene.remove(this.fly); this.fly = null; this.noHeld = false; if (this.cam) { this.cam = false; A.setCam(null); } if (this.buzz) this.buzz.stop(); this.buzz = null; },
      camFn() { if (!this.fly) return; const D = this.fly.position, P0 = A.pos; A.camera.position.set(D.x, D.y + .1, D.z); A.camera.lookAt(P0.x, P0.y + 1, P0.z); },
      off() { this.land(); },
      tick(dt) {
        if (this.held && !this.lp && this.heldT > .6 && this.fly) { this.lp = true; this.land(); msg('🛸 ' + tr('Drone indi'), 1); return; }
        const D = this.fly; if (!D) return; const P0 = A.pos, t = A.time; fwd(tv3);
        const tgt = tv.set(P0.x - tv3.x * 3.4 + Math.sin(t * .7) * 1.2, P0.y + 4.4 + Math.sin(t * 1.3) * .4, P0.z - tv3.z * 3.4 + Math.cos(t * .7) * 1.2);
        tv2.subVectors(tgt, D.position); this.vel.lerp(tv2.multiplyScalar(2.2), 1 - Math.exp(-3 * dt)); D.position.addScaledVector(this.vel, dt);
        D.rotation.y = lerp(D.rotation.y, A.facing, .05); D.rotation.x = clamp(this.vel.z * .03, -.3, .3); D.rotation.z = clamp(-this.vel.x * .03, -.3, .3);
        for (const r of D.userData.rot) r.rotation.y += dt * 60; if (this.buzz) this.buzz.set(.035 + Math.min(.03, this.vel.length() * .004), 180 + this.vel.length() * 12);
      } });
    ONAREA.push(() => { const it = ITEMS.find(o => o.id === 'drone'); if (it) it.land(); });

    // 🥽 GECE GÖRÜŞ GÖZLÜĞÜ — tak: yeşil gece görüşü; karanlıkta her şey parlak
    let nvEl = null, nvPrev = '';
    def({ id: 'gecegorus', name: 'Gece görüş gözlüğü', icon: '🥽', desc: 'Bas: gözlüğü takarsın — ekran yeşil gece görüşüne geçer, karanlıkta her şeyi görürsün. Tekrar bas: çıkar.',
      build() { return Gp(To(.11, .012, BLACK, 0, 0, -.06, PI / 2, 0, 0, MATTE, PI), Bx(.12, .05, .05, DARK, 0, 0, 0, 0, 0, 0, MET), Cy(.022, .026, .07, DARK, .032, 0, .05, PI / 2, 0, 0, MET), Cy(.022, .026, .07, DARK, -.032, 0, .05, PI / 2, 0, 0, MET), Cy(.02, .02, .004, 0x39ff6a, .032, 0, .087, PI / 2, 0, 0, glow(0x39ff6a, 2)), Cy(.02, .02, .004, 0x39ff6a, -.032, 0, .087, PI / 2, 0, 0, glow(0x39ff6a, 2))); },
      arms() { return this.onNV ? null : AR.chest; },
      down() { this.onNV ? this.nvOff() : this.nvOn(); },
      nvOn() { this.onNV = true; this.noHeld = true; const head = A.playerRig && A.playerRig.head; if (head) { if (!this.wear) { this.wear = this.build(); this.wear.scale.setScalar(1.3); } head.add(this.wear); this.wear.position.set(0, .03, .12); } nvPrev = A.canvas.style.filter || ''; if (!nvEl) { nvEl = document.createElement('div'); nvEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(0,20,0,.92) 100%),repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,rgba(0,0,0,0) 1px 3px)'; document.body.appendChild(nvEl); } nvEl.style.display = 'block'; beep(1800, 2400, .25, 'sine', .07); this.apply(); msg('🥽 ' + tr('Gece görüşü açık'), 1); },
      nvOff() { this.onNV = false; this.noHeld = false; detach(this.wear); A.canvas.style.filter = nvPrev; if (nvEl) nvEl.style.display = 'none'; beep(2200, 900, .2, 'sine', .05); },
      apply() { const n = A.DAY ? A.DAY.N || 0 : 0, br = 1.15 + n * 1.35; A.canvas.style.filter = 'grayscale(1) sepia(1) hue-rotate(58deg) saturate(4.5) brightness(' + br.toFixed(2) + ') contrast(1.15)'; },
      off() { if (this.onNV) this.nvOff(); },
      tick(dt) { if (this.onNV) { this.at = (this.at || 0) - dt; if (this.at <= 0) { this.at = .5; this.apply(); } } } });

    // 🔍 BÜYÜTEÇ — baktığın insanın adını, ruh halini, ne yaptığını gösterir; güneşte basılı tut: yerde duman (ateş yakar)
    let infoEl = null;
    function info(html) { if (!infoEl) { infoEl = document.createElement('div'); infoEl.style.cssText = 'position:fixed;left:50%;top:calc(58px + env(safe-area-inset-top));transform:translateX(-50%);z-index:31;background:rgba(18,26,44,.92);color:#fff;border:1px solid #ffd166;border-radius:14px;padding:9px 14px;font:600 14px/1.45 system-ui,sans-serif;pointer-events:none;max-width:88vw;text-align:center;transition:opacity .25s'; document.body.appendChild(infoEl); } infoEl.innerHTML = html; infoEl.style.opacity = '1'; clearTimeout(info.t); info.t = setTimeout(() => infoEl.style.opacity = '0', 4200); }
    def({ id: 'buyutec', name: 'Büyüteç', icon: '🔍', desc: 'Bas: baktığın insanın adını, ruh halini ve ne yaptığını gösterir (köpek, kedi, ağaç da). Gündüz yere tutup basılı tut: güneşi odaklarsın, duman çıkar, söndürülmüş ateşi yakar!',
      build() { return Gp(Cy(.016, .02, .16, DWOOD, 0, .04, 0, 0, 0, 0, MATTE), Cy(.02, .02, .025, GOLD, 0, .135, 0, 0, 0, 0, MET), To(.07, .011, GOLD, 0, .22, 0, 0, 0, 0, MET), P(new T.CylinderGeometry(.065, .065, .006, 32), mat(0xd8f0ff, { transparent: true, opacity: .35, metalness: .2, roughness: .05 }), 0, .22, 0, PI / 2, 0, 0)); },
      arms(ap) { return { R: [-1.45 + ap, .35, -.95], k: 12 }; },
      down() { this.fired = false; this.ft = 0; },
      up() { if (this.heldT < .6) this.inspect(); this.spot && (this.spot.visible = false); },
      inspect() {
        const P0 = A.pos; aim(tv3); let best = null, bs = .22, kind = '';
        const test = (q, k, o) => { tv.subVectors(q, A.camera.position); const d = tv.length(); if (d > 16) return; const s = 1 - tv.normalize().dot(tv3); if (s < bs * .05 + .012 * (1 + d / 8)) { bs = s; best = o; kind = k; } };
        for (const n of A.npcs) if (n.holder && n.holder.visible !== false) test(tv2.copy(n.holder.position).setY(n.holder.position.y + 1.2), 'npc', n);
        for (const p of A.PETS || []) if (p.holder.visible) test(tv2.copy(p.holder.position).setY(p.holder.position.y + .4), 'pet', p);
        for (const sl of ['tree', 'pine']) for (const h of (G.slotHolders[sl] || [])) if (h.visible !== false && h.parent) test(tv2.copy(h.position).setY(h.position.y + 2), 'tree', h);
        sfx('zoom', { gain: .4 });
        if (!best) { const L = treasures(); let bd = 1e9; for (const t of L) bd = Math.min(bd, Math.hypot(t.x - P0.x, t.z - P0.z)); info('🔍 ' + tr('Toprak, çimen, taş…') + '<br>💰 ' + (bd < 12 ? tr('Yakında bir metal parıltısı var! Dedektörle ara') : tr('Yakında hazine izi yok'))); return; }
        if (kind === 'tree') { info('🌳 ' + tr('Ağaç') + (best.userData.slot === 'pine' ? ' (' + tr('çam') + ')' : '') + '<br>🪓 ' + tr('Baltayla 3 vuruşta kesilir, odun verir')); return; }
        if (kind === 'pet') { info((best.kind === 'dog' ? '🐕 ' + tr('Köpek') : '🐈 ' + tr('Kedi')) + ' · ' + (best.happy > 0 ? '😊 ' + tr('çok mutlu') : best.flee > 0 ? '😾 ' + tr('ürkmüş') : best.follow > 0 ? '🐾 ' + tr('seni takip ediyor') : '😌 ' + tr('keyifli')) + '<br>' + (best.kind === 'dog' ? '🦴 ' + tr('Kemik ya da frizbi atarsan getirir') : '🪈 ' + tr('Flüt çalarsan peşinden gelir'))); return; }
        const n = best, st = n.state, w = WOB.find(o => o.n === n);
        const mood = st === 'down' ? '😵 ' + tr('yere düşmüş, sersem') : st === 'flee' ? '😱 ' + tr('korkmuş, kaçıyor') : w ? '🤢 ' + tr('başı dönüyor') : (n.__wetT || 0) > A.time - 6 ? '💦 ' + tr('ıslak, üşüyor') : n.__warm ? '🔥 ' + tr('ateşte ısınıyor') : st === 'walk' ? '🙂 ' + tr('keyifli, yürüyor') : '😌 ' + tr('sakin, bekliyor');
        const role = n.role ? ' · ' + tr({ police: 'polis', thug: 'serseri', worker: 'işçi', doctor: 'doktor', chef: 'aşçı', student: 'öğrenci' }[n.role] || n.role) : '';
        info('🔍 <b>' + npcName(n) + '</b>' + role + '<br>' + mood + (n.isKid ? '' : '') + '<br><span style="opacity:.75">' + tr('Uzaklık') + ': ' + Math.round(n.holder.position.distanceTo(P0)) + ' m</span>');
        bubble(n.holder, '🔍', 1, 2.3, .4);
      },
      tick(dt) {
        if (!this.held || this.heldT < .6 || !A.canAct) return; const day = !(A.night);
        const p = front(1.6); if (!this.spot) { this.spot = new T.Sprite(new T.SpriteMaterial({ map: emoTex('✦', '#fffbe0'), transparent: true, depthWrite: false })); this.spot.scale.setScalar(.25); A.scene.add(this.spot); }
        if (!day) { if (!this.fired) { this.fired = true; msg('🌙 ' + tr('Gece güneş yok — sabahı bekle'), 1.3); } return; }
        this.spot.visible = true; this.spot.position.set(p.x, p.y + .05, p.z); this.spot.scale.setScalar(.18 + Math.sin(A.time * 30) * .03); this.ft += dt;
        if (this.ft > 1.2 && Math.random() < dt * 10) A.spawnDust(p.x, p.y + .05, p.z, .05, 1.2, 0, 0, 0x8a8a8a);
        if (this.ft > 2 && Math.random() < dt * 6) bit(p.x, p.y + .05, p.z, rnd(-.3, .3), rnd(.5, 1.2), rnd(-.3, .3), { c: 0xff9a2a, glow: 2.5, s: .012, g: 2, life: .5 });
        if (this.ft > 2.2 && !this.fired) { this.fired = true; const f = propsOf('fire').find(q => q.m.position.distanceTo(p) < 1.4); if (f && !f.lit) { fireLight(f); msg('🔍🔥 ' + tr('Güneşle ateşi yaktın!'), 1.6); } else msg('☀️ ' + tr('Güneşi odakladın — sıcak!'), 1.2); }
      },
      off() { if (this.spot) this.spot.visible = false; } });

    /* ======================= 🧸 OYUNCAK & EĞLENCE ======================= */

    // 🦴 KEMİK — at; köpekler koşup getirir ve kuyruk sallar
    const boneModel = () => Gp(Cy(.018, .018, .2, 0xf3ead2, 0, 0, 0, 0, 0, PI / 2, MATTE), Sp(.03, 0xf3ead2, .1, .022, 0), Sp(.03, 0xf3ead2, .1, -.022, 0), Sp(.03, 0xf3ead2, -.1, .022, 0), Sp(.03, 0xf3ead2, -.1, -.022, 0));
    def({ id: 'kemik', name: 'Kemik', icon: '🦴', desc: 'Bas: kemiği fırlat. Köydeki köpekler koşup kapar, ağzında sana getirir ve sevinçle oturur.',
      build() { const g = boneModel(); g.position.set(0, .03, .05); return Gp(g); },
      arms() { return this.act ? throwArm(this.act.t) || AR.rest : AR.rest; },
      down() { if (!A.canAct || this.act || this.out) return; act(this, .45, .14, () => this.throwIt()); },
      throwIt() {
        hand(tv2); aim(tv3); tv3.y = 0; tv3.normalize(); this.out = true; this.noHeld = true; sfx('throw'); const me = this;
        const dog = (A.PETS || []).filter(p => p.kind === 'dog' && p.holder.visible).sort((a, b) => a.holder.position.distanceTo(A.pos) - b.holder.position.distanceTo(A.pos))[0];
        if (!dog || dog.holder.position.distanceTo(A.pos) > 50) msg('🐕 ' + tr('Yakında köpek yok — köyde dene'), 1.5); else { sfx('bark', { at: dog.holder.position }); bubble(dog.holder, '❗', 1, 1); }
        this.pr = launch(boneModel(), tv2, V3(tv3.x * 12, 6, tv3.z * 12), { g: 18, r: .05, life: 40, spin: 10, spinAx: V3(0, 0, 1),
          onGround() { this.rest = true; this.spin = 0; return 'roll'; },
          tick(p, dt) {
            const P0 = A.pos;
            if (!dog || dog.holder.position.distanceTo(P0) > 60) { if (p.t > 3) { me.back(); return true; } return; }
            if (p.carry) { const h = dog.rig && dog.rig.head ? worldOf(dog.rig.head, tv) : tv.copy(dog.holder.position).setY(dog.holder.position.y + .5); p.m.position.copy(h).add(V3(0, -.02, 0)); dog.goto = { x: P0.x, z: P0.z, spd: 6 }; if (dog.rig && dog.rig.tail) dog.rig.tail.rotation.y = Math.sin(A.time * 25) * .6; if (Math.hypot(P0.x - dog.holder.position.x, P0.z - dog.holder.position.z) < 1.7) { dog.goto = null; dog.happy = 3.5; sfx('bark', { at: dog.holder.position }); bubble(dog.holder, '❤️', 1.5, 1); me.back('🐕 ' + tr('Kemiği getirdi!') + ' 🦴'); return true; } return; }
            if (p.rest) { dog.goto = { x: p.m.position.x, z: p.m.position.z, spd: 7 }; if (Math.hypot(dog.holder.position.x - p.m.position.x, dog.holder.position.z - p.m.position.z) < .7) { p.carry = true; p.g = 0; p.v.set(0, 0, 0); } }
            else if (p.t > .3) dog.goto = { x: p.m.position.x, z: p.m.position.z, spd: 7 };
            if (p.t > 35) { dog.goto = null; me.back(); return true; }
          } });
      },
      back(t) { this.out = false; this.noHeld = false; if (t) msg(t, 1.6); },
      off() {} });

    // 🪀 YOYO — bas: aşağı iner-çıkar; basılı tut: dünya turu döner
    const yoyoModel = () => Gp(Cy(.035, .035, .014, 0x7b2ff7, 0, 0, .01, PI / 2, 0, 0, GLOSS), Cy(.035, .035, .014, 0x7b2ff7, 0, 0, -.01, PI / 2, 0, 0, GLOSS), Cy(.008, .008, .024, STEEL, 0, 0, 0, PI / 2, 0, 0, MET), To(.03, .004, 0x39e6ff, 0, 0, .018, 0, 0, 0, glow(0x39e6ff, 1.2)), To(.03, .004, 0x39e6ff, 0, 0, -.018, 0, 0, 0, glow(0x39e6ff, 1.2)));
    def({ id: 'yoyo', name: 'Yoyo', icon: '🪀', desc: 'Bas: yoyo aşağı iner, döner, geri gelir. Basılı tut: "dünya turu" — önünde daire çizer! Gece ışıklı.',
      build() { const g = yoyoModel(); g.position.set(0, -.06, .04); return Gp(g); },
      arms() { return this.st ? { R: [-1.15, .2, -.9], k: 16 } : AR.rest; },
      down() { if (!A.canAct) return; if (!this.yo) { this.yo = yoyoModel(); this.yo.scale.setScalar(1.4); this.line = new T.Line(new T.BufferGeometry().setFromPoints([V3(), V3()]), new T.LineBasicMaterial({ color: 0xffffff })); this.line.frustumCulled = false; } A.scene.add(this.yo, this.line); this.st = 'down'; this.t = 0; this.noHeld = true; hiss(.3, .06, 3000, 2); },
      off() { this.st = null; if (this.yo) A.scene.remove(this.yo, this.line); this.noHeld = false; },
      tick(dt) {
        if (!this.st) return; this.t += dt; const hp = hand(tv2), Y = this.yo; fwd(tv3); let d = 0;
        if (this.held && this.t > .45) { this.st = 'loop'; } else if (this.st === 'loop' && !this.held) { this.st = 'up'; this.t = .65; }
        if (this.st === 'loop') { const a = this.t * 9; Y.position.set(hp.x + tv3.x * (.5 + Math.sin(a) * .85), hp.y - Math.cos(a) * .85, hp.z + tv3.z * (.5 + Math.sin(a) * .85)); if (Math.floor(a / TAU) !== Math.floor((a - dt * 9) / TAU)) hiss(.2, .06, 2200, 2); eachNpc(Y.position, 1, n => { if ((n.__yoT || 0) < A.time) { n.__yoT = A.time + 2; bubble(n.holder, '🤕', 1); wobble(n, .6, .1, 14); } }); }
        else { d = this.t < .35 ? this.t / .35 : this.t < .65 ? 1 : Math.max(0, 1 - (this.t - .65) / .35); Y.position.set(hp.x + tv3.x * .15, hp.y - d * .95, hp.z + tv3.z * .15); if (this.t > 1.0) { this.off(); return; } }
        Y.rotation.z -= dt * 40; Y.lookAt(Y.position.x + tv3.z, Y.position.y, Y.position.z - tv3.x);
        const la = this.line.geometry.attributes.position; la.setXYZ(0, hp.x, hp.y, hp.z); la.setXYZ(1, Y.position.x, Y.position.y, Y.position.z); la.needsUpdate = true;
      } });

    // 🎲 ZAR — iki zar at; yuvarlanıp durunca toplam yazar (çift, düşeş, hep yek…)
    const pipTex = n => canvasTex(64, 64, (x, w) => { x.fillStyle = '#fbfbf7'; x.fillRect(0, 0, w, w); x.strokeStyle = '#ddd'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, w - 4); x.fillStyle = n === 1 ? '#d62828' : '#151515'; const P2 = { 1: [[32, 32]], 2: [[18, 18], [46, 46]], 3: [[16, 16], [32, 32], [48, 48]], 4: [[18, 18], [46, 18], [18, 46], [46, 46]], 5: [[16, 16], [48, 16], [32, 32], [16, 48], [48, 48]], 6: [[18, 15], [46, 15], [18, 32], [46, 32], [18, 49], [46, 49]] }[n]; for (const [a, b] of P2) { x.beginPath(); x.arc(a, b, n === 1 ? 9 : 6, 0, TAU); x.fill(); } });
    const DFACE = [3, 4, 1, 6, 2, 5], DNRM = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1)];
    let DMATS = null; const dieMesh = s => { if (!DMATS) DMATS = DFACE.map(n => texMat(pipTex(n), { roughness: .35 })); const m = new T.Mesh(new T.BoxGeometry(s, s, s), DMATS); m.castShadow = true; return m; };
    def({ id: 'zar', name: 'Zar', icon: '🎲', desc: 'Bas: iki zarı fırlat! Fizikle yuvarlanır, durunca toplamı yazar. Çift, düşeş (6-6), hep yek (1-1)…',
      build() { const a = dieMesh(.045), b = dieMesh(.045); a.position.set(-.025, .03, .06); b.position.set(.03, .035, .05); b.rotation.set(.5, .7, .2); return Gp(a, b); },
      arms() { return this.act ? throwArm(this.act.t) || AR.rest : AR.rest; },
      down() { if (!A.canAct || this.act || this.rolling) return; act(this, .4, .14, () => this.roll()); },
      roll() {
        for (const d of this.dice || []) dropProj(d); this.dice = []; this.rolling = true; this.noHeld = true; hand(tv2); aim(tv3); tv3.y = 0; tv3.normalize(); const me = this;
        for (let i = 0; i < 2; i++) { const m = dieMesh(.12); m.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); const w = V3(rnd(-14, 14), rnd(-14, 14), rnd(-14, 14));
          const d = launch(m, tv2.clone().add(V3(tv3.z * (i - .5) * .15, 0, -tv3.x * (i - .5) * .15)), V3(tv3.x * rnd(6, 8) + rnd(-.6, .6), rnd(3, 4.5), tv3.z * rnd(6, 8) + rnd(-.6, .6)), { g: 20, r: .06, life: 14, w,
            tick(p, dt) { if (p.done) return; tq.setFromEuler(te.set(p.w.x * dt, p.w.y * dt, p.w.z * dt)); p.m.quaternion.premultiply(tq); if (p.rest) { p.w.multiplyScalar(Math.exp(-6 * dt)); if (p.w.length() < 1.2 && Math.hypot(p.v.x, p.v.z) < .25) me.settle(p); } },
            onGround() { if (Math.abs(this.v.y) > 1.6) { this.w.multiplyScalar(.7); knockWood(); } this.rest = true; return 'bounce'; } });
          d.bounce = .35; this.dice.push(d); }
        sfx('throw');
      },
      settle(p) {
        p.done = true; let bi = 0, bv = -9; for (let i = 0; i < 6; i++) { const v = tv.copy(DNRM[i]).applyQuaternion(p.m.quaternion).y; if (v > bv) { bv = v; bi = i; } }
        tq.setFromUnitVectors(tv.copy(DNRM[bi]).applyQuaternion(p.m.quaternion).normalize(), V3(0, 1, 0)); p.m.quaternion.premultiply(tq); p.m.position.y = A.groundAt(p.m.position.x, p.m.position.z, p.m.position.y + .3) + .06; p.val = DFACE[bi]; p.stuck = true;
        if (this.dice.every(d => d.done)) { const [a, b] = this.dice.map(d => d.val), s = a + b, q = this.dice[0].m.position; let t = '🎲 ' + a + ' + ' + b + ' = ' + s;
          if (a === 6 && b === 6) { t = '🎲 ' + tr('DÜŞEŞ!') + ' 🎉 (6-6)'; burst(q.x, q.y + .5, q.z, 40, { c: pick([RED, YEL, BLUE, GREEN]), s: .04, geo: 'p', life: 2, sp: 3, up: 5, spin: 8 }); sfx('goal'); } else if (a === 1 && b === 1) t = '🎲 ' + tr('Hep yek!') + ' (1-1)'; else if (a === b) t += ' · ' + tr('Çift!');
          msg(t, 2.4); worldText(V3(q.x, q.y + .6, q.z), String(s), 2.5, 1, '#ffffff'); this.rolling = false; this.noHeld = false; const ds = this.dice; setTimeout(() => { for (const d of ds) dropProj(d); }, 8000); }
      },
      tick(dt) { tickAct(this, dt); if (this.rolling && this.dice && this.dice.some(d => !PROJ.includes(d))) { this.rolling = false; this.noHeld = false; } } });

    // 🎩 SİHİRBAZ ŞAPKASI — dokun: tavşan, güvercin, çiçek ya da konfeti çıkar
    const bunnyModel = () => { const W = 0xf7f7f7, g = Gp(Sp(.16, W, 0, .16, 0, 1, .85, 1.25, MATTE), Sp(.11, W, 0, .3, .17, 1, 1, 1, MATTE), Sp(.05, W, 0, .2, -.2, 1, 1, 1, MATTE), Sp(.015, BLACK, .05, .33, .26), Sp(.015, BLACK, -.05, .33, .26), Sp(.013, PINK, 0, .3, .28)); for (const s of [1, -1]) { const e = Gp(Sp(.035, W, 0, .12, 0, 1, 3.4, .55, MATTE), Sp(.02, PINK, 0, .12, .012, 1, 3, .3, MATTE)); e.position.set(s * .045, .37, .14); e.rotation.set(-.25, 0, s * .2); g.add(e); } return g; };
    const doveModel = () => { const g = Gp(Sp(.06, WHITE, 0, 0, 0, 1, .8, 1.6, MATTE), Sp(.04, WHITE, 0, .04, .09), Co(.01, .03, ORANGE, 0, .04, .13, PI / 2, 0, 0)); const L = Gp(Bx(.18, .006, .07, WHITE, .09, 0, 0)), R = Gp(Bx(.18, .006, .07, WHITE, -.09, 0, 0)); g.add(L, R); g.userData.w = [L, R]; return g; };
    def({ id: 'sapka', name: 'Sihirbaz şapkası', icon: '🎩', desc: 'Bas: abrakadabra! Şapkadan tavşan (etrafta zıplar), güvercinler, çiçek buketi ya da konfeti çıkar. İzleyenler alkışlar.',
      build() { const g = Gp(Cy(.075, .075, .16, BLACK, 0, -.06, 0, 0, 0, 0, { roughness: .5 }), Cy(.12, .12, .008, BLACK, 0, .022, 0, 0, 0, 0, { roughness: .5 }), Cy(.076, .076, .028, RED, 0, .0, 0, 0, 0, 0, GLOSS), Cy(.068, .068, .003, 0x080808, 0, .027, 0, 0, 0, 0, MATTE)); g.position.set(0, .02, .1); const tip = new T.Object3D(); tip.position.set(0, .05, .1); const o = Gp(g); o.add(tip); o.userData.tip = tip; return o; },
      arms() { return this.act ? (this.act.t < .4 ? { R: [-1.2, .35, -1.4], k: 18 } : { R: [-1.7, .35, -1.2], k: 24 }) : AR.chest; },
      down() { if (!A.canAct || this.act) return; sfx('magic'); act(this, .8, .45, () => this.magic()); },
      magic() {
        const tp = worldOf(this.model.userData.tip, V3()); burst(tp.x, tp.y, tp.z, 24, { c: pick([GOLD, 0xffffff, 0xff7fbf]), glow: 2, s: .025, g: -.5, life: .9, sp: 1.5, up: 2 });
        eachNpc(A.pos, 11, n => { faceMe(n, 2.5); bubble(n.holder, pick(['👏', '😲', '🤩']), 1.6); });
        const r = Math.random(), P0 = A.pos; fwd(tv3);
        if (r < .45) { if (propsOf('bunny').length >= 5) removeProp(propsOf('bunny')[0]); const b = bunnyModel(); b.position.copy(tp); const home = front(2.2);
          addProp(b, 'bunny', { max: 6, life: 75, ph: 0, tgt: home.clone(), from: tp.clone(), hopT: 0, spawn: true, onRemove: q => burst(q.m.position.x, q.m.position.y + .2, q.m.position.z, 18, { c: 0xffffff, glow: 1, s: .03, g: -.3, life: .8, sp: 1, up: 1 }),
            tick(q, dt) { const m = q.m; q.hopT += dt; if (q.spawn) { const k = Math.min(1, q.hopT / .7); m.position.lerpVectors(q.from, q.tgt, k); m.position.y += Math.sin(k * PI) * 1.2; if (k >= 1) { q.spawn = false; q.hopT = 0; } return; }
              if (q.hopT > .55) { q.hopT = 0; if (Math.random() < .35 || m.position.distanceTo(q.tgt) < .3) { const a = Math.random() * TAU; q.tgt.set(home.x + Math.cos(a) * rnd(1, 5), 0, home.z + Math.sin(a) * rnd(1, 5)); } q.from = m.position.clone(); }
              tv.subVectors(q.tgt, m.position).setY(0); const d = tv.length(); if (d > .05) { m.position.addScaledVector(tv.normalize(), Math.min(d, dt * 2.4)); m.rotation.y = Math.atan2(tv.x, tv.z); } const gy = A.groundAt(m.position.x, m.position.z, m.position.y + 1); m.position.y = gy + Math.sin(Math.min(1, q.hopT / .45) * PI) * .28; } });
          msg('🐇 ' + tr('Şapkadan tavşan çıktı!'), 1.6); }
        else if (r < .75) { for (let i = 0; i < 3; i++) { const d = doveModel(); d.position.copy(tp); A.scene.add(d); const a0 = i * 2.1, t0 = { t: 0 }; GLOBAL.push(function g6(dt) { t0.t += dt; const t = t0.t; d.position.set(tp.x + Math.cos(a0 + t * 2) * (.5 + t * 1.2), tp.y + t * 2.6, tp.z + Math.sin(a0 + t * 2) * (.5 + t * 1.2)); d.rotation.y = -(a0 + t * 2); const f = Math.sin(t * 22) * .8; d.userData.w[0].rotation.z = f; d.userData.w[1].rotation.z = -f; if (t > 4.5) { A.scene.remove(d); GLOBAL.splice(GLOBAL.indexOf(g6), 1); } }); } sfx('birds'); msg('🕊️ ' + tr('Güvercinler uçtu!'), 1.4); }
        else if (r < .9) { for (let i = 0; i < 3; i++) { const p = front(1.3 + i * .25); p.x += (i - 1) * .6 * tv3.z; p.z -= (i - 1) * .6 * tv3.x; plantNet(p, null, null, .95); } msg('💐 ' + tr('Şapkadan çiçekler!'), 1.4); }
        else { burst(tp.x, tp.y + .1, tp.z, 60, { c: pick([RED, YEL, BLUE, GREEN, PINK, 0xff8c1a]), s: .035, geo: 'p', life: 2.2, sp: 3, up: 5, spin: 9 }); worldText(V3(tp.x, tp.y + .7, tp.z), 'TADA!', 1.4, 1, '#ffd166'); sfx('pop'); }
      },
      tick(dt) { tickAct(this, dt); } });

    // ⛄ KARTOPU — kısa bas: at (vurduğun üşür 🥶); basılı tut: önüne kardan adam yaparsın
    const snowmanModel = () => { const S = 0xfbfdff, g = Gp(Sp(.42, S, 0, .38, 0, 1, 1, 1, { roughness: 1 }), Sp(.3, S, 0, .98, 0, 1, 1, 1, { roughness: 1 }), Sp(.21, S, 0, 1.42, 0, 1, 1, 1, { roughness: 1 }), Sp(.025, BLACK, .07, 1.48, .18), Sp(.025, BLACK, -.07, 1.48, .18), Co(.03, .2, ORANGE, 0, 1.42, .3, PI / 2, 0, 0), Sp(.025, BLACK, 0, 1.08, .29), Sp(.025, BLACK, 0, .95, .3), Sp(.025, BLACK, 0, .8, .28), To(.2, .045, RED, 0, 1.24, 0, PI / 2, 0, 0, MATTE), Bx(.07, .26, .02, RED, .1, 1.12, .17, 0, 0, .2, MATTE), Cy(.15, .15, .2, BLACK, 0, 1.68, 0), Cy(.22, .22, .02, BLACK, 0, 1.58, 0)); for (const s of [1, -1]) { const a = Cy(.012, .015, .55, DWOOD, s * .45, 1.08, 0, 0, 0, s * -1.0, MATTE); g.add(a); } return g; };
    MK.snowman = d => { const p = a2v(d.p), m = snowmanModel(); m.position.copy(p); m.rotation.y = d.ry; m.scale.setScalar(.01); const parts = m.children; for (const c of parts) c.visible = false; return addProp(m, 'snowman', { max: 6, t2: 0, obs: { x: p.x, z: p.z, r: .45, h: p.y + 1.8, top: p.y + 1.8, stand: false, pass: false }, tick: (q, d2) => { if (q.t2 > 1.6) return; q.t2 += d2; const k = Math.min(1, q.t2 / 1.4); q.m.scale.setScalar(k < .01 ? .01 : 1); const n = Math.floor(k * parts.length); for (let i = 0; i < parts.length; i++) parts[i].visible = i <= n; if (q.t2 > 1.4 && !q.done) { q.done = true; sfx('pop'); burst(p.x, p.y + 1.4, p.z, 16, { c: 0xffffff, glow: .5, s: .03, life: .8 }); } } }); };
    def({ id: 'kartopu', name: 'Kartopu', icon: '⛄', desc: 'Kısa bas: kartopu at — vurduğun kişi üşür, titrer 🥶. Basılı tut: önüne kocaman bir kardan adam yaparsın (havuç burunlu, atkılı)!',
      build() { return Gp(Sp(.065, 0xf8fbff, 0, .03, .07, 1, 1, 1, { roughness: .95 }), Sp(.02, 0xeef4fa, .04, .06, .1), Sp(.018, 0xeef4fa, -.03, .07, .06)); },
      arms() { return this.act ? throwArm(this.act.t) || AR.rest : this.build2 ? { R: [-.3, .4, -.5], L: [-.3, -.4, -.5], k: 10 } : AR.rest; },
      down() { this.lp = false; },
      up() { if (this.lp || !A.canAct || this.act) return; act(this, .4, .14, () => { hand(tv2); aim(tv3); sfx('throw');
        launch(Sp(.07, 0xffffff, 0, 0, 0, 1, 1, 1, { roughness: 1 }), tv2, tv3.clone().multiplyScalar(17).add(V3(0, 2.5, 0)), { g: 16, r: .07, life: 6, net: 'snow',
          onNpc(n) { const q = n.holder.position; burst(q.x, q.y + 1.3, q.z, 20, { c: 0xffffff, s: .04, life: .8, sp: 2, up: 2 }); bubble(n.holder, '🥶', 1.6); wobble(n, 1.6, .12, 22); flee(n, 2); sfx('squash', { at: q, gain: .5 }); return true; },
          onGround(p, gy) { const q = p.m.position; burst(q.x, gy + .05, q.z, 14, { c: 0xffffff, s: .035, life: .7, sp: 1.5, up: 1.5 }); const s = P(new T.CircleGeometry(.22, 14), mat(0xffffff, { roughness: 1 }), 0, 0, 0, -PI / 2); s.position.set(q.x, gy + .02, q.z); addMark(s, 'snow', 25); return 'end'; } }); }); },
      tick(dt) { tickAct(this, dt);
        if (this.held && !this.lp && this.heldT > .7) { this.lp = true; if (A.curArea && A.curArea.box) { msg('⛄ ' + tr('İçeride kardan adam olmaz'), 1.1); return; } this.build2 = true; const p = front(2.0); netSpawn('snowman', { p: v2a(p), ry: r2(A.facing + PI) });;
          for (let i = 0; i < 16; i++) A.spawnDust(p.x, p.y, p.z, .6, 1, 0, 0, 0xffffff); sfx('sweep'); msg('⛄ ' + tr('Kardan adam!'), 1.4); setTimeout(() => this.build2 = false, 1400); } } });

    // 💧 SU BALONU — kavisle at: şıpırtı! Islananlar silkelenir, ateşi söndürür, bitkileri sular
    const wbModel = () => Gp(Sp(.07, 0x4fc3f7, 0, .08, 0, 1, 1.18, 1, { transparent: true, opacity: .82, roughness: .15, metalness: .05 }), Co(.012, .02, 0x3aa0d0, 0, .0, 0, PI, 0, 0), Sp(.015, 0xffffff, .03, .12, .04, 1, 1, 1, { emissive: 0xffffff, emissiveIntensity: .6 }));
    function splash(p) { burst(p.x, p.y + .1, p.z, 40, { c: pick([0x7fd6ff, 0x4fc3f7, 0xbfeaff]), s: .035, life: .8, sp: 4, up: 4 }); ring(p, 0x7fd6ff, 4); sfx('splash'); const w = P(new T.CircleGeometry(.9, 20), mat(0x223344, { transparent: true, opacity: .35, roughness: .2 }), 0, 0, 0, -PI / 2); w.position.set(p.x, p.y + .02, p.z); addMark(w, 'wet', 15);
      eachNpc(p, 2.4, n => { n.__wetT = A.time; bubble(n.holder, '💦', 1.5); wobble(n, 1.2, .2, 18); flee(n, 2); });
      for (const f of propsOf('fire')) if (f.m.position.distanceTo(p) < 2.6) fireOut(f, 'su'); for (const pp of propsOf('plant')) if (pp.m.position.distanceTo(p) < 2.6) pp.water = 6; }
    def({ id: 'subalonu', name: 'Su balonu', icon: '💧', desc: 'Bas: kavisle fırlat — ŞIPIRTI! Islananlar silkelenip kaçar, kamp ateşi söner, bitkiler sulanır.',
      build() { const g = wbModel(); g.position.set(0, .0, .06); const o = Gp(g); o.userData.b = g; return o; },
      arms() { return this.act ? throwArm(this.act.t) || AR.rest : AR.rest; },
      down() { if (!A.canAct || this.act) return; act(this, .4, .14, () => { hand(tv2); aim(tv3); sfx('throw'); launch(wbModel(), tv2, tv3.clone().multiplyScalar(13).add(V3(0, 4, 0)), { net: 'wb', g: 20, r: .08, life: 6, spin: 6, onNpc(n) { splash(n.holder.position.clone().setY(n.holder.position.y + .2)); return true; }, onGround(p, gy) { splash(V3(p.m.position.x, gy, p.m.position.z)); return 'end'; } }); this.noHeld = true; setTimeout(() => this.noHeld = false, 900); }); },
      tick(dt) { tickAct(this, dt); const b = this.model.userData.b, t = A.time; b.scale.set(1 + Math.sin(t * 9) * .04, 1 - Math.sin(t * 9) * .04, 1 + Math.cos(t * 9) * .04); } });

    // 🪩 DİSKO TOPU — kurarsın: dönen ayna topu, renkli ışıklar, müzik; çevredeki herkes dans eder
    const discoTex = canvasTex(256, 128, (x, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 16; j++) { const v = 150 + Math.random() * 105 | 0; x.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 10) + ')'; x.fillRect(i * 8, j * 8, 7, 7); } });
    const discoBall = r => P(new T.SphereGeometry(r, 24, 16), texMat(discoTex, { metalness: .55, roughness: .2, emissive: 0xffffff, emissiveMap: discoTex, emissiveIntensity: .35 }));
    MK.disco = d => {
        const p = a2v(d.p), g = new T.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, l = Cy(.02, .02, 1.6, BLACK, Math.cos(a) * .35, .75, Math.sin(a) * .35); l.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); g.add(l); } g.add(Cy(.025, .025, 1.8, BLACK, 0, 2.2, 0));
        const ball = discoBall(.35); ball.position.y = 3.15; g.add(ball); const beams = new T.Group(); beams.position.y = 3.15; const BC = [0xff2a6d, 0x05d9e8, 0xfff700, 0x8a2be2, 0x39ff14, 0xff8c1a];
        for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.ConeGeometry(.6, 6, 12, 1, true), new T.MeshBasicMaterial({ color: BC[i], transparent: true, opacity: .12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); b.geometry.translate(0, -3, 0); b.rotation.set(rnd(.5, 1.1), i / 6 * TAU, 0, 'YXZ'); beams.add(b); } g.add(beams);
        const dots = new T.Group(); for (let i = 0; i < 18; i++) { const c = P(new T.CircleGeometry(.25, 12), new T.MeshBasicMaterial({ color: BC[i % 6], transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false }), 0, 0, 0, -PI / 2); c.userData.a = i / 18 * TAU; c.userData.r = rnd(2, 6); dots.add(c); } g.add(dots);
        g.position.copy(p);
                return addProp(g, 'disco', { max: 1, life: 180, beat: 0, bi: 0, obs: { x: p.x, z: p.z, r: .45, h: p.y + 3.5, top: p.y + 3.5, stand: false, pass: false }, onRemove: q => { freeLight(q); freeLight(q.l2); },
          tick(q, dt) { const P1 = A.pos, near = P1.distanceTo(p) < 32; ball.rotation.y += dt * 1.2; beams.rotation.y += dt * .9; dots.rotation.y -= dt * .6;
            for (const c of dots.children) { c.position.set(Math.cos(c.userData.a + q.t * .5) * c.userData.r, .03 - 3.15 + .0, Math.sin(c.userData.a + q.t * .5) * c.userData.r); c.position.y = .03; }
            const L = getLight(q), L2 = getLight(q.l2 = q.l2 || {}); const h = (q.t * .25) % 1; if (L) { L.color.setHSL(h, 1, .55); L.intensity = 2.5; L.distance = 14; L.position.set(p.x + Math.cos(q.t * 2) * 2, p.y + 2.8, p.z + Math.sin(q.t * 2) * 2); } if (L2) { L2.color.setHSL((h + .5) % 1, 1, .55); L2.intensity = 2.5; L2.distance = 14; L2.position.set(p.x - Math.cos(q.t * 2) * 2, p.y + 2.8, p.z - Math.sin(q.t * 2) * 2); }
            q.beat -= dt; if (q.beat <= 0 && near) { q.beat = .5; q.bi++; const g2 = clamp(1 - P1.distanceTo(p) / 32, 0, 1); beep(130, 45, .3, 'sine', .45 * g2); if (q.bi % 2) hiss(.06, .12 * g2, 8000, .7, 'highpass'); const bass = [41, 41, 44, 46][Math.floor(q.bi / 4) % 4]; if (q.bi % 4 === 2) beep(NOTE(bass), NOTE(bass), .4, 'sawtooth', .05 * g2); danceNear(p, 16, .5, ['🕺', '💃', '🥳', '🎶']); } } });
    };
    def({ id: 'diskotopu', name: 'Disko topu', icon: '🪩', desc: 'Bas: önüne disko kurar — dönen ayna topu, renkli ışıklar, ritim. Çevredeki herkes dans eder! Yanındayken bas: partiyi bitir.',
      build() { return Gp(discoBall(.1), To(.015, .004, STEEL, 0, .11, 0, 0, 0, 0, MET), Cy(.003, .003, .06, STEEL, 0, .14, 0)); },
      arms() { return AR.chest; },
      down() {
        if (!A.canAct) return; const P0 = A.pos, d0 = propsOf('disco')[0];
        if (d0 && d0.m.position.distanceTo(P0) < 15) { removeProp(d0); msg('🪩 ' + tr('Parti bitti'), 1.2); return; } if (d0) removeProp(d0);
        netSpawn('disco', { p: v2a(front(3)) });;
        sfx('ui'); msg('🪩 ' + tr('PARTİ BAŞLADI!'), 1.6);
      } });

    /* ======================= 🦾 KOL FIRLATICI ======================= */
    // İki bilek fırlatıcısı: sarı sol el, mavi sağ el (özgün tasarım). Sol tık sol eli, sağ tık sağ eli fırlatır.
    // Takınca kamera yakınlaşarak 1. şahısa geçer. R (telefonda MOD) ile 3 mod:
    //  ✋ EL: tuttuğun yere yapışır — basılı tuttukça sallanırsın (yukarıdaki yer) ya da oraya çekilirsin (alçaktaki yer); insanı / topu kendine çeker
    //  👊 YUMRUK: bas-bırak yumruk fırlar · uzun basılı tut: yumruk titrer, alev alır, çok uzağa çok güçlü gider
    //  🔫 SİLAH: her elde bir tabanca · bas: tek atış · basılı: taramalı
    // İnsanlara zarar yok: vurulan devrilir / uçar, sonra kalkar.
    const KCOL = { L: 0xffc531, R: 0x2f7bff }, KRANGE = 3000, KOUT = 95, KBACK = 125;   // menzil: sonsuz (uzaktaysa el daha hızlı uçar)
    const KMODES = [['el', 'EL MODU', 'tutun ve sallan · insanı ve topu kendine çek'], ['yumruk', 'YUMRUK MODU', 'bas: yumruk · uzun bas: alevli · daha uzun: 💜 mor (yıkar)'], ['silah', 'SİLAH MODU', 'bas: tek atış · basılı tut: taramalı'],
      ['tut', 'TUTMA MODU', 'bas: uzaktakini kap, getir · tekrar bas: fırlat'], ['alkis', 'ALKIŞ MODU', 'bas: iki el oraya uçup çarpışır · basılı tut: daha büyük şok dalgası'], ['pervane', 'PERVANE MODU', 'sol basılı: yüksel · sağ basılı: baktığın yöne uç']];
    const KICON = { el: '✋', yumruk: '👊', silah: '🔫', tut: '🤏', alkis: '👏', pervane: '🚁' };
    function kHand(col, side) {   // +Z parmak yönü, avuç aşağı (−Y)
      const gm = new T.MeshStandardMaterial({ color: col, roughness: .38, metalness: .05, emissive: 0xff5a00, emissiveIntensity: 0 });
      const g = new T.Group(); g.add(P(new T.SphereGeometry(.07, 18, 12), gm, 0, 0, 0), Cy(.05, .056, .06, gm, 0, 0, -.075, PI / 2, 0, 0));
      g.children[0].scale.set(1, .42, 1); g.add(To(.054, .008, 0xffffff, 0, 0, -.1, 0, 0, 0, MATTE));
      const fingers = [];
      for (let i = 0; i < 4; i++) { const a = new T.Group(), b = new T.Group(); a.position.set(-.048 + i * .032, 0, .055); a.add(P(new T.CylinderGeometry(.015, .015, .052, 10), gm, 0, 0, .026, PI / 2)); b.position.z = .052; b.add(P(new T.CylinderGeometry(.014, .013, .04, 10), gm, 0, 0, .02, PI / 2), P(new T.SphereGeometry(.0145, 10, 8), gm, 0, 0, .04)); a.add(b); a.rotation.y = (i - 1.5) * -.06; a.scale.setScalar(i === 0 || i === 3 ? .9 : 1); g.add(a); fingers.push({ a, b }); }
      const ta = new T.Group(), tb = new T.Group(); ta.position.set(side * -.062, -.01, 0); ta.rotation.y = side * -.75; ta.add(P(new T.CylinderGeometry(.017, .016, .045, 10), gm, 0, 0, .022, PI / 2)); tb.position.z = .045; tb.add(P(new T.CylinderGeometry(.015, .014, .035, 10), gm, 0, 0, .017, PI / 2), P(new T.SphereGeometry(.015, 10, 8), gm, 0, 0, .035)); ta.add(tb); g.add(ta);
      // tabanca (silah modunda elde)
      const gun = Gp(Bx(.04, .055, .17, DARK, 0, .045, .07, 0, 0, 0, { roughness: .35, metalness: .4 }), Bx(.042, .012, .12, col, 0, .075, .06, 0, 0, 0, GLOSS), Cy(.017, .017, .09, 0x3a3f47, 0, .05, .19, PI / 2, 0, 0, MET), To(.018, .005, col, 0, .05, .235, 0, 0, 0, glow(col, 1.6)), Bx(.034, .075, .045, DARK, 0, .0, -.0, -.35, 0, 0, MATTE), Bx(.006, .03, .03, STEEL, 0, .0, .045, 0, 0, 0, MET));
      const tip = new T.Object3D(); tip.position.set(0, .05, .245); gun.add(tip); gun.visible = false; g.add(gun);
      return { g, gm, fingers, ta, tb, gun, tip, k: -1 };
    }
    function kCurl(h, k) { if (Math.abs(h.k - k) < .001) return; h.k = k; for (const f of h.fingers) { f.a.rotation.x = k * 1.35; f.b.rotation.x = k * 1.55; } h.ta.rotation.x = k * .9; h.tb.rotation.x = k * 1.1; }
    function kUnit(col, side) {   // bilek fırlatıcısı (+Z ileri): gövde, renkli halkalar, kablo makarası, namlu
      const u = Gp(Cy(.058, .064, .27, DARK, 0, 0, -.05, PI / 2, 0, 0, { roughness: .4, metalness: .5 }), To(.062, .009, col, 0, 0, -.15, 0, 0, 0, GLOSS), To(.062, .009, col, 0, 0, .045, 0, 0, 0, GLOSS),
        Cy(.042, .042, .034, STEEL, side * .07, .0, -.06, 0, 0, PI / 2, MET), Cy(.018, .018, .036, col, side * .07, .0, -.06, 0, 0, PI / 2, GLOSS), Sp(.011, col, 0, .062, -.02, 1, 1, 1, glow(col, 2)),
        Cy(.064, .054, .035, STEEL, 0, 0, .1, PI / 2, 0, 0, MET), Bx(.03, .02, .12, 0x3a3f47, 0, -.06, -.05, 0, 0, 0, MET));
      const muz = new T.Object3D(); muz.position.set(0, 0, .11); u.add(muz); u.userData.muz = muz;
      const h = kHand(col, side); h.g.position.set(0, 0, .19); u.add(h.g); u.userData.h = h;
      return u;
    }
    const kCable = () => { const m = new T.Mesh(new T.CylinderGeometry(.011, .011, 1, 6).translate(0, .5, 0), mat(0x2a2d33, { roughness: .5, metalness: .3 })); m.frustumCulled = false; m.visible = false; m.castShadow = false; return m; };
    const kSet = (m, a, b) => { tv.subVectors(b, a); const L = tv.length(); if (L < .02) { m.visible = false; return; } m.visible = true; m.position.copy(a); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), tv.multiplyScalar(1 / L)); };
    const kTracer = () => { const m = new T.Mesh(new T.CylinderGeometry(.012, .012, 1, 5).translate(0, .5, 0), new T.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; m.visible = false; return m; };
    function kRayNpc(o, d, maxT) {   // ışının önündeki ilk insan
      let best = null, bt = maxT;
      for (const n of A.npcs) { if (!human(n)) continue; const q = n.holder.position; tv.set(q.x - o.x, q.y + 1 - o.y, q.z - o.z); const t = tv.dot(d); if (t < .5 || t > bt) continue; const cx = o.x + d.x * t, cy = o.y + d.y * t, cz = o.z + d.z * t; if (Math.hypot(cx - q.x, cz - q.z) < .55 && cy > q.y - .1 && cy < q.y + 2) { bt = t; best = n; } }
      return best ? { n: best, t: bt } : null;
    }
    function kRayBall(o, d, maxT) { let best = null, bt = maxT; for (const b of BALLS) { tv.subVectors(b.m.position, o); const t = tv.dot(d); if (t < .5 || t > bt) continue; tv2.copy(o).addScaledVector(d, t); if (tv2.distanceTo(b.m.position) < Math.max(.45, b.r * 2.5)) { bt = t; best = b; } } return best ? { b: best, t: bt } : null; }
    let kHud = null;
    function kHudMake(it) {
      if (kHud) return kHud; const d = document.createElement('div'); d.id = 'kolHud'; d.innerHTML = '<div class="kx"></div><div class="km"></div><div class="kb"><button data-k="R">SAĞ</button><button data-k="L">SOL</button><button data-k="M">MOD</button><button data-k="H">HÜC</button><button data-k="Q">TAKLA</button><button data-k="F">CANAVAR</button></div>';
      const st = document.createElement('style'); st.textContent = '#kolHud{position:fixed;inset:0;pointer-events:none;z-index:6}#kolHud .kx{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border:2px solid rgba(255,255,255,.85);border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.35);transition:border-color .12s,transform .12s}#kolHud .kx.on{border-color:#ffc531;transform:scale(1.35)}#kolHud .kx.fire{border-color:#ff6a00;transform:scale(1.6)}#kolHud .km{position:absolute;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translateX(-50%);font:800 12px system-ui,sans-serif;letter-spacing:.06em;color:#fff;background:rgba(15,20,30,.62);border-radius:999px;padding:4px 12px;white-space:nowrap}#kolHud .kb{position:absolute;right:calc(10px + env(safe-area-inset-right));top:22%;display:none;grid-template-columns:repeat(2,54px);gap:8px;pointer-events:auto}#kolHud.t .kb{display:grid}#kolHud .kb button[data-k="Q"]{border-color:#7dff8a}#kolHud .kb button[data-k="F"]{border-color:#c77dff;font-size:9px}#kolHud .kb button{width:54px;height:54px;border-radius:50%;border:2px solid #fff;background:rgba(15,20,30,.55);color:#fff;font:800 12px system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none}#kolHud .kb button[data-k="R"]{border-color:#2f7bff}#kolHud .kb button[data-k="L"]{border-color:#ffc531}#kolHud .kb button.on{background:rgba(255,255,255,.35)}';
      document.head.appendChild(st); document.body.appendChild(d);
      for (const b of d.querySelectorAll('button')) {
        const k = b.dataset.k, dn = e => { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); const I = kHud.it; if (!I) return; if (k === 'M') I.mode(); else if (k === 'H') I.toggleHucum(); else if (k === 'Q') { FLIP.held = true; flipDo(I); } else if (k === 'F') I.beast(); else I.press(k === 'R' ? 1 : -1, true); }, upf = e => { e.preventDefault(); e.stopPropagation(); b.classList.remove('on'); const I = kHud.it; if (k === 'Q') FLIP.held = false; if (!I || k === 'M' || k === 'H' || k === 'Q' || k === 'F') return; I.press(k === 'R' ? 1 : -1, false); };
        b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', upf); b.addEventListener('pointercancel', upf); b.addEventListener('contextmenu', e => e.preventDefault());
        for (const ev of ['mousedown', 'touchstart', 'click']) b.addEventListener(ev, e => e.stopPropagation(), { passive: true });
      }
      kHud = { d, x: d.querySelector('.kx'), m: d.querySelector('.km'), it: null }; return kHud;
    }
    /* ---------- 🤸 Q: yan takla + ileri atılış (Kol Fırlatıcı, Manevra Teçhizatı) — basılı tut: art arda; 3 hak, yavaşça dolar (gaz gibi sonsuz değil) ---------- */
    const FLIP = { n: 3, max: 3, reg: 0, cd: 0, t: -1, dir: 1, held: false, roll: 0, posed: false, warnT: 0 };
    addEventListener('keyup', e => { if (e.code === 'KeyQ') FLIP.held = false; });
    function flipDo(it) {
      if (!A.canAct || FLIP.cd > 0) return false;
      if (FLIP.n < 1) { if (FLIP.warnT < A.time) { FLIP.warnT = A.time + 1.2; msg('🤸 ' + tr('Takla hakkın doluyor…'), .8); beep(220, 160, .08, 'square', .04); } return false; }
      FLIP.n--; FLIP.reg = 0; FLIP.cd = .42; FLIP.t = 0; FLIP.dir = -FLIP.dir;
      const d = aim(V3()), h = V3(d.x, 0, d.z); if (h.lengthSq() < 1e-4) fwd(h); h.normalize();
      A.vel.x = A.vel.x * .25 + h.x * 26; A.vel.z = A.vel.z * .25 + h.z * 26; A.vy = Math.max(A.vy * .5, 4.5 + Math.max(0, d.y) * 12); A.onGround = false; try { A.web.W.fling = true; } catch (e) {}
      sfx('whoosh', { gain: .7 }); hiss(.3, .25, 2200, 1.2); const p = A.pos; for (let i = 0; i < 10; i++) bit(p.x, p.y + .9, p.z, rnd(-2, 2) - h.x * 4, rnd(-1, 2), rnd(-2, 2) - h.z * 4, { c: 0xffffff, s: .06, g: 0, drag: 3, life: .4, grow: 2 });
      return true;
    }
    function flipTick(dt, it) {
      if (FLIP.n < FLIP.max) { FLIP.reg += dt; if (FLIP.reg >= 1.2) { FLIP.reg = 0; FLIP.n++; } }
      FLIP.cd -= dt; if (FLIP.held && it) flipDo(it);
      if (FLIP.t >= 0) { FLIP.t += dt; const k = Math.min(1, FLIP.t / .5), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; FLIP.roll = FLIP.dir * TAU * e; if (k >= 1) { FLIP.t = -1; FLIP.roll = 0; } }
    }
    const FLV = V3();
    function flipPost() {   // kamera ve gövde bir tur döner (kamera yerleştikten sonra)
      const ch = G.charHolder; if (!ch) return;
      if (FLIP.roll) { A.camera.rotateZ(FLIP.roll); ch.rotation.z = FLIP.roll; const c = .95 * (ch.scale.y || 1); FLV.set(0, c, 0).applyEuler(ch.rotation); ch.position.set(-FLV.x, c - FLV.y, -FLV.z); FLIP.posed = true; }
      else if (FLIP.posed) { FLIP.posed = false; ch.rotation.z = 0; ch.position.set(0, 0, 0); }
    }
    const flipTxt = () => '🤸 ' + FLIP.n + '/' + FLIP.max;

    /* ---------- 💜 yıkım: ev, ağaç, çam, çalı, kaya, sandık, direk, bank, uçak, şehir binaları… parçalanır (45 sn sonra yerine geri gelir) ---------- */
    const SMASH = [], SMASH_SLOTS = ['house', 'tree', 'pine', 'bush', 'rock', 'crate', 'lamp', 'bench', 'plane'];
    function smInfo(h) { if (h.userData.__r == null) { const b = new T.Box3().setFromObject(h), sz = b.getSize(V3()); h.userData.__r = Math.max(.5, Math.max(sz.x, sz.z) / 2); h.userData.__h = Math.max(.5, sz.y); const cs = []; h.traverse(o => { if (o.isMesh && o.material && cs.length < 6) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && m.color) cs.push(m.color.getHex()); } }); h.userData.__cols = cs.length ? cs : [0x9a8a7a]; } return h.userData; }
    function shatter(h) {
      if (!h.visible || h.userData.smashed) return false; const u = smInfo(h), r = u.__r, H = u.__h, c = h.position; u.smashed = true; h.visible = false; const ob = u.obs; if (ob) { if (!u.grabbed) u.obPass = ob.pass; ob.pass = true; }
      const n = Math.min(36, 10 + Math.round(r * 3)), sz = Math.min(3, .5 + r * .22);
      for (let i = 0; i < n; i++) bit(c.x + rnd(-r, r) * .7, c.y + rnd(.1, H), c.z + rnd(-r, r) * .7, rnd(-7, 7), rnd(2, 10), rnd(-7, 7), { c: pick(u.__cols), s: rnd(.1, .3) * sz, geo: 'b', g: 16, life: 2.4, spin: 8, floor: true });
      for (let i = 0; i < 16; i++) A.spawnDust(c.x + rnd(-r, r), c.y + rnd(0, H * .6), c.z + rnd(-r, r), r * .4 + 1, 2, 0, 0, 0xb5aa98);
      SMASH.push({ h, t: 0, back: 45, s0: h.scale.clone() }); return true;
    }
    GLOBAL.push(dt => { for (let i = SMASH.length - 1; i >= 0; i--) { const s = SMASH[i], h = s.h; s.t += dt;
      if (!s.grow && s.grow !== 0 && s.t > s.back) { s.grow = 0; if (s.home) h.position.copy(s.home); h.userData.grabbed = false; h.visible = true; h.userData.smashed = false; const ob = h.userData.obs; if (ob) ob.pass = !!h.userData.obPass; h.scale.copy(s.s0).multiplyScalar(.05); }
      if (s.grow != null && s.grow !== false) { s.grow += dt; const k = Math.min(1, s.grow / 1.6); h.scale.copy(s.s0).multiplyScalar(.05 + .95 * (1 - Math.pow(1 - k, 3))); if (k >= 1) SMASH.splice(i, 1); } } });
    function smashAt(p, R, vis) {   // vis: arkadaştan gelen yıkım (yalnız yapılar, canavarlar yerelde kalır)
      let n = 0; const S = G.slotHolders || {};
      for (const sl of SMASH_SLOTS) for (const h of (S[sl] || [])) { if (!h.parent || !h.visible || h.userData.smashed) continue; const q = h.position; if (Math.abs(q.y - p.y) > 40) continue; if (Math.hypot(q.x - p.x, q.z - p.z) - smInfo(h).__r < R && shatter(h)) n++; }
      for (const pr of PROPS.slice()) if (pr.m && pr.m.position.distanceTo(p) < R) { const q = pr.m.position; burst(q.x, q.y + .4, q.z, 14, { c: 0xb5834a, s: .07, geo: 'b', life: 1.2, sp: 5, up: 5, floor: true }); removeProp(pr); n++; }
      try { if (A.curKey === 'city' && G.cyBldAt && G.cyBldCollapse) for (const k of G.cyBldAt(p.x, p.z, R)) { G.cyBldCollapse(k, p.clone()); n++; } } catch (e) {}
      try { if (G.ankBlast) n += G.ankBlast(p.x, p.z, R) || 0; } catch (e) {}
      try { const D = window.__devler; if (D && D.smash) n += D.smash(p, R) || 0; if (!vis && D && D.D && D.D.on) for (const g of D.near(p, R)) { D.hit(g.nape.getWorldPosition(V3()), 1); n++; } } catch (e) {}
      if (vis) return n;
      for (const m of A.monsters) if (A.monAlive(m) && m.holder.position.distanceTo(p) < R + 1.5) { A.hurtMon(m, 1e7, V3(m.holder.position.x - p.x, 0, m.holder.position.z - p.z).normalize()); n++; }   // 💜 bütün canavarlara tek atar
      const b = A.bossInfo && A.bossInfo(); if (b && Math.hypot(b.x - p.x, b.z - p.z) < R + b.R + 1) { A.hitBoss(1e7, p); n++; }
      return n;
    }
    function purpleBoom(p, R) {   // mor patlama görüntüsü + yıkım
      burst(p.x, p.y + .3, p.z, 46, { c: pick([0xb46bff, 0x8a2be2, 0xe0b0ff]), glow: 3, s: .09, g: -1.5, life: 1, sp: 9, up: 6 });
      for (let i = 0; i < 28; i++) A.spawnDust(p.x, p.y, p.z, R * .5, 2.5, 0, 0, 0x9a7ab8);
      const L = getLight('kolP'); if (L) { L.color.setHex(0xb46bff); L.distance = R * 4; L.intensity = 9; L.position.copy(p); setTimeout(() => freeLight('kolP'), 380); }
      sfx('boom', { gain: 1 }); beep(70, 30, 1, 'sawtooth', .3); A.shake = Math.max(A.shake, .6);
      eachNpc(p, R + 2, (m, dd, mq) => { tv.set(mq.x - p.x, 0, mq.z - p.z); if (tv.lengthSq() < 1e-4) tv.set(1, 0, 0); tv.normalize(); knock(m, tv, 10, 6); bubble(m.holder, '😵', 1.6); });
      netEv('bm', p.x, p.y, p.z, R, 0xb46bff); netEv('sm', p.x, p.y, p.z, R);
      const n = smashAt(p, R); if (n) msg('💜 ' + tr('Mor yumruk!') + ' ' + n + ' ' + tr('şey parçalandı'), 1.6); return n;
    }
    /* ---------- 🐯 Kol Canavarı (F): eller bütün vücuda yayılır — 4 ayak, 2 kol (sarı + mavi), kuyruk; boy: karıncadan insanın 1000 katına ---------- */
    function beastModel() {   // 🐯 ayrıntılı Kol Canavarı: kas, eklem halkaları, el plakaları, parmak dikenler, pençeler, bıyık, çene, kablolar, damarlar
      const Y = mat(KCOL.L, { roughness: .38 }), B = mat(KCOL.R, { roughness: .38 }), N = mat(0x1d2433, { roughness: .5 }), N2 = mat(0x2b3550, { roughness: .45 }), W = mat(0xf4f4f4, { roughness: .45 }), K = mat(0x111111, { roughness: .35 }),
        O = mat(0xff7a1a, { roughness: .35 }), S = mat(0xc9d1da, { metalness: .7, roughness: .3 }), CL = mat(0xfffaf0, { roughness: .25 }), PK = mat(0xff9fb8, { roughness: .6 }), GY = mat(0xb9c2cf, { roughness: .55 }),
        VY = mat(0xffe28a, glow(0xffc531, 1.4)), VB = mat(0x9fd0ff, glow(0x2f7bff, 1.4)), EYEY = mat(0xffe9a0, glow(0xffc531, 2.2)), EYEB = mat(0xbfe2ff, glow(0x2f7bff, 2.2));
      const g = new T.Group(), root = new T.Group(); g.add(root); const claws = [], plates = [], spikes = [], veins = [VY, VB];
      // gövde: göğüs kafesi + bel + kalça (omurga iki parçada eğilir)
      const body = new T.Group(); body.position.set(0, .95, -.05); root.add(body);
      const front = new T.Group(); front.position.z = .12; body.add(front); const rear = new T.Group(); rear.position.z = -.12; body.add(rear);
      front.add(Sp(.34, N, 0, .02, .22, 1.05, .95, 1.15), Sp(.25, N2, 0, -.14, .26, .95, .55, 1.0));   // göğüs + karın
      rear.add(Sp(.3, N, 0, .02, -.42, 1.0, .9, 1.1), Sp(.21, N2, 0, -.13, -.4, .9, .5, .95));
      body.add(Sp(.25, N, 0, .02, -.08, .95, .85, 1.0));   // bel
      for (let i = 0; i < 6; i++) { const z = -.62 + i * .2, par = z > -.1 ? front : rear, lz = z - (z > -.1 ? .12 : -.12); const r = .3 - Math.abs(z + .1) * .12;
        par.add(To(r, .02 + (i % 2) * .008, i % 2 ? O : K, 0, .03, lz, 0, 0, 0, GLOSS, PI)); }   // 🐅 sırttaki çizgiler (yarım halka)
      for (let i = 0; i < 4; i++) front.add(Bx(.22 - i * .02, .02, .07, GY, 0, -.27 + i * .012, .42 - i * .11, -.1, 0, 0, MATTE));   // karın plakaları
      // 🖐️ yanlara yayılmış eller (avuç + eklemli parmaklar + tırnaklar)
      const sidePlate = (par, s, z, y, sc) => { const M = s < 0 ? Y : B, pl = new T.Group(); pl.position.set(s * .31 * sc, y, z); pl.rotation.set(0, 0, s * .42); pl.scale.setScalar(sc); par.add(pl);
        pl.add(Bx(.035, .19, .21, M, 0, 0, 0, 0, 0, 0, GLOSS), To(.05, .008, O, s * .02, -.03, 0, 0, PI / 2, 0, GLOSS));
        for (let f = 0; f < 4; f++) { const a = new T.Group(); a.position.set(0, .095, -.075 + f * .05); a.rotation.x = (f - 1.5) * -.08; pl.add(a); a.add(Cy(.018, .017, .07, M, 0, .035, 0, 0, 0, 0, GLOSS), Sp(.019, S, 0, .072, 0));
          const b = new T.Group(); b.position.y = .075; b.rotation.z = s * -.5; a.add(b); b.add(Cy(.016, .014, .06, M, 0, .03, 0, 0, 0, 0, GLOSS), Co(.012, .03, CL, 0, .072, 0, 0, 0, 0, GLOSS)); }
        const th = new T.Group(); th.position.set(0, .0, .12); th.rotation.x = 1.1; pl.add(th); th.add(Cy(.019, .016, .08, M, 0, .04, 0, 0, 0, 0, GLOSS), Co(.012, .03, CL, 0, .09, 0, 0, 0, 0, GLOSS)); plates.push(pl); };
      for (const s of [-1, 1]) { sidePlate(front, s, .28, .05, 1); sidePlate(front, s, .02, .08, .9); sidePlate(rear, s, -.32, .05, 1); sidePlate(rear, s, -.56, .03, .85); }
      // ⚡ parmak dikenler: omurga boyunca (geriye yatık)
      for (let i = 0; i < 11; i++) { const z = .5 - i * .11, par = z > -.1 ? front : rear, lz = z - (z > -.1 ? .12 : -.12), M = i % 2 ? B : Y, h = .1 + Math.sin(i / 10 * PI) * .09;
        const sp = new T.Group(); sp.position.set(0, .3 - Math.abs(z + .05) * .05, lz); sp.rotation.x = -.55; par.add(sp); sp.add(Cy(.022, .016, h, M, 0, h / 2, 0, 0, 0, 0, GLOSS), Sp(.017, S, 0, 0, 0), Co(.014, .04, CL, 0, h + .02, 0, 0, 0, 0, GLOSS)); spikes.push(sp); }
      // 🔌 yan kablolar (kol fırlatıcının kabloları gibi) + parlayan damarlar
      for (const s of [-1, 1]) {
        const cv = new T.CatmullRomCurve3([V3(s * .2, 1.12, .62), V3(s * .33, .98, .3), V3(s * .34, .92, -.1), V3(s * .3, .95, -.5), V3(s * .18, 1.02, -.72)]);
        const cb = new T.Mesh(new T.TubeGeometry(cv, 24, .016, 6, false), mat(0x2a2d33, { roughness: .45, metalness: .3 })); cb.castShadow = true; root.add(cb);
        const vn = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(s * .28, .82, .45), V3(s * .3, .76, .1), V3(s * .28, .8, -.3), V3(s * .22, .84, -.6)]), 20, .008, 5, false), s < 0 ? VY : VB); root.add(vn);
      }
      // 🦵 bacaklar: kalça topu + kaslı uyluk + diz halkası + baldır + bilek halkası + pençeli el
      const legs = [];
      for (const [x, z, s, off] of [[-.29, .5, -1, 0], [.29, .5, 1, PI], [-.29, -.62, -1, PI], [.29, -.62, 1, 0]]) {
        const M = s < 0 ? Y : B, front_ = z > 0, hip = new T.Group(); hip.position.set(x, .92, z); root.add(hip);
        hip.add(Sp(.1, M, 0, 0, 0), To(.095, .016, O, 0, 0, 0, 0, PI / 2, 0, GLOSS), Sp(.105, M, s * .02, -.17, front_ ? .02 : -.03, .8, 1.25, .9), Cy(.075, .06, .46, M, 0, -.23, 0, 0, 0, 0, GLOSS));
        const knee = new T.Group(); knee.position.y = -.46; hip.add(knee);
        knee.add(Sp(.07, S, 0, 0, 0), To(.07, .014, O, 0, 0, 0, 0, PI / 2, 0, GLOSS), Cy(.062, .05, .42, M, 0, -.21, 0, 0, 0, 0, GLOSS), Sp(.068, M, 0, -.12, .015, .85, 1.3, .85), To(.052, .012, K, 0, -.36, 0, PI / 2, 0, 0, GLOSS));
        const ank = new T.Group(); ank.position.y = -.43; knee.add(ank); ank.add(Sp(.052, S, 0, 0, 0));
        const paw = kHand(s < 0 ? KCOL.L : KCOL.R, s); paw.g.scale.setScalar(1.75); paw.g.position.set(0, -.015, .07); kCurl(paw, .3); ank.add(paw.g);
        const pc = []; for (const f of paw.fingers) { const c = Co(.011, .032, CL, 0, 0, .06, PI / 2, 0, 0, GLOSS); f.b.add(c); pc.push(c); } claws.push(...pc);
        legs.push({ hip, knee, ank, paw, off, front: front_, s });
      }
      // 🫁 göğüs (dik), boyun, yaka halkası, göğüs plakaları
      const chest = new T.Group(); chest.position.set(0, 1.08, .64); root.add(chest);
      chest.add(Sp(.24, N, 0, .26, 0, 1, 1.35, .85), Sp(.13, Y, -.1, .34, .13, 1, 1.1, .5), Sp(.13, B, .1, .34, .13, 1, 1.1, .5), To(.215, .022, O, 0, .1, 0, PI / 2, 0, 0, GLOSS), To(.2, .02, K, 0, .2, 0, PI / 2, 0, 0, GLOSS));
      chest.add(Cy(.09, .1, .03, S, 0, .36, .19, PI / 2, 0, 0, MET), Sp(.045, mat(0xffffff, glow(0xc77dff, 2)), 0, .36, .21, 1, 1, .5));   // göğüs arması (mor çekirdek)
      const neck = new T.Group(); neck.position.set(0, .6, 0); chest.add(neck); neck.add(Cy(.1, .12, .18, N, 0, .05, 0, 0, 0, 0, MATTE), To(.115, .02, O, 0, .0, 0, PI / 2, 0, 0, GLOSS));
      // 🐯 baş: beyaz kafa + burun-ağız, çene, burun, bıyık, parlayan gözler, kaşlar, kulaklar, parmak tepeliği
      const head = new T.Group(); head.position.set(0, .22, .02); neck.add(head); head.add(Sp(.22, W, 0, 0, 0));
      head.add(Sp(.11, W, 0, -.07, .17, 1.15, .75, .85), Sp(.03, K, 0, -.02, .265, 1.3, .8, .9), Bx(.004, .05, .004, K, 0, -.07, .262, 0, 0, 0, MATTE));
      const jaw = new T.Group(); jaw.position.set(0, -.11, .1); head.add(jaw); jaw.add(Sp(.08, W, 0, -.02, .05, 1.1, .5, .9), Bx(.1, .01, .05, PK, 0, .005, .08, 0, 0, 0, MATTE));
      for (const s of [-1, 1]) { jaw.add(Co(.009, .03, CL, s * .04, .02, .11, PI, 0, 0, GLOSS)); head.add(Co(.01, .035, CL, s * .04, -.115, .225, PI, 0, 0, GLOSS)); }   // dişler
      const eyes = [];
      for (const s of [-1, 1]) {
        const e = new T.Group(); e.position.set(s * .085, .05, .185); head.add(e); e.add(Sp(.055, W, 0, 0, 0, 1, 1.1, .6), Sp(.03, s < 0 ? EYEY : EYEB, 0, 0, .028, 1, 1.25, .5), Sp(.012, K, 0, 0, .042)); eyes.push(e);
        head.add(Bx(.07, .012, .02, K, s * .085, .125, .17, 0, 0, s * -.25, MATTE));   // kaş
        const ear = new T.Group(); ear.position.set(s * .14, .16, -.02); ear.rotation.z = s * -.35; head.add(ear); ear.add(Co(.065, .14, s < 0 ? Y : B, 0, .06, 0, 0, 0, 0, GLOSS), Co(.035, .08, PK, 0, .05, .02, 0, 0, 0, MATTE)); eyes.push(ear);
        for (let w = 0; w < 3; w++) head.add(Bx(.11, .003, .003, K, s * .12, -.08 - w * .015, .2, 0, s * .25, s * (.12 - w * .12), MATTE));   // bıyık
      }
      for (let i = 0; i < 5; i++) { const a = (i - 2) * .32, c = new T.Group(); c.position.set(Math.sin(a) * .12, .18, -.02 + Math.cos(a) * .05); c.rotation.set(-.6, 0, -a * .6); head.add(c); c.add(Cy(.018, .013, .1 + (2 - Math.abs(i - 2)) * .025, i % 2 ? B : Y, 0, .05, 0, 0, 0, 0, GLOSS), Co(.012, .03, CL, 0, .12 + (2 - Math.abs(i - 2)) * .025, 0, 0, 0, 0, GLOSS)); }   // parmak tepeliği
      // 💪 kollar: omuz plakası (el şeklinde), kaslı üst kol, dirsek halkası, kol koruyucu, fırlatıcı yuvası
      const arms = [];
      for (const s of [-1, 1]) { const M = s < 0 ? Y : B, sh = new T.Group(); sh.position.set(s * .28, .46, 0); chest.add(sh);
        sh.add(Sp(.09, M, 0, 0, 0), To(.085, .016, O, 0, 0, 0, 0, PI / 2, 0, GLOSS), Sp(.1, M, 0, -.15, .02, .85, 1.2, .85), Cy(.066, .056, .38, M, 0, -.19, 0, 0, 0, 0, GLOSS));
        const pad = new T.Group(); pad.position.set(s * .05, .07, 0); pad.rotation.z = s * -.6; sh.add(pad); pad.add(Bx(.17, .03, .15, M, 0, 0, 0, 0, 0, 0, GLOSS)); for (let f = 0; f < 4; f++) pad.add(Cy(.014, .012, .08, M, s * .1, 0, -.055 + f * .037, 0, 0, s * PI / 2, GLOSS), Co(.01, .025, CL, s * .155, 0, -.055 + f * .037, 0, 0, s * -PI / 2, GLOSS));
        const el = new T.Group(); el.position.y = -.38; sh.add(el); el.add(Sp(.06, S, 0, 0, 0), To(.058, .013, O, 0, 0, 0, 0, PI / 2, 0, GLOSS), Cy(.056, .048, .3, M, 0, -.15, 0, 0, 0, 0, GLOSS), Cy(.064, .064, .12, N2, 0, -.18, 0, 0, 0, 0, MATTE), To(.064, .01, O, 0, -.13, 0, PI / 2, 0, 0, GLOSS), To(.064, .01, O, 0, -.23, 0, PI / 2, 0, 0, GLOSS));
        const mount = new T.Object3D(); mount.position.y = -.32; el.add(mount); arms.push({ sh, el, mount, s }); }
      // 🐍 kuyruk: 10 boğum, halkalar, ucunda açılıp kapanan el
      const tail = []; let par = rear, first = true;
      for (let i = 0; i < 10; i++) { const r0 = .055 - i * .0035, sg = new T.Group(); sg.position.set(0, first ? .1 : 0, first ? -.66 : -.13); par.add(sg); first = false;
        sg.add(Cy(r0, r0 - .003, .14, i % 2 ? B : Y, 0, 0, -.065, PI / 2, 0, 0, GLOSS), To(r0 + .002, .006, O, 0, 0, -.13, 0, 0, 0, GLOSS)); tail.push(sg); par = sg; }
      const tipH = kHand(KCOL.R, 1); tipH.g.scale.setScalar(1.15); tipH.g.position.z = -.16; tipH.g.rotation.y = PI; kCurl(tipH, .5); par.add(tipH.g);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.userData = { root, body, front, rear, legs, chest, neck, head, jaw, eyes, arms, tail, tipH, claws, plates, spikes, veins };
      return g;
    }
    let bHud = null;
    function bHudMake() {
      if (bHud) return bHud; const d = document.createElement('div'); d.id = 'bstHud';
      d.innerHTML = '<div class="sz"><span>🐜</span><input type="range" min="0" max="1000" step="1"><span>🦖</span><b></b></div><div class="bb"><button data-k="C">TEPİN</button><button data-k="Z">ÇÖMEL</button><button data-k="W">PENÇE</button><button data-k="F">ÇIK</button></div>';
      const st = document.createElement('style'); st.textContent = '#bstHud{position:fixed;inset:0;pointer-events:none;z-index:6;display:none}#bstHud .sz{position:absolute;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:6px;background:rgba(15,20,30,.6);border-radius:999px;padding:5px 12px;pointer-events:auto;color:#fff;font:800 12px system-ui,sans-serif}#bstHud .sz input{width:min(46vw,260px);accent-color:#c77dff}#bstHud .sz b{min-width:64px;text-align:right}#bstHud .bb{position:absolute;left:calc(10px + env(safe-area-inset-left));top:30%;display:none;grid-template-columns:repeat(2,58px);gap:8px;pointer-events:auto}#bstHud.t .bb{display:grid}#bstHud .bb button{width:58px;height:58px;border-radius:50%;border:2px solid #c77dff;background:rgba(40,20,60,.55);color:#fff;font:800 10px system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none}#bstHud .bb button.on{background:rgba(200,140,255,.5)}';
      document.head.appendChild(st); document.body.appendChild(d);
      const sl = d.querySelector('input'); sl.addEventListener('input', () => { const I = bHud.it; if (I) I.beastSize(.01 * Math.pow(1e5, +sl.value / 1000), true); });
      for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown']) d.querySelector('.sz').addEventListener(ev, e => e.stopPropagation(), { passive: true });
      for (const b of d.querySelectorAll('button')) {
        const k = b.dataset.k, dn = e => { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); const I = bHud.it; if (!I) return; if (k === 'C') I.stomp(); else if (k === 'Z') I.crouch(); else if (k === 'W') I.claw(); else if (k === 'F') I.beast(); }, up = e => { e.preventDefault(); e.stopPropagation(); b.classList.remove('on'); };
        b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); for (const ev of ['mousedown', 'touchstart', 'click']) b.addEventListener(ev, e => e.stopPropagation(), { passive: true });
      }
      bHud = { d, sl, t: d.querySelector('.sz b'), it: null }; return bHud;
    }
    const szTxt = v => v < .1 ? v.toPrecision(2) + '× 🐜' : v < 10 ? v.toFixed(2).replace(/\.?0+$/, '') + '×' : Math.round(v) + '×';
    def({ id: 'kolatar', name: 'Kol Fırlatıcı', icon: '🦾', aimLock: true,
      desc: 'İki bilek fırlatıcısı: sarı sol el, mavi sağ el. Sol / sağ tık elleri fırlatır, menzil sonsuz. R: mod — ✋ el · 👊 yumruk (uzun bas: alevli, daha uzun: 💜 mor, her şeyi yıkar) · 🔫 silah · 🤏 tut · 👏 alkış · 🚁 pervane. C: ⚡ hücum. Q: yan takla + atılış (basılı: art arda, 3 hak). F: 🐯 Kol Canavarı (4 ayak, 2 kol, boy ayarı).',
      build() { const g = new T.Group(); for (const s of [-1, 1]) { const u = kUnit(s < 0 ? KCOL.L : KCOL.R, s); u.position.set(s * .12, .05, 0); u.rotation.set(-PI / 2 + .25, 0, s * -.22); kCurl(u.userData.h, .12); g.add(u); } return g; },
      side(s) { return s < 0 ? this.SL : this.SR; },
      setup() {
        if (this.SL) return; const mk = s => { const col = s < 0 ? KCOL.L : KCOL.R, vm = kUnit(col, s), tp = kUnit(col, s), fl = kHand(col, s), S = { s, col, vm, tp, vmH: vm.userData.h, tpH: tp.userData.h, fl, cab: kCable(), trac: kTracer(), st: 'dock', p: V3(), goal: V3(), dir: V3(), kind: '', held: false, ht: 0, charge: 0, fire: false, spd: KOUT, trav: 0, max: KRANGE, rec: 0, autoT: 0, trT: 0, hit: null };
          fl.g.scale.setScalar(1.25); fl.g.visible = false; A.scene.add(fl.g, S.cab, S.trac); return S; };
        this.SL = mk(-1); this.SR = mk(1); this.vm = new T.Group(); this.vm.visible = false; A.scene.add(this.vm);
        for (const S of [this.SL, this.SR]) { S.vm.position.set(S.s * .19, -.235, -.5); S.vm.rotation.set(.1, PI + S.s * .1, 0); S.vm.scale.setScalar(.78); this.vm.add(S.vm); S.vm.traverse(o => { if (o.isMesh) o.castShadow = false; }); S.vmH.g.scale.setScalar(1.6); S.vmH.g.position.z = .23; }
        this.mi = this.mi || 0;
      },
      on() {
        this.setup(); this.noHeld = true; A.FXS.aim = true; const r = A.playerRig;
        for (const S of [this.SL, this.SR]) { const el = r && (S.s > 0 ? r.armR : r.armL) && (S.s > 0 ? r.armR.el : r.armL.el); if (el) { el.add(S.tp); S.tp.position.set(0, -.27, .02); S.tp.rotation.set(PI / 2, 0, 0); S.tp.scale.setScalar(.85); } S.st = 'dock'; this.dock(S); }
        this.applyMode(true); A.setPost(dt => this.post(dt));
        const H = kHudMake(this); H.it = this; H.d.style.display = 'block'; H.d.classList.toggle('t', !!A.touch); this.hudMode();
        // 👁️ yakınlaşarak 1. şahısa geç
        this.fpMine = false; this.zoom = null;
        if (!(A.FPT.on || A.fpBlend > .5)) this.zoom = { t: 0, d0: A.dist };
        sfx('roboarm', { open: true }); beep(300, 900, .18, 'sawtooth', .05);
        msg('🦾 ' + tr('Kol Fırlatıcı') + ' · ' + (A.touch ? tr('SOL / SAĞ: elleri fırlat · MOD: mod') : tr('sol tık: sarı el · sağ tık: mavi el · R: mod')), 3);
      },
      off() {
        this.beastOff(true); this.dropCarry(); this.clap = null; FLIP.held = false; FLIP.t = -1; FLIP.roll = 0; flipPost(); if (this.whirr) { this.whirr.stop(); this.whirr = null; } this.propK = 0;
        for (const S of [this.SL, this.SR]) { if (!S) continue; S.held = false; S.charge = 0; S.pur = false; this.dock(S); detach(S.tp); freeLight('kolF' + S.s); freeLight('kolG' + S.s); }
        if (this.vm) this.vm.visible = false; this.releaseWeb(); A.FXS.aim = false; A.setPost(null); if (kHud) { kHud.d.style.display = 'none'; kHud.it = null; }
        if (this.zoom) { A.dist = this.zoom.d0; this.zoom = null; }
        this.punchZ = 0; if (this.fpMine && A.FPT.on) { A.fpToggle(); if (A.FPT.on) { A.FPT.on = false; A.dist = Math.max(A.FP_DIST + .6, A.FPT.prev); } A.FPT.z = 1; } this.fpMine = false; this.noHeld = false; if (this.crack) { this.crack.stop(); this.crack = null; }
      },
      fp() { return A.fpBlend > .6; },
      muzzle(S, o) { return worldOf(this.fp() ? S.vm.userData.muz : S.tp.userData.muz, o); },
      key(code) {
        if (this.bx) return this.beastKey(code);
        if (code === 'KeyR') { this.mode(); return true; } if (code === 'KeyC') { this.toggleHucum(); return true; }
        if (code === 'KeyQ') { A.keys.KeyQ = false; FLIP.held = true; flipDo(this); return true; } if (code === 'KeyF') { this.beast(); return true; } return false;
      },
      toggleHucum() { this.hucum = !this.hucum; msg(this.hucum ? '⚡ ' + tr('HÜCUM MODU: sallanma yok, elin tuttuğu yere dümdüz atılırsın') : '🕸️ ' + tr('Sallanma modu'), 1.8); beep(this.hucum ? 500 : 900, this.hucum ? 1200 : 400, .12, 'square', .06); this.hudMode(); },
      mode() { this.dropCarry(); this.clap = null; this.mi = ((this.mi || 0) + 1) % KMODES.length; for (const S of [this.SL, this.SR]) { if (S.st !== 'dock') { if (S.st === 'latch') this.unlatch(S); S.st = 'back'; } S.held = false; S.charge = 0; } this.applyMode(); sfx('roboarm', { open: false }); beep(500, 760, .08, 'square', .06); const M = KMODES[this.mi]; msg(KICON[M[0]] + ' ' + tr(M[1]) + ' · ' + tr(M[2]), 1.8); this.hudMode(); },
      hudMode() { if (!kHud) return; const M = KMODES[this.mi || 0]; kHud.m.textContent = (this.bx ? '🐯 ' + tr('KOL CANAVARI') + ' · ' : '') + KICON[M[0]] + ' ' + M[1] + (A.touch ? '' : ' · R') + (this.hucum ? ' · ⚡ HÜCUM' + (A.touch ? '' : ' (C)') : A.touch ? '' : ' · C: hücum') + ' · ' + flipTxt(); },
      applyMode() { const m = KMODES[this.mi || 0][0], el = m === 'el' || m === 'alkis' || m === 'pervane'; for (const S of [this.SL, this.SR]) { for (const h of [S.vmH, S.tpH, S.fl]) { kCurl(h, m === 'el' ? .12 : m === 'yumruk' ? 1 : m === 'silah' ? .88 : m === 'tut' ? .42 : .03); h.gun.visible = m === 'silah'; h.fingers.forEach((f, i) => f.a.rotation.y = (i - 1.5) * (el ? -.17 : -.06)); h.ta.rotation.y = S.s * (el ? -1.05 : -.75); }
        S.vmH.g.rotation.x = el ? -.95 : 0; S.vmH.g.position.set(0, el ? .03 : 0, el ? .2 : .23); } },   // ✋ el modunda eller havada: avuçlar öne, parmaklar açık
      dock(S) { S.st = 'dock'; S.fl.g.visible = false; S.cab.visible = false; S.vmH.g.visible = S.tpH.g.visible = true; S.fire = false; S.purple = false; S.fl.gm.emissiveIntensity = 0; S.fl.gm.emissive.setHex(0xff5a00); freeLight('kolF' + S.s); },
      down() { this.press(-1, true); }, up() { this.press(-1, false); },
      down2() { this.press(1, true); }, up2() { this.press(1, false); },
      press(s, on) {
        if (!this.SL) return; const S = this.side(s), m = KMODES[this.mi || 0][0];
        if (on) { if (!A.canAct) return; S.held = true; S.ht = 0; }
        else { if (!S.held) return; S.held = false; }
        if (m === 'el') { if (on) { if (S.st === 'dock') this.launch(S, false); } else if (S.st === 'latch') { this.unlatch(S); S.st = 'back'; } }
        else if (m === 'yumruk') { if (!on && S.st === 'dock') { const pur = S.pur; this.launch(S, S.charge >= 1); S.purple = pur; if (pur) { S.fl.gm.emissive.setHex(0x9a3cff); S.fl.gm.emissiveIntensity = 2.6; S.spd = 200; } S.charge = 0; } if (!on) { S.charge = 0; S.pur = false; for (const h of [S.vmH, S.tpH]) { h.gm.emissiveIntensity = 0; h.gm.emissive.setHex(0xff5a00); } freeLight('kolF' + S.s); } }
        else if (m === 'silah') { if (on) { this.shoot(S, false); S.autoT = .22; } }
        else if (m === 'tut') { if (on) { if (S.carry && S.st === 'dock') this.throwCarry(S); else if (S.st === 'dock') this.launch(S, false); } }
        else if (m === 'alkis') { if (on) { if (!this.clap && this.SL.st === 'dock' && this.SR.st === 'dock') this.clap = { t: 0, st: 'ch' }; } else if (this.clap && this.clap.st === 'ch' && !this.SL.held && !this.SR.held) this.clapGo(); }
      },
      launch(S, fire) {
        const m = KMODES[this.mi || 0][0], o = A.camera.position.clone(), d = aim(V3()).normalize(); this.muzzle(S, S.p);
        S.t = 0; S.trav = 0; S.hit = new Set(); S.fire = fire; S.dir.copy(d); S.kind = ''; S.ref = null; S.zip = false;
        if (m === 'el' || m === 'tut') {
          const r = A.web.ray(o, d, KRANGE); let t = r.t; S.kind = r.kind; S.n = r.n; S.mon = r.mon || null; S.ob = r.ob || null;
          const hn = kRayNpc(o, d, t); if (hn) { t = hn.t; S.kind = 'npc'; S.ref = hn.n; }
          const hb = kRayBall(o, d, t); if (hb) { t = hb.t; S.kind = 'ball'; S.ref = hb.b; }
          if (S.kind === 'sky') t = 140; S.goal.copy(o).addScaledVector(d, t); S.spd = Math.max(KOUT, S.goal.distanceTo(S.p) / .75); S.dir.subVectors(S.goal, S.p).normalize();
        } else { S.max = 600; S.spd = fire ? 170 : 115; tv.copy(o).addScaledVector(d, 60); S.dir.subVectors(tv, S.p).normalize(); }
        S.st = 'out'; S.vmH.g.visible = S.tpH.g.visible = false; S.fl.g.visible = true; S.fl.g.position.copy(S.p); tv.copy(S.p).add(S.dir); S.fl.g.lookAt(tv);
        S.rec = 1; sfx('thwip', { gain: .7 }); beep(fire ? 160 : 240, fire ? 70 : 120, .14, 'sawtooth', .07);
        if (fire) { S.fl.gm.emissiveIntensity = 1.6; sfx('torch'); A.shake = Math.max(A.shake, .12); }
      },
      // ✋ yapıştı: yukarıdaysa sallan, alçaktaysa oraya çekil
      latch(S) {
        S.st = 'latch'; tv.copy(S.goal).sub(S.dir.clone().multiplyScalar(.08)); S.fl.g.position.copy(tv); sfx('robohit', { gain: .5 }); knockWood();
        for (let i = 0; i < 6; i++) A.spawnDust(S.goal.x, S.goal.y, S.goal.z, .3, .4, 0, 0, 0xdddddd);
        if (!A.web.allowed()) { msg('✋ ' + tr('Burada tutunamazsın'), 1); S.st = 'back'; return; }
        const P0 = A.pos, dist = S.goal.distanceTo(P0), up = S.goal.y > P0.y + 3 && (S.goal.y - P0.y) / Math.max(dist, .01) > .34, far = dist > 45 && !up;   // yukarı atış: sallan · uzak + alçak: önce oraya uç
        S.zip = !!this.hucum || far || S.goal.y < P0.y + 2.6; S.far = far && !this.hucum; S.long = up && dist > 18;
        if (S.zip) { this.releaseWeb(); this.anchor = null; return; }
        this.anchor = S; A.web.attach(S.goal.clone(), 'kolatar');
        if (up) { const W = A.web.W, gY = A.groundAt(P0.x, P0.z, P0.y + .5); W.R = dist; W.Rt = Math.max(4, Math.min(dist, S.goal.y - gY - 1.2)); }   // 🎢 ne kadar uzaksa o kadar uzun ip: yere yakın, alçaktan sallanırsın
        { tv.subVectors(S.goal, P0).normalize(); A.vel.x += tv.x * 14; A.vel.z += tv.z * 14; A.vy = Math.max(A.vy, tv.y * 13 + 3); A.onGround = false; try { A.web.W.fling = true; } catch (e) {} }   // 💨 attığın yöne savrulursun
      },
      unlatch(S) {
        if (this.anchor === S) { const o = S.s < 0 ? this.SR : this.SL; if (o.st === 'latch' && !o.zip) { this.anchor = o; A.web.attach(o.goal.clone(), 'kolatar'); } else { this.anchor = null; this.releaseWeb(true); } }
        S.zip = false; sfx('swing', { gain: .5 });
      },
      releaseWeb(fly) { try { const W = A.web.W; if (W.att && W.ext === 'kolatar') A.web.release(!!fly); } catch (e) {} },
      /* ---------- 🐯 Kol Canavarı ---------- */
      beast() {
        if (this.bx) return this.beastOff();
        if (!A.canAct || A.giant) return; if (A.inSchool) { msg('🏫 ' + tr('Okulda canavar olamazsın'), 1.4); return; }
        const ch = G.charHolder, BZ = G.BODYSZ; if (!ch || !BZ) return; this.setup();
        const m = beastModel(), bx = { m, prevSz: BZ.v, hidden: [], fpWas: A.FPT.on, crouch: false, ph: 0, clawT: 0, clawS: 1, stompT: 0, jb: false, pg: true, climb: 0, size: this.bxSize || 1.6 };
        for (const c of ch.children) if (c.visible) { bx.hidden.push(c); c.visible = false; }
        ch.add(m); this.bx = bx; this.dropCarry(); this.clap = null;
        if (A.FPT.on) { A.fpToggle(); if (A.FPT.on) A.FPT.on = false; A.dist = Math.max(A.FP_DIST + .6, 4.5); } this.zoom = null; this.fpMine = false;
        for (const S of [this.SL, this.SR]) { const arm = m.userData.arms[S.s < 0 ? 0 : 1]; arm.mount.add(S.tp); S.tp.position.set(0, 0, 0); S.tp.rotation.set(PI / 2, 0, 0); S.tp.scale.setScalar(1.15); }
        A.FXS.aim = false; this.beastSize(bx.size); const H = bHudMake(); H.it = this; H.d.style.display = 'block'; H.d.classList.toggle('t', !!A.touch);
        A.shake = Math.max(A.shake, .35); sfx('grow', { up: true }); beep(90, 400, .6, 'sawtooth', .12); hiss(.5, .3, 900, .7);
        const P0 = A.pos; burst(P0.x, P0.y + 1, P0.z, 40, { c: pick([KCOL.L, KCOL.R, 0xc77dff]), glow: 2.6, s: .07, g: 2, life: .8, sp: 5, up: 4 });
        msg('🐯 ' + tr('KOL CANAVARI! 4 ayakla koş, duvara tırman, yükseğe zıpla') + ' · ' + (A.touch ? tr('TEPİN · ÇÖMEL · PENÇE · üstte boy') : tr('C: tepin · Z: çömel · tekerlek: pençe · + / −: boy · F: çık')), 3.5); this.hudMode();
      },
      beastOff(quiet) {
        const bx = this.bx; if (!bx) return; this.bx = null; const ch = G.charHolder;
        if (bx.m.parent) bx.m.parent.remove(bx.m); for (const c of bx.hidden) c.visible = true;
        const r = A.playerRig; for (const S of [this.SL, this.SR]) { const el = r && (S.s > 0 ? r.armR : r.armL) && (S.s > 0 ? r.armR.el : r.armL.el); if (el) { el.add(S.tp); S.tp.position.set(0, -.27, .02); S.tp.rotation.set(PI / 2, 0, 0); S.tp.scale.setScalar(.85); } }
        try { G.BODYSZ.v = bx.prevSz; } catch (e) {} A.FXS.spd = 1; A.FXS.colR = 0; A.FXS.colTop = 0; if (A.eq === 'kolatar') A.FXS.aim = true;
        if (bHud) { bHud.d.style.display = 'none'; bHud.it = null; } if (ch) { ch.rotation.x = 0; }
        if (!quiet) { sfx('grow', { up: false }); msg('🦾 ' + tr('Kol Canavarı bitti'), 1.2); const P0 = A.pos; burst(P0.x, P0.y + 1, P0.z, 24, { c: pick([KCOL.L, KCOL.R]), glow: 2, s: .05, g: 2, life: .6, sp: 4, up: 3 }); }
        this.hudMode();
      },
      beastSize(v, fromSlider) {
        const bx = this.bx; v = clamp(v, .01, 1000); this.bxSize = v; if (!bx) return; bx.size = v; try { G.BODYSZ.v = v; } catch (e) {}
        A.FXS.colR = Math.max(.12, .5 * v); A.FXS.colTop = v > 2 ? .8 * v : 0;
        if (bHud) { if (!fromSlider) bHud.sl.value = Math.round(1000 * Math.log(v / .01) / Math.log(1e5)); bHud.t.textContent = szTxt(v); }
      },
      beastKey(code) {
        if (code === 'KeyF') { this.beast(); return true; } if (code === 'KeyC') { this.stomp(); return true; } if (code === 'KeyZ') { this.crouch(); return true; }
        if (code === 'Equal' || code === 'NumpadAdd' || code === 'BracketRight') { this.beastSize((this.bx.size || 1) * 1.3); msg('📏 ' + szTxt(this.bx.size), .7); return true; }
        if (code === 'Minus' || code === 'NumpadSubtract' || code === 'Slash' || code === 'BracketLeft') { this.beastSize((this.bx.size || 1) / 1.3); msg('📏 ' + szTxt(this.bx.size), .7); return true; }
        if (code === 'KeyR') { this.mode(); return true; } if (code === 'KeyQ') { A.keys.KeyQ = false; FLIP.held = true; flipDo(this); return true; }
        return false;
      },
      crouch() { const bx = this.bx; if (!bx) return; bx.crouch = !bx.crouch; beep(bx.crouch ? 300 : 500, bx.crouch ? 200 : 700, .1, 'sine', .06); msg(bx.crouch ? '🐾 ' + tr('Çömeldin — zıplarsan ileri atılırsın') : '🐾 ' + tr('Kalktın'), .9); },
      bxHit(p, R, dmg, push, up, smash) {   // insanlar düşer kalkar; canavarlara, Taş Deve, devlere işler; büyükken yapıları ezer
        eachNpc(p, R, (n, d, q) => { tv.set(q.x - p.x, 0, q.z - p.z); if (tv.lengthSq() < 1e-4) tv.set(1, 0, 0); tv.normalize(); knock(n, tv, push, up); bubble(n.holder, '😵', 1.3); });
        for (const m of A.monsters) if (A.monAlive(m) && m.holder.position.distanceTo(p) < R + 1) A.hurtMon(m, dmg, V3(m.holder.position.x - p.x, 0, m.holder.position.z - p.z).normalize());
        { const b = A.bossInfo(); if (b && Math.hypot(b.x - p.x, b.z - p.z) < R + b.R) A.hitBoss(dmg, p); }
        try { const D = window.__devler; if (D && D.D && D.D.on) D.hit(p, Math.max(1, R * .5)); } catch (e) {}
        for (const b of BALLS) { const q = b.m.position, d = q.distanceTo(p); if (d < R) { tv.subVectors(q, p).normalize(); b.v.addScaledVector(tv, push * 1.6); b.v.y += up; } }
        if (smash) smashAt(p, smash);
      },
      stomp() {
        const bx = this.bx; if (!bx || !A.canAct || bx.stompT > 0) return; bx.stompT = .7; bx.stA = 0; bx.roar = .8; beep(160, 55, .7, 'sawtooth', .16); hiss(.6, .25, 500, .6, 'lowpass'); /* 🐯 kükreme */ const v = bx.size, P0 = A.pos, p = V3(P0.x, A.groundAt(P0.x, P0.z, P0.y + .5 * v), P0.z), R = Math.max(3, 4.5 * v);
        setTimeout(() => { if (!this.bx) return; A.shake = Math.max(A.shake, Math.min(1.5, .3 + v * .08)); sfx('slam', { gain: 1 }); beep(60, 30, .7, 'sine', .4);
          for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; A.spawnDust(p.x + Math.cos(a) * R * .4, p.y + .1, p.z + Math.sin(a) * R * .4, R * .2, 1.5, Math.cos(a) * 4, Math.sin(a) * 4, 0xb5aa98); }
          netEv('bm', p.x, p.y, p.z, R * .5, 0xcdbb96); if (v >= 3) netEv('sm', p.x, p.y, p.z, R * .7); this.bxHit(p, R, 60 * Math.sqrt(Math.max(1, v)), 9, 6, v >= 3 ? R * .7 : 0); }, 230);
      },
      claw() {
        const bx = this.bx; if (!bx || !A.canAct || bx.clawT > 0) return; bx.clawT = .32; bx.clawS = -bx.clawS; bx.clA = 0; const v = bx.size;
        hiss(.14, .4, 5000, 2.5); beep(1600, 500, .1, 'sawtooth', .05);
        setTimeout(() => { if (!this.bx) return; const P0 = A.pos, f = fwd(V3()), p = V3(P0.x + f.x * 1.6 * v, P0.y + .9 * v, P0.z + f.z * 1.6 * v), R = Math.max(1.6, 1.9 * v);
          for (let i = 0; i < 3; i++) { const sx = V3(-f.z, 0, f.x).multiplyScalar((i - 1) * .25 * v); for (let k = 0; k < 8; k++) { const a = (k / 8 - .5) * 1.6 * bx.clawS; bit(p.x + sx.x + Math.sin(a) * .8 * v, p.y + .3 * v - k * .05 * v, p.z + sx.z + Math.cos(a) * .3 * v, 0, 0, 0, { c: pick([0xffffff, 0xffe9a8, 0xc77dff]), s: .05 * Math.max(1, v), g: 0, life: .22, glow: 3 }); } }
          this.bxHit(p, R, 70 * Math.sqrt(Math.max(1, v)), 7, 3.5, v >= 3 ? R * .6 : 0); sfx('swing', { gain: .6 }); }, 90);
      },
      wheel() { if (!this.bx) return false; this.claw(); },
      beastTick(dt) {
        const bx = this.bx, ch = G.charHolder; if (!bx || !ch) return; const U = bx.m.userData, v = bx.size, t = A.time;
        for (const c of ch.children) if (c !== bx.m && c.visible && !bx.hidden.includes(c)) { bx.hidden.push(c); c.visible = false; } else if (c !== bx.m && c.visible) c.visible = false;
        bx.stompT -= dt; bx.clawT -= dt; bx.roar = Math.max(0, (bx.roar || 0) - dt);
        A.FXS.spd = bx.crouch ? 1.1 : 1.9; A.FXS.aim = false;
        // 🦘 daha yükseğe zıpla (çömelmişsen ileri atıl)
        if (bx.pg && !A.onGround && A.vy > 2.5 && !bx.jb) { bx.jb = true; const k = 1.75 * Math.pow(Math.max(1, v), .5); A.vy *= k; if (bx.crouch) { const f = fwd(V3()); A.vel.x += f.x * 16 * Math.sqrt(Math.max(1, v)); A.vel.z += f.z * 16 * Math.sqrt(Math.max(1, v)); A.vy *= .75; bx.crouch = false; msg('🐯 ' + tr('Atılış!'), .6); } sfx('whoosh', { gain: .5 }); }
        if (A.onGround && !bx.pg && bx.jb) { bx.land = .35; for (let i = 0; i < 8; i++) A.spawnDust(A.pos.x, A.pos.y + .05, A.pos.z, .6 * v, .8, 0, 0, 0xcdbb96); }   // iniş: gövde çöker, toz kalkar
        if (A.onGround) bx.jb = false; bx.pg = A.onGround; bx.land = Math.max(0, (bx.land || 0) - dt);
        // 🧗 tırman: önünde duvar varsa ve ona doğru gidiyorsan yukarı çık
        const f = fwd(V3()), P0 = A.pos, into = A.vel.x * f.x + A.vel.z * f.z; let wall = false;
        if (A.canAct) { const o = V3(P0.x, P0.y + .7 * v, P0.z), r = A.web.ray(o, f, .9 * v + .45); wall = r.kind === 'obs' && r.t < .9 * v + .45 && (into > .4 || (A.keys && A.keys.KeyW)); }
        if (wall) { bx.climb = Math.min(1, bx.climb + dt * 6); A.vy = Math.max(A.vy, 5.5 * Math.pow(Math.max(1, v), .5)); A.onGround = false; if (Math.random() < dt * 8) beep(300, 260, .04, 'square', .02); }
        else { if (bx.climb > .5 && !A.onGround) { A.vy = Math.max(A.vy, 3.5 * Math.pow(Math.max(1, v), .5)); A.vel.x += f.x * 3; A.vel.z += f.z * 3; } bx.climb = Math.max(0, bx.climb - dt * 4); }
        // 🦵 yürüyüş / koşu (adım sıklığı hızla artar, koşarken gövde esner)
        const sp = Math.hypot(A.vel.x, A.vel.z) / Math.max(.05, ch.scale.x || 1), w = Math.min(1, sp / 3.2), run = clamp((sp - 3) / 4, 0, 1), air = !A.onGround && !wall;
        bx.ph += dt * (2.5 + sp * 1.7) * (w > .05 ? 1 : 0); const k = 1 - Math.exp(-dt * 12), cr = bx.crouch ? 1 : 0, ld = bx.land / .35;
        const turn = clamp(((A.facing - (bx.lf ?? A.facing) + PI * 3) % TAU - PI) / Math.max(dt, .001), -6, 6); bx.lf = A.facing; bx.turn = lerp(bx.turn || 0, turn, 1 - Math.exp(-dt * 6));
        const breath = Math.sin(t * (2 + w * 3)) * (.02 + w * .01);
        U.root.position.y = lerp(U.root.position.y, -cr * .32 - ld * .18 + Math.abs(Math.sin(bx.ph)) * (.05 + run * .05) * w, k); U.root.rotation.x = lerp(U.root.rotation.x, -bx.climb * 1.25 + (air ? -.12 : 0), k);
        U.front.rotation.x = lerp(U.front.rotation.x, Math.sin(bx.ph * 2) * .06 * run, k); U.rear.rotation.x = lerp(U.rear.rotation.x, -Math.sin(bx.ph * 2) * .06 * run, k);
        U.front.rotation.y = lerp(U.front.rotation.y, clamp(bx.turn * .05, -.25, .25), k); U.rear.rotation.y = lerp(U.rear.rotation.y, clamp(-bx.turn * .05, -.25, .25), k);
        U.body.scale.set(1 + breath, 1 + breath, 1); U.body.rotation.z = lerp(U.body.rotation.z, clamp(-bx.turn * .03, -.15, .15), k);
        for (const L of U.legs) { const s = Math.sin(bx.ph + L.off), lift = Math.max(0, -s);
          L.hip.rotation.x = lerp(L.hip.rotation.x, air ? (L.front ? -.7 : .6) : cr ? (L.front ? -.55 : .55) : s * (.65 + run * .25) * w, k);
          L.knee.rotation.x = lerp(L.knee.rotation.x, air ? (L.front ? .3 : .9) : cr ? (L.front ? 1.1 : -1.1) * .8 : lift * (.9 + run * .3) * w * (L.front ? 1 : -1), k);
          L.ank.rotation.x = lerp(L.ank.rotation.x, -(L.hip.rotation.x + L.knee.rotation.x) * .8 + lift * .4 * w * (L.front ? 1 : -1), k);   // pençe yere paralel kalır
          kCurl(L.paw, air ? .65 : .22 + lift * .35 * w); }
        // 🐍 kuyruk dalga + uç el açılıp kapanır
        U.tail.forEach((s, i) => { s.rotation.y = Math.sin(t * (2.6 + w * 2) - i * .5) * (.14 + w * .08) + clamp(-bx.turn * .02, -.12, .12); s.rotation.x = .035 + (air ? -.06 : 0) + (cr ? .05 : 0) - (i > 6 ? .06 : 0); });
        kCurl(U.tipH, .35 + Math.sin(t * 1.7) * .3);
        // 🫁 göğüs, boyun, baş: nişana bakar, nefes alır, kükrer
        U.chest.rotation.x = lerp(U.chest.rotation.x, cr * .35 - bx.climb * .2 + Math.sin(bx.ph * 2) * .04 * run, k);
        const ap = A.pitch || 0, aimY = (() => { const d = aim(tv3); return Math.atan2(d.x, d.z); })(), hy = clamp(((aimY - A.facing + PI * 3) % TAU) - PI, -1, 1);
        U.neck.rotation.y = lerp(U.neck.rotation.y, hy * .45, k); U.head.rotation.y = lerp(U.head.rotation.y, hy * .45, k); U.head.rotation.x = lerp(U.head.rotation.x, clamp(-ap, -.6, .6) * .5 + breath * 2, k);
        U.jaw.rotation.x = lerp(U.jaw.rotation.x, bx.roar > 0 ? .55 : bx.clawT > 0 ? .25 : .03 + Math.max(0, breath) * 1.5, 1 - Math.exp(-dt * 18));
        bx.blink = (bx.blink ?? 2.5) - dt; const bl = bx.blink < 0 ? .1 : 1; if (bx.blink < -.12) bx.blink = 1.8 + Math.random() * 3;
        U.eyes.forEach((e, i) => { if (i % 2 === 0) e.scale.y = lerp(e.scale.y, bl, .6); else { bx.ear = (bx.ear ?? 3) - dt; e.rotation.x = bx.ear < 0 ? Math.sin(-bx.ear * 30) * .35 : lerp(e.rotation.x, cr * .5, k); if (bx.ear < -.25) bx.ear = 2 + Math.random() * 4; } });
        // 💪 kollar: boştayken adımla sallanır, eller atılırken nişana uzanır, pençede savrulur
        for (const a of U.arms) { const S = a.s < 0 ? this.SL : this.SR, busy = S.st !== 'dock' || S.held, cl = bx.clawT > 0 && bx.clawS === a.s;
          a.sh.rotation.x = lerp(a.sh.rotation.x, cl ? -2.6 + (1 - bx.clawT / .32) * 2.4 : busy ? -1.55 - clamp(ap, -1, 1) * .5 : -.9 + Math.sin(bx.ph + (a.s < 0 ? 0 : PI)) * .25 * w, cl ? 1 - Math.exp(-dt * 30) : k);
          a.sh.rotation.y = lerp(a.sh.rotation.y, busy ? hy * .6 : 0, k); a.sh.rotation.z = a.s * -.15; a.el.rotation.x = lerp(a.el.rotation.x, busy ? -.15 : -.6, k); }
        // 🐾 pençe atarken tırnaklar uzar · parmak dikenler koşunca dalgalanır · damarlar nefesle parlar
        const cx = 1 + (bx.clawT > 0 ? 1.4 : 0) + (cr ? .4 : 0); for (const c of U.claws) c.scale.y = lerp(c.scale.y, cx, 1 - Math.exp(-dt * 20));
        U.spikes.forEach((s, i) => { s.rotation.x = -.55 + Math.sin(t * 6 - i * .6) * .08 * (w + bx.roar * 2) - cr * .25; });
        for (const vm of U.veins) vm.emissiveIntensity = 1.1 + Math.sin(t * 3) * .4 + bx.roar * 3 + (bx.clawT > 0 ? 1.5 : 0);
        if (bx.stompT > .4) U.root.rotation.z = Math.sin((.7 - bx.stompT) * 30) * .04; else U.root.rotation.z = 0;
        if (bHud && bHud.t.textContent !== szTxt(v)) bHud.t.textContent = szTxt(v);
      },
      /* ---------- 🤏 tutma modu: kap, getir, fırlat ---------- */
      grab(S) {
        const k = S.kind; let c = null;
        if (k === 'npc' && S.ref) { const n = S.ref; if (n.state !== 'thrown' && n.state !== 'held') { n.state = 'held'; c = { type: 'npc', ref: n }; bubble(n.holder, '😮', 1.4); } }
        else if (k === 'ball' && S.ref) c = { type: 'ball', ref: S.ref };
        else if (k === 'mon' && S.mon && !S.mon.bossProxy && A.monAlive(S.mon)) { S.mon.state = 'held'; c = { type: 'mon', ref: S.mon }; }
        else if (S.ob) { const SL = G.slotHolders || {}; for (const sl of ['rock', 'crate', 'lamp', 'bush', 'tree', 'pine', 'bench']) { const h = (SL[sl] || []).find(x => x.userData.obs === S.ob && x.visible && !x.userData.smashed); if (h) { const u = smInfo(h); u.home = u.home || h.position.clone(); u.grabbed = true; if (u.obs) { u.obPass = u.obs.pass; u.obs.pass = true; } c = { type: 'obj', ref: h, r: u.__r }; break; } } }
        else { const pr = PROPS.find(x => x.m && x.m.position.distanceTo(S.goal) < 1.2); if (pr) c = { type: 'prop', ref: pr }; }
        if (c) { S.carry = c; sfx('robohit', { gain: .4 }); beep(700, 1000, .08, 'square', .05); } else { sfx('robohit', { gain: .3 }); for (let i = 0; i < 4; i++) A.spawnDust(S.goal.x, S.goal.y, S.goal.z, .25, .3, 0, 0, 0xdddddd); }
      },
      carryPos(S, out, c = S.carry) { const base = S.st === 'dock' ? this.muzzle(S, out) : out.copy(S.p); if (S.st === 'dock') { const d = aim(tv3); base.addScaledVector(d, .6 + (c.r || .3) * .8); } return base; },
      carryTick(S) {
        const c = S.carry; if (!c) return; const p = this.carryPos(S, V3());
        if (c.type === 'npc') { const n = c.ref; n.holder.position.set(p.x, p.y - 1, p.z); n.vel && n.vel.set(0, 0, 0); if (S.st === 'dock') { const P0 = A.pos; fwd(tv3); n.holder.position.set(P0.x + tv3.x * 1.6, A.groundAt(P0.x + tv3.x * 1.6, P0.z + tv3.z * 1.6, P0.y + 1), P0.z + tv3.z * 1.6); n.state = 'idle'; n.timer = 2; n.facing = Math.atan2(P0.x - n.holder.position.x, P0.z - n.holder.position.z); bubble(n.holder, '👋', 1.6); S.carry = null; } }
        else if (c.type === 'ball') { c.ref.m.position.copy(p); c.ref.v.set(0, 0, 0); }
        else if (c.type === 'mon') { const m = c.ref; if (m.state === 'dead' || m.state === 'gone') { S.carry = null; return; } m.holder.position.set(p.x, p.y - 1.2, p.z); m.vel.set(0, 0, 0); m.state = 'held'; }
        else if (c.type === 'obj') { c.ref.position.set(p.x, p.y - (c.r || .5) * .5, p.z); }
        else if (c.type === 'prop') { c.ref.m.position.copy(p); }
      },
      throwCarry(S) {
        const c = S.carry; if (!c) return; const d = aim(V3()).normalize(), p = this.carryPos(S, V3(), c); S.carry = null; S.rec = 1; sfx('throw', { gain: .7 }); beep(300, 120, .15, 'sawtooth', .06);
        if (c.type === 'ball') { c.ref.v.copy(d).multiplyScalar(34); c.ref.v.y += 3; }
        else if (c.type === 'mon') { const m = c.ref; m.state = 'wander'; m.holder.position.y = Math.max(m.holder.position.y, 0); m.vel.copy(d).setY(0).multiplyScalar(22); A.hurtMon(m, 70, V3(d.x, 0, d.z).normalize()); }
        else if (c.type === 'obj' || c.type === 'prop') {
          const h = c.type === 'obj' ? c.ref : c.ref.m, self = this;
          const pr = { p: p.clone(), v: d.clone().multiplyScalar(30).add(V3(0, 3, 0)), t: 0 };
          GLOBAL.push(function fly(dt) {
            pr.t += dt; pr.v.y -= 16 * dt; pr.p.addScaledVector(pr.v, dt); h.position.copy(pr.p); h.rotation.x += dt * 4; const gy = A.groundAt(pr.p.x, pr.p.z, pr.p.y + .5);
            let hit = pr.p.y <= gy + .2 || pr.t > 6; eachNpc(pr.p, 1.2, (n, dd, q) => { if (pr.p.y < q.y + 2) { knock(n, V3(pr.v.x, 0, pr.v.z).normalize(), 8, 4); hit = true; } });
            for (const m of A.monsters) if (A.monAlive(m) && m.holder.position.distanceTo(pr.p) < 2) { A.hurtMon(m, 120, V3(pr.v.x, 0, pr.v.z).normalize()); hit = true; }
            try { const D = window.__devler; if (D && D.D && D.D.on) { const g = D.near(pr.p, .5).find(gg => pr.p.y < gg.H); if (g) { D.hit(pr.p, 1.5); hit = true; } } } catch (e) {}
            if (!hit) { const r = A.web.ray(pr.p.clone(), pr.v.clone().normalize(), pr.v.length() * dt + .4); if (r.kind !== 'sky' && r.t < pr.v.length() * dt + .4 && !(r.ob && r.ob === h.userData.obs)) hit = true; }
            if (hit) { const i = GLOBAL.indexOf(fly); if (i >= 0) GLOBAL.splice(i, 1); h.rotation.x = 0;
              if (c.type === 'obj') { const u = h.userData; h.position.copy(pr.p); shatter(h); const sm = SMASH.find(o => o.h === h); if (sm) sm.home = u.home; } else { const q = pr.p; burst(q.x, q.y + .3, q.z, 14, { c: 0xb5834a, s: .07, geo: 'b', life: 1.2, sp: 5, up: 5, floor: true }); removeProp(c.ref); }
              sfx('slam', { at: pr.p, gain: .6 }); A.shake = Math.max(A.shake, .15); for (let i = 0; i < 12; i++) A.spawnDust(pr.p.x, gy, pr.p.z, 1.2, 1.5, 0, 0, 0xb5aa98); }
          });
        }
        else if (c.type === 'npc') { const n = c.ref; n.state = 'idle'; n.timer = 1; }
      },
      dropCarry() { for (const S of [this.SL, this.SR]) { if (!S || !S.carry) continue; const c = S.carry; S.carry = null;
        if (c.type === 'npc') { const n = c.ref, q = n.holder.position; q.y = A.groundAt(q.x, q.z, q.y + 1); n.state = 'idle'; n.timer = 1; }
        else if (c.type === 'mon') { c.ref.state = 'wander'; c.ref.holder.position.y = Math.max(0, A.groundAt(c.ref.holder.position.x, c.ref.holder.position.z, c.ref.holder.position.y + 1)); }
        else if (c.type === 'obj') { const h = c.ref, u = h.userData; if (u.home) h.position.copy(u.home); u.grabbed = false; if (u.obs) u.obs.pass = !!u.obPass; } } },
      /* ---------- 👏 alkış modu: iki el oraya uçar, çarpışır, şok dalgası ---------- */
      clapGo() {
        const C = this.clap; if (!C) return; const k = Math.min(1, C.t / 1.4), o = A.camera.position.clone(), d = aim(V3()).normalize(), r = A.web.ray(o, d, 90), hn = kRayNpc(o, d, r.t);
        const ctr = o.clone().addScaledVector(d, Math.max(3, Math.min(hn ? hn.t : r.t, 90) - .3)); C.st = 'go'; C.k = k; C.c = ctr; C.t = 0; const side = V3(-d.z, 0, d.x).normalize();
        for (const S of [this.SL, this.SR]) { this.muzzle(S, S.p); S.goal.copy(ctr).addScaledVector(side, S.s * .25); S.dir.subVectors(S.goal, S.p).normalize(); S.st = 'clap'; S.spd = Math.max(70, S.p.distanceTo(S.goal) * 2.6); S.vmH.g.visible = S.tpH.g.visible = false; S.fl.g.visible = true; S.fl.g.position.copy(S.p); }
        sfx('thwip', { gain: .8 }); beep(260, 140, .15, 'sawtooth', .07);
      },
      clapBoom(c, k) {
        const R = 5 + k * 8; netEv('bm', c.x, c.y, c.z, R * .6, 0xfff3c0); hiss(.12, .9, 4500, 2); beep(1200, 300, .12, 'square', .12); sfx('boom', { at: c, gain: .5 + k * .5 }); A.shake = Math.max(A.shake, .15 + k * .3);
        for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; bit(c.x, c.y, c.z, Math.cos(a) * (8 + k * 10), rnd(-1, 2), Math.sin(a) * (8 + k * 10), { c: 0xffffff, s: .07, g: 0, drag: 2.5, life: .5, grow: 2 }); }
        burst(c.x, c.y, c.z, 14, { c: pick([KCOL.L, KCOL.R]), glow: 3, s: .05, g: 0, life: .4, sp: 6, up: 2 });
        eachNpc(c, R, (n, dd, q) => { tv.set(q.x - c.x, 0, q.z - c.z); if (tv.lengthSq() < 1e-4) tv.set(1, 0, 0); tv.normalize(); knock(n, tv, 6 + k * 6, 3 + k * 3); bubble(n.holder, '😵', 1.3); });
        for (const m of A.monsters) if (A.monAlive(m) && m.holder.position.distanceTo(c) < R + 1) A.hurtMon(m, 60 + k * 100, V3(m.holder.position.x - c.x, 0, m.holder.position.z - c.z).normalize());
        { const b = A.bossInfo(); if (b && Math.hypot(b.x - c.x, b.z - c.z) < R + b.R) A.hitBoss(60 + k * 120, c); }
        for (const b of BALLS) { const q = b.m.position, d = q.distanceTo(c); if (d < R) { tv.subVectors(q, c).normalize(); b.v.addScaledVector(tv, 16); b.v.y += 6; } }
        try { const D = window.__devler; if (D && D.D && D.D.on) D.hit(c, 1 + k * 1.5); } catch (e) {}
        const L = getLight('kolC'); if (L) { L.color.setHex(0xfff3c0); L.distance = R * 3; L.intensity = 5 + k * 5; L.position.copy(c); setTimeout(() => freeLight('kolC'), 250); }
      },
      clapTick(dt) {
        const C = this.clap; if (!C) return; C.t += dt;
        if (C.st === 'ch') { const k = Math.min(1, C.t / 1.4); for (const S of [this.SL, this.SR]) for (const h of [S.vmH, S.tpH]) h.gm.emissiveIntensity = k * 1.6; if (C.t > 4) this.clapGo(); return; }
        let met = 0; for (const S of [this.SL, this.SR]) { if (S.st !== 'clap') { met++; continue; } tv.subVectors(S.goal, S.p); const d = tv.length(), step = S.spd * dt; if (d <= step) { S.p.copy(S.goal); met++; } else S.p.addScaledVector(tv.multiplyScalar(1 / d), step); S.fl.g.position.copy(S.p); tv.copy(C.c); S.fl.g.lookAt(tv); }
        if (met >= 2 && C.st === 'go') { C.st = 'done'; this.clapBoom(C.c, C.k); for (const S of [this.SL, this.SR]) { S.st = 'back'; for (const h of [S.vmH, S.tpH]) h.gm.emissiveIntensity = 0; } this.clap = null; }
      },
      /* ---------- 🚁 pervane modu: sol basılı yüksel, sağ basılı baktığın yöne uç ---------- */
      propTick(dt) {
        const L = this.SL.held, R = this.SR.held, on = (L || R) && A.canAct; this.propK = lerp(this.propK || 0, on ? 1 : 0, 1 - Math.exp(-dt * 6));
        for (const S of [this.SL, this.SR]) for (const h of [S.tpH, S.vmH]) h.g.rotation.z += dt * this.propK * 34 * S.s;
        if (!on) { if (this.whirr) { this.whirr.stop(); this.whirr = null; } return; }
        if (!this.whirr) this.whirr = loopSnd('sawtooth', .03, 70); this.whirr.set(.03 + this.propK * .04, 60 + this.propK * 50);
        const d = aim(V3()).normalize(), k = 1 - Math.exp(-dt * 5), sp = L && R ? 28 : 18; A.vy += 20 * dt;   // yerçekimini karşıla
        if (R) { A.vel.x = lerp(A.vel.x, d.x * sp, k); A.vel.z = lerp(A.vel.z, d.z * sp, k); A.vy = lerp(A.vy, d.y * sp + (L ? 4 : 1.5), k); }
        else { A.vy = lerp(A.vy, 7.5, k); A.vel.x *= Math.exp(-dt * .8); A.vel.z *= Math.exp(-dt * .8); }
        A.onGround = false; const p = A.pos; if (Math.random() < dt * 30) bit(p.x + rnd(-.6, .6), p.y + rnd(-.2, .3), p.z + rnd(-.6, .6), rnd(-1, 1), -4, rnd(-1, 1), { c: 0xffffff, s: .05, g: 0, drag: 2, life: .4, grow: 2 });
        if (p.y - A.groundAt(p.x, p.z, p.y) < 3 && Math.random() < dt * 20) A.spawnDust(p.x, A.groundAt(p.x, p.z, p.y), p.z, 2, .8, 0, 0, 0xcdbb96);
      },
      arrive(S) {
        const k = S.kind;
        if (KMODES[this.mi || 0][0] === 'tut') { this.grab(S); S.st = 'back'; return; }
        if (k === 'npc' && S.ref) { const n = S.ref, q = n.holder.position; tv.subVectors(A.pos, q).setY(0); const d = tv.length(); tv.normalize(); if (!A.fling(n, tv.multiplyScalar(Math.min(16, d * 1.15)), 7)) knock(n, tv, 6, 4); bubble(n.holder, '😵', 1.5); sfx('punch', { gain: .4 }); S.st = 'back'; return; }
        if (k === 'ball' && S.ref) { const b = S.ref; tv.subVectors(A.pos, b.m.position); const d = tv.length(); tv.normalize(); b.v.copy(tv).multiplyScalar(Math.min(20, d * 1.3 + 3)); b.v.y += 5; sfx('kick', { gain: .4 }); S.st = 'back'; return; }
        if (k === 'sky' || !S.held) { if (k !== 'sky') { sfx('robohit', { gain: .35 }); for (let i = 0; i < 4; i++) A.spawnDust(S.goal.x, S.goal.y, S.goal.z, .25, .3, 0, 0, 0xdddddd); } S.st = 'back'; return; }
        this.latch(S);
      },
      // 👊 yumruğun önüne çıkan: insan, top, duvar / yer
      fistStep(S, step) {
        const p = S.p, d = S.dir;
        for (const m of A.monsters) { if (S.hit.has(m) || !A.monAlive(m)) continue; const q = m.holder.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 1 && p.y > q.y - .3 && p.y < q.y + 2.8) { S.hit.add(m); if (S.purple) { purpleBoom(p.clone(), 7); S.st = 'back'; return true; } A.hurtMon(m, S.fire ? 90 : 40, V3(d.x, 0, d.z).normalize()); sfx('punch'); } }
        { const b = A.bossInfo(); if (b && !S.hit.has('boss') && Math.hypot(b.x - p.x, b.z - p.z) < b.R + .4 && p.y > b.y - .5 && p.y < b.y + b.H) { S.hit.add('boss'); if (S.purple) { purpleBoom(p.clone(), 7); S.st = 'back'; return true; } A.hitBoss(S.fire ? 120 : 50, p); } }
        try { const D = window.__devler; if (D && D.D && D.D.on && !S.hit.has('dev')) { const g = D.near(p, .4).find(gg => p.y < gg.H * 1.05); if (g) { S.hit.add('dev'); if (S.purple) { purpleBoom(p.clone(), 7); S.st = 'back'; return true; } D.hit(p, 1); } } } catch (e) {}
        for (const n of A.npcs) { if (S.hit.has(n) || !human(n)) continue; const q = n.holder.position; if (Math.hypot(q.x - p.x, q.z - p.z) < .7 && p.y > q.y - .2 && p.y < q.y + 2.1) { S.hit.add(n); this.punchNpc(S, n); return true; } }
        for (const b of BALLS) if (b.m.position.distanceTo(p) < .55) { b.v.copy(d).multiplyScalar(S.fire ? 34 : 22); b.v.y += 4; sfx('kick'); }
        for (const c of propsOf('cone')) if (!c.fall && c.m.position.distanceTo(p) < .6) { c.fall = .01; if (c.obs) c.obs.pass = true; c.m.rotation.order = 'YXZ'; c.m.rotation.y = Math.atan2(d.x, d.z); knockWood(); }
        const r = A.web.ray(p.clone().addScaledVector(d, -.5), d, step + .65); if (r.kind !== 'sky' && r.t <= step + .65) { p.copy(r.p).addScaledVector(d, -.15); this.impact(S, r.p); return true; }   // ışın biraz geriden: yakın yüzey kaçmasın
        return false;
      },
      punchNpc(S, n) {
        const d = tv3.set(S.dir.x, 0, S.dir.z).normalize(), q = n.holder.position;
        if (S.purple) { knock(n, d, 12, 7); purpleBoom(q.clone(), 7); S.st = 'back'; return; }
        if (S.fire) {
          if (!A.fling(n, V3(d.x * 26, 0, d.z * 26), 11)) knock(n, d, 14, 8);
          bubble(n.holder, '😵', 2); sfx('boom', { gain: .6 }); sfx('punch'); A.shake = Math.max(A.shake, .35);
          burst(q.x, q.y + 1.2, q.z, 26, { c: pick([0xff6a00, 0xffc531, 0xff2a00]), glow: 2.5, s: .05, g: -1, life: .7, sp: 4, up: 3 });
          eachNpc(q, 3.2, (m, dd, mq) => { if (m === n) return; tv.set(mq.x - q.x, 0, mq.z - q.z).normalize(); knock(m, tv, 7, 5); bubble(m.holder, '😵', 1.4); });
        } else { knock(n, d, 8, 4); bubble(n.holder, '😵', 1.4); wobble(n, 1.2, .2, 14); sfx('punch'); }
        S.st = 'back';
      },
      impact(S, p) {
        if (S.purple) { purpleBoom(p.clone(), 7.5); S.st = 'back'; return; }
        if (S.fire) { burst(p.x, p.y + .1, p.z, 30, { c: pick([0xff6a00, 0xffc531, 0xff2a00]), glow: 2.5, s: .06, g: -1.5, life: .8, sp: 4, up: 4 }); for (let i = 0; i < 14; i++) A.spawnDust(p.x, p.y, p.z, .8, 1.4, 0, 0, 0x777777); sfx('boom', { gain: .5 }); A.shake = Math.max(A.shake, .25);
          for (const f of propsOf('fire')) if (!f.lit && f.m.position.distanceTo(p) < 2.5) { fireLight(f); msg('🔥 ' + tr('Alevli yumrukla ateşi yaktın!'), 1.4); }
          eachNpc(p, 3, (m, dd, mq) => { tv.set(mq.x - p.x, 0, mq.z - p.z).normalize(); knock(m, tv, 7, 5); bubble(m.holder, '😵', 1.4); }); }
        else { for (let i = 0; i < 6; i++) A.spawnDust(p.x, p.y, p.z, .35, .5, 0, 0, 0xcccccc); sfx('robohit', { gain: .45 }); A.shake = Math.max(A.shake, .06); }
        S.st = 'back';
      },
      // 🔫 tek atış (taramalıda tekrarlanır)
      shoot(S, auto) {
        if (!A.canAct) return; const o = A.camera.position.clone(), d = aim(V3()); if (auto) { d.x += rnd(-.022, .022); d.y += rnd(-.018, .018); d.z += rnd(-.022, .022); } d.normalize();
        const r = A.web.ray(o, d, 150); let t = r.t, n = null; const hn = kRayNpc(o, d, t); if (hn) { t = hn.t; n = hn.n; } const hb = kRayBall(o, d, t);
        const hp = o.clone().addScaledVector(d, hb ? hb.t : t), mz = worldOf(this.fp() ? S.vmH.tip : S.tpH.tip, V3());
        kSet(S.trac, mz, hp); S.trac.material.opacity = .95; S.trT = .06; S.rec = 1; if (netOn() && KT.length < 16) KT.push([...v2a(mz), ...v2a(hp)]);
        burst(mz.x, mz.y, mz.z, 3, { c: 0xfff1a8, glow: 3, s: .03, g: 0, life: .07, sp: 1, up: .5 });
        const L = getLight('kolG' + S.s); if (L) { L.color.setHex(0xffd27a); L.distance = 8; L.intensity = 4; L.position.copy(mz); } S.flT = .05;
        sfx('gun', { gain: auto ? .35 : .55 }); beep(S.s < 0 ? 820 : 700, 180, .06, 'square', .05);
        if (hb) { hb.b.v.addScaledVector(d, 12); hb.b.v.y += 3; }
        else if (n) { if ((n.__kolT || 0) < A.time) { n.__kolT = A.time + .35; tv.set(d.x, 0, d.z).normalize(); knock(n, tv, 3, 2.5); bubble(n.holder, '😵', 1.2); } const q = n.holder.position; burst(hp.x, hp.y, hp.z, 5, { c: 0xffffff, s: .03, life: .3, sp: 1.5, up: 1 }); }
        else if (r.kind !== 'sky') { burst(hp.x, hp.y, hp.z, 6, { c: pick([0xfff1a8, 0xffc531]), glow: 2, s: .025, life: .3, sp: 2.5, up: 2 }); A.spawnDust(hp.x, hp.y, hp.z, .15, .3, 0, 0, 0xaaaaaa); for (const c of propsOf('cone')) if (!c.fall && c.m.position.distanceTo(hp) < .6) { c.fall = .01; if (c.obs) c.obs.pass = true; } }
      },
      arms(ap) { if (this.propK > .1) return { R: [-2.95, .15, -.25], L: [-2.95, -.15, -.25], k: 14 }; if (this.fp()) return { R: [-.2, .05, -.12], L: [-.2, -.05, -.12], k: 12 }; const r = s => (this.side(s) && this.side(s).rec > .3 ? .25 : 0); return { R: [-PI / 2 + ap - r(1), .08, -.1], L: [-PI / 2 + ap - r(-1), -.08, -.1], k: 16 }; },
      tick(dt) {
        if (!this.SL) return;
        flipTick(dt, this); if (this.bx) this.beastTick(dt);
        this.hudT = (this.hudT || 0) - dt; if (this.hudT <= 0) { this.hudT = .3; this.hudMode(); }
        { const mm = KMODES[this.mi || 0][0]; if (mm === 'pervane') this.propTick(dt); else if (this.whirr) { this.whirr.stop(); this.whirr = null; this.propK = 0; } this.clapTick(dt); for (const S of [this.SL, this.SR]) if (S.carry) this.carryTick(S); }
        // 👁️ yakınlaşarak 1. şahısa geçiş
        const Z = this.bx ? null : this.zoom; if (Z) { Z.t += dt; const k = Math.min(1, Z.t / .55), e = k * k * (3 - 2 * k); A.dist = lerp(Z.d0, A.DIST_MIN, e); if (k >= 1) { this.zoom = null; if (!A.FPT.on) { A.fpToggle(); this.fpMine = A.FPT.on; A.FPT.prev = Math.max(A.FP_DIST + .6, Z.d0); A.FPT.z = 1.45; this.punchZ = 1; } } }
        if (this.punchZ) { this.punchZ = Math.max(0, this.punchZ - dt * 2.4); if (A.FPT.on) A.FPT.z = 1 + .45 * this.punchZ * this.punchZ; }
        const m = KMODES[this.mi || 0][0], W = A.web.W;
        for (const S of [this.SL, this.SR]) {
          S.rec = Math.max(0, S.rec - dt * 7); S.ht += dt;
          if (S.trT > 0) { S.trT -= dt; S.trac.material.opacity = Math.max(0, S.trT / .06) * .95; if (S.trT <= 0) S.trac.visible = false; }
          if (S.flT > 0) { S.flT -= dt; if (S.flT <= 0) freeLight('kolG' + S.s); }
          // 🔫 taramalı
          if (m === 'silah' && S.held) { S.autoT -= dt; if (S.autoT <= 0) { S.autoT = .085; this.shoot(S, true); } }
          // 👊 basılı: titre, alev al
          if (m === 'yumruk' && S.held && S.st === 'dock') {
            if (S.ht > .25) { const was = S.charge; S.charge = Math.min(1, (S.ht - .25) / .8); const k = S.charge; for (const h of [S.vmH, S.tpH]) h.gm.emissiveIntensity = k * 1.8;
              const hp = worldOf(this.fp() ? S.vmH.g : S.tpH.g, V3()); const fpk = this.fp() ? .45 : 1; if (Math.random() < dt * (8 + 34 * k)) bit(hp.x + rnd(-.04, .04), hp.y + rnd(-.02, .04), hp.z + rnd(-.04, .04), rnd(-.15, .15), rnd(.5, 1.3), rnd(-.15, .15), { c: pick([0xff6a00, 0xffc531, 0xff2a00]), glow: 2.6, s: (.02 + k * .018) * fpk, g: -1, life: .25 + k * .15 });
              const L = getLight('kolF' + S.s); if (L) { L.color.setHex(0xff7a1a); L.distance = 6; L.intensity = k * 3; L.position.copy(hp); }
              if (was < 1 && S.charge >= 1) { msg('🔥 ' + tr('Alevli yumruk hazır — bırak! (daha uzun bas: mor)'), 1.2); sfx('torch'); beep(200, 600, .25, 'sawtooth', .07); }
              if (!S.pur && S.ht > 2.6) { S.pur = true; msg('💜 ' + tr('MOR YUMRUK hazır — vurduğun ev, bina, ağaç parçalanır; canavarlara tek atar!'), 2); beep(120, 900, .5, 'sawtooth', .1); hiss(.6, .3, 600, .6); A.shake = Math.max(A.shake, .12); }
              if (S.pur) { for (const h of [S.vmH, S.tpH]) { h.gm.emissive.setHex(0x9a3cff); h.gm.emissiveIntensity = 2.4 + Math.sin(A.time * 30) * .6; } if (Math.random() < dt * 40) bit(hp.x + rnd(-.06, .06), hp.y + rnd(-.03, .06), hp.z + rnd(-.06, .06), rnd(-.3, .3), rnd(.4, 1.2), rnd(-.3, .3), { c: pick([0xb46bff, 0x8a2be2, 0xe0b0ff]), glow: 3, s: .03 * fpk, g: -1, life: .35 }); if (L) { L.color.setHex(0xb46bff); L.intensity = 4; } }
              if (!this.crack) this.crack = loopSnd('noise', .05, 900); this.crack.set(.03 + k * .09, 700 + k * 900); }
          } else if (this.crack && !this.SL.held && !this.SR.held) { this.crack.stop(); this.crack = null; }
          // ✋ / 👊 uçuş
          if (S.st === 'out') {
            const step = S.spd * dt;
            if (m === 'el' || m === 'tut') { tv.subVectors(S.goal, S.p); const d = tv.length(); if (d <= step) { S.p.copy(S.goal); this.arrive(S); } else S.p.addScaledVector(tv.multiplyScalar(1 / d), step); }
            else { const n = Math.max(1, Math.ceil(step / .5)); let done = false; for (let i = 0; i < n && !done; i++) { S.p.addScaledVector(S.dir, step / n); S.trav += step / n; done = this.fistStep(S, step / n); } if (!done && S.trav > S.max) S.st = 'back';
              if (S.fire) { const p = S.p; for (let i = 0; i < 3; i++) bit(p.x + rnd(-.08, .08), p.y + rnd(-.08, .08), p.z + rnd(-.08, .08), -S.dir.x * 2 + rnd(-.5, .5), rnd(.2, 1.2), -S.dir.z * 2 + rnd(-.5, .5), { c: S.purple ? pick([0xb46bff, 0x8a2be2, 0xe0b0ff]) : pick([0xff6a00, 0xffc531, 0xff2a00]), glow: 2.6, s: S.purple ? .08 : .05, g: -1, life: .35 }); const L = getLight('kolF' + S.s); if (L) { L.color.setHex(0xff7a1a); L.distance = 9; L.intensity = 3.5; L.position.copy(p); } } }
            if (S.st !== 'latch') { S.fl.g.position.copy(S.p); tv.copy(S.p).add(S.dir); S.fl.g.lookAt(tv); }
          }
          if (S.st === 'latch') {
            if (!S.held) { this.unlatch(S); S.st = 'back'; }
            else if (S.zip) { tv.subVectors(S.goal, A.pos); tv.y -= 1; const d = tv.length();
              if (S.far && d < 24 && S.goal.y > A.pos.y + 4) { S.zip = S.far = false; this.anchor = S; A.web.attach(S.goal.clone(), 'kolatar'); try { A.web.W.fling = true; } catch (e) {} }   // yaklaşınca sallanmaya geç
              else if (d < 2.2 || S.ht > 14) { this.unlatch(S); S.st = 'back'; A.vy = Math.max(A.vy, 4); } else { tv.normalize(); const zs = Math.min(80, Math.max(this.hucum ? 34 : 24, d * .85)); A.vel.x = tv.x * zs; A.vel.z = tv.z * zs; A.vy = tv.y * zs + 2.5; A.onGround = false; } }
            else if (this.anchor === S && !(W.att && W.ext === 'kolatar')) { this.anchor = null; S.st = 'back'; }
            else if (this.anchor === S && !S.long && S.goal.y > A.pos.y + 2.2) { if (W.R <= W.Rt + .1) W.Rt = Math.max(3, W.Rt - 4.5 * dt); }   // 🕸️ yakın tavana tutununca yavaşça yüksel (uzaksa uzun ipte alçaktan sallanırsın)
          }
          if (S.st === 'back') { const mz = this.muzzle(S, tv2); tv.subVectors(mz, S.p); const d = tv.length(), step = Math.max(KBACK, d * 2.2) * dt; if (d <= Math.max(.35, step)) { this.dock(S); beep(900, 1300, .04, 'square', .04); } else { S.p.addScaledVector(tv.multiplyScalar(1 / d), step); S.fl.g.position.copy(S.p); tv.copy(S.p).sub(mz).add(S.p); S.fl.g.lookAt(tv); } }
          if (S.st === 'dock' && S.fire) { S.fire = false; S.fl.gm.emissiveIntensity = 0; freeLight('kolF' + S.s); }
        }
      },
      // kamera yerleştikten sonra: 1. şahıs görünümü, kablolar, nişangâh
      post(dt) {
        flipPost();
        if (!this.SL) return; const fp = this.fp() && !this.bx, C = A.camera; this.vm.visible = fp;
        for (const S of [this.SL, this.SR]) S.tp.visible = !fp;
        if (fp) { this.vm.position.copy(C.position); this.vm.quaternion.copy(C.quaternion); const sp = Math.min(1, Math.hypot(A.vel.x, A.vel.z) / 8), t = A.time;
          const el = KMODES[this.mi || 0][0] === 'el';
          for (const S of [this.SL, this.SR]) { const ch = S.held && KMODES[this.mi || 0][0] === 'yumruk' ? S.charge : 0, br = el ? Math.sin(t * 1.7 + S.s) * .006 : 0; S.vm.position.set(S.s * (el ? .2 : .19) + Math.sin(t * 8) * .008 * sp + (ch ? rnd(-1, 1) * .01 * ch : 0), (el ? -.215 : -.235) + br + Math.abs(Math.cos(t * 8)) * .01 * sp + (ch ? rnd(-1, 1) * .01 * ch : 0), -.5 + S.rec * .06); S.vm.rotation.x = (el ? .2 : .1) + S.rec * .18; S.vm.rotation.z = el ? S.s * -.12 : 0;
            if (el && S.st === 'dock') kCurl(S.vmH, .1 + .07 * (Math.sin(t * 2.3 + S.s * 1.3) * .5 + .5));
            if (this.propK > .01) { S.vm.position.y += .17 * this.propK; S.vm.position.x -= S.s * .05 * this.propK; S.vm.rotation.x -= 1.05 * this.propK; } } }
        this.vm.updateMatrixWorld(true);
        for (const S of [this.SL, this.SR]) { if (S.st === 'dock') { S.cab.visible = false; continue; } const mz = this.muzzle(S, tv2); tv3.set(0, 0, -.1).applyQuaternion(S.fl.g.quaternion).multiplyScalar(1.25).add(S.fl.g.position); kSet(S.cab, mz, tv3); }
        // nişangâh: el modunda tutunulacak yer varsa sarı
        if (kHud) { const H = kHud; H.x.style.display = fp || !A.touch ? 'block' : 'none'; this.xt = (this.xt || 0) - dt;
          if (this.xt <= 0) { this.xt = .12; const m = KMODES[this.mi || 0][0]; let on = false; if (m === 'el') { const r = A.web.ray(C.position.clone(), aim(V3()), KRANGE); on = r.kind !== 'sky'; } H.x.classList.toggle('on', on); H.x.classList.toggle('fire', m === 'yumruk' && (this.SL.charge >= 1 || this.SR.charge >= 1)); } }
      } });
    ONAREA.push(() => { const it = ITEMS.find(o => o.id === 'kolatar'); if (it && it.SL) { it.dropCarry(); it.clap = null; for (const S of [it.SL, it.SR]) { S.held = false; S.charge = 0; S.pur = false; it.dock(S); } } if (it) { it.anchor = null; it.releaseWeb(); if (it.bx) it.beastOff(true); } });

    /* ======================= ⚙️ MANEVRA TEÇHİZATI (özgün tasarım) ======================= */
    // Sırtta çift gaz tüpü, belde iki kanca makarası, iki elde kılıç. Takınca kamera yakınlaşıp 1. şahısa geçer.
    // Sol / sağ tık: sol / sağ kanca (menzil sonsuz; basılı tuttukça tutunursun) · fare tekerleği: kılıç savur
    // Havada Shift: gaz — baktığın yöne uzun atılış (gaz sonsuz) · yukarıdan tutununca sallanırsın, yavaşça yükselirsin
    // Yere yakınken ya da ⚡ hücum modunda (Q) kancanın tuttuğu yere dümdüz çekilirsin. Kanca atınca o yöne savrulursun.
    const MVC = { tank: 0xc9d3de, stripe: 0xff7a1a, dark: 0x262b33, steel: 0xdfe6ee, grip: 0x3a2a1e, glove: 0x4a3426 };
    const MBLADE = { metalness: .45, roughness: .22 };
    // ⚔️ özgün kavisli kılıç (sırt / parlak ağız şeridi, el koruyucu kavisli kol, sargılı kabza) · +Y bıçak
    function sabreStrip(L, y0, cv, wd, a0, a1, depth, mt) {
      const cx = y => -cv * Math.pow((y - y0) / L, 2), sh = new T.Shape(), N = 14, P1 = [], P2 = [];
      for (let i = 0; i <= N; i++) { const y = y0 + L * .93 * i / N, w = wd * (1 - .3 * i / N), c = cx(y); P1.push([c - w * .5 + w * a0, y]); P2.push([c - w * .5 + w * a1, y]); }
      const ty = y0 + L, tc = cx(ty); sh.moveTo(P1[0][0], P1[0][1]); for (const q of P1) sh.lineTo(q[0], q[1]);
      if (a1 > .99) sh.lineTo(tc + wd * .1, ty); else sh.lineTo(tc - wd * .2 + wd * a1 * .3, ty - .03);
      for (let i = P2.length - 1; i >= 0; i--) sh.lineTo(P2[i][0], P2[i][1]);
      const ge = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: depth * .35, bevelSize: .003, bevelSegments: 1, curveSegments: 4 }); ge.translate(0, 0, -depth / 2);
      const m = new T.Mesh(ge, mt); m.castShadow = true; return m;
    }
    const SAB_M = { blade: mat(0xe3e9f0, { metalness: .4, roughness: .24 }), edge: mat(0xffffff, { metalness: .2, roughness: .1, emissive: 0xaee8ff, emissiveIntensity: .35 }) };
    const mvSword = () => { const L = .8, y0 = .1, g = Gp(sabreStrip(L, y0, .07, .04, 0, .76, .008, SAB_M.blade), sabreStrip(L, y0, .07, .04, .7, 1, .0066, SAB_M.edge),
        Bx(.046, .026, .018, MVC.dark, -.003, y0 - .006, 0, 0, 0, 0, MET), Cy(.017, .02, .16, MVC.grip, 0, -.0, 0, 0, 0, 0, MATTE), Cy(.022, .017, .028, MVC.dark, 0, -.09, 0, 0, 0, 0, MET));
      for (let i = 0; i < 5; i++) g.add(To(.0185, .0035, i % 2 ? MVC.dark : MVC.stripe, 0, -.06 + i * .03, 0, PI / 2, 0, 0, MATTE));
      g.add(To(.075, .006, MVC.stripe, .035, .005, 0, 0, 0, -PI / 2 + .25, GLOSS, PI * .95));   // el koruyucu kavisli kol (turuncu)
      return g; };
    function mvPack() {
      const g = new T.Group(), TM = { metalness: .7, roughness: .25 };
      for (const s of [-1, 1]) g.add(Cy(.085, .085, .46, MVC.tank, s * .1, 1.18, -.21, 0, 0, 0, TM), Sp(.085, MVC.tank, s * .1, 1.41, -.21, 1, .7, 1, TM), To(.087, .013, MVC.stripe, s * .1, 1.27, -.21, PI / 2, 0, 0, GLOSS), To(.087, .013, MVC.stripe, s * .1, 1.07, -.21, PI / 2, 0, 0, GLOSS), Co(.045, .1, MVC.dark, s * .1, .9, -.24, PI, 0, 0, MET));
      g.add(Bx(.3, .38, .05, MVC.dark, 0, 1.2, -.13, 0, 0, 0, MATTE), To(.19, .022, MVC.dark, 0, .95, 0, PI / 2, 0, 0, MATTE));
      const reels = [], noz = [];
      for (const s of [-1, 1]) { const r = Gp(Cy(.07, .07, .07, MVC.dark, 0, 0, 0, 0, 0, PI / 2, MET), Cy(.042, .042, .075, MVC.stripe, 0, 0, 0, 0, 0, PI / 2, GLOSS), Cy(.022, .022, .15, 0x555b63, 0, 0, .08, PI / 2, 0, 0, MET)); r.position.set(s * .24, .93, .03); const muz = new T.Object3D(); muz.position.set(0, 0, .17); r.add(muz); r.userData.muz = muz; g.add(r); reels.push(r);
        const nz = new T.Object3D(); nz.position.set(s * .1, .84, -.26); g.add(nz); noz.push(nz); }
      g.userData.reels = reels; g.userData.noz = noz; return g;
    }
    const mvHook = () => { const g = Gp(Co(.045, .13, MVC.steel, 0, 0, .07, PI / 2, 0, 0, MET), Cy(.03, .03, .06, MVC.dark, 0, 0, -.02, PI / 2, 0, 0, MET)); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, b = Bx(.012, .012, .1, MVC.steel, Math.cos(a) * .045, Math.sin(a) * .045, .02, 0, 0, 0, MET); b.rotation.set(-Math.sin(a) * .8, Math.cos(a) * .8, 0); g.add(b); } return g; };
    function mvArm(s) {   // 1. şahıs: kol + eldiven + kılıç (+Z ileri)
      const u = Gp(Cy(.042, .05, .32, MVC.dark, 0, 0, -.08, PI / 2, 0, 0, MATTE), To(.046, .01, MVC.stripe, 0, 0, .05, 0, 0, 0, GLOSS), Sp(.05, MVC.glove, 0, 0, .1, 1, .85, 1.1, MATTE));
      const sw = mvSword(); sw.position.set(0, .02, .11); sw.rotation.set(PI / 2 - .55, 0, s * -.06); u.add(sw); u.userData.sw = sw; return u;
    }
    let mvHud = null;
    function mvHudMake() {
      if (mvHud) return mvHud; const d = document.createElement('div'); d.id = 'mnvHud';
      d.innerHTML = '<div class="x"></div><div class="m"></div><div class="b"><button data-k="R">SAĞ</button><button data-k="L">SOL</button><button data-k="S">KILIÇ</button><button data-k="G">GAZ</button><button data-k="H">HÜC</button><button data-k="Q">TAKLA</button></div>';
      const st = document.createElement('style'); st.textContent = '#mnvHud{position:fixed;inset:0;pointer-events:none;z-index:6}#mnvHud .x{position:absolute;left:50%;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border:2px solid rgba(255,255,255,.85);border-radius:50%;transition:transform .1s,border-color .1s}#mnvHud .x.on{border-color:#e5332a;transform:scale(1.3)}#mnvHud .x.g{border-color:#ff3b3b;transform:scale(1.5)}#mnvHud .m{position:absolute;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translateX(-50%);font:800 12px system-ui,sans-serif;color:#fff;background:rgba(15,20,30,.62);border-radius:999px;padding:4px 12px;white-space:nowrap}#mnvHud .b{position:absolute;right:calc(10px + env(safe-area-inset-right));top:22%;display:none;grid-template-columns:repeat(2,54px);gap:7px;pointer-events:auto}#mnvHud.t .b{display:grid}#mnvHud .b button[data-k="Q"]{border-color:#7dff8a}#mnvHud .b button{width:54px;height:54px;border-radius:50%;border:2px solid #fff;background:rgba(15,20,30,.55);color:#fff;font:800 11px system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none}#mnvHud .b button[data-k="G"]{border-color:#9fd3ff}#mnvHud .b button[data-k="S"]{border-color:#e5332a}#mnvHud .b button.on{background:rgba(255,255,255,.35)}';
      document.head.appendChild(st); document.body.appendChild(d);
      for (const b of d.querySelectorAll('button')) {
        const k = b.dataset.k, dn = e => { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); const I = mvHud.it; if (!I) return; if (k === 'S') I.slash(); else if (k === 'G') { I.gasHeld = true; I.boost(); } else if (k === 'H') I.toggleHucum(); else if (k === 'Q') { FLIP.held = true; flipDo(I); } else I.press(k === 'R' ? 1 : -1, true); },
          upf = e => { e.preventDefault(); e.stopPropagation(); b.classList.remove('on'); const I = mvHud.it; if (!I) return; if (k === 'G') I.gasHeld = false; else if (k === 'Q') FLIP.held = false; else if (k === 'L' || k === 'R') I.press(k === 'R' ? 1 : -1, false); };
        b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', upf); b.addEventListener('pointercancel', upf); b.addEventListener('contextmenu', e => e.preventDefault());
        for (const ev of ['mousedown', 'touchstart', 'click']) b.addEventListener(ev, e => e.stopPropagation(), { passive: true });
      }
      mvHud = { d, x: d.querySelector('.x'), m: d.querySelector('.m'), it: null }; return mvHud;
    }
    def({ id: 'manevra', name: 'Manevra Teçhizatı', icon: '⚙️', aimLock: true,
      desc: 'Sırtta gaz tüpleri, belde iki kanca, elde iki kılıç. Sol / sağ tık: kanca (menzil sonsuz, basılı tut: tutun) · tekerlek: kılıç · havada Shift: gaz (sonsuz) · C: ⚡ hücum (sallanma yok, dümdüz atıl) · Q: yan takla + atılış (basılı: art arda, 3 hak). Telefonda SOL / SAĞ / KILIÇ / GAZ / HÜC / TAKLA.',
      build() { const g = new T.Group(), p = mvPack(); p.position.set(0, -1.05, .1); g.add(p); for (const s of [-1, 1]) { const w = mvSword(); w.position.set(s * .2, -.05, .2); w.rotation.set(.15, 0, s * -.5); g.add(w); } return g; },
      setup() {
        if (this.H) return; const mk = s => { const S = { s, st: 'dock', p: V3(), goal: V3(), dir: V3(), spd: 140, held: false, zip: false, gref: null, goff: V3(), hook: mvHook(), cab: kCable() }; S.hook.scale.setScalar(1.3); S.hook.visible = false; A.scene.add(S.hook, S.cab); return S; };
        this.H = [mk(-1), mk(1)]; this.pack = mvPack(); this.vm = new T.Group(); this.vm.visible = false; A.scene.add(this.vm); this.vmArms = [];
        for (const s of [-1, 1]) { const a = mvArm(s); a.position.set(s * .22, -.24, -.46); a.rotation.set(.12, PI + s * .12, 0); a.scale.setScalar(.9); a.traverse(o => { if (o.isMesh) o.castShadow = false; }); this.vm.add(a); this.vmArms.push(a); }
        this.tp = [mvSword(), mvSword()];
      },
      on() {
        this.setup(); this.noHeld = true; A.FXS.aim = true; const r = A.playerRig; body().add(this.pack);
        this.tp.forEach((w, i) => { const el = r && (i ? r.armR : r.armL) && (i ? r.armR.el : r.armL.el); if (el) { el.add(w); w.position.set(0, -.36, -.04); w.rotation.set(PI / 2, 0, 0); } });
        for (const S of this.H) this.dock(S); A.setPost(dt => this.post(dt)); this.sl = null; this.cd = 0; this.gcd = 0;
        const Hd = mvHudMake(); Hd.it = this; Hd.d.style.display = 'block'; Hd.d.classList.toggle('t', !!A.touch); this.hudMode();
        this.fpMine = false; this.zoom = null; if (!(A.FPT.on || A.fpBlend > .5)) this.zoom = { t: 0, d0: A.dist };
        sfx('roboarm', { open: true }); hiss(.4, .1, 2500, 1.5);
        msg('⚙️ ' + tr('Manevra Teçhizatı') + ' · ' + (A.touch ? tr('SOL / SAĞ: kanca · KILIÇ · GAZ · HÜC') : tr('sol / sağ tık: kanca · tekerlek: kılıç · havada Shift: gaz · Q: hücum')), 3.2);
      },
      off() {
        if (!this.H) return; FLIP.held = false; FLIP.t = -1; FLIP.roll = 0; flipPost(); for (const S of this.H) { S.held = false; this.dock(S); } this.releaseWeb(); this.anchor = null; detach(this.pack); for (const w of this.tp) detach(w);
        this.vm.visible = false; A.FXS.aim = false; A.setPost(null); if (mvHud) { mvHud.d.style.display = 'none'; mvHud.it = null; } this.gasHeld = false; if (this.gasSnd) { this.gasSnd.stop(); this.gasSnd = null; }
        if (this.zoom) { A.dist = this.zoom.d0; this.zoom = null; } this.punchZ = 0; if (this.fpMine && A.FPT.on) { A.fpToggle(); if (A.FPT.on) { A.FPT.on = false; A.dist = Math.max(A.FP_DIST + .6, A.FPT.prev); } A.FPT.z = 1; } this.fpMine = false; this.noHeld = false;
      },
      fp() { return A.fpBlend > .6; },
      reel(S, o) { return worldOf(this.pack.userData.reels[S.s < 0 ? 0 : 1].userData.muz, o); },
      hudMode() { if (!mvHud) return; mvHud.m.textContent = '⚙️ ' + tr('MANEVRA') + ' · ⛽ ∞' + (this.hucum ? ' · ⚡ ' + tr('HÜCUM') : '') + (A.touch ? '' : this.hucum ? ' (C)' : ' · C: ' + tr('hücum')) + ' · ' + flipTxt() + (A.touch ? '' : ' (Q)'); },
      toggleHucum() { this.hucum = !this.hucum; msg(this.hucum ? '⚡ ' + tr('HÜCUM MODU: sallanma yok, kancanın tuttuğu yere dümdüz atılırsın') : '🕸️ ' + tr('Sallanma modu'), 1.8); beep(this.hucum ? 500 : 900, this.hucum ? 1200 : 400, .12, 'square', .06); this.hudMode(); },
      key(code) { if (code === 'KeyC') { this.toggleHucum(); return true; } if (code === 'KeyQ') { A.keys.KeyQ = false; FLIP.held = true; flipDo(this); return true; } if ((code === 'ShiftLeft' || code === 'ShiftRight') && !A.onGround) { this.boost(); return true; } return false; },
      wheel() { this.slash(); },
      down() { this.press(-1, true); }, up() { this.press(-1, false); }, down2() { this.press(1, true); }, up2() { this.press(1, false); },
      press(s, on) { if (!this.H) return; const S = this.H[s < 0 ? 0 : 1]; if (on) { if (!A.canAct) return; S.held = true; if (S.st === 'dock') this.fire(S); } else { S.held = false; if (S.st === 'latch') { this.unlatch(S); S.st = 'back'; } } },
      dock(S) { S.st = 'dock'; S.hook.visible = false; S.cab.visible = false; S.gref = null; S.zip = false; },
      releaseWeb(fly) { try { const W = A.web.W; if (W.att && W.ext === 'manevra') A.web.release(!!fly); } catch (e) {} },
      fire(S) {
        const o = A.camera.position.clone(), d = aim(V3()).normalize(), r = A.web.ray(o, d, KRANGE); let t = r.t; S.kind = r.kind; S.ob = r.ob;
        if (S.kind === 'sky') t = 150; S.goal.copy(o).addScaledVector(d, t); this.reel(S, S.p); S.dir.subVectors(S.goal, S.p).normalize(); S.spd = Math.max(140, S.goal.distanceTo(S.p) / .45);
        S.st = 'out'; S.hook.visible = true; S.hook.position.copy(S.p); tv.copy(S.p).add(S.dir); S.hook.lookAt(tv);
        sfx('thwip', { gain: .75 }); hiss(.12, .12, 3200, 2); beep(260, 140, .1, 'sawtooth', .05);
      },
      anchorPoint(out) { const L = this.H[0], R = this.H[1], la = L.st === 'latch' && !L.zip, ra = R.st === 'latch' && !R.zip; if (la && ra) return out.addVectors(L.goal, R.goal).multiplyScalar(.5); if (la) return out.copy(L.goal); if (ra) return out.copy(R.goal); return null; },
      latch(S) {
        S.st = 'latch'; sfx('robohit', { gain: .45 }); knockWood(); for (let i = 0; i < 5; i++) A.spawnDust(S.goal.x, S.goal.y, S.goal.z, .3, .4, 0, 0, 0xdddddd);
        if (!A.web.allowed()) { msg('⚙️ ' + tr('Burada kanca tutmaz'), 1); S.st = 'back'; return; }
        const P0 = A.pos, g0 = A.groundAt(P0.x, P0.z, P0.y + .5); S.gref = S.ob && S.ob.giant ? S.ob.giant : null; if (S.gref) S.goff.subVectors(S.goal, S.gref.pos);
        const dist = S.goal.distanceTo(P0), up = S.goal.y > P0.y + 3 && (S.goal.y - P0.y) / Math.max(dist, .01) > .34, far = dist > 45 && !up;   // yukarı atış: sallan (uzaksa uzun ip, alçaktan)
        S.zip = !!this.hucum || far || (!up && P0.y - g0 < 1.2) || S.goal.y < P0.y + 2.4; S.far = (far || P0.y - g0 < 1.2) && !this.hucum && !up; S.long = up && dist > 18; S.up = up;
        tv.subVectors(S.goal, P0).normalize(); A.vel.x += tv.x * 15; A.vel.z += tv.z * 15; A.vy = Math.max(A.vy, tv.y * 14 + 3); A.onGround = false; try { A.web.W.fling = true; } catch (e) {}   // 💨 attığın yöne savrul
        if (!S.zip) { const ap = this.anchorPoint(V3()); if (ap) { this.anchor = true; A.web.attach(ap, 'manevra'); if (S.up) { const W = A.web.W; W.R = ap.distanceTo(P0); W.Rt = Math.max(4, Math.min(W.R, ap.y - g0 - 1.2)); } } }   // 🎢 ne kadar uzaksa o kadar alçaktan sallan
      },
      unlatch(S) { S.zip = false; const wasLatched = S.st === 'latch'; S.st = 'back'; const ap = this.anchorPoint(V3()); if (ap) A.web.attach(ap, 'manevra'); else if (wasLatched) { this.anchor = false; this.releaseWeb(true); } sfx('swing', { gain: .5 }); },
      boost() {
        if (!A.canAct || (this.gcd || 0) > 0) return; this.gcd = .3; const d = aim(V3()).normalize();
        A.vel.x = A.vel.x * .35 + d.x * 30; A.vel.z = A.vel.z * .35 + d.z * 30; A.vy = A.vy * .3 + d.y * 26 + 4; A.onGround = false; try { A.web.W.fling = true; } catch (e) {}
        hiss(.45, .3, 1800, 1.2); sfx('whoosh', { gain: .6 }); A.shake = Math.max(A.shake, .05); this.puff(18, d);
      },
      puff(n, d) { const noz = this.pack.userData.noz; for (const z of noz) { const p = worldOf(z, tv2); for (let i = 0; i < n / 2; i++) bit(p.x, p.y, p.z, -d.x * 6 + rnd(-1.2, 1.2), -d.y * 6 + rnd(-1.4, .4), -d.z * 6 + rnd(-1.2, 1.2), { c: 0xf2f4f7, s: .07, g: -.4, drag: 2.2, life: .7, grow: 3 }); } },
      slash() {
        if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .2; this.side = this.side === 1 ? -1 : 1; this.sl = { t: 0, s: this.side, hit: false };
        hiss(.16, .14, 6000, 3); beep(1400, 500, .09, 'sawtooth', .03);
      },
      slashHit() {
        const o = A.camera.position.clone(), d = aim(V3()).normalize(); let r = null;
        try { if (window.__devler) r = window.__devler.slash(o, d, A.pos.clone()); } catch (e) { console.warn(e); }
        if (r === 'nape') { A.shake = Math.max(A.shake, .3); sfx('boom', { gain: .5 }); }
        else if (r === 'body') { sfx('robohit', { gain: .5 }); const p = o.addScaledVector(d, 2.2); burst(p.x, p.y, p.z, 10, { c: 0xc9c2b4, s: .04, life: .5, sp: 3, up: 2 }); }
      },
      arms() { return this.fp() ? { R: [-.2, .05, -.12], L: [-.2, -.05, -.12], k: 12 } : { R: [-1.15, .32, -.25], L: [-1.15, -.32, -.25], k: 14 }; },
      tick(dt) {
        if (!this.H) return; this.cd = (this.cd || 0) - dt; this.gcd = (this.gcd || 0) - dt; flipTick(dt, this); this.hudT = (this.hudT || 0) - dt; if (this.hudT <= 0) { this.hudT = .3; this.hudMode(); }
        const Z = this.zoom; if (Z) { Z.t += dt; const k = Math.min(1, Z.t / .55), e = k * k * (3 - 2 * k); A.dist = lerp(Z.d0, A.DIST_MIN, e); if (k >= 1) { this.zoom = null; if (!A.FPT.on) { A.fpToggle(); this.fpMine = A.FPT.on; A.FPT.prev = Math.max(A.FP_DIST + .6, Z.d0); A.FPT.z = 1.45; this.punchZ = 1; } } }
        if (this.punchZ) { this.punchZ = Math.max(0, this.punchZ - dt * 2.4); if (A.FPT.on) A.FPT.z = 1 + .45 * this.punchZ * this.punchZ; }
        if (this.sl) { this.sl.t += dt; if (!this.sl.hit && this.sl.t > .07) { this.sl.hit = true; this.slashHit(); } if (this.sl.t > .3) this.sl = null; }
        // ⛽ gaz: havada Shift basılıyken sürekli itiş (sonsuz)
        const gas = !A.onGround && (this.gasHeld || (A.keys && (A.keys.ShiftLeft || A.keys.ShiftRight)));
        if (gas && A.canAct) { const d = aim(tv3).normalize(); A.vel.x += d.x * 16 * dt; A.vel.z += d.z * 16 * dt; A.vy += (d.y * 16 + 7) * dt; if (Math.random() < dt * 30) this.puff(2, d); if (!this.gasSnd) this.gasSnd = loopSnd('noise', .06, 1700); }
        else if (this.gasSnd) { this.gasSnd.stop(); this.gasSnd = null; }
        const W = A.web.W;
        for (const S of this.H) {
          if (S.st === 'out') { tv.subVectors(S.goal, S.p); const d = tv.length(), step = S.spd * dt; if (d <= step) { S.p.copy(S.goal); if (S.kind === 'sky' || !S.held) { if (S.kind !== 'sky') sfx('robohit', { gain: .3 }); S.st = 'back'; } else this.latch(S); } else S.p.addScaledVector(tv.multiplyScalar(1 / d), step); if (S.st !== 'latch') { S.hook.position.copy(S.p); tv.copy(S.p).add(S.dir); S.hook.lookAt(tv); } }
          if (S.st === 'latch') {
            if (S.gref) { if (!S.gref.alive) { this.unlatch(S); continue; } S.goal.copy(S.gref.pos).add(S.goff); if (!S.zip && W.att && W.ext === 'manevra') this.anchorPoint(W.a); }
            S.hook.position.copy(S.goal);
            if (!S.held) { this.unlatch(S); continue; }
            if (S.zip) { tv.subVectors(S.goal, A.pos); tv.y -= 1; const d = tv.length();
              if (S.far && d < 24 && S.goal.y > A.pos.y + 4 && !S.gref) { S.zip = S.far = false; const ap = this.anchorPoint(V3()); if (ap) { this.anchor = true; A.web.attach(ap, 'manevra'); try { W.fling = true; } catch (e) {} } continue; }   // yaklaşınca sallanmaya geç
              if (d < 2.4) { S.zip = false; S.st = 'back'; A.vy = Math.max(A.vy, 5); sfx('swing', { gain: .4 }); } else { tv.normalize(); const zs = Math.min(85, Math.max(this.hucum ? 36 : 26, d * .9)); A.vel.x = tv.x * zs; A.vel.z = tv.z * zs; A.vy = tv.y * zs + 2.5; A.onGround = false; } }
            else if (!(W.att && W.ext === 'manevra')) { S.st = 'back'; this.anchor = false; }
            else if (!S.long && S.goal.y > A.pos.y + 2.2) { if (W.R <= W.Rt + .1) W.Rt = Math.max(3, W.Rt - 5 * dt); }   // 🕸️ yakından tutununca yavaşça yüksel (uzaksa alçaktan sallanırsın)
          }
          if (S.st === 'back') { const mz = this.reel(S, tv2); tv.subVectors(mz, S.p); const d = tv.length(), step = Math.max(160, d * 2.5) * dt; if (d <= Math.max(.3, step)) this.dock(S); else { S.p.addScaledVector(tv.multiplyScalar(1 / d), step); S.hook.position.copy(S.p); tv.copy(S.p).sub(mz).add(S.p); S.hook.lookAt(tv); } }
        }
      },
      post(dt) {
        flipPost(); if (!this.H) return; const fp = this.fp(), C = A.camera; this.vm.visible = fp; for (const w of this.tp) w.visible = !fp;
        if (fp) { this.vm.position.copy(C.position); this.vm.quaternion.copy(C.quaternion); const t = A.time, sp = Math.min(1, Math.hypot(A.vel.x, A.vel.z) / 8);
          this.vmArms.forEach((a, i) => { const s = i ? 1 : -1; let ry = PI + s * .12, rx = .12, rz = 0, px = s * .22, py = -.24 + Math.abs(Math.cos(t * 8)) * .01 * sp, pz = -.46;
            const L = this.sl; if (L && L.s === s) { const k = Math.min(1, L.t / .22), e = 1 - Math.pow(1 - k, 3); ry += s * (1.1 - e * 2.3); rx += .35 - e * .5; rz = s * (-.5 + e); px -= s * e * .18; pz -= Math.sin(e * PI) * .08; }
            a.position.set(px, py, pz); a.rotation.set(rx, ry, rz); }); }
        this.vm.updateMatrixWorld(true);
        for (const S of this.H) { if (S.st === 'dock') { S.cab.visible = false; continue; } const mz = this.reel(S, tv2); kSet(S.cab, mz, S.hook.position); }
        if (mvHud) { const H = mvHud; this.xt = (this.xt || 0) - dt; if (this.xt <= 0) { this.xt = .12; const r = A.web.ray(C.position.clone(), aim(V3()), KRANGE); H.x.classList.toggle('on', r.kind !== 'sky'); H.x.classList.toggle('g', !!(r.ob && r.ob.giant)); } }
      } });
    ONAREA.push(() => { const it = ITEMS.find(o => o.id === 'manevra'); if (it && it.H) { for (const S of it.H) { S.held = false; it.dock(S); } it.anchor = false; it.releaseWeb(); } });

    /* ======================= 🌐 ÇOK OYUNCULU: eşyalar arkadaşlarında da görünür ======================= */
    PJ.snow = (p, v) => launch(Sp(.07, 0xffffff, 0, 0, 0, 1, 1, 1, { roughness: 1 }), p, v, { g: 16, r: .07, life: 6, ghost: true, onGround(pr, gy) { const q = pr.m.position; burst(q.x, gy + .05, q.z, 14, { c: 0xffffff, s: .035, life: .7, sp: 1.5, up: 1.5 }); return 'end'; } });
    PJ.wb = (p, v) => launch(wbModel(), p, v, { g: 20, r: .08, life: 6, spin: 6, ghost: true, onGround(pr, gy) { const q = V3(pr.m.position.x, gy, pr.m.position.z); burst(q.x, q.y + .1, q.z, 40, { c: pick([0x7fd6ff, 0x4fc3f7, 0xbfeaff]), s: .035, life: .8, sp: 4, up: 4 }); ring(q, 0x7fd6ff, 4); sfx('splash', { gain: .6 }); return 'end'; } });
    const ITEM_IDS = new Set(); let E_IDS = null;
    const kolIt = () => ITEMS.find(o => o.id === 'kolatar');
    // giden: elimdeki eşya, kol fırlatıcının elleri ve atışları
    NETO.hook.out = m => {
      if (NEV.length) m.ev = NEV.splice(0, 24); if (FLIP.roll) m.fr = Math.round(FLIP.roll * 100) / 100; try { NETO.hook.outBalls(m); } catch (e) {}
      const eq = A.eq; if (!ITEM_IDS.has(eq)) return; m.fi = eq;
      { const it = (G.fx.items || []).find(o => o.id === eq); if (it && it.netState) try { const xs = it.netState(); if (xs != null) m.xs = xs; } catch (e) {} }   // 🌐 eşyanın sürekli görüntüsü (paraşüt, halı, top…)
      if (eq === 'manevra') { const M = ITEMS.find(o => o.id === 'manevra'); if (M && M.H && M.H.some(S => S.st !== 'dock')) m.mh = M.H.flatMap(S => [S.st === 'dock' ? 0 : 1, ...v2a(S.hook.position)]); }
      if (eq === 'kolatar') { const K = kolIt(); if (K && K.bx) m.bx = [Math.round(K.bx.size * 100) / 100, K.bx.crouch ? 1 : 0, K.bx.clawT > 0 ? K.bx.clawS : 0, K.bx.roar > 0 ? 1 : 0]; if (K && K.propK > .1) m.pv = 1; }
      if (eq === 'kolatar') { const K = kolIt(); if (!K || !K.SL) return; m.km = K.mi || 0; const c = S => S.st === 'dock' ? 0 : S.st === 'latch' ? 2 : 1;
        if (K.SL.st !== 'dock' || K.SR.st !== 'dock') m.kf = [c(K.SL), K.SL.fire ? 1 : 0, ...v2a(K.SL.p), c(K.SR), K.SR.fire ? 1 : 0, ...v2a(K.SR.p)];
        if (KT.length) m.kt = KT.splice(0, 8).flat(); }
    };
    // gelen olaylar: kurulan / kaldırılan şeyler, atılanlar
    NETO.hook.in = m => {
      if (m.k === 'add' || m.k === 'sync') { const L = m.k === 'sync' ? m.list || [] : [m];
        for (const o of L) { if (!o || o.a !== A.curKey || !MK[o.kind] || PROPS.some(q => q.nid === o.id)) continue; NET_OWNER = m.f; try { const pr = MK[o.kind](o.d || {}); if (pr) { pr.nid = o.id; pr.nd = { kind: o.kind, d: o.d }; } } catch (e) { console.warn('fx ağ ekle', e); } finally { NET_OWNER = null; } } }
      else if (m.k === 'rm') { const pr = PROPS.find(q => q.nid === m.id && q.owner); if (pr) removeProp(pr); }
      else if (m.k === 'up') { const pr = PROPS.find(q => q.nid === m.id && q.owner); if (pr && pr.kind === 'fire') { if (m.lit) fireLight(pr, true); else fireOut(pr, null, true); } else if (pr && MK[pr.kind] && MK[pr.kind].up) try { MK[pr.kind].up(pr, m); } catch (e) {} }
      else if (m.k === 'pj' && m.a === A.curKey && PJ[m.n]) { MIR.replay++; try { PJ[m.n](a2v(m.p), a2v(m.v)); } finally { MIR.replay--; } }
    };
    // her arkadaş için her kare: elindeki eşya, kol fırlatıcı, bölgeye gelince kurduklarımı gönder
    /* ---------- 🌐 ağ olayları — herkes görsün: mermi izi, patlama, yıkım, mor yumruk, alkış… (durum paketine eklenir, ayrı mesaj yok: az internet) ---------- */
    const NEV = [], NEVH = {};
    function netEv(ty, ...a) { if (!netOn() || NEV.length > 24) return; NEV.push([ty, ...a.map(x => typeof x === 'number' ? Math.round(x * 100) / 100 : x)]); try { NETO.kick && NETO.kick(); } catch (e) {} }
    const evTr = [];
    NEVH.tr = a => { let t = evTr.find(o => o.t <= 0); if (!t) { if (evTr.length >= 24) t = evTr[0]; else { t = { m: kTracer(), t: 0 }; A.scene.add(t.m); evTr.push(t); } } t.m.material.color.setHex(a[6] || 0xfff1a8); kSet(t.m, V3(a[0], a[1], a[2]), V3(a[3], a[4], a[5])); t.m.scale.x = t.m.scale.z = (a[7] || 1); t.m.visible = true; t.t = .08; t.m.material.opacity = .9; };
    GLOBAL.push(dt => { for (const t of evTr) if (t.t > 0) { t.t -= dt; t.m.material.opacity = Math.max(0, t.t / .08) * .9; if (t.t <= 0) t.m.visible = false; } });
    // 🪞 yansıyan sesler / parçacıklar / fırlatılanlar (uzaklığa göre kısılır)
    GLOBAL.push(dt => { MIR.budget = Math.min(NETO.low ? 8 : 16, MIR.budget + dt * (NETO.low ? 9 : 20)); });
    const nearK = av => { try { const d = av.holder.position.distanceTo(A.camera.position); return Math.max(0, 1 - d / 45); } catch (e) { return .5; } };
    NEVH.bp = (a, p, R, av) => { const k = nearK(av); if (k > .02) beep(a[0], a[1] || a[0], a[2], WTYPE[a[3]] || 'sine', a[4] * k, a[5] || 0); };
    NEVH.hs = (a, p, R, av) => { const k = nearK(av); if (k > .02) hiss(a[0], a[1] * k, a[2], a[3], FTYPE[a[4]] || 'bandpass', a[5] || 0); };
    NEVH.pb = a => burst(a[0], a[1], a[2], a[3], { c: a[4], s: a[5], g: a[6], life: a[7], sp: a[8], up: a[9], geo: GEOK[a[10]], glow: a[11] || 0, floor: !!a[12], drag: a[13] || 0, spin: a[14] || 0 });
    NEVH.pt = a => bit(a[0], a[1], a[2], a[3], a[4], a[5], { c: a[6], s: a[7], g: a[8], life: a[9], geo: GEOK[a[10]], glow: a[11] || 0, floor: !!a[12] });
    NEVH.lg = a => { const m = shapeMesh([a[8], a[9], a[10], a[11], a[12]]); launch(m, V3(a[0], a[1], a[2]), V3(a[3], a[4], a[5]), { ghost: true, g: a[6], life: a[7], r: Math.max(.04, Math.min(a[9], a[10], a[11]) / 2), spin: a[13] || 0, onGround() { return 'stick'; }, onWall() { return 'stick'; }, onNpc() { return false; }, onEnd(pr) { try { pr.m.geometry.dispose(); pr.m.material.dispose(); } catch (e) {} } }); };
    // ⚽ toplar: sahibinin bilgisayarında fizik çalışır, arkadaşlar konumu görür
    NETO.hook.outBalls = m => { const L = []; for (const b of BALLS) { if (!b.mir || b.remote || b.key !== A.curKey) continue; const q = b.m.position; if (q.distanceTo(A.pos) > 120) continue; L.push(b.mir.id, r2(q.x), r2(q.y), r2(q.z), ...b.mir.D); if (L.length >= 54) break; } if (L.length) m.bl = L; };
    function remBalls(R, bl, dt) { const G2 = R.gb || (R.gb = new Map()), seen = new Set();
      if (Array.isArray(bl)) for (let i = 0; i + 8 < bl.length; i += 9) { const id = bl[i]; seen.add(id); let g = G2.get(id); if (!g) { g = { m: shapeMesh(bl.slice(i + 4, i + 9)) }; A.scene.add(g.m); g.m.position.set(bl[i + 1], bl[i + 2], bl[i + 3]); G2.set(id, g); } g.to = V3(bl[i + 1], bl[i + 2], bl[i + 3]); }
      for (const [id, g] of G2) { if (!seen.has(id) && Array.isArray(bl)) { g.miss = (g.miss || 0) + 1; if (g.miss > 8) { A.scene.remove(g.m); G2.delete(id); continue; } } else if (!bl) { A.scene.remove(g.m); G2.delete(id); continue; } else g.miss = 0; if (g.to) { const d = g.m.position.distanceTo(g.to); g.m.position.lerp(g.to, d > 6 ? 1 : 1 - Math.exp(-dt * 14)); g.m.rotation.x += d * 2; } } }
    // ✋ elindeki eşyanın her işi "senin işin" sayılır (bu sırada çıkan ses / parçacık / fırlatılanlar arkadaşlara gider)
    const MWR = ['down', 'up', 'down2', 'up2', 'key', 'wheel', 'tick'];
    function mirWrap() { for (const it of (G.fx.items || [])) { if (it.__mir) continue; it.__mir = 1; for (const k of MWR) { const f = it[k]; if (typeof f !== 'function') continue; it[k] = function (...a) { MIR.ctx++; try { return f.apply(this, a); } finally { MIR.ctx--; } }; } } }
    setTimeout(mirWrap, 0); setInterval(mirWrap, 2000);
    NEVH.bm = a => { const p = V3(a[0], a[1], a[2]), R = a[3] || 3, c = a[4] || 0xffa040; burst(p.x, p.y + .3, p.z, 24, { c, glow: 2.6, s: .08, g: 4, life: .8, sp: R * 1.4, up: R }); for (let i = 0; i < 14; i++) A.spawnDust(p.x, p.y, p.z, R * .4, 2, 0, 0, 0x9a8a78); const L = getLight('netB'); if (L) { L.color.setHex(c); L.distance = R * 5; L.intensity = 6; L.position.copy(p).setY(p.y + 1); setTimeout(() => freeLight('netB'), 260); } sfx('boom', { at: p, gain: .6 }); };
    NEVH.sm = a => { smashAt(V3(a[0], a[1], a[2]), a[3] || 6, true); };
    NEVH.fx = a => burst(a[0], a[1], a[2], a[4] || 14, { c: a[3] || 0xffffff, glow: 2, s: .06, g: 2, life: .6, sp: 4, up: 3 });
    // 🐯 arkadaşın Kol Canavarı, ⚙️ manevra kancaları, 🤸 taklası
    function remBeast(R, av, st, dt) {
      const bx = st.bx, r = av.rig; if (!bx) { if (R.bm) { if (R.bm.parent) R.bm.parent.remove(R.bm); R.bm = null; if (r && r.stick) r.stick.visible = true; if (R.ku) R.ku.forEach((u, i) => { const el = (i ? r.armR : r.armL).el; el.add(u); u.position.set(0, -.27, .02); u.rotation.set(PI / 2, 0, 0); u.scale.setScalar(.85); }); } return; }
      if (!R.bm) { R.bm = beastModel(); av.body.add(R.bm); R.bph = 0; if (R.ku) R.ku.forEach((u, i) => { const m = R.bm.userData.arms[i].mount; m.add(u); u.position.set(0, 0, 0); u.rotation.set(PI / 2, 0, 0); u.scale.setScalar(1.15); }); }
      if (r && r.stick) r.stick.visible = false; const U = R.bm.userData, v = st.v || [0, 0, 0], sp = Math.hypot(v[0], v[2]) / Math.max(.05, st.s || 1), w = Math.min(1, sp / 3.2), k = 1 - Math.exp(-dt * 12), cr = bx[1] ? 1 : 0, air = !st.gr;
      R.bph += dt * (2.5 + sp * 1.7) * (w > .05 ? 1 : 0); U.root.position.y = lerp(U.root.position.y, -cr * .32 + Math.abs(Math.sin(R.bph)) * .05 * w, k);
      for (const L of U.legs) { const s = Math.sin(R.bph + L.off), lift = Math.max(0, -s); L.hip.rotation.x = lerp(L.hip.rotation.x, air ? (L.front ? -.7 : .6) : cr ? (L.front ? -.55 : .55) : s * .65 * w, k); L.knee.rotation.x = lerp(L.knee.rotation.x, air ? (L.front ? .3 : .9) : lift * .9 * w * (L.front ? 1 : -1), k); L.ank.rotation.x = lerp(L.ank.rotation.x, -(L.hip.rotation.x + L.knee.rotation.x) * .8, k); }
      U.tail.forEach((s, i) => { s.rotation.y = Math.sin(A.time * 2.6 - i * .5) * (.14 + w * .08); });
      for (const a of U.arms) { const cl = bx[2] === a.s; a.sh.rotation.x = lerp(a.sh.rotation.x, cl ? -2.4 : -.9 + Math.sin(R.bph + (a.s < 0 ? 0 : PI)) * .25 * w, cl ? 1 - Math.exp(-dt * 30) : k); }
      U.jaw.rotation.x = lerp(U.jaw.rotation.x, bx[3] ? .55 : .03, 1 - Math.exp(-dt * 18)); for (const vm of U.veins) vm.emissiveIntensity = 1.1 + Math.sin(A.time * 3) * .4 + (bx[3] ? 3 : 0);
    }
    function remMnv(R, st, av) {
      const mh = st.mh; if (!mh) { if (R.mh) for (const o of R.mh) { o.h.visible = false; o.c.visible = false; } return; }
      if (!R.mh) { R.mh = [0, 1].map(() => { const h = mvHook(), c = kCable(); h.scale.setScalar(1.3); A.scene.add(h, c); return { h, c }; }); }
      const hp = av.holder.position, ry = av.holder.rotation.y, s = av.holder.scale.x || 1;
      R.mh.forEach((o, i) => { const on = mh[i * 4] > 0; o.h.visible = o.c.visible = on; if (!on) return; const p = V3(mh[i * 4 + 1], mh[i * 4 + 2], mh[i * 4 + 3]); o.h.position.copy(p); const lx = (i ? .24 : -.24) * s, base = V3(hp.x + Math.cos(ry) * lx, hp.y + .93 * s, hp.z - Math.sin(ry) * lx); o.h.lookAt(tv.copy(p).sub(base).add(p)); kSet(o.c, base, p); });
    }
    function remMnvClear(R) { if (R.mh) for (const o of R.mh) A.scene.remove(o.h, o.c); R.mh = null; if (R.bm && R.bm.parent) R.bm.parent.remove(R.bm); R.bm = null; }
    function remHeldClear(R) { for (const o of R.held || []) detach(o); R.held = null; R.fi = ''; }
    const CEKIRDEK = ['pistol', 'rifle', 'sword', 'bat', 'torch', 'umbrella', 'grenade', 'wand', 'apple', 'guitar', 'water', 'confetti', 'firework', 'horn', 'boomerang', 'grapple', 'bubbles'];   // oyunun ilk eşyaları: arkadaş bunları da elinde görür
    function remHeldMake(R, av, fi) {
      remHeldClear(R); R.fi = fi; R.av = av; R.sn = av.snap; const r = av.rig; if (!r || !r.armR || !r.armL) return; R.held = []; const kL = av.jn && av.jn[5] || r.armL.el, kR = av.jn && av.jn[7] || r.armR.el;   // görünen gövde hangisiyse onun eli
      if (fi === 'manevra') { for (const el of [kL, kR]) { const w = mvSword(); w.position.set(0, -.36, -.04); w.rotation.set(PI / 2, 0, 0); el.add(w); R.held.push(w); } return; }
      if (fi === 'kolatar') { R.ku = []; for (const s of [-1, 1]) { const u = kUnit(s < 0 ? KCOL.L : KCOL.R, s), el = s > 0 ? kR : kL; u.position.set(0, -.27, .02); u.rotation.set(PI / 2, 0, 0); u.scale.setScalar(.85); el.add(u); R.held.push(u); R.ku.push(u); } return; }
      const it = ITEMS.find(o => o.id === fi) || (G.fx.items || []).find(o => o.id === fi); const cz = !it && (fi === 'pistol' ? G.slotHolders.pistol[0] : G.INV.holders[fi]); if (!cz && (!it || !it.model || it.noRemHeld || it.noHeld)) return; const c = (cz || it.model).clone(true); c.visible = true; if (fi === 'pistol') { c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); } c.traverse(o => { if (o.userData && o.userData.thumbOnly) o.visible = false; });
      const h = new T.Group(); h.userData.held = 1; h.position.set(0, -.33, -.05); h.rotation.set(PI / 2, 0, 0); h.add(c); kR.add(h); R.held.push(h);
    }
    function remKol(R, st, dt, here) {
      const on = here && R.fi === 'kolatar' && R.ku; if (!R.kh) { R.kh = [kHand(KCOL.L, -1), kHand(KCOL.R, 1)]; R.kc = [kCable(), kCable()]; R.kp = [V3(), V3()]; for (const h of R.kh) { h.g.scale.setScalar(1.25); h.g.visible = false; A.scene.add(h.g); } for (const c of R.kc) A.scene.add(c); R.trs = []; }
      const kf = on ? st.kf : null, mi = st.km || 0;
      for (let i = 0; i < 2; i++) {
        const h = R.kh[i], u = on ? R.ku[i] : null, uh = u && u.userData.h, out = kf && kf[i * 5] > 0;
        for (const x of [h, uh]) if (x) { kCurl(x, mi === 0 ? .12 : mi === 1 ? 1 : .88); x.gun.visible = mi === 2; }
        if (uh) uh.g.visible = !out;
        if (!out) { h.g.visible = false; R.kc[i].visible = false; continue; }
        const tp = a2v(kf.slice(i * 5 + 2, i * 5 + 5)), P = R.kp[i]; if (!h.g.visible || P.distanceTo(tp) > 30) P.copy(tp); else P.lerp(tp, 1 - Math.exp(-dt * 18));
        const mz = worldOf(u.userData.muz, tv2); h.g.visible = true; h.g.position.copy(P); tv.copy(P).sub(mz).add(P); h.g.lookAt(tv);
        const fire = kf[i * 5 + 1] > 0; h.gm.emissiveIntensity = fire ? 1.6 : 0; if (fire && Math.random() < dt * 30) bit(P.x + rnd(-.08, .08), P.y + rnd(-.08, .08), P.z + rnd(-.08, .08), rnd(-.5, .5), rnd(.2, 1.2), rnd(-.5, .5), { c: pick([0xff6a00, 0xffc531, 0xff2a00]), glow: 2.6, s: .05, g: -1, life: .35 });
        tv3.set(0, 0, -.1).applyQuaternion(h.g.quaternion).multiplyScalar(1.25).add(P); kSet(R.kc[i], mz, tv3);
      }
      // atış izleri (her durum paketi bir kez)
      if (on && st !== R.lastSt && Array.isArray(st.kt)) { const k = st.kt; for (let j = 0; j + 5 < k.length && j < 48; j += 6) { let t = R.trs.find(o => o.t <= 0); if (!t) { if (R.trs.length >= 8) t = R.trs[0]; else { t = { m: kTracer(), t: 0 }; A.scene.add(t.m); R.trs.push(t); } } kSet(t.m, a2v(k.slice(j, j + 3)), a2v(k.slice(j + 3, j + 6))); t.t = .07; t.m.material.opacity = .95; } if (k.length) sfx('gun', { gain: .25 }); }
      for (const t of R.trs) if (t.t > 0) { t.t -= dt; t.m.material.opacity = Math.max(0, t.t / .07) * .95; if (t.t <= 0) t.m.visible = false; }
      R.lastSt = st;
    }
    function remKolClear(R) { for (const h of R.kh || []) A.scene.remove(h.g); for (const c of R.kc || []) A.scene.remove(c); for (const t of R.trs || []) A.scene.remove(t.m); R.kh = R.kc = null; R.trs = []; }
    NETO.hook.av = (p, av, st, dt, here) => {
      let R = NETR.get(p.id); if (!R) { R = { id: p.id, fi: '', lastA: null }; NETR.set(p.id, R); }
      R.seen = A.time; R.avX = av;
      if (st.a !== R.lastA) { R.lastA = st.a; if (st.a === A.curKey) netSyncTo(p.id); else { NET_QUIET = true; try { for (const q of PROPS.slice()) if (q.owner === p.id) removeProp(q); } finally { NET_QUIET = false; } } }
      const fi = here && st.fi && ITEM_IDS.has(st.fi) ? st.fi : '';
      if (fi !== R.fi || (fi && (R.av !== av || R.sn !== av.snap))) { if (fi) remHeldMake(R, av, fi); else remHeldClear(R); }
      remKol(R, st, dt, here);
      try { const xi = st.fi && (G.fx.items || []).find(o => o.id === st.fi); if (R.xsIt && R.xsIt !== xi) { try { R.xsIt.netClear && R.xsIt.netClear(R, av); } catch (e) {} R.xsIt = null; }
        if (xi && xi.netAv && here) { R.xsIt = xi; xi.netAv(R, av, st.xs, dt); } else if (R.xsIt) { try { R.xsIt.netClear && R.xsIt.netClear(R, av); } catch (e) {} R.xsIt = null; } } catch (e) { console.warn('ağ eşya', e); }
      try { if (here) { remBeast(R, av, st, dt); remMnv(R, st, av); if (R.ku && st.pv) for (const u of R.ku) { const uh = u.userData.h; if (uh) uh.g.rotation.z += dt * 34; } }
        if (av.body) av.body.rotation.z = here && st.fr ? st.fr : 0;
        if (here && st !== R.lastEv && Array.isArray(st.ev)) { R.lastEv = st; MIR.replay++; try { for (const e of st.ev) { const h = NEVH[e[0]]; if (h) try { h(e.slice(1), p, R, av); } catch (er) {} } } finally { MIR.replay--; } }
        remBalls(R, here ? st.bl : null, dt); } catch (e) { console.warn('ağ görüntü', e); }
    };
    // ayrılan arkadaşın her şeyini temizle
    let netChkT = 0, netWas = false;
    GLOBAL.push(dt => {
      netChkT -= dt; if (netChkT > 0) return; netChkT = 1.5; const on = netOn(), P = on ? NETO.players : {};
      if (!on && netWas) { NET_QUIET = true; try { for (const q of PROPS.slice()) if (q.owner) removeProp(q); } finally { NET_QUIET = false; } }
      netWas = on;
      for (const [id, R] of NETR) if (!on || !P[id] || A.time - (R.seen || 0) > 8) { remHeldClear(R); remKolClear(R); remMnvClear(R); remBalls(R, null, 0); if (R.xsIt) { try { R.xsIt.netClear && R.xsIt.netClear(R, R.avX); } catch (e) {} R.xsIt = null; } NET_QUIET = true; try { for (const q of PROPS.slice()) if (q.owner === id) removeProp(q); } finally { NET_QUIET = false; } NETR.delete(id); }
    });
    ONAREA.push(() => { for (const R of NETR.values()) R.lastA = null; });

    /* ======================= 📦 kayıt: 50 eşyayı oyuna ekle ======================= */
    const TR = { balta: [0, PI / 2, 0], golf: [0, PI / 2, 0], yay: [0, PI / 2, 0], dart: [0, PI / 2, 0], flut: [0, PI / 2, 0], cekic: [0, PI / 2, 0], miknatis: [PI / 2, 0, 0], olta: [0, 0, -.5], boks: [0, -.6, 0] };
    for (const it of ITEMS) if (TR[it.id]) it.thumbRot = TR[it.id];
    for (let i = 0; i < ITEMS.length; i++) { const r = F.add(ITEMS[i]); if (r) ITEMS[i] = r; }
    for (const it of ITEMS) ITEM_IDS.add(it.id); for (const k of CEKIRDEK) ITEM_IDS.add(k);
    E_IDS = ITEM_IDS;
    /* ---------- 🌐 arkadaşlarda da görünsün: kızak, zıp zıp, drone, uçurtma, yoyo, olta ---------- */
    { const Fi = id => ITEMS.find(o => o.id === id), q3 = v => [r2(v.x), r2(v.y), r2(v.z)];
      const remHand = (av, out) => { try { const r = av.rig; if (r && r.armR && r.armR.el) { r.armR.el.getWorldPosition(out); out.y -= .3; return out; } } catch (e) {} return out.copy(av.holder.position).setY(av.holder.position.y + 1.2); };
      const remLine = (R, k, a, b, col = 0xffffff) => { let L = R[k]; if (!L) { L = R[k] = new T.Line(new T.BufferGeometry().setFromPoints([V3(), V3()]), new T.LineBasicMaterial({ color: col, transparent: true, opacity: .8 })); L.frustumCulled = false; A.scene.add(L); } const P = L.geometry.attributes.position; P.setXYZ(0, a.x, a.y, a.z); P.setXYZ(1, b.x, b.y, b.z); P.needsUpdate = true; };
      const rmv = (R, ...ks) => { for (const k of ks) if (R[k]) { if (R[k].parent) R[k].parent.remove(R[k]); R[k] = null; } };
      const ride = (id, mk, pos) => { const it = Fi(id); if (!it) return; it.netState = function () { return 1; }; it.netAv = (R, av) => { if (!R['r_' + id] && av.body) { const m = mk(); m.position.copy(pos); av.body.add(m); R['r_' + id] = m; } }; it.netClear = R => rmv(R, 'r_' + id); };
      ride('kizak', sledModel, V3(0, -.12, 0)); ride('pogo', pogoModel, V3(0, -.34, .02));
      const world = (id, key, mk, posOf, lineCol) => { const it = Fi(id); if (!it) return; const prevS = it.netState; it.netState = function () { const p = posOf(this); return p ? q3(p) : (prevS ? prevS.call(this) : null); };
        it.netAv = (R, av, xs, dt) => { if (!Array.isArray(xs)) { rmv(R, 'w_' + id, 'l_' + id); return; } let m = R['w_' + id]; if (!m) { m = R['w_' + id] = mk(); A.scene.add(m); m.position.set(xs[0], xs[1], xs[2]); } const to = V3(xs[0], xs[1], xs[2]); m.position.lerp(to, m.position.distanceTo(to) > 8 ? 1 : 1 - Math.exp(-dt * 12)); if (id === 'drone') m.rotation.y += dt * 2; if (lineCol != null) remLine(R, 'l_' + id, remHand(av, V3()), m.position, lineCol); };
        it.netClear = R => rmv(R, 'w_' + id, 'l_' + id); };
      world('drone', 'fly', () => { const g = droneModel(); g.scale.setScalar(1.6); return g; }, it => it.fly && it.fly.parent === A.scene ? it.fly.position : null, null);
      world('ucurtma', 'kite', () => kiteModel(), it => it.kite && it.kite.parent ? it.kite.position : null, 0xffffff);
      world('yoyo', 'yo', () => { const g = yoyoModel(); g.scale.setScalar(1.4); return g; }, it => it.yo && it.yo.parent && it.st ? it.yo.position : null, 0xffffff);
      world('olta', 'bob', () => Gp(Sp(.05, 0xe63946, 0, .02, 0), Sp(.05, 0xffffff, 0, -.03, 0)), it => it.bob && it.bob.m && it.bob.m.parent ? it.bob.m.position : null, 0xf0f0f0); }
    window.__sftEsya = { ITEMS, SV, PROPS, BALLS, PROJ, MARKS, LP, ITEM_IDS,
      H: { MIR, mirOK, mat, MET, GLOSS, MATTE, glow, P, Bx, Cy, Sp, Co, To, Gp, lathe, canvasTex, beep, hiss, loopSnd, knockWood, bit, burst, launch, dropProj, eachNpc, inCone, knock, flee, wobble, stars, human, worldText, bubble,
        getLight, freeLight, ONAREA, GLOBAL, aim, fwd, hand, worldOf, detach, body, AR, aimArm, swingArm, throwArm, act, tickAct, kRayNpc, kCable, kSet, sabreStrip, SAB_M, smashAt, shatter, purpleBoom, FLIP, netEv, NEVH, addProp, removeProp, PROPS, MK, PJ, netSpawn, netUp, netSend, a2v, v2a, addBall, dropBall, SMASH, smInfo, NOTE, mallet, texMat, au, hop, fireOut, emoTex, kHand, kCurl } };   // 🧰 silahlar.js de kullanır
  }
  boot();
})();
