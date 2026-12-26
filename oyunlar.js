/* 🎮 oyunlar.js — S.F.T mini oyunları (Durdurma menüsü → 🎮 Mini oyunlar)
   🎨 Boya topu savaşı: herkes herkese; boya tabancasıyla vur, vurulan boyanır (kimse zarar görmez). 2 dakika, en çok vuran kazanır.
   🚩 Bayrak kapmaca: 🔵 mavi takım (sen) ↔ 🔴 kırmızı takım. Karşı bayrağı kap, kendi üssüne getir. 3 sayı alan kazanır.
      Kendi yarında rakibe dokunursan üssüne geri döner; bayrak taşıyana dokunursan bayrak evine döner.
   🗼 Parkur kulesi: Kol Fırlatıcıyla halkalara tutunup sallanarak tırmanılan kule; kontrol noktaları, süre, rekor.
   🦍 Goril ebelemece: herkes goril olur, biri ebe. Ebenin eli ya da gövdesi değen ebe olur, son kalan kazanır (2-3 kişide ebelik el değiştirir).
   Tek başınaysan botlar oynar; arkadaşların aynı bölgedeyse onlarla oynarsın (botsuz). */
(() => {
  'use strict';
  const boot = () => {
    const G = window.__sftG;
    if (!G || !G.fx || !G.THREE || !G.scene || !G.createStickman || !G.animateStick || !window.__sftEsya) return setTimeout(boot, 400);
    try { init(G); } catch (e) { console.error('oyunlar.js', e); }
  };

  function init(G) {
    const F = G.fx, A = F.api, T = G.THREE, PI = Math.PI, TAU = PI * 2, N = A.net;
    const tr = s => (G.adT ? G.adT(s) : s), V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), tv = V3(), tv2 = V3(), tv3 = V3();
    const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const msg = (t, d = 1.8) => { try { A.showMsg(t, d); } catch (e) {} }, sfx = (id, o) => { try { A.play(id, o || {}); } catch (e) {} };
    const gnd = (x, z, y = 50) => A.groundAt(x, z, y);
    const myName = () => { try { return localStorage.getItem('sftAd') || tr('Sen'); } catch (e) { return tr('Sen'); } };
    const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .55 }, o || {}));
    const fmt = s => { s = Math.max(0, Math.ceil(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
    const PCOL = { me: 0x2f80ed, bots: [0xe63946, 0xff9f1c, 0x9b5de5, 0x2ec4b6] };

    /* ---------- 🖥️ ekran: skor, ortadaki yazı, boya lekesi ---------- */
    const st = document.createElement('style');
    st.textContent = `#oyHud{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:30;pointer-events:none;font:800 14px system-ui,sans-serif;color:#fff;text-align:center;display:none}
#oyHud .s{background:rgba(12,18,30,.72);border-radius:14px;padding:6px 14px;display:inline-block;white-space:nowrap}#oyHud .t{margin-top:5px;font-size:12px;font-weight:700;background:rgba(12,18,30,.55);border-radius:10px;padding:3px 10px;display:inline-block}
#oySplat{position:fixed;inset:0;z-index:29;pointer-events:none;opacity:0;transition:opacity .9s}
#oyX{position:fixed;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border:2px solid #fff;border-radius:50%;z-index:28;pointer-events:none;display:none;box-shadow:0 0 0 1px rgba(0,0,0,.4)}
#oyMenu{position:fixed;inset:0;z-index:99980;background:rgba(6,10,20,.72);display:none;align-items:center;justify-content:center;font-family:system-ui,sans-serif}
#oyMenu .b{background:#152033;border:1px solid #2b4266;border-radius:18px;padding:16px;width:min(92vw,420px);color:#fff;box-shadow:0 14px 40px rgba(0,0,0,.5)}
#oyMenu h3{margin:0 0 10px;font-size:18px;text-align:center}#oyMenu button.g{display:block;width:100%;margin:8px 0;padding:12px 14px;border:0;border-radius:14px;background:#1f3456;color:#fff;font:700 15px system-ui,sans-serif;text-align:left}
#oyMenu button.g small{display:block;font-weight:500;opacity:.8;margin-top:3px;font-size:12px}#oyMenu button.x{margin-top:6px;width:100%;padding:9px;border:0;border-radius:12px;background:#333c4d;color:#fff;font:700 14px system-ui}
#oyMenu .r{font-size:12px;opacity:.75;text-align:center;margin-top:6px}
body.ebe:not(.touch) #gorHud{top:84px}@media (max-width:560px){body.ebe #oyHud{top:calc(188px + env(safe-area-inset-top))}}
#oyMenu .b{max-height:calc(100dvh - 16px);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;box-sizing:border-box}#oyMenu button.x{width:100%!important;height:auto!important;min-height:38px;border-radius:12px!important;font-size:14px!important}`;
    document.head.appendChild(st);
    const hud = document.createElement('div'); hud.id = 'oyHud'; hud.innerHTML = '<div class="s"></div><br><div class="t"></div>'; document.body.appendChild(hud);
    const spl = document.createElement('div'); spl.id = 'oySplat'; document.body.appendChild(spl);
    const cross = document.createElement('div'); cross.id = 'oyX'; document.body.appendChild(cross);
    const hudSet = (a, b) => { hud.style.display = 'block'; hud.children[0].innerHTML = a; hud.children[2].textContent = b || ''; hud.children[2].style.display = b ? 'inline-block' : 'none'; };
    const hudOff = () => { hud.style.display = 'none'; };
    const hex = c => '#' + c.toString(16).padStart(6, '0');
    function splatScreen(c) { let h = ''; for (let i = 0; i < 6; i++) { const x = rnd(15, 85), y = rnd(15, 85), r = rnd(9, 22); h += `radial-gradient(circle at ${x}% ${y}%, ${hex(c)}ee 0, ${hex(c)}cc ${r * .6}%, transparent ${r}%),`; } spl.style.background = h.slice(0, -1); spl.style.transition = 'none'; spl.style.opacity = '.85'; requestAnimationFrame(() => { spl.style.transition = 'opacity 1.4s'; spl.style.opacity = '0'; }); }

    /* ---------- 🖌️ boya lekeleri (yer, duvar, botlar) ---------- */
    const DEC = []; const decGeo = new T.CircleGeometry(.32, 14);
    function decal(p, n, c) { const m = new T.Mesh(decGeo, new T.MeshStandardMaterial({ color: c, roughness: .35, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.copy(p).addScaledVector(n, .02); m.lookAt(tv.copy(m.position).add(n)); m.scale.setScalar(rnd(.7, 1.4)); m.rotation.z = rnd(0, TAU); A.scene.add(m); DEC.push({ m, t: 0, key: A.curKey }); if (DEC.length > 140) { const o = DEC.shift(); A.scene.remove(o.m); o.m.material.dispose(); } }
    function burst(p, c, n = 10) { for (let i = 0; i < n; i++) BIT.push({ m: Object.assign(new T.Mesh(bitGeo, bitMat(c)), {}), v: V3(rnd(-3, 3), rnd(1, 4), rnd(-3, 3)), t: 0 }); for (let i = BIT.length - n; i < BIT.length; i++) { BIT[i].m.position.copy(p); A.scene.add(BIT[i].m); } }
    const BIT = [], bitGeo = new T.SphereGeometry(.05, 6, 5), BMC = new Map(); const bitMat = c => BMC.get(c) || (BMC.set(c, new T.MeshBasicMaterial({ color: c })), BMC.get(c));

    /* ---------- 🧍 botlar ---------- */
    const BOTS = [];
    const BNAMES = ['Ece', 'Mert', 'Defne', 'Kerem', 'Selin', 'Can'];
    function nameTag(txt, col) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = hex(col) + 'dd'; x.beginPath(); (x.roundRect ? x.roundRect(8, 8, 240, 48, 18) : x.rect(8, 8, 240, 48)); x.fill(); x.fillStyle = '#fff'; x.font = '900 30px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 34); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(1.3, .33, 1); s.position.y = 2.25; s.renderOrder = 50; return s; }
    function mkBot(col, name, team) {
      const holder = new T.Group(); holder.rotation.order = 'YXZ'; const body = new T.Group(); holder.add(body); const rig = G.createStickman(col); body.add(rig.stick); holder.add(nameTag(name, col)); A.scene.add(holder);
      const b = { holder, rig, pos: holder.position, vel: V3(), face: 0, col, name, team, id: 'bot:' + name, t: 0, shootT: rnd(1, 2), stun: 0, inv: 0, splats: 0, role: '', thinkT: 0, goal: V3(), carry: null };
      BOTS.push(b); return b;
    }
    function dropBots() { for (const b of BOTS) A.scene.remove(b.holder); BOTS.length = 0; }
    function moveBot(b, tx, tz, spd, dt) {
      tv.set(tx - b.pos.x, 0, tz - b.pos.z); const d = tv.length();
      if (b.stun > 0) { b.stun -= dt; spd = 0; }
      if (d > .3 && spd > 0) tv.multiplyScalar(spd / d); else tv.set(0, 0, 0);
      b.vel.lerp(tv, 1 - Math.exp(-8 * dt)); const x0 = b.pos.x, z0 = b.pos.z; b.pos.x += b.vel.x * dt; b.pos.z += b.vel.z * dt;
      try { G.collideObstacles(b.pos, .35); } catch (e) {}
      const gy = gnd(b.pos.x, b.pos.z, b.pos.y + 1.5); b.pos.y += (gy - b.pos.y) * Math.min(1, dt * 12);
      const sp = Math.hypot(b.pos.x - x0, b.pos.z - z0) / Math.max(dt, 1e-3);
      if (sp > .3) b.face += ((Math.atan2(b.vel.x, b.vel.z) - b.face + PI * 3) % TAU - PI) * Math.min(1, dt * 10);
      b.holder.rotation.y = b.face;
      try { G.animateStick(b.rig, dt, { speed: sp, running: sp > 5, airborne: false, vy: 0 }); } catch (e) {}
      return d;
    }
    const lookAt = (b, p) => { b.face = Math.atan2(p.x - b.pos.x, p.z - b.pos.z); b.holder.rotation.y = b.face; };

    /* ---------- 🎨 boya topları ---------- */
    const BALLS = []; const ballGeo = new T.SphereGeometry(.07, 10, 8);
    // o: { from: 'me' | bot | 'r:id', c } — yalnız atanın bilgisayarı isabet sayar
    function shoot(p, v, c, from, vis) {
      const m = new T.Mesh(ballGeo, bitMat(c)); m.position.copy(p); A.scene.add(m);
      BALLS.push({ m, v: v.clone(), c, from, vis: !!vis, t: 0 });
      if (from === 'me' && !vis && netOthers()) N.send({ k: 'opb', p: [p.x, p.y, p.z].map(r2), v: [v.x, v.y, v.z].map(r2), c, a: A.curKey });
    }
    const r2 = x => Math.round(x * 100) / 100;
    function hitTest(B, p0, p1) {   // önce insanlar ve botlar, sonra yer / duvar
      const seg = tv2.subVectors(p1, p0), L = seg.length(), dir = seg.clone().multiplyScalar(1 / Math.max(L, 1e-4));
      const near = (q, h, r) => { tv3.subVectors(q, p0); const t = clamp(tv3.dot(dir), 0, L); const cx = p0.x + dir.x * t, cy = p0.y + dir.y * t, cz = p0.z + dir.z * t; return Math.hypot(cx - q.x, cz - q.z) < r && cy > q.y && cy < q.y + h; };
      if (!B.vis) {
        if (B.from !== 'me' && near(A.pos, 1.85, .5)) return { kind: 'me' };
        for (const b of BOTS) if (b !== B.from && near(b.pos, 1.9, .45)) return { kind: 'bot', b };
        if (B.from === 'me') { for (const [id, p] of remotePlayers()) if (near(p.pos, 1.85, .5)) return { kind: 'rem', id }; for (const n of A.npcs) { const q = n.holder && n.holder.position; if (q && A.npcHuman(n) && n.holder.visible !== false && near(q, 1.8, .4)) return { kind: 'npc', n }; } }
      }
      const r = A.web.ray(p0, dir, L + .05); if (r.kind !== 'sky' && r.t <= L + .05) return { kind: 'wall', p: r.p, n: r.n || V3(0, 1, 0) };
      return null;
    }
    function tickBalls(dt) {
      for (let i = BALLS.length - 1; i >= 0; i--) {
        const B = BALLS[i]; B.t += dt; const p0 = B.m.position.clone(); B.v.y -= 6 * dt; B.m.position.addScaledVector(B.v, dt);
        const h = B.t > 2.5 ? { kind: 'gone' } : hitTest(B, p0, B.m.position);
        if (!h) continue;
        BALLS.splice(i, 1); A.scene.remove(B.m); const P = B.m.position;
        if (h.kind === 'wall') { decal(h.p, h.n, B.c); burst(h.p, B.c, 6); }
        else if (h.kind === 'me') { onHit('me', B.from, B.c); burst(P, B.c, 10); }
        else if (h.kind === 'bot') { onHit(h.b, B.from, B.c); burst(P, B.c, 10); }
        else if (h.kind === 'rem') { burst(P, B.c, 10); if (netOthers()) N.send({ k: 'ohit', v: h.id, s: N.me, c: B.c }); onScore(N.me, h.id); }
        else if (h.kind === 'npc') { burst(P, B.c, 10); try { const n = h.n; if ((n.__pbT || 0) < A.time) { n.__pbT = A.time + 1; A.hitNPC(n, B.v.clone().setY(0).normalize()); } } catch (e) {} }
        if (h.kind !== 'gone') sfx('splash', { gain: .25 });
      }
      for (let i = BIT.length - 1; i >= 0; i--) { const b = BIT[i]; b.t += dt; b.v.y -= 12 * dt; b.m.position.addScaledVector(b.v, dt); if (b.t > .6) { A.scene.remove(b.m); BIT.splice(i, 1); } }
    }
    // 🔫 boya tabancası (envanterde de var)
    let myCol = PCOL.me;
    F.add({ id: 'boyatabanca', name: 'Boya tabancası', icon: '🎨', desc: 'Boya topu atar (bas: tek, basılı: seri). Vurduğun yer ve kişi boyanır, kimse zarar görmez. 🎮 Mini oyunlar → Boya topu savaşı.',
      build() { const g = new T.Group(), body = mat(0x2f80ed, { roughness: .35 }), dk = mat(0x1d2430, { roughness: .5 });
        const add = (geo, m, x, y, z, rx = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
        add(new T.BoxGeometry(.06, .07, .22), body, 0, .05, .06); add(new T.CylinderGeometry(.018, .018, .16, 12), dk, 0, .06, .23, PI / 2); add(new T.BoxGeometry(.045, .09, .05), dk, 0, -.01, .0, -.3);
        const hp = add(new T.SphereGeometry(.055, 16, 12), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .45, roughness: .1 }), 0, .13, .07);
        for (let i = 0; i < 6; i++) add(new T.SphereGeometry(.018, 8, 6), mat(PCOL.bots[i % 4]), rnd(-.025, .025), .11 + rnd(0, .04), .07 + rnd(-.025, .025));
        add(new T.TorusGeometry(.02, .005, 6, 16), mat(0xffd166, { emissive: 0xffd166, emissiveIntensity: .8 }), 0, .06, .31);
        const tip = new T.Object3D(); tip.position.set(0, .06, .32); g.add(tip); g.userData.tip = tip; return g; },
      arms(ap) { return { R: [-PI / 2 + ap, .06, -.08], k: 16 }; },
      on() { A.FXS.aim = true; cross.style.display = 'block'; this.cd = 0; },
      off() { A.FXS.aim = false; cross.style.display = 'none'; },
      down() { this.fire(); this.auto = .28; },
      fire() { if (!A.canAct || (this.cd || 0) > 0) return; this.cd = .12;
        this.model.updateWorldMatrix(true, true); const tip = this.model.userData.tip.getWorldPosition(V3()), o = A.camera.position.clone(), d = A.aimDir(V3()).normalize();
        const r = A.web.ray(o, d, 90), aimP = o.addScaledVector(d, Math.min(r.t, 90)); const v = aimP.sub(tip).normalize().multiplyScalar(44); v.y += 1.2;
        shoot(tip, v, myCol, 'me'); sfx('pop', { gain: .5 }); },
      tick(dt) { this.cd = (this.cd || 0) - dt; if (this.held) { this.auto -= dt; if (this.auto <= 0) { this.auto = .17; this.fire(); } } } });

    /* ---------- 🌐 arkadaşlar ---------- */
    const remotePlayers = () => { const out = []; try { if (!N.on) return out; const P = N.players; for (const id in P) { if (id === N.me) continue; const p = P[id], s = p && p.st; if (!s || s.a !== A.curKey || !p.av || !p.av.holder) continue; out.push([id, { pos: p.av.holder.position, name: p.name || '?' }]); } } catch (e) {} return out; };
    const netOthers = () => remotePlayers().length > 0;
    const nameOf = id => { if (id === N.me || id === 'me') return myName(); const b = BOTS.find(x => x.id === id); if (b) return b.name; try { return (N.players[id] && N.players[id].name) || '?'; } catch (e) { return '?'; } };

    /* ======================= 🎮 OYUN DURUMU ======================= */
    let GAME = null;   // { g: 'paint' | 'ctf' | 'tower', ... }
    function endGame(text) {
      const g = GAME; if (!g) return; GAME = null; hudOff(); if (g.stop) g.stop(); dropBots(); for (const o of g.objs || []) A.scene.remove(o); for (const ob of g.obs || []) { const i = A.obstacles.indexOf(ob); if (i >= 0) A.obstacles.splice(i, 1); }
      if (text) { msg(text, 4); sfx('goal'); confetti(); }
    }
    function confetti() { const P = A.pos; for (let i = 0; i < 40; i++) burst(V3(P.x + rnd(-2, 2), P.y + 2.5, P.z + rnd(-2, 2)), pick([0xe63946, 0xffd166, 0x2f80ed, 0x3fa34d, 0x9b5de5]), 1); }
    function outdoors() { const a = A.curArea; if (a && a.box) { msg('🎮 ' + tr('Mini oyunlar dışarıda oynanır'), 2); return false; } if (!A.canAct) { msg('🎮 ' + tr('Şu an başlatılamaz'), 1.6); return false; } return true; }
    function ringSpot(c, r, a) { const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; return V3(x, gnd(x, z, c.y + 20), z); }

    /* ---------- 🎨 BOYA TOPU SAVAŞI ---------- */
    function startPaint(net) {
      if (!outdoors()) return; endGame();
      const P = A.pos.clone(), others = remotePlayers();
      GAME = { g: 'paint', end: A.time + 120, sc: {}, objs: [], host: !net, mp: others.length > 0 || !!net };
      GAME.sc[N.me || 'me'] = 0;
      if (!GAME.mp) { for (let i = 0; i < 3; i++) { const b = mkBot(PCOL.bots[i], BNAMES[i], 0); const s = ringSpot(P, rnd(18, 26), i / 3 * TAU + rnd(-.4, .4)); b.pos.copy(s); GAME.sc[b.id] = 0; } }
      else for (const [id] of others) GAME.sc[id] = 0;
      if (GAME.mp && !net) N.send({ k: 'ostart', g: 'paint', a: A.curKey });
      myCol = GAME.mp ? [0x2f80ed, 0xe63946, 0xff9f1c, 0x9b5de5, 0x2ec4b6, 0x3fa34d][Math.abs(hash(N.me || 'me')) % 6] : PCOL.me;
      A.equip('boyatabanca'); msg('🎨 ' + tr('Boya topu savaşı! 2 dakika — en çok vuran kazanır'), 3); sfx('whistle');
    }
    const hash = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };
    function onHit(victim, from, c) {
      if (!GAME || GAME.g !== 'paint') { if (victim === 'me') splatScreen(c); return; }
      const sid = from === 'me' ? (N.me || 'me') : from && from.id ? from.id : String(from);
      if (victim === 'me') { if ((GAME.inv || 0) > A.time) return; GAME.inv = A.time + .8; splatScreen(c); msg('🎨 ' + tr('Boyandın!') + ' — ' + nameOf(sid), 1.2); onScore(sid, 'me'); }
      else { const b = victim; if (b.inv > A.time) return; b.inv = A.time + .8; b.stun = .35; addBotSplat(b, c); onScore(sid, b.id); }
    }
    function addBotSplat(b, c) { if (b.splats >= 8) return; b.splats++; const m = new T.Mesh(new T.SphereGeometry(rnd(.06, .1), 8, 6), bitMat(c)); m.position.set(rnd(-.12, .12), rnd(.7, 1.7), rnd(-.1, .12)); m.scale.z = .4; b.holder.add(m); }
    function onScore(sid, vid) { if (!GAME || GAME.g !== 'paint') return; GAME.sc[sid] = (GAME.sc[sid] || 0) + 1; if (sid === (N.me || 'me')) sfx('ding', { gain: .4 }); }
    function tickPaint(dt) {
      const g = GAME, P = A.pos; if (A.time > g.end) { const L = Object.entries(g.sc).sort((a, b) => b[1] - a[1]); const w = L[0]; endGame('🏆 ' + tr('Kazanan') + ': ' + nameOf(w[0]) + ' (' + w[1] + ' ' + tr('vuruş') + ')' + (w[0] === (N.me || 'me') ? ' 🎉' : '')); return; }
      for (const b of BOTS) {
        b.thinkT -= dt; if (b.thinkT <= 0) { b.thinkT = rnd(1.5, 3); const cand = [{ p: P, id: 'me' }, ...BOTS.filter(o => o !== b).map(o => ({ p: o.pos, id: o.id, o }))]; let best = cand[0], bd = 1e9; for (const c of cand) { const d = c.p.distanceTo(b.pos) * (c.id === 'me' ? .8 : 1) + rnd(0, 6); if (d < bd) { bd = d; best = c; } } b.target = best; b.side = Math.random() < .5 ? -1 : 1; }
        const tp = b.target ? b.target.p : P, d = Math.hypot(tp.x - b.pos.x, tp.z - b.pos.z), want = 12;
        tv.set(tp.x - b.pos.x, 0, tp.z - b.pos.z).normalize(); const sx = -tv.z * b.side, sz = tv.x * b.side;
        const k = d > want + 4 ? 1 : d < want - 4 ? -1 : 0; moveBot(b, b.pos.x + tv.x * k * 3 + sx * 2.2, b.pos.z + tv.z * k * 3 + sz * 2.2, 4.6, dt);
        if (d < 30) lookAt(b, tp);
        b.shootT -= dt; if (b.shootT <= 0 && d < 34 && b.stun <= 0) { b.shootT = rnd(.9, 1.8); const o = V3(b.pos.x, b.pos.y + 1.35, b.pos.z); const aim = V3(tp.x + rnd(-1, 1) * d * .05, tp.y + 1.1 + rnd(-.5, .6), tp.z + rnd(-1, 1) * d * .05); const v = aim.sub(o); const fl = v.length() / 40; v.normalize().multiplyScalar(40); v.y += 6 * fl * .5; shoot(o.addScaledVector(v.clone().normalize(), .4), v, b.col, b); sfx('pop', { gain: .2 }); }
      }
      const L = Object.entries(g.sc).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, v]) => `${id === (N.me || 'me') ? '⭐' : ''}${nameOf(id)} ${v}`).join(' · ');
      hudSet('🎨 ' + L + ' · ⏱ ' + fmt(g.end - A.time), A.eq !== 'boyatabanca' ? tr('Boya tabancasını eline al (envanter)') : '');
    }

    /* ---------- 🚩 BAYRAK KAPMACA ---------- */
    function flagModel(col) {
      const g = new T.Group(); const pole = new T.Mesh(new T.CylinderGeometry(.05, .06, 3.2, 10), mat(0xdfe4ec, { metalness: .6, roughness: .3 })); pole.position.y = 1.6; g.add(pole);
      const cl = new T.Mesh(new T.PlaneGeometry(1.1, .7, 8, 4).translate(.55, 0, 0), mat(col, { side: T.DoubleSide, roughness: .8 })); cl.position.set(.05, 2.75, 0); g.add(cl); g.userData.cl = cl; g.traverse(o => o.castShadow = true); return g;
    }
    function baseModel(col) { const g = new T.Group(); const r = new T.Mesh(new T.RingGeometry(2.6, 3, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false })); r.position.y = .05; g.add(r); const d = new T.Mesh(new T.CircleGeometry(2.6, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .18, depthWrite: false })); d.position.y = .04; g.add(d); return g; }
    function startCTF(net) {
      if (!outdoors()) return; endGame();
      const P = A.pos.clone(), f = A.fwd(V3()), B = ringSpot(P, 3, Math.atan2(-f.x, -f.z)), Rd = ringSpot(P, 52, Math.atan2(f.x, f.z));
      const g = GAME = { g: 'ctf', end: A.time + 180, score: [0, 0], base: [B, Rd], objs: [], flags: [] };
      for (let t = 0; t < 2; t++) { const col = t ? 0xe63946 : 0x2f80ed, bm = baseModel(col); bm.position.copy(g.base[t]); A.scene.add(bm); g.objs.push(bm); const fm = flagModel(col); fm.position.copy(g.base[t]); A.scene.add(fm); g.objs.push(fm); g.flags.push({ m: fm, home: true, by: null }); }
      { const ally = mkBot(0x5aa9ff, 'Can', 0); ally.role = 'att'; ally.pos.copy(ringSpot(B, 4, 1.5));
        const a2 = mkBot(0xe63946, 'Ece', 1); a2.role = 'att'; a2.pos.copy(ringSpot(Rd, 3, 0)); const d2 = mkBot(0xff7a59, 'Mert', 1); d2.role = 'def'; d2.pos.copy(ringSpot(Rd, 5, 2)); }
      msg('🚩 ' + tr('Bayrak kapmaca! Kırmızı bayrağı kap, mavi üssüne getir. 3 sayı alan kazanır'), 3.5); sfx('whistle');
    }
    const teamOf = who => who === 'me' ? 0 : who.team;
    const posOf = who => who === 'me' ? A.pos : who.pos;
    function sendHome(who) { const t = teamOf(who), p = GAME.base[t]; if (who === 'me') { A.pos.set(p.x + rnd(-1.5, 1.5), p.y + .2, p.z + rnd(-1.5, 1.5)); A.vel.set(0, 0, 0); A.vy = 0; } else { who.pos.copy(p); who.pos.x += rnd(-2, 2); who.pos.z += rnd(-2, 2); who.stun = 1.2; } }
    function dropFlagOf(who) { for (const fl of GAME.flags) if (fl.by === who) { fl.by = null; fl.home = true; } }
    function tickCTF(dt) {
      const g = GAME, P = A.pos, all = ['me', ...BOTS];
      if (A.time > g.end || g.score[0] >= 3 || g.score[1] >= 3) { const w = g.score[0] > g.score[1] ? 0 : g.score[1] > g.score[0] ? 1 : -1; endGame(w === 0 ? '🏆 ' + tr('Mavi takım kazandı!') + ' 🎉' : w === 1 ? '🔴 ' + tr('Kırmızı takım kazandı') : '🤝 ' + tr('Berabere!')); return; }
      const half = (p, t) => p.distanceTo(g.base[t]) < p.distanceTo(g.base[1 - t]);   // t takımının yarısında mı
      // bot zekâsı
      for (const b of BOTS) {
        const t = b.team, myF = g.flags[t], enF = g.flags[1 - t]; let goal = null, spd = 5.1;
        const enemies = all.filter(o => o !== b && teamOf(o) !== t);
        if (enF.by === b) { goal = g.base[t]; spd = 4.6; }
        else if (myF.by) goal = posOf(myF.by);                       // bayrağımızı kaçıranı kovala
        else if (b.role === 'def') { const intr = enemies.find(o => posOf(o).distanceTo(g.base[t]) < 20); goal = intr ? posOf(intr) : tv3.copy(g.base[t]).add(V3(Math.sin(A.time * .6 + b.splats) * 4, 0, Math.cos(A.time * .6) * 4)).clone(); spd = intr ? 5.3 : 2.2; }
        else goal = enF.home ? g.base[1 - t] : enF.by ? posOf(enF.by) : g.base[1 - t];
        moveBot(b, goal.x, goal.z, spd, dt);
      }
      // bayrak kapma, sayı, ebeleme
      for (const who of all) {
        const t = teamOf(who), p = posOf(who), enF = g.flags[1 - t], myF = g.flags[t];
        if (who !== 'me' && who.stun > 0) continue;
        if (!enF.by && p.distanceTo(g.base[1 - t]) < 1.8) { enF.by = who; enF.home = false; if (who === 'me') { msg('🚩 ' + tr('Bayrak sende! Mavi üssüne koş'), 2); sfx('ding'); } else msg((t ? '🔴 ' : '🔵 ') + who.name + ' ' + tr('bayrağı kaptı!'), 1.6); }
        if (enF.by === who && myF.home && p.distanceTo(g.base[t]) < 3) { enF.by = null; enF.home = true; g.score[t]++; msg((t ? '🔴 ' : '🔵 ') + nameOf(who === 'me' ? 'me' : who.id) + ' ' + tr('sayı aldı!') + ` ${g.score[0]} - ${g.score[1]}`, 2.4); sfx(t ? 'whistle' : 'goal'); if (t === 0) confetti(); }
      }
      for (const a of all) for (const b of all) {   // a, b'ye dokunur: b, a'nın yarısındaysa üssüne döner
        if (a === b || teamOf(a) === teamOf(b)) continue; const ta = teamOf(a), pa = posOf(a), pb = posOf(b);
        if ((a !== 'me' && a.stun > 0) || (b !== 'me' && b.stun > 0)) continue;
        if (pa.distanceTo(pb) < 1.3 && (half(pb, ta) || g.flags[ta].by === b)) { const had = g.flags[ta].by === b; dropFlagOf(b); sendHome(b); if (b === 'me') { msg('😵 ' + tr('Yakalandın! Üssüne döndün') + (had ? ' — ' + tr('bayrak evine döndü') : ''), 2); splatScreen(0xe63946); } else if (a === 'me') { msg('👋 ' + b.name + ' ' + tr('yakalandı!'), 1.4); sfx('punch', { gain: .4 }); } }
      }
      // bayrak görüntüsü
      g.flags.forEach((fl, i) => { const m = fl.m; if (fl.by) { const p = posOf(fl.by); m.position.set(p.x, p.y + .6, p.z); m.scale.setScalar(.6); } else { m.position.copy(g.base[i]); m.scale.setScalar(1); } const cl = m.userData.cl, a = cl.geometry.attributes.position; for (let k = 0; k < a.count; k++) { const x = a.getX(k); a.setZ(k, Math.sin(x * 5 - A.time * 6) * .08 * x); } a.needsUpdate = true; });
      const mine = g.flags[1].by === 'me', target = mine ? g.base[0] : g.flags[1].by ? posOf(g.flags[1].by) : g.base[1], dd = Math.round(target.distanceTo(P));
      hudSet(`🔵 ${g.score[0]} — ${g.score[1]} 🔴 · ⏱ ${fmt(g.end - A.time)}`, mine ? '🚩 ' + tr('Bayrak sende! Mavi üsse') + ' ' + dd + ' m' : g.flags[0].by ? '⚠️ ' + tr('Bayrağımız kaçırıldı! Yakala') : '🎯 ' + tr('Kırmızı bayrak') + ' ' + dd + ' m');
    }

    /* ---------- 🗼 PARKUR KULESİ ---------- */
    let TOWER = null; const TREC = () => { try { return +localStorage.getItem('sftKuleRekor') || 0; } catch (e) { return 0; } };
    function towerSpot() {
      const c = (A.AREAS.hub && A.AREAS.hub.cx != null) ? V3(A.AREAS.hub.cx, 0, A.AREAS.hub.cz) : V3();
      let best = null, bs = 1e9;
      for (let j = 0; j < 72; j++) { const a = (j % 24) / 24 * TAU, r = [120, 150, 180][j / 24 | 0], x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; let n = 0; for (const o of A.obstacles) { const d = Math.hypot(o.x - x, o.z - z) - (o.hx ? Math.max(o.hx, o.hz) : o.r || 0); if (d < 32) n += (o.top || o.h || 0) > 3 ? 6 : 1; } const gy = gnd(x, z, 80); let v = 0; for (const [dx, dz] of [[12, 0], [-12, 0], [0, 12], [0, -12]]) v += Math.abs(gnd(x + dx, z + dz, 80) - gy); const s = n * 3 + v * 4; if (s < bs) { bs = s; best = V3(x, gy, z); } }
      return best;
    }
    function buildTower() {
      if (TOWER && TOWER.key === A.curKey) return TOWER; dropTower();
      const c = towerSpot(), g = new T.Group(), obs = [], H = 3.8, NP = 15, R = 10.5;
      const stone = mat(0x9aa4b2, { roughness: .85 }), plat = mat(0x3d6fb6, { roughness: .5, metalness: .25 }), edge = mat(0xffc531, { emissive: 0xffc531, emissiveIntensity: .35 });
      const pil = new T.Mesh(new T.CylinderGeometry(3, 3.8, H * (NP + 2), 24), stone); for (let k = 1; k < NP + 2; k += 2) { const band = new T.Mesh(new T.CylinderGeometry(3.05 + .8 * (1 - k / (NP + 2)), 3.05 + .8 * (1 - k / (NP + 2)), .5, 24), mat(0xffc531, { emissive: 0xffb700, emissiveIntensity: .25 })); band.position.set(c.x, c.y + k * H, c.z); g.add(band); } pil.position.set(c.x, c.y + H * (NP + 2) / 2, c.z); g.add(pil);
      obs.push({ x: c.x, z: c.z, r: 3.6, h: c.y + H * (NP + 2), top: c.y + H * (NP + 2), stand: false, pass: false });
      const P = [], rings = [];
      for (let i = 0; i <= NP; i++) {
        const a = i * .95, x = c.x + Math.sin(a) * R, z = c.z + Math.cos(a) * R, top = c.y + 1 + i * H, last = i === NP, cp = i > 0 && i % 4 === 0;
        const w = last ? 5 : 4, m = new T.Mesh(new T.BoxGeometry(w, .45, w), last ? mat(0xd4a537, { metalness: .7, roughness: .3 }) : plat); m.position.set(x, top - .225, z); m.rotation.y = a; g.add(m);
        const e = new T.Mesh(new T.BoxGeometry(w + .1, .08, w + .1), cp ? mat(0x39e07a, { emissive: 0x39e07a, emissiveIntensity: .8 }) : edge); e.position.set(x, top + .01, z); e.rotation.y = a; g.add(e);
        const arm = new T.Mesh(new T.BoxGeometry(.35, .35, R - 4), stone); arm.position.set(c.x + Math.sin(a) * (R / 2 + 1.3), top - .6, c.z + Math.cos(a) * (R / 2 + 1.3)); arm.rotation.y = a; g.add(arm);
        obs.push({ box: true, x, z, hx: w / 2, hz: w / 2, r: w * .7, h: top, top, stand: true, pass: false, y0: top - .45, tb: top - .45 });
        P.push({ x, z, top, cp, last });
        if (i < NP) {   // sonraki platforma geçmek için yukarıda tutunma halkası
          const a2 = (i + .5) * .95, rx = c.x + Math.sin(a2) * (R + 1.5), rz = c.z + Math.cos(a2) * (R + 1.5), ry = top + H + 5.2;
          const ring = new T.Mesh(new T.TorusGeometry(.8, .14, 12, 32), mat(0xffd166, { emissive: 0xffb700, emissiveIntensity: .9, metalness: .5, roughness: .3 })); ring.position.set(rx, ry, rz); ring.rotation.y = a2; g.add(ring); rings.push(ring);
          const rod = new T.Mesh(new T.CylinderGeometry(.06, .06, Math.hypot(R + 1.5 - 2, 0), 8), stone); rod.position.set(c.x + Math.sin(a2) * ((R + 1.5) / 2 + 1), ry + .6, c.z + Math.cos(a2) * ((R + 1.5) / 2 + 1)); rod.rotation.set(0, a2, PI / 2); rod.rotation.order = 'YXZ'; rod.rotation.set(PI / 2, a2, 0); g.add(rod);
          obs.push({ x: rx, z: rz, r: .9, h: ry + .9, top: ry + .9, stand: false, pass: false, y0: ry - .9, tb: ry - .9 });
        }
      }
      // başlangıç: yerde yeşil halka · bitiş: zil
      const st0 = new T.Mesh(new T.RingGeometry(1.6, 2, 32).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x39e07a, transparent: true, opacity: .8, depthWrite: false })); const s0 = ringSpot(c, R + 6, -.6); st0.position.set(s0.x, s0.y + .06, s0.z); g.add(st0);
      const L = P[NP], bell = new T.Mesh(new T.SphereGeometry(.6, 20, 14, 0, TAU, 0, PI * .6), mat(0xffd166, { metalness: .9, roughness: .2 })); bell.position.set(L.x, L.top + 2.6, L.z); bell.rotation.x = PI; g.add(bell);
      const bp = new T.Mesh(new T.CylinderGeometry(.06, .06, 2.4, 8), stone); bp.position.set(L.x, L.top + 1.2, L.z); g.add(bp);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      A.scene.add(g); for (const o of obs) A.obstacles.push(o);
      TOWER = { g, obs, P, rings, c, start: s0, key: A.curKey, bell }; return TOWER;
    }
    function dropTower() { if (!TOWER) return; A.scene.remove(TOWER.g); for (const o of TOWER.obs) { const i = A.obstacles.indexOf(o); if (i >= 0) A.obstacles.splice(i, 1); } TOWER = null; }
    function startTower() {
      if (A.curKey !== 'hub') { msg('🗼 ' + tr('Parkur kulesi köyde — önce köye dön'), 2.4); return; }
      if (!outdoors()) return; endGame(); const Tw = buildTower();
      GAME = { g: 'tower', started: false, t0: 0, cp: -1, cpPos: Tw.start.clone(), objs: [], obs: [] };
      const s = Tw.start; try { A.teleportTo('hub', s.x, s.z, Math.atan2(Tw.c.x - s.x, Tw.c.z - s.z), '🗼 ' + tr('Parkur kulesi')); } catch (e) { A.pos.set(s.x, s.y + .2, s.z); }
      setTimeout(() => { try { A.equip('kolatar'); const K = window.__sftEsya.ITEMS.find(o => o.id === 'kolatar'); if (K && K.mi) { K.mi = 2; K.mode(); } } catch (e) {} msg('🗼 ' + tr('Kol Fırlatıcıyla sarı halkalara tutun, sallan, platformlara çık! Yeşil platformlar kontrol noktası. Tepedeki zile dokun'), 5); }, 900);
    }
    function tickTower(dt) {
      const g = GAME, Tw = TOWER; if (!Tw || Tw.key !== A.curKey) { endGame(); return; }
      const P = A.pos;
      for (const r of Tw.rings) r.rotation.z += dt * .8;
      if (!g.started && P.distanceTo(Tw.start) > 2.2 && Math.hypot(P.x - Tw.c.x, P.z - Tw.c.z) < 30) { g.started = true; g.t0 = A.time; msg('⏱ ' + tr('Süre başladı!'), 1.2); sfx('whistle'); }
      // platforma bas: kontrol noktası / bitiş
      Tw.P.forEach((p, i) => { if (Math.hypot(P.x - p.x, P.z - p.z) < 2 && Math.abs(P.y - p.top) < .35) { if (p.cp && g.cp < i) { g.cp = i; g.cpPos = V3(p.x, p.top + .1, p.z); msg('✅ ' + tr('Kontrol noktası') + ' ' + (i / 4) + '/3', 1.6); sfx('ding'); } if (p.last && g.started) { const t = A.time - g.t0, rec = TREC(); let s = '🔔 ' + tr('Kule bitti!') + ' ⏱ ' + fmt(t); if (!rec || t < rec) { try { localStorage.setItem('sftKuleRekor', String(t)); } catch (e) {} s += ' · 🏆 ' + tr('YENİ REKOR!'); } else s += ' · ' + tr('rekor') + ' ' + fmt(rec); if (netOthers()) N.send({ k: 'okule', sn: r2(t), n: myName() }); Tw.bell.rotation.z = .4; sfx('bell'); endGame(s); } } });
      if (!GAME) return;
      // düştüysen kontrol noktasına dön
      if (g.started && ((A.onGround && P.y < (g.cp >= 0 ? g.cpPos.y - 3 : Tw.c.y + 2) && Math.hypot(P.x - Tw.c.x, P.z - Tw.c.z) < 40 && g.cp >= 0) || P.y < Tw.c.y - 5)) { A.pos.copy(g.cpPos); A.vel.set(0, 0, 0); A.vy = 0; msg('↩️ ' + tr('Kontrol noktasına döndün'), 1.2); }
      if (Math.hypot(P.x - Tw.c.x, P.z - Tw.c.z) > 60) { endGame('🗼 ' + tr('Kuleden uzaklaştın — oyun bitti')); return; }
      const best = TREC(); hudSet('🗼 ' + tr('Parkur kulesi') + ' · ⏱ ' + (g.started ? fmt(A.time - g.t0) : '0:00') + (best ? ' · 🏆 ' + fmt(best) : ''), A.eq !== 'kolatar' ? tr('Kol Fırlatıcıyı eline al') : tr('Sarı halkaya nişan al, basılı tut: sallan') + ' · ' + tr('kontrol') + ' ' + Math.max(0, g.cp / 4) + '/3');
    }

    /* ---------- 🦍 GORİL EBELEMECE ---------- */
    const TCOL = [0x2f80ed, 0x3fa34d, 0x9b5de5, 0x2ec4b6, 0xe83e8c], TR = 42, meId = () => N.me || 'me', wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
    const wallGeo = new T.CylinderGeometry(1, 1, 1, 72, 1, true), wallTex = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); x.fillStyle = g; x.fillRect(0, 0, 64, 128); x.clearRect(0, 0, 26, 128); const q = new T.CanvasTexture(c); q.wrapS = T.RepeatWrapping; q.repeat.x = 90; return q; };
    function startTag(o) {   // o: arkadaşın başlattığı oyun
      const R = window.__gor; if (!R) return; if (!o && !outdoors()) return; if (o && (GAME || G.dead || A.curArea.box)) return; endGame();
      if (G.RIDE.on) G.rideExit(); const others = remotePlayers(), a = A.curArea, mp = !!o || others.length > 0, c = o ? V3(o.c[0], 0, o.c[1]) : A.pos.clone(); if (!o && !a.box) { const d = Math.hypot(c.x - a.cx, c.z - a.cz), L = (a.r || 200) - TR - 12; if (L > 0 && d > L) { c.x = a.cx + (c.x - a.cx) * L / d; c.z = a.cz + (c.z - a.cz) * L / d; } }
      c.y = gnd(c.x, c.z, A.pos.y + 4); let was = R.on(), sv = null; try { sv = localStorage.getItem('copAdamKarakter'); } catch (e) {}
      const g = GAME = { g: 'ebe', c, mp, host: !o, start: A.time + (o ? o.s : 6), end: A.time + (o ? o.s : 6) + 180, P: new Map(), objs: [], n: 0, tags: 0, sy: 0, cd: 9, stop() { if (mp && !g.done) N.send({ k: 'otout' }); window.__ebe = false; document.body.classList.remove('ebe'); for (const p of g.P.values()) if (p.b) { R.dropBot(p.b); A.scene.remove(p.tag); } R.GR.tint = null; R.GR.spd = 1; if (!was && R.on()) { R.set(false, true); } try { if (sv == null) localStorage.removeItem('copAdamKarakter'); else localStorage.setItem('copAdamKarakter', sv); } catch (e) {} } };
      const add = (id, name, x) => { const p = Object.assign({ id, name, ebe: false, fr: 0, imm: 0, t: 0 }, x); g.P.set(id, p); return p; }; add(meId(), myName(), { me: true });
      if (mp) for (const [id, r] of others) add(id, r.name); else for (let i = 0; i < 5; i++) { const s = ringSpot(c, rnd(12, 22), i / 5 * TAU + rnd(-.3, .3)), b = R.mkBot('#' + TCOL[i].toString(16).padStart(6, '0'), s.x, s.z); b.yaw = rnd(0, TAU); b.w = rnd(0, TAU); b.wt = 0; b.st = 0; b.lp = b.H.clone(); add('bot:' + BNAMES[i], BNAMES[i], { b, col: TCOL[i], tag: tagOf(BNAMES[i], TCOL[i]) }); }
      g.pass = g.P.size < 4; const ids = [...g.P.keys()], e = o ? o.e : pick(ids);
      if (Math.hypot(A.pos.x - c.x, A.pos.z - c.z) > TR - 6) { const s = ringSpot(c, rnd(8, 16), rnd(0, TAU)); A.pos.copy(s); A.vel.set(0, 0, 0); } if (!was) R.set(true, true);
      const w = new T.Mesh(wallGeo, new T.MeshBasicMaterial({ map: wallTex(), color: 0xff8a3c, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false })); w.scale.set(TR, 9, TR); w.position.set(c.x, c.y + 3, c.z); w.renderOrder = 2; A.scene.add(w); g.objs.push(w); g.wall = w; window.__ebe = true; document.body.classList.add('ebe');
      if (mp && !o) N.send({ k: 'otstart', a: A.curKey, c: [r2(c.x), r2(c.z)], e, s: 6 }); makeEbe(e, null, true);
      const me = g.P.get(meId()); msg(me.ebe ? '🔥 ' + tr('Ebe sensin! 6 saniye bekle, sonra dokunduğunu ebele') : '🦍 ' + tr(g.pass ? 'Goril ebelemece! 🔥 ebeden kaç — en az ebe kalan kazanır' : 'Goril ebelemece! 🔥 ebeden kaç — son kalan kazanır'), 5); sfx('whistle');
    }
    function tagOf(n, col) { const s = nameTag(n, col); A.scene.add(s); return s; }
    const tagPos = p => p.me ? window.__gor.GR.H : p.b ? p.b.H : p.p;
    function makeEbe(id, by, first) {
      const g = GAME, p = g.P.get(id), q = by && g.P.get(by), R = window.__gor; if (!p || p.ebe) return; p.ebe = true; p.fr = A.time + (first ? 0 : 1.9); g.last = p;
      if (q && g.pass) { q.ebe = false; q.imm = A.time + 2.5; look(q); } look(p); if (first) return; if (q) q.n = (q.n || 0) + 1;
      if (p.me) { splatScreen(0xff5a1f); msg('🔥 ' + tr('Ebelendin! Şimdi ebe sensin'), 2.2); sfx('boing'); } else { const X = tagPos(p); if (X) burst(V3(X.x, X.y, X.z), 0xff5a1f, 14); if (q && q.me) { msg('👋 ' + p.name + ' ' + tr('ebelendi!'), 1.4); sfx('punch', { gain: .5 }); sfx('ding', { gain: .5 }); } else msg('🔥 ' + p.name + ' ' + tr('ebe oldu'), 1.2); }
      function look(p) { if (p.me) { R.GR.tint = p.ebe ? R.EBE : null; R.GR.spd = p.ebe ? 1.06 : 1; R.GR.f = Math.ceil(R.GR.f / 10) * 10 - 1; } else if (p.b) { R.paint(p.b.M, p.ebe ? R.EBE : p.b.col); A.scene.remove(p.tag); p.tag = tagOf((p.ebe ? '🔥 ' : '') + p.name, p.ebe ? 0xe8450c : p.col); } }
    }
    function tagBot(g, p, dt) {   // bot zekâsı: kaçan uzağa, ebe en yakına
      const b = p.b, H = b.H, L = [...g.P.values()], wait = A.time < g.start && p.ebe, I = { yaw: b.yaw, pitch: 0, z: 0, run: false, jump: false, hit: false }; tv.set(0, 0, 0); let near = 1e9;
      b.wt -= dt; if (b.wt <= 0) { b.wt = rnd(.8, 2.2); b.w += rnd(-1.4, 1.4); }
      if (p.ebe) {
        if (!wait && A.time > p.fr) { let best = null, bs = 1e9; for (const q of L) if (!q.ebe && !(q.imm > A.time)) { const X = tagPos(q); if (!X) continue; const d = X.distanceTo(H) * (q === p.tg ? .75 : 1); if (d < bs) { bs = d; best = q; } } p.tg = best;
          if (best) { const X = tagPos(best), V = best.me ? window.__gor.GR.V : best.b ? best.b.V : null, d = Math.hypot(X.x - H.x, X.z - H.z), k = Math.min(.7, d / 15); tv.set(X.x + (V ? V.x * k : 0) - H.x, 0, X.z + (V ? V.z * k : 0) - H.z); near = d; if (d > 12) tv.applyAxisAngle(UPV, Math.sin(b.w) * .4); I.z = 1; I.run = true; const up = X.y - H.y; if (d < 4 && up > .8 || d < 2.6 && Math.random() < dt * 3) I.hit = I.jump = true; } }
      } else {
        for (const q of L) if (q.ebe) { const X = tagPos(q); if (!X) continue; const dx = H.x - X.x, dz = H.z - X.z, d = Math.hypot(dx, dz, H.y - X.y); near = Math.min(near, d); if (d < 30) { const w = 1 / Math.max(1, d) ** 1.6; tv.x += dx / Math.max(d, .5) * w; tv.z += dz / Math.max(d, .5) * w; } }
        const s = tv.length(); if (s > 0) tv.multiplyScalar(1 / s); const wk = near < 9 ? .25 : near < 30 ? .5 : 1; tv.x += Math.sin(b.w) * wk; tv.z += Math.cos(b.w) * wk; I.z = near < 30 || b.w % 1 > .3 ? 1 : 0; I.run = near < 22; if (near < 5 && Math.random() < dt * 1.6) I.hit = I.jump = true;
      }
      const rx = H.x - g.c.x, rz = H.z - g.c.z, r = Math.hypot(rx, rz); if (r > TR - 14 && !p.ebe) { const k = clamp((r - TR + 14) / 11, 0, 1) * 2.2, o = (rx * tv.x + rz * tv.z) / r; if (o > 0) { tv.x -= rx / r * o * Math.min(1, k); tv.z -= rz / r * o * Math.min(1, k); } tv.x -= rx / r * k * .5; tv.z -= rz / r * k * .5; }   // sınıra gelince kenar boyunca kaçar
      b.st += dt; if (b.st > 1.1) { if (I.z && b.lp.distanceTo(H) < 1.6) { b.fx = .9; b.fw = b.yaw + rnd(1.4, 4.9); } b.st = 0; b.lp.copy(H); } if (b.fx > 0) { b.fx -= dt; tv.set(-Math.sin(b.fw), 0, -Math.cos(b.fw)); I.z = 1; if (Math.random() < dt * 4) I.hit = I.jump = true; }   // takıldıysa başka yöne
      if (I.hit) b.jt = .3; b.jt = (b.jt || 0) - dt; if (b.jt > 0) I.jump = true; if (tv.lengthSq() > .001) b.yaw += wrapA(Math.atan2(-tv.x, -tv.z) - b.yaw) * Math.min(1, dt * 9); I.yaw = b.yaw; if (!p.ebe && near < 16) { b.sl = (b.sl ?? rnd(2, 5)) - dt; if (b.sl < -.7) b.sl = rnd(2.5, 6); } b.spd = p.ebe ? .97 : b.sl < 0 ? .52 : .86; /* kaçan arada bir yavaşlar */ window.__gor.botStep(b, dt, I); bound(g, b.H, b.V);
      p.tag.position.set(b.R.x, b.R.y + 1.25, b.R.z);
    }
    const UPV = V3(0, 1, 0);
    function bound(g, H, V) { const x = H.x - g.c.x, z = H.z - g.c.z, r = Math.hypot(x, z); if (r <= TR) return false; H.x = g.c.x + x / r * TR; H.z = g.c.z + z / r * TR; const o = (V.x * x + V.z * z) / r; if (o > 0) { V.x -= x / r * o; V.z -= z / r * o; } return true; }
    function touch(a, b) {   // a ebe: gövdesi ya da eli b'ye değdi mi
      const A1 = tagPos(a), B = tagPos(b); if (!A1 || !B) return false; if (A1.distanceTo(B) < 1.45) return true; const h = a.me ? window.__gor.hands : a.b ? a.b.hands : null; if (h && A1.distanceTo(B) < 3.4) for (const q of h) { const dy = q.pos.y - B.y; if (Math.hypot(q.pos.x - B.x, q.pos.z - B.z) < .75 && dy > -1.4 && dy < .7) return true; } return false;
    }
    function tickTag(dt) {
      const g = GAME, R = window.__gor, me = g.P.get(meId()), L = [...g.P.values()]; if (!R.on() || G.dead) { endGame('🦍 ' + tr('Ebelemeceden çıktın')); return; }
      if (g.mp) { const O = new Map(remotePlayers()); for (const p of L) if (!p.me) { const r = O.get(p.id); if (r) { p.p = (p.p || V3()).set(r.pos.x, r.pos.y + 1.08, r.pos.z); p.out = 0; } else if ((p.out = (p.out || 0) + dt) > 4) { g.P.delete(p.id); } } if (g.P.size < 2) { endGame('🦍 ' + tr('Arkadaşın çıktı — oyun bitti')); return; } }
      const go = A.time >= g.start; if (me.ebe) R.GR.spd = go ? 1.06 : .12; bound(g, R.GR.H, R.GR.V); for (const p of L) if (p.b) tagBot(g, p, dt); g.wall.material.map.offset.x = A.time * .02;
      if (!go) { const c = Math.ceil(g.start - A.time); if (c !== g.cd) { g.cd = c; if (c <= 3) sfx('ding', { gain: .3 }); } hudSet('🦍 ' + tr('Başlıyor') + ': ' + c, me.ebe ? '🔥 ' + tr('Ebe sensin') : '🏃 ' + tr('Kaç!') + ' ' + tr('Ebe') + ': ' + L.filter(p => p.ebe).map(p => p.name)); return; }
      if (g.cd) { g.cd = 0; sfx('whistle'); }
      for (const e of L) { if (e.ebe) e.t += dt; if (!e.ebe || A.time < e.fr || g.mp && !e.me) continue; for (const v of L) { if (v.ebe || v.imm > A.time || !touch(e, v)) continue; if (g.mp) N.send({ k: 'ottag', e: e.id, v: v.id }); makeEbe(v.id, e.id); if (g.pass) break; } }
      const run = L.filter(p => !p.ebe), eb = L.filter(p => p.ebe); if (g.mp && !eb.length && g.host) makeEbe(pick(L).id, null);
      if (g.mp && g.host && A.time > g.sy) { g.sy = A.time + 2; N.send({ k: 'otst', e: L.filter(p => p.ebe).map(p => p.id), l: r2(g.end - A.time), w: L.map(p => [p.id, r2(p.t)]) }); }
      if (!g.mp || g.host) { let w = null; if (!g.pass && run.length <= 1) w = run.length ? [run[0].id] : [g.last.id]; else if (A.time > g.end) w = g.pass ? [L.slice().sort((a, b) => a.t - b.t)[0].id] : run.map(p => p.id); if (w) { if (g.mp) N.send({ k: 'otend', w }); finish(w); return; } } else if (A.time > g.end + 4) { endGame(); return; }
      let n = null, nd = 1e9; const H = R.GR.H; for (const p of me.ebe ? run : eb) { const X = !p.me && tagPos(p); if (!X) continue; const d = X.distanceTo(H); if (d < nd) { nd = d; n = p; } } let ar = ''; if (n) { const X = tagPos(n), a = wrapA(Math.atan2(-(X.x - H.x), -(X.z - H.z)) - G.yaw); ar = ['⬆️', '↖️', '⬅️', '↙️', '⬇️', '↘️', '➡️', '↗️'][(Math.round(a / (PI / 4)) + 8) % 8]; }
      hudSet(g.pass ? `🔥 ${eb.map(p => p.me ? tr('Sen') : p.name)} · ⏱ ${fmt(g.end - A.time)}` : `🏃 ${run.length} · 🔥 ${eb.length} · ⏱ ${fmt(g.end - A.time)}`, n ? (me.ebe ? '🎯 ' + tr('Yakala') + ': ' : '⚠️ ' + tr('Ebe') + ': ') + n.name + ' ' + Math.round(nd) + ' m ' + ar : '');
    }
    function finish(w) { const g = GAME, me = g.P.get(meId()), win = w.includes(meId()), nm = w.map(id => id === meId() ? tr('Sen') : (g.P.get(id) || { name: '?' }).name).join(', '), n = me.n ? ' · ' + tr('ebelediğin') + ': ' + me.n : ''; g.done = true; endGame((win ? '🏆 ' + tr('Kazandın!') + ' 🎉' : '🏆 ' + tr('Kazanan') + ': ' + nm) + n); }

    /* ---------- 🔁 her kare ---------- */
    let lastKey = A.curKey;
    F.onTick(dt => {
      if (A.curKey !== lastKey) { lastKey = A.curKey; if (GAME) endGame(); dropTower(); for (const d of DEC) A.scene.remove(d.m); DEC.length = 0; for (const B of BALLS) A.scene.remove(B.m); BALLS.length = 0; }
      tickBalls(dt);
      for (let i = DEC.length - 1; i >= 0; i--) { const d = DEC[i]; d.t += dt; if (d.t > 60) { A.scene.remove(d.m); d.m.material.dispose(); DEC.splice(i, 1); } }
      if (!GAME) return;
      try { if (GAME.g === 'paint') tickPaint(dt); else if (GAME.g === 'ctf') tickCTF(dt); else if (GAME.g === 'tower') tickTower(dt); else if (GAME.g === 'ebe') tickTag(dt); } catch (e) { console.warn('oyun', e); }
    });

    /* ---------- 🌐 ağ: başlama, boya topları, isabetler, kule süreleri ---------- */
    const prevIn = N.hook.in;
    N.hook.in = m => {
      if (!m || typeof m.k !== 'string' || m.k[0] !== 'o') { if (prevIn) prevIn(m); return; }
      if (m.k === 'ostart' && m.a === A.curKey && m.g === 'paint') { if (!GAME) { startPaint(true); msg('🎨 ' + nameOf(m.f) + ' ' + tr('boya topu savaşı başlattı!'), 2.5); } }
      else if (m.k === 'opb' && m.a === A.curKey) shoot(V3(...m.p), V3(...m.v), m.c, 'r:' + m.f, true);
      else if (m.k === 'ohit') { if (m.v === N.me) onHit('me', m.s, m.c); else onScore(m.s, m.v); }
      else if (m.k === 'otstart') { if (m.a === A.curKey && !GAME) { startTag(m); if (GAME) setTimeout(() => msg('🦍 ' + nameOf(m.f) + ' ' + tr('goril ebelemece başlattı!') + (GAME && GAME.P && GAME.P.get(N.me).ebe ? ' 🔥 ' + tr('Ebe sensin') : ''), 3), 60); } }
      else if (GAME && GAME.g === 'ebe' && m.k === 'ottag') makeEbe(m.v, m.e);
      else if (GAME && GAME.g === 'ebe' && m.k === 'otst') { GAME.end = A.time + m.l; for (const [id, t] of m.w) { const p = GAME.P.get(id); if (p) p.t = t; } for (const p of GAME.P.values()) { const e = m.e.includes(p.id); if (e && !p.ebe) makeEbe(p.id, null); else if (!e && p.ebe && GAME.pass && A.time > p.fr) { p.ebe = false; if (p.me) { window.__gor.GR.tint = null; window.__gor.GR.spd = 1; } } } }
      else if (GAME && GAME.g === 'ebe' && m.k === 'otend') finish(m.w);
      else if (GAME && GAME.g === 'ebe' && m.k === 'otout') GAME.P.delete(m.f);
      else if (m.k === 'okule') msg('🗼 ' + (m.n || nameOf(m.f)) + ' ' + tr('kuleyi bitirdi') + ': ' + fmt(m.sn), 3);
    };

    /* ---------- 📋 menü (Durdurma menüsü → 🎮 Mini oyunlar) ---------- */
    const menu = document.createElement('div'); menu.id = 'oyMenu';
    menu.innerHTML = `<div class="b"><h3>🎮 ${tr('Mini oyunlar')}</h3>
      <button class="g" data-g="paint">🎨 ${tr('Boya topu savaşı')}<small>${tr('Herkes herkese, 2 dakika. Vurulan boyanır, kimse zarar görmez. En çok vuran kazanır.')}</small></button>
      <button class="g" data-g="ctf">🚩 ${tr('Bayrak kapmaca')}<small>${tr('Kırmızı bayrağı kap, mavi üssüne getir. Kendi yarında rakibe dokun: üssüne döner. 3 sayı kazanır.')}</small></button>
      <button class="g" data-g="tower">🗼 ${tr('Parkur kulesi')}<small>${tr('Kol Fırlatıcıyla halkalara tutun, sallanarak tırman. Kontrol noktaları, süre ve rekor.')}</small></button>
      <button class="g" data-g="ebe">🦍 ${tr('Goril ebelemece')}<small>${tr('Herkes goril, biri ebe. Ebe dokununca sen de ebe olursun, son kalan kazanır. 3 dakika.')}</small></button>
      <div class="r"></div><button class="x" data-g="end">⏹ ${tr('Oyunu bitir')}</button><button class="x" data-g="x">✖ ${tr('Kapat')}</button></div>`;
    document.body.appendChild(menu);
    const openMenu = () => { const r = TREC(); menu.querySelector('.r').textContent = (r ? '🗼 ' + tr('Kule rekorun') + ': ' + fmt(r) + ' · ' : '') + (netOthers() ? '👥 ' + tr('Arkadaşların da oynar') : '🤖 ' + tr('Tek başınasın: botlar oynar')); menu.querySelector('[data-g="end"]').style.display = GAME ? 'block' : 'none'; menu.style.display = 'flex'; };
    menu.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-g]'); if (!b && e.target !== menu) return; const g = b ? b.dataset.g : 'x'; menu.style.display = 'none';
      if (g === 'x') return; if (g === 'end') { endGame(); msg('⏹ ' + tr('Oyun bitti'), 1.2); return; }
      try { if (G.paused) G.resumeGame(); } catch (e) {}
      setTimeout(() => { if (g === 'paint') startPaint(); else if (g === 'ctf') startCTF(); else if (g === 'tower') startTower(); else if (g === 'ebe') startTag(); }, 200); });
    for (const ev of ['pointerdown', 'mousedown', 'touchstart']) menu.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    try {
      const ab = document.getElementById('pAbout');
      if (ab && !document.getElementById('pGames')) {
        ab.insertAdjacentHTML('afterend', '<button id="pGames" type="button">🎮 ' + tr('Mini oyunlar') + '</button>');
        const b = document.getElementById('pGames');
        b.addEventListener('click', e => { e.stopPropagation(); openMenu(); });
      }
    } catch (e) {}
    window.__sftOyun = { startPaint, startCTF, startTower, startTag, endGame, get GAME() { return GAME; }, BOTS, BALLS, get TOWER() { return TOWER; }, openMenu };
  }
  boot();
})();
