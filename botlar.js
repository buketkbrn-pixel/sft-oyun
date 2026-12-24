/* 🤖 S.F.T · botlar.js — Admin paneli → en üstte 🤖 Botlar (en çok 1.000.000 bot, hepsi "Men" çöp adam).
   Emirler: ⚔️ Saldır (kime? çok oyunculudaki oyuncular · tüm düşmanlar) · 🛡️ Savun (kimi? müttefikler) · 🫡 Beni koru (sana saldıran her şeye saldırırlar)
   · 👣 Takip et · ✋ Bekle · 🎒 Eşya al (bütün eşyalar; sağ el / sol el / iki el) · 📏 Sıraya gir (arkanda büyük, eşit aralıklı sıra)
   · 🐍 Kuyruk (4'lü sıralar halinde arkandan gelirler) · 🏗️ İnşaat (seçtiğin yere Battle Royale tahtalarıyla ev / kale / sur / kule)
   · ❤️‍🩹 Dirilt (düşen arkadaşlarını ve seni kaldırırlar; kendiliğinden de yaparlar) · 🦶 Ez (dev botlar ezer; savunurken de ezerler) · 📝 Özel görev.
   Her emirde seçili botlar "Başım üstüne abi!" der. Renk ve yetenekler (kayma, kalkan, zıplama, uçma, dev) bir kez seçilir,
   bütün botlara uygulanır ve hatırlanır. Çok oyunculuda botlar, konuşmaları ve yapılar herkeste aynı görünür.
   Botlar yalnızca düşmanlara (ve PvP açıksa oyunculara) vurur — köylülere / insanlara asla. Okulda kavga, silah ve dev yok. */
(() => {
'use strict';
const boot = () => { const G = window.__sftG; if (!G || !G.THREE || !G.createStickman || !G.animateStick || !G.fx || !G.scene || !window.__LIB || !document.getElementById('admin') || !document.getElementById('admBody')) return setTimeout(boot, 500); try { init(G); } catch (e) { console.error('botlar.js', e); } };
boot();
function init(G) {
  const T = G.THREE, A = G.fx.api, PI = Math.PI, TAU = PI * 2, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const EN = () => G.LANG === 'en', tt = (tr, en) => EN() ? en : tr, msg = (t, d = 2) => { try { G.showMsg(t, d); } catch (e) {} };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
  const beep = (...a) => { try { const h = window.__sftEsya && window.__sftEsya.H; if (h) h.beep(...a); } catch (e) {} };
  const snd = (n, o) => { try { G.play(n, o); } catch (e) {} };
  const dust = (x, y, z, s, u, vx, vz, c) => { try { A.spawnDust(x, y, z, s, u, vx, vz, c); } catch (e) {} };
  const LS = k => { try { return JSON.parse(localStorage.getItem('sftBot_' + k)); } catch (e) { return null; } }, SS = (k, v) => { try { localStorage.setItem('sftBot_' + k, JSON.stringify(v)); } catch (e) {} };
  const MAX = 1000000, ACT = 10000, DIE_T = 15, AB0 = { slide: true, shield: true, jump: true, fly: false, giant: false };
  const CFG = Object.assign({ color: '#1e88e5', hand: 'R', hq: 'auto' }, LS('cfg') || {}); CFG.ab = Object.assign({}, AB0, CFG.ab || {});
  const saveCfg = () => SS('cfg', CFG);
  const BOTS = [], SEL = new Set(), STR = [], AGG = new Map(), USED = new Set(), BYSLOT = new Map(), DEADQ = [];   // botlar · seçili bot no'ları · yapılar · saldırganlar (id → bitiş)
  const P = () => G.player.position, now = () => G.elapsed;
  let NF = null;   // bu karenin "okulda mıyız" sonucu (2000 botta her bot ayrı sormasın)
  const noFight = () => NF != null ? NF : G.curKey === 'school' || G.curKey === 'uni' || !!(window.__okul && __okul.inside && (() => { try { return __okul.inside(); } catch (e) { return false; } })());
  const SAYS = { tu0: ['Hilal düzenine geçin! 🌙', 'Crescent formation! 🌙'], tu1: ['Geri çekilin! 😏', 'Fall back! 😏'], tu2: ['Kurt kapanı! Kuşatın! 🐺', 'Wolf trap! Surround them! 🐺'], tu3: ['Hücuuum!', 'Chaaarge!'], tu4: ['Kapan kapandı abi! 🐺', 'The trap is shut, bro! 🐺'], tuN: ['Kimi bulamadım abi!', 'Can\'t find them, bro!'], ok: ['Başım üstüne abi!', 'Yes sir, bro!'], hi: ['Hazırım abi!', 'Ready, bro!'], none: ['Düşman yok abi!', 'No enemies, bro!'], giant: ['Dev olamıyorum abi, Yetenekler\'den Dev\'i aç!', 'Can\'t go giant bro — turn on Giant in Abilities!'], rev: ['Kalk kardeşim!', 'Get up, brother!'], thx: ['Sağ ol abi!', 'Thanks, bro!'], ow: ['Ahh!', 'Ouch!'], pvp: ['PvP kapalı abi, oyunculara vuramam!', 'PvP is off bro, can\'t hit players!'], school: ['Okulda kavga olmaz abi!', 'No fighting at school, bro!'], done: ['Bitti abi!', 'Done, bro!'] };
  const say = k => EN() ? SAYS[k][1] : SAYS[k][0];

  /* ---------- 🧍 görünüm: çöp adam + uzakta tek çizimlik hafif kopya ---------- */
  const IMP = (() => {
    const merge = window.__LIB.mergeGeometries, CAP = 22000, CAP2 = 22000;
    // uzuv: eklemden aşağı sarkan kapsül, öne/arkaya (ax) ve yana (az) döndürülmüş
    const limb = (r, l, x, y, ax, az) => new T.CapsuleGeometry(r, l, 1, 5).translate(0, -l / 2, 0).rotateX(ax).rotateZ(az).translate(x, y, 0);
    const pose = (lg, ar) => merge([new T.CapsuleGeometry(.075, .58, 1, 5).translate(0, 1.29, 0), new T.CapsuleGeometry(.05, .1, 1, 5).translate(0, 1.63, 0),
      limb(.062, .86, .06, 1, -lg, .03), limb(.062, .86, -.06, 1, lg, -.03), limb(.052, .62, .07, 1.54, ar, .16), limb(.052, .62, -.07, 1.54, -ar, -.16)]);
    const headG = new T.SphereGeometry(.17, 8, 6).translate(0, 1.84, 0);
    const mk = (g, c) => { const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: c, roughness: .6 }), CAP); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); G.scene.add(m); return m; };
    // 0: duruş · 1: sol adım · 2: sağ adım · 3: kollar yukarıda (dans / sevinç / inşaat)
    const TOR = y => [new T.CapsuleGeometry(.075, .58, 1, 5).translate(0, 1.29 + y, 0), new T.CapsuleGeometry(.05, .1, 1, 5).translate(0, 1.63 + y, 0)];
    const punchG = merge([...TOR(0), limb(.062, .86, .06, 1, -.2, .03), limb(.062, .86, -.06, 1, .2, -.03), limb(.052, .62, .07, 1.54, .5, .16), limb(.052, .62, -.07, 1.54, -1.55, -.05)]);   // sağ kol ileri
    const sitG = merge([...TOR(-.55), limb(.062, .86, .07, .45, -1.5, .05), limb(.062, .86, -.07, .45, -1.5, -.05), limb(.052, .62, .07, .99, .3, .2), limb(.052, .62, -.07, .99, .3, -.2)]);   // yere oturmuş
    const crG = merge([...TOR(-.28), limb(.062, .5, .07, .72, -.9, .05), limb(.062, .5, -.07, .72, -.9, -.05), limb(.062, .45, .07, .3, .6, .05), limb(.062, .45, -.07, .3, .6, -.05), limb(.052, .62, .07, 1.26, -.9, .1), limb(.052, .62, -.07, 1.26, -.9, -.1)]);   // çömelmiş (dirilten)
    const bodies = [pose(0, 0), pose(.42, .38), pose(-.42, -.38), (() => { const g = merge([new T.CapsuleGeometry(.075, .58, 1, 5).translate(0, 1.29, 0), new T.CapsuleGeometry(.05, .1, 1, 5).translate(0, 1.63, 0), limb(.062, .86, .06, 1, 0, .05), limb(.062, .86, -.06, 1, 0, -.05), limb(.052, .62, .07, 1.54, 0, 2.7), limb(.052, .62, -.07, 1.54, 0, -2.7)]); return g; })(), punchG, sitG, crG].map(g => { const m = mk(g, 0xffffff); m.setColorAt(0, new T.Color()); m.instanceColor.setUsage(T.DynamicDrawUsage); return m; });
    const head = mk(headG, 0xf4f4f4);
    // 🟦 çok uzaktakiler (45 m+): birkaç kutudan çöp adam, tek çizimde binlercesi
    const bx = (w, h, d, x, y) => new T.BoxGeometry(w, h, d).translate(x, y, 0);
    const dotG = merge([bx(.13, .62, .11, 0, 1.29), bx(.1, .92, .1, .06, .5), bx(.1, .92, .1, -.06, .5), bx(.08, .6, .08, .14, 1.22), bx(.08, .6, .08, -.14, 1.22)]);
    const mk2 = (g, c, n) => { const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: c, roughness: .7 }), n); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); G.scene.add(m); return m; };
    const dot = mk2(dotG, 0xffffff, CAP2); dot.setColorAt(0, new T.Color()); dot.instanceColor.setUsage(T.DynamicDrawUsage); const dotH = mk2(new T.IcosahedronGeometry(.17, 0).translate(0, 1.84, 0), 0xf4f4f4, CAP2);
    const itm = mk(new T.BoxGeometry(.06, .06, .72).translate(0, 0, .3), 0xffffff); itm.setColorAt(0, new T.Color()); itm.instanceColor.setUsage(T.DynamicDrawUsage);   // 🗡️ eldeki eşya (eşit kalitede)
    return { bodies, head, itm, ni: 0, CAP, CAP2, dot, dotH, d: 0, k: [0, 0, 0, 0, 0, 0, 0], HY: [0, 0, 0, 0, 0, -.55, -.28], HAND: [[-.17, .93, 0], [-.2, .98, .2], [-.2, .98, -.2], [-.17, 2.1, 0], [-.07, 1.5, .62], [-.17, .45, .1], [-.13, .9, .5]], n: 0, m: new T.Matrix4(), q: new T.Quaternion(), qx: new T.Quaternion(), s: V3(), c: new T.Color() };
  })();
  const SH_G = new T.SphereGeometry(1.15, 20, 14), SH_M = new T.MeshStandardMaterial({ color: 0x6fd3ff, emissive: 0x2a8cff, emissiveIntensity: .8, transparent: true, opacity: .1, depthWrite: false, roughness: .1 });
  const RING = (() => { const m = new T.InstancedMesh(new T.RingGeometry(.55, .72, 28).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x7cf7ff, transparent: true, opacity: .85, depthWrite: false, toneMapped: false }), ACT); m.count = 0; m.frustumCulled = false; m.renderOrder = 30; G.scene.add(m); return m; })();
  // 2000 botun hepsine çöp adam kurmak çok ağır: her botta yalnızca boş bir tutucu var, tam çöp adam (iskelet) yalnızca yakındakilere havuzdan verilir
  const POOL = [];
  function makeVis(color) { return { holder: null, body: null, rig: null, color, held: [], hk: '', sh: null, bub: null, bubT: 0, lab: null, labN: -1, far: true, farT: 0, sc: 1, tilt: 0, pt: 0, pu: null, puT: -9, ds: {} }; }
  function rigOn(v) {
    if (v.rig) return v.rig; let u = POOL.pop();
    if (!u) { const holder = new T.Group(), body = new T.Group(); holder.add(body); holder.rotation.order = 'YXZ';
      const rig = G.createStickman(new T.Color(v.color).getHex()); rig.noRtx = rig.noTalk = true; rig.stick.userData.noRtx = true; try { const i = G.STK.indexOf(rig); if (i >= 0) G.STK.splice(i, 1); } catch (e) {}   // 🚫 RTX modu botu takım elbiseli insana çevirmesin
      rig.stick.traverse(o => { if (o.isMesh) o.castShadow = false; }); body.add(rig.stick); u = { holder, body, rig }; }
    else try { u.rig.bodyMat.color.set(v.color); } catch (e) {}
    v.holder = u.holder; v.body = u.body; v.rig = u.rig; v.u = u; v.hk = ''; v.shd = false; u.rig.punch = null; v.tilt = 0; u.body.rotation.x = 0;
    for (const o of [v.bub, v.lab, v.sh]) if (o) u.holder.add(o);
    return u.rig;
  }
  function disposeRig(u) { u.rig.stick.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); try { u.rig.bodyMat.dispose(); u.rig.headMat.dispose(); } catch (e) {} }
  function rigOff(v) {
    if (!v.rig) return; clearHeld(v); const u = v.u; for (const o of [v.bub, v.lab, v.sh]) if (o && o.parent) o.parent.remove(o);
    if (u.holder.parent) u.holder.parent.remove(u.holder); v.holder = v.body = v.rig = v.u = null; u.rig.punch = null;
    if (v.shd) u.rig.stick.traverse(o => { if (o.isMesh) o.castShadow = false; }); v.shd = false; if (POOL.length < 48) POOL.push(u); else disposeRig(u);
  }
  function disposeVis(v) { rigOff(v); if (v.lab) { v.lab.material.map.dispose(); v.lab.material.dispose(); v.lab = null; } }
  const setColor = (v, c) => { v.color = c; try { if (v.rig) v.rig.bodyMat.color.set(c); } catch (e) {} };
  const punchV = (v, side) => { if (!v) return; v.pu = { t: 0, side }; v.puT = now(); };   // 👊 yumruk (çöp adamı yoksa bile durum olarak tutulur)
  // 🎒 elde tutulan eşya (çok oyunculudaki arkadaşların elinde nasıl görünüyorsa öyle)
  const itemDef = id => (G.ITEMS || []).find(o => o.id === id);
  let WSET = null; const WEAP = () => { if (!WSET || !WSET.size) WSET = new Set(((window.__sftSilah && __sftSilah.ITEMS) || []).map(o => o.id)); return WSET; };
  function itemKind(id) {
    if (!id || id === 'fist') return 'fist'; const it = itemDef(id); if (!it) return 'fist';
    if (it.kind === 'gun') return 'gun'; if (it.kind === 'swing') return 'melee';
    if (WEAP().has(id)) return /cekic|kirbac|kilic|balta|tokmak|kamci/.test(id) ? 'melee' : 'gun';
    if (/sword|kilic|sopa|balta|cekic|bat|manevra|kolatar/.test(id)) return id === 'kolatar' ? 'gun' : 'melee';
    return 'fun';
  }
  function itemMesh(id) {
    const it = itemDef(id); let m = null, shared = false;
    try { if (G.ITEM_BUILD && G.ITEM_BUILD[id]) m = G.ITEM_BUILD[id](); } catch (e) { m = null; }
    if (!m && it && it.model && !it.noHeld) { try { m = it.model.clone(true); m.traverse(o => { if (o.userData && o.userData.thumbOnly) o.visible = false; }); shared = true; } catch (e) { m = null; } }
    if (!m) { m = new T.Sprite(new T.SpriteMaterial({ map: G.admEmoTex ? G.admEmoTex(it ? it.icon : '❓') : null, transparent: true, depthWrite: false })); m.scale.setScalar(.42); m.position.z = .12; }
    const h = new T.Group(); h.position.set(0, -.33, -.05); h.rotation.set(PI / 2, 0, 0); h.add(m); h.userData.shared = shared; h.traverse(o => { o.castShadow = false; o.frustumCulled = false; }); return h;
  }
  function clearHeld(v) { for (const h of v.held) { if (h.parent) h.parent.remove(h); if (!h.userData.shared) h.traverse(o => { if (o.isMesh) { o.geometry && o.geometry.dispose(); } }); } v.held = []; v.hk = ''; }
  function setHeld(v, id, hand) {
    if (!v.rig) return; const k = (id || '') + '|' + (hand || 'R'); if (k === v.hk) return; clearHeld(v); v.hk = k; if (!id || id === 'fist') return;
    if (hand !== 'L') { const h = itemMesh(id); v.rig.armR.el.add(h); v.held.push(h); }
    if (hand === 'L' || hand === '2') { const h = itemMesh(id); h.scale.x = -1; v.rig.armL.el.add(h); v.held.push(h); }
  }
  // 💬 konuşma balonu (aynı söz bütün botlarda tek dokuyu paylaşır)
  const BUBM = new Map();
  function bubbleMat(txt) { let m = BUBM.get(txt); if (!m) { const s = G.mpTxtSprite(txt, 'rgba(25,118,210,.94)', 640, 34); m = s.material; m.userData.sc = s.scale.clone(); BUBM.set(txt, m); if (BUBM.size > 40) { const k0 = BUBM.keys().next().value; BUBM.delete(k0); } } return m; }
  function bubble(v, txt, dur = 2.6) { if (!v.holder) return; if (!v.bub) { v.bub = new T.Sprite(); v.bub.center.set(.5, 0); v.bub.renderOrder = 52; v.holder.add(v.bub); } const m = bubbleMat(txt); v.bub.material = m; v.bub.scale.copy(m.userData.sc); v.bub.position.y = 2.55; v.bub.visible = true; v.bubT = dur; }
  function label(v, n, color, on) {
    if (on && !v.holder) on = false; if (on && v.labN !== n) { if (v.lab) { if (v.lab.parent) v.lab.parent.remove(v.lab); v.lab.material.map.dispose(); v.lab.material.dispose(); } const c = new T.Color(color); v.lab = G.mpTxtSprite('🤖 ' + n, `rgba(${(c.r * 150) | 0},${(c.g * 150) | 0},${(c.b * 150) | 0},.92)`, 256, 34); v.lab.scale.multiplyScalar(.7); v.lab.position.y = 2.2; v.holder.add(v.lab); v.labN = n; }
    if (v.lab) v.lab.visible = !!on && !(v.bub && v.bub.visible);
  }
  // 🗣️ sesli "Başım üstüne abi!" (bir kez, bütün botlar adına)
  function voice(txt) { try { const ss = window.speechSynthesis; if (!ss || (G.SND && G.SND.mute)) return; ss.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = EN() ? 'en-US' : 'tr-TR'; u.pitch = .7; u.rate = 1.05; const vs = ss.getVoices().filter(o => o.lang && o.lang.toLowerCase().startsWith(EN() ? 'en' : 'tr')); const male = vs.find(o => /male|erkek|tolga|cem|ahmet|david|daniel/i.test(o.name) && !/female/i.test(o.name)); if (male || vs[0]) u.voice = male || vs[0]; ss.speak(u); } catch (e) {} }
  // ⚡ atış izi
  const TRC = []; const TRG = new T.CylinderGeometry(.03, .03, 1, 5, 1, true).translate(0, .5, 0).rotateX(PI / 2);
  function tracer(a, b, color) { let t = TRC.find(o => o.t <= 0); if (!t) { if (TRC.length >= 24) t = TRC[0]; else { t = { m: new T.Mesh(TRG, new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })), t: 0 }; t.m.frustumCulled = false; G.scene.add(t.m); TRC.push(t); } }
    t.m.material.color.set(color); t.m.position.copy(a); t.m.lookAt(b); t.m.scale.set(1, 1, a.distanceTo(b)); t.m.visible = true; t.t = .09; }
  function tracersTick(dt) { for (const t of TRC) if (t.t > 0) { t.t -= dt; t.m.material.opacity = Math.max(0, t.t / .09); if (t.t <= 0) t.m.visible = false; } }
  const itemColor = id => { const c = { yildirim: 0x9fd8ff, donendisk: 0x7cf7ff, buzarbalet: 0xaee9ff, havatopu: 0xe0f7fa, karadelik: 0xb388ff, isinhancer: 0xff80ab, pistol: 0xffd54f, rifle: 0xffb74d }[id]; return c || 0xffe082; };

  /* ---------- 🤖 botlar ---------- */
  let SLOT0 = 0;
  function freeSlot() { if (USED.size >= ACT) return -1; for (let k = 0; k < ACT; k++) { const i = (SLOT0 + k) % ACT; if (!USED.has(i)) { SLOT0 = i + 1; return i; } } return -1; }
  function addBots(n, refill) {
    n = Math.min(n, MAX - total()); if (n <= 0) { msg('🤖 ' + tt('En fazla ' + fmt(MAX) + ' bot olabilir', 'At most ' + fmt(MAX) + ' bots'), 2); return 0; }
    { const act = refill ? n : clamp(actCap(total() + n) - BOTS.length, 0, n), rest = n - act, all = n; if (rest > 0) crowdAdd(rest); n = act; if (!n) { snd('magic', { gain: .4 }); panelRefresh(); return all; } }   // 🪖 fazlası yedek orduya
    const p = P(), f = G.facing, c0 = BOTS.length;
    for (let i = 0; i < n; i++) { const slot = freeSlot(), k = c0 + i, a = k < 60 ? f + PI + (k % 12 - 5.5) * .22 : f + PI + k * 2.39996, r = k < 60 ? 3 + Math.floor(k / 12) * 1.6 : 11 + Math.sqrt(k - 60) * 1.05, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; USED.add(slot);
      const b = { slot, n: slot + 1, v: null, pos: V3(x, p.y, z), vel: V3(), vy: 0, air: false, face: f, hp: 100, down: false, downT: 0, cmd: { k: 'follow', t0: now() }, item: null, hand: 'R', punchCd: rnd(0, .4), slideT: 0, slideCd: 0, shT: 0, fly: false, sc: 1, gy: p.y, gyF: 0, st: 0, rv: null, revT: 0, hit: 0, useT: rnd(2, 6), slamT: null, stuck: 0, born: now() + (refill ? 0 : n > 75 ? i / n * 3 : i * .04), key: G.curKey, saidNo: 0 };
      b.pos.y = n > 300 ? p.y : safeGround(x, z, p.y + 2); b.gy = b.pos.y; b.gx = NaN; BOTS.push(b); BYSLOT.set(slot, b); }
    BOTS.sort((a, b) => a.slot - b.slot); if (!refill) snd('magic', { gain: .4 }); syncMeta(true); panelRefresh(); return n;
  }
  function removeBots(list, dead) {
    if (!list.length) return; const gone = new Set(list), me = P(); let fx = 0;
    for (const b of list) { b.dead = true; USED.delete(b.slot); BYSLOT.delete(b.slot); SEL.delete(b.n);
      if (b.v) { if (fx < 30 && Math.hypot(b.pos.x - me.x, b.pos.z - me.z) < 60) { fx++; for (let i = 0; i < (dead ? 12 : 8); i++) dust(b.pos.x, b.pos.y + (dead ? .3 : 1), b.pos.z, dead ? .7 : .6, dead ? 1.4 : 2, rnd(-1, 1), rnd(-1, 1), dead ? 0x9a9a9a : new T.Color(CFG.color).getHex()); } disposeVis(b.v); b.v = null; } }
    for (let i = BOTS.length - 1; i >= 0; i--) if (gone.has(BOTS[i])) BOTS.splice(i, 1);
    netSend({ k: 'bk', s: list.map(b => b.slot), d: dead ? 1 : 0 });   // 🌐 arkadaşlarda da kaybolsun
    syncMeta(true); panelRefresh();
  }
  // 💀 ölüm: yaralı bot DIE_T saniye içinde diriltilmezse ölür, sayı azalır
  function killBots(list) {
    if (!list.length) return; snd('hit', { at: list[0].pos, gain: .35 }); removeBots(list, true);
    msg('💀 ' + tt(list.length === 1 ? 'Bot ' + list[0].n + ' öldü' : list.length + ' bot öldü', list.length === 1 ? 'Bot ' + list[0].n + ' died' : list.length + ' bots died') + ' · ' + fmt(total()) + '/' + fmt(MAX), 2.2);
    if (CR.n > 0) { const k = Math.min(CR.n, list.length), c = CR.own.cmd; CR.n -= k; const had = new Set(BOTS); addBots(k, true); for (const b of BOTS) if (!had.has(b)) b.cmd = Object.assign({}, c, { t0: now() }); }   // 🪖 yerlerini yedekler doldurur
  }
  const safeGround = (x, z, y) => { try { return G.groundAt(x, z, y); } catch (e) { return y - 2; } };
  const selected = () => { const L = BOTS.filter(b => SEL.has(b.n)); return L.length ? L : BOTS.slice(); };
  const giantOK = () => CFG.ab.giant && !noFight();
  // ⚔️ hedefler
  function enemies() { if (noFight()) return []; let L = []; try { L = G.cosTargets().filter(t => !t.rb && !(t.id && t.id.props && t.id.obj)); } catch (e) {} return L; }
  // 🧑‍🤝‍🧑 çok oyunculu arkadaşın kendisi + botları (saldır → arkadaş seçilince)
  const PLT = new Map();
  function plTarget(id) { const q = plPos(id); if (!q) return null; let t = PLT.get(id); if (!t) PLT.set(id, t = { id: 'pl:' + id, p: q, r: .5, h: 1.8, pl: id }); t.p = q; return t; }
  function remTargets(id) {
    const L = [], own = id ? [[id, REM.get(id)]] : [...REM.entries()];
    for (const [oid, R] of own) { if (!R || !R.here) continue; for (const rb of R.bots.values()) { if (rb.gone || rb.st === 4) continue;
      const t = rb.tgt || (rb.tgt = { id: 'rb:' + oid + ':' + rb.slot, p: rb.pos, r: .35, h: 1.8, rb: true, own: oid, slot: rb.slot, hit: (d, dir, k) => queueHit(oid, rb.slot, d, dir, rb.pos) });
      t.r = .35 * rb.sc; t.h = 1.8 * rb.sc; L.push(t); } }
    return L;
  }
  // 🌐 arkadaşın botlarına vuruşlar sahibine toplu gider (her karede yüzlerce mesaj olmasın)
  const HQ = new Map(); let hqT = 0;
  function queueHit(owner, slot, d, dir, at) { let a = HQ.get(owner); if (!a) HQ.set(owner, a = []); if (a.length < 1200) a.push(slot, Math.round(d), Math.round(dir.x * 100), Math.round(dir.z * 100)); if (at && Math.random() < .5) dust(at.x, at.y + 1.1, at.z, .3, 2, dir.x * 2, dir.z * 2, 0xffe0a0); }
  const PQ = new Map();
  function flushHits() { if ((!HQ.size && !PQ.size) || now() - hqT < .12) return; hqT = now();
    for (const [to, q] of PQ) { const l = Math.hypot(q.x, q.z) || 1; netSend({ k: 'hp', to, d: Math.min(250, Math.round(q.d)), x: Math.round(q.x / l * 100) / 100, z: Math.round(q.z / l * 100) / 100 }); } PQ.clear(); for (const [to, h] of HQ) { X.hqN = (X.hqN || 0) + h.length / 4; netSend({ k: 'bh', to, h }); } HQ.clear(); }
  function plPos(id) { try { const q = G.MP.players[id]; if (!q || !q.av || !q.av.holder.visible) return null; return q.av.holder.position; } catch (e) { return null; } }
  const pvpOn = () => { try { return !!(G.MP.on && G.MP.set.pvp); } catch (e) { return false; } };
  function mpOthers() { const L = []; try { if (!G.MP.on) return L; for (const id in G.MP.players) { if (id === G.MP.me.id) continue; const q = G.MP.players[id]; L.push({ id, name: (G.mpName ? G.mpName(id) : q.name) || id, here: !!(q.av && q.av.holder.visible) }); } } catch (e) {} return L; }

  /* ---------- 🎖️ emirler ---------- */
  /* ---------- 🐺 Turan taktiği: hilal düzeni → sahte çekilme (merkez kaçar gibi yapar, kanatlar arkaya dolanır) → kurt kapanı (çember daralır) → hücum ---------- */
  const TUR = new Map(); let turN = 0;
  const TU_PH = [['🌙', 'Hilal düzeni', 'Crescent'], ['😏', 'Sahte çekilme — kanatlar arkaya dolanıyor', 'Feigned retreat — wings swing behind'], ['🐺', 'Kurt kapanı — çember daralıyor', 'Wolf trap — the ring closes'], ['⚔️', 'Hücum!', 'Charge!']];
  // yazılan / seçilen hedef: 'foes' (en yakın düşman), 'big' (en büyük), 'near', 'pl:id' (arkadaş + botları), ya da arkadaşın adı
  function turanSpec(txt) {
    const t = String(txt || '').toLocaleLowerCase('tr').trim(); if (!t) return 'foes'; if (t.startsWith('pl:') || t === 'foes' || t === 'big' || t === 'near') return t;
    for (const o of mpOthers()) { const nm = String(o.name || '').toLocaleLowerCase('tr'); if (nm && (t.includes(nm) || (t.length >= 3 && nm.includes(t.replace(/['’]?(ye|ya|e|a|yi|yı|i|ı|nin|nın|in|ın)\b.*$/, ''))))) return 'pl:' + o.id; }
    if (/büyük|dev|boss|patron|kral|lider|güçlü|big|giant/.test(t)) return 'big';
    if (/yakın|near|en yakın/.test(t)) return 'near';
    return 'foes';
  }
  function turanFind(g, C) {   // hedefi (yeniden) bul
    if (g.spec.startsWith('pl:')) { const id = g.spec.slice(3), pt = plTarget(id); if (!pt || (g.ph >= 2 && plDead(id))) return null; return { p: pt.p, pl: id, name: (mpOthers().find(o => o.id === id) || {}).name || id }; }
    const F = enemies(); if (!F.length) return null;
    if (g.tid0) { const t = F.find(o => o.id === g.tid0); if (t) return { p: t.p, t }; }
    let best = null, bv = -1e9; for (const t of F) { const v = g.spec === 'big' ? (t.h || 1) * 10 + (t.boss ? 1e3 : 0) - Math.hypot(t.p.x - C.x, t.p.z - C.z) * .01 : -Math.hypot(t.p.x - C.x, t.p.z - C.z); if (v > bv) { bv = v; best = t; } }
    if (!best) return null; g.tid0 = best.id; return { p: best.p, t: best };
  }
  function turanTick(dt) {
    for (const [tid, g] of TUR) {
      const L = BOTS.filter(b => b.cmd.k === 'turan' && b.cmd.tid === tid && !b.down);
      if (!L.length) { TUR.delete(tid); continue; }
      let cx = 0, cz = 0; for (const b of L) { cx += b.pos.x; cz += b.pos.z; } const C = { x: cx / L.length, z: cz / L.length };
      if (noFight()) { for (const b of L) b.cmd = { k: 'follow', t0: now() }; if (L[0].v) bubble(L[0].v, say('school'), 3); TUR.delete(tid); continue; }
      const T0 = turanFind(g, C);
      if (!T0) {   // hedef öldü / gitti: kapan kapandı ya da hiç bulunamadı
        const ok = g.ph >= 2; for (const b of L) { b.cmd = { k: 'follow', t0: now() }; b.tu = null; }
        const near = L.slice().sort((a, b) => a.pos.distanceToSquared(P()) - b.pos.distanceToSquared(P())).slice(0, 8); for (const b of near) if (b.v) bubble(b.v, say(ok ? 'tu4' : 'tuN'), 2.6); netSay(near, ok ? 'tu4' : 'tuN');
        msg('🐺 ' + (ok ? tt('Turan taktiği tamam — kapan kapandı!', 'Turan tactic done — the trap is shut!') : tt('Turan taktiği: hedef bulunamadı', 'Turan tactic: target not found')), 2.4); TUR.delete(tid); continue; }
      g.T = T0;
      if (g.ph == null) {   // başlangıç: eksen (bizden hedefe) ve kanatlar (sağdan sola sıralama)
        let dx = T0.p.x - C.x, dz = T0.p.z - C.z, l = Math.hypot(dx, dz); if (l < 1) { dx = Math.sin(G.facing); dz = Math.cos(G.facing); l = 1; } g.d = { x: dx / l, z: dz / l }; g.n = { x: g.d.z, z: -g.d.x };
        L.sort((a, b) => ((a.pos.x - C.x) * g.n.x + (a.pos.z - C.z) * g.n.z) - ((b.pos.x - C.x) * g.n.x + (b.pos.z - C.z) * g.n.z));
        const N = L.length, PR = Math.max(6, Math.min(40, Math.ceil(N / Math.max(1, Math.ceil(N / 40)))));
        L.forEach((b, k) => { const rank = Math.floor(k / PR), inR = Math.min(PR, N - rank * PR), j = k % PR; b.tu = { u: inR > 1 ? j / (inR - 1) : .5, rank }; });
        g.N = N; g.ph = 0; g.t = 0; g.sc = Math.max(1, ...L.slice(0, 50).map(b => b.sc)); turanSay(g, L, 0);
      }
      g.t += dt; const inPlace = g.ph === 0 ? L.filter(b => b.tuOk).length / L.length : 0;
      if (g.ph === 0 && (g.t > 7 || (g.t > 2.2 && inPlace > .7))) { g.ph = 1; g.t = 0; turanSay(g, L, 1); }
      else if (g.ph === 1 && g.t > 4.5) { g.ph = 2; g.t = 0; turanSay(g, L, 2); }
      else if (g.ph === 2 && g.t > 3.2) { g.ph = 3; g.t = 0; turanSay(g, L, 3); }
    }
  }
  function turanSay(g, L, ph) {
    const k = 'tu' + ph, near = L.slice().sort((a, b) => a.pos.distanceToSquared(P()) - b.pos.distanceToSquared(P())).slice(0, ph === 1 ? 6 : 8), pick = ph === 1 ? near.filter(b => b.tu && b.tu.u > .3 && b.tu.u < .7) : near;
    for (const b of pick) if (b.v) bubble(b.v, say(k), 2.4); netSay(pick, k); snd(ph === 3 ? 'monster' : 'ui', { gain: .4 });
    const P0 = TU_PH[ph]; msg(P0[0] + ' ' + tt('Turan taktiği', 'Turan tactic') + (g.T && g.T.name ? ' → ' + g.T.name : '') + ': ' + tt(P0[1], P0[2]), 2.2);
  }
  // botun o anki yeri: φ açısı hedefin çevresinde (0 = bizim taraf), R = uzaklık
  function turanGoal(b, g) {
    const T = g.T.p, d = g.d, n = g.n, u = b.tu.u, rk = b.tu.rank, s0 = Math.max(1, g.sc * .8), side = u < .5 ? -1 : 1, wing = u < .3 || u > .7;
    const at = (phi, R) => V3(T.x - d.x * R * Math.cos(phi) + n.x * R * Math.sin(phi), 0, T.z - d.z * R * Math.cos(phi) + n.z * R * Math.sin(phi));
    const phi0 = (u - .5) * 2.3, R0 = (22 + rk * 1.7) * s0, e = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
    let goal, spd, face = null, fight = null;
    if (g.ph === 0) { goal = at(phi0, R0); }
    else if (g.ph === 1) { const s = g.t / 4.5;
      if (!wing) { const R = s < .3 ? R0 - (R0 - 9 * s0) * e(s / .3) : 9 * s0 + (R0 + 16 * s0 - 9 * s0) * e((s - .3) / .7); goal = at(phi0, R); if (s >= .3) face = Math.atan2(goal.x - b.pos.x, goal.z - b.pos.z); }   // merkez: önce saldırır gibi yaklaşır, sonra kaçar gibi geri koşar
      else { const ph = side * (Math.abs(phi0) + (2.75 - Math.abs(phi0)) * e(s)); goal = at(ph, (26 + rk * 1.7) * s0); face = Math.atan2(goal.x - b.pos.x, goal.z - b.pos.z); } }   // kanatlar: geniş dolanıp düşmanın arkasına
    else if (g.ph === 2) { const s = e(g.t / 3.2), phF = (u - .5) * TAU * .97, ph1 = wing ? side * 2.75 : phi0, Rs = (wing ? 26 + rk * 1.7 : 38 + rk * 1.7) * s0, Rf = (1.8 + rk * 1.1) * s0;
      goal = at(ph1 + (phF - ph1) * s, Rs + (Rf - Rs) * s); }   // çember her yönden daralır
    else { fight = g.T.t || (g.T.pl ? plTarget(g.T.pl) : null); if (g.T.pl && (FR + b.slot) % 20 === 0) { const rl = remTargets(g.T.pl); if (rl.length && Math.random() < .35) fight = threatNear(b.pos, 30, rl) || fight; } goal = T; }
    const dd = Math.hypot(goal.x - b.pos.x, goal.z - b.pos.z); b.tuOk = dd < 2.5;
    spd = g.ph === 3 ? 12 : dd > .6 ? clamp(dd * 2.2, 3, g.ph === 1 ? 12.5 : 11) : 0; if (face == null && dd < 1.5) face = Math.atan2(T.x - b.pos.x, T.z - b.pos.z);
    return { goal, spd, face, fight };
  }
  function turanStart(spec, list = selected()) {
    if (!list.length) { msg('🤖 ' + tt('Önce bot ekle', 'Add bots first'), 2); return; }
    const tid = 'tu' + (++turN) + '_' + Math.floor(now() * 10); TUR.set(tid, { spec: turanSpec(spec), ph: null, t: 0 }); order({ k: 'turan', tid, to: TUR.get(tid).spec }, list);
  }
  function order(cmd, list = selected(), quiet) {
    if (CR.own && CR.n && list.length === BOTS.length) CR.own.cmd = cmd;   // 🪖 emir herkese verildiyse yedek ordu da uyar
    if (!list.length) { msg('🤖 ' + tt('Önce bot ekle', 'Add bots first'), 2); return; }
    const t = now(); for (const b of list) { b.cmd = Object.assign({ t0: t }, cmd); b.tg = null; b.claim = null; b.saidNo = 0; if (cmd.k === 'stay' || cmd.k === 'guard') b.hold = b.pos.clone(); }
    if (!quiet) { const txt = say('ok'), me = P(); list.slice().sort((a, b) => a.pos.distanceToSquared(me) - b.pos.distanceToSquared(me)).forEach((b, i) => { b.salT = 1.1; if (b.v && i < 10) bubble(b.v, txt); }); voice(txt); netSay(list, 'ok'); snd('ui'); }
    panelRefresh();
  }
  function giveItem(id, hand) { const list = selected(); for (const b of list) { b.item = id === 'fist' ? null : id; b.hand = hand; } CFG.hand = hand; saveCfg(); order({ k: list[0] ? list[0].cmd.k : 'follow', to: list[0] && list[0].cmd.to, who: list[0] && list[0].cmd.who }, list); syncMeta(true); }

  /* ---------- 🏗️ yapılar (Battle Royale tahtaları) ---------- */
  const WOOD = () => G.BR_BMAT || (WOOD.m || (WOOD.m = new T.MeshStandardMaterial({ color: 0xb07a45, roughness: .85 })));
  const BOX1 = new T.BoxGeometry(1, 1, 1);
  function panels(L, x0, z0, x1, z1, y0, h, rows, pw, th, holes = []) {   // duvarı panellere böl (holes: [başlangıç, bitiş, yükseklik])
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / pw)), w = len / n, dx = (x1 - x0) / len, dz = (z1 - z0) / len, rh = h / rows, alongX = Math.abs(dx) > .5;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const c = (i + .5) * w, y = y0 + (r + .5) * rh; if (holes.some(([a, b, hh]) => c > a && c < b && y < hh)) continue; L.push({ x: x0 + dx * c, y, z: z0 + dz * c, w: alongX ? w : th, h: rh, d: alongX ? th : w }); }
  }
  const merlons = (L, x0, z0, x1, z1, y, th) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 2)), dx = (x1 - x0) / len, dz = (z1 - z0) / len; for (let i = 0; i < n; i += 2) { const c = (i + .5) * len / n; L.push({ x: x0 + dx * c, y: y + .45, z: z0 + dz * c, w: Math.abs(dx) > .5 ? len / n : th, h: .9, d: Math.abs(dx) > .5 ? th : len / n }); } };
  const stairs = (L, x0, z0, dx, dz, y0, y1, w) => { const n = Math.ceil((y1 - y0) / .45); for (let i = 0; i < n; i++) { const y = y0 + (i + 1) * .45; L.push({ x: x0 + dx * i * .55, y: y0 + (y - y0) / 2, z: z0 + dz * i * .55, w: Math.abs(dx) > .5 ? .6 : w, h: y - y0, d: Math.abs(dx) > .5 ? w : .6, top: y }); } };
  const SDEF = {
    house: { ic: '🏠', tr: 'Ev', en: 'House', fp: [9, 9], mk() { const L = []; L.push({ x: 0, y: .1, z: 0, w: 9, h: .2, d: 9 });
      panels(L, -4.3, -4.3, 4.3, -4.3, .2, 3.6, 3, 2.2, .3); panels(L, -4.3, -4.3, -4.3, 4.3, .2, 3.6, 3, 2.2, .3); panels(L, 4.3, -4.3, 4.3, 4.3, .2, 3.6, 3, 2.2, .3);
      panels(L, -4.3, 4.3, 4.3, 4.3, .2, 3.6, 3, 2.15, .3, [[3.4, 5.2, 2.6]]); for (let k = 0; k < 4; k++) L.push({ x: 0, y: 3.95 + k * .62, z: -4.3, w: 8.6 - k * 2.1, h: .62, d: .3 }, { x: 0, y: 3.95 + k * .62, z: 4.3, w: 8.6 - k * 2.1, h: .62, d: .3 });
      for (const s of [-1, 1]) L.push({ x: s * 2.35, y: 5.05, z: 0, w: 5.6, h: .25, d: 9.6, rz: -s * .62, roof: true }); return L; } },
    castle: { ic: '🏰', tr: 'Kale', en: 'Castle', fp: [20, 20], mk() { const L = [], R = 9, H = 6, th = .8;
      for (const [x0, z0, x1, z1, gate] of [[-R, -R, R, -R], [-R, -R, -R, R], [R, -R, R, R], [-R, R, R, R, true]]) { panels(L, x0, z0, x1, z1, 0, H, 4, 3, th, gate ? [[7.4, 10.6, 4]] : []); merlons(L, x0, z0, x1, z1, H, th); }
      for (const [x0, z0, x1, z1] of [[-R + 1.2, -R + 1.2, R - 1.2, -R + 1.2], [-R + 1.2, -R + 1.2, -R + 1.2, R - 1.2], [R - 1.2, -R + 1.2, R - 1.2, R - 1.2]]) panels(L, x0, z0, x1, z1, H - 1.2, .3, 1, 3, 1.6);   // surların arkasında yürüme yolu
      for (const [cx, cz] of [[-R, -R], [R, -R], [-R, R], [R, R]]) { const r = 2; for (const [a, b, c, d] of [[cx - r, cz - r, cx + r, cz - r], [cx - r, cz + r, cx + r, cz + r], [cx - r, cz - r, cx - r, cz + r], [cx + r, cz - r, cx + r, cz + r]]) { panels(L, a, b, c, d, 0, 9, 6, 2, .6); merlons(L, a, b, c, d, 9, .6); } L.push({ x: cx, y: 8.9, z: cz, w: 4, h: .2, d: 4 }); }
      stairs(L, -1, 2, -1, 0, 0, H - 1.05, 1.6); return L; } },   // sol surun yürüme yoluna çıkan merdiven
    wall: { ic: '🧱', tr: 'Sur', en: 'Wall', fp: [28, 6], mk() { const L = [], h = 5;
      panels(L, -12, 0, 12, 0, 0, h, 4, 3, 1.2); merlons(L, -12, -.0, 12, 0, h, 1.2); panels(L, -10.5, -1.4, 10.5, -1.4, h - 1.1, .3, 1, 3, 1.6);
      for (const cx of [-13.5, 13.5]) { const r = 1.7; for (const [a, b, c, d] of [[cx - r, -r, cx + r, -r], [cx - r, r, cx + r, r], [cx - r, -r, cx - r, r], [cx + r, -r, cx + r, r]]) { panels(L, a, b, c, d, 0, 7.2, 5, 1.7, .5); merlons(L, a, b, c, d, 7.2, .5); } L.push({ x: cx, y: 7.1, z: 0, w: 3.4, h: .2, d: 3.4 }); }
      stairs(L, -6, -7.2, 0, 1, 0, h - 1.15, 1.6); return L; } },
    tower: { ic: '🗼', tr: 'Kule', en: 'Tower', fp: [9, 9], mk() { const L = [], r = 2.6, H = 15;
      for (const [a, b, c, d, door] of [[-r, -r, r, -r], [-r, r, r, r, true], [-r, -r, -r, r], [r, -r, r, r]]) { panels(L, a, b, c, d, 0, H, 10, 1.75, .45, door ? [[1.9, 3.3, 2.4]] : []); merlons(L, a, b, c, d, H, .45); }
      for (const y of [5, 10, H - .1]) L.push({ x: 0, y, z: 0, w: 2 * r, h: .2, d: 2 * r });
      const n = Math.ceil(H / .45); for (let i = 0; i < n; i++) { const a = i / n * TAU * 2.2 + PI * .25, rr = r + 1.15, y = (i + 1) * .45; L.push({ x: Math.cos(a) * rr, y: y - .2, z: Math.sin(a) * rr, w: 1.3, h: .4, d: 1.3, top: y }); }   // dışında sarmal merdiven
      return L; } },
  };
  function rotP(p, r, x, z) { const c = [[1, 0], [0, 1], [-1, 0], [0, -1]][r & 3]; return [x + p.x * c[0] - p.z * c[1], z + p.x * c[1] + p.z * c[0], (r & 1) ? p.d : p.w, (r & 1) ? p.w : p.d]; }
  let SID = 1;
  function structMake(type, x, z, rot, owner, sid, y0) {
    const D = SDEF[type]; if (!D) return null; const pcs = D.mk(); const y = y0 != null ? y0 : safeGround(x, z, 400) ;
    pcs.forEach(p => { const [px, pz] = rotP(p, rot, 0, 0); p.ord = p.y * 3 + Math.hypot(px, pz) * .05; }); pcs.sort((a, b) => a.ord - b.ord);
    const im = new T.InstancedMesh(BOX1, WOOD(), pcs.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.scene.add(im); M4.makeScale(0, 0, 0); for (let i = 0; i < pcs.length; i++) im.setMatrixAt(i, M4);
    const S = { done: new Uint8Array(pcs.length), next: 0, sid: sid || (G.MP && G.MP.me && G.MP.me.id ? G.MP.me.id + ':' : '') + (SID++), type, x, y, z, rot, pcs, placed: 0, anim: [], im, obs: [], key: G.curKey, owner: owner || 'me', claimed: new Set(), last: 0 };
    STR.push(S); return S;
  }
  const M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E4 = new T.Euler(), S4 = V3(), P4 = V3();
  function pieceWorld(S, p) { const [px, pz, w, d] = rotP(p, S.rot, S.x, S.z); return { x: px, y: S.y + p.y, z: pz, w, d, h: p.h }; }
  function placePiece(S, i, k = 1) {
    const p = S.pcs[i], q = pieceWorld(S, p);
    if (p.rz) { E4.set(0, -S.rot * PI / 2, p.rz, 'YXZ'); S4.set(p.w * k, p.h * k, p.d * k); } else { E4.set(0, 0, 0, 'XYZ'); S4.set(q.w * k, q.h * k, q.d * k); }
    Q4.setFromEuler(E4); M4.compose(P4.set(q.x, q.y, q.z), Q4, S4); S.im.setMatrixAt(i, M4); S.im.instanceMatrix.needsUpdate = true;
  }
  function addPieceObs(S, i) { const p = S.pcs[i]; if (p.roof) return; const q = pieceWorld(S, p), top = p.top != null ? S.y + p.top : q.y + q.h / 2; const o = { box: true, x: q.x, z: q.z, hx: q.w / 2, hz: q.d / 2, h: top, top, stand: true, pass: false, botS: S.sid }; S.obs.push(o); if (S.key === G.curKey) G.obstacles.push(o); }
  function placeOne(S, i, instant) { if (S.done[i]) return; S.done[i] = 1; S.placed++; while (S.next < S.pcs.length && S.done[S.next]) S.next++; if (instant) placePiece(S, i); else { placePiece(S, i, .05); S.anim.push({ i, t: 0 }); } addPieceObs(S, i); }
  function structPlace(S, n, instant) { for (let i = 0; i < S.pcs.length && S.placed < Math.min(n, S.pcs.length); i++) placeOne(S, i, instant); }   // ağdan gelen sayı kadar (alttan üste)
  function structRemove(S) { G.scene.remove(S.im); S.im.dispose(); for (const o of S.obs) { const k = G.obstacles.indexOf(o); if (k >= 0) G.obstacles.splice(k, 1); } const i = STR.indexOf(S); if (i >= 0) STR.splice(i, 1); }
  function structTick(dt) {
    for (const S of STR) { const here = S.key === G.curKey; S.im.visible = here; if (FR % 60 === 0) S.claimed = new Set(BOTS.filter(o => o.cmd.k === 'build' && o.cmd.sid === S.sid && o.claim != null && !o.down).map(o => o.claim));
      if (S.here !== here) { S.here = here; for (const o of S.obs) { const k = G.obstacles.indexOf(o); if (here && k < 0) G.obstacles.push(o); else if (!here && k >= 0) G.obstacles.splice(k, 1); } }
      for (let j = S.anim.length - 1; j >= 0; j--) { const a = S.anim[j]; a.t += dt * 4; const k = Math.min(1, a.t), e = 1 - Math.pow(1 - k, 3); placePiece(S, a.i, .05 + .95 * e); if (k >= 1) S.anim.splice(j, 1); } }
  }
  // 📍 yer seçme (ekranın ortasındaki noktaya hayalet kutu)
  const PLACE = { on: false, type: null, rot: 0, ghost: null, x: 0, z: 0, ok: false };
  function placeStart(type) {
    PLACE.on = true; PLACE.type = type; PLACE.rot = 0; const D = SDEF[type];
    if (PLACE.ghost) G.scene.remove(PLACE.ghost); const g = new T.Group(); const fp = D.fp; const box = new T.Mesh(new T.BoxGeometry(fp[0], 6, fp[1]), new T.MeshBasicMaterial({ color: 0x4cff8a, transparent: true, opacity: .16, depthWrite: false, toneMapped: false })); box.position.y = 3; g.add(box);
    const ed = new T.LineSegments(new T.EdgesGeometry(box.geometry), new T.LineBasicMaterial({ color: 0x7cffb0, transparent: true, opacity: .9, toneMapped: false })); ed.position.y = 3; g.add(ed);
    const ar = new T.Mesh(new T.ConeGeometry(.8, 1.6, 4).rotateX(PI / 2), new T.MeshBasicMaterial({ color: 0xffe066, toneMapped: false })); ar.position.set(0, .6, fp[1] / 2 + 1.4); g.add(ar);   // kapı yönü
    PLACE.ghost = g; G.scene.add(g); placeUI(true); msg('🏗️ ' + tt('Yeri seç: ekranın ortasına bak · ✅ Buraya yap · ↻ Döndür', 'Pick the spot: look at it · ✅ Build here · ↻ Rotate'), 3.5);
  }
  function placeTick() {
    if (!PLACE.on) return; const cam = G.camera, d = V3(); cam.getWorldDirection(d); const o = cam.position.clone(); let hit = null;
    for (let t = 2; t < 140; t += 1) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, g = safeGround(x, z, y + .5); if (y <= g) { hit = V3(x, g, z); break; } }
    if (!hit) { const p = P(), f = G.facing; hit = V3(p.x + Math.sin(f) * 14, 0, p.z + Math.cos(f) * 14); hit.y = safeGround(hit.x, hit.z, p.y + 3); }
    PLACE.x = hit.x; PLACE.z = hit.z; PLACE.ghost.position.copy(hit);
    // kapı oyuncuya baksın + kullanıcının döndürmesi (R)
    const p = P(), a = Math.atan2(p.x - hit.x, p.z - hit.z), base = ((Math.round(-a / (PI / 2)) % 4) + 4) % 4; PLACE.r = (base + PLACE.rot) & 3; PLACE.ghost.rotation.y = -PLACE.r * PI / 2;
  }
  function placeDone(ok) {
    if (!PLACE.on) return; PLACE.on = false; placeUI(false); if (PLACE.ghost) { G.scene.remove(PLACE.ghost); PLACE.ghost = null; }
    if (!ok) { panelShow(true); return; }   // vazgeçince admin paneli geri açılır
    const S = structMake(PLACE.type, PLACE.x, PLACE.z, PLACE.r, 'me'); netSend({ k: 'bs', a: G.curKey, sid: S.sid, ty: S.type, x: r1(S.x), y: r1(S.y), z: r1(S.z), r: S.rot });
    order({ k: 'build', sid: S.sid });
  }

  /* ---------- 🧠 her kare ---------- */
  let FR = 0; const TRAIL = []; const tmp = V3(), tmp2 = V3();
  function trailTick() { const p = P(), L = TRAIL[TRAIL.length - 1]; if (!L || Math.hypot(p.x - L.x, p.z - L.z) > .5) { TRAIL.push({ x: p.x, z: p.z }); if (TRAIL.length > 1600) TRAIL.splice(0, 400); } }
  function trailAt(dist) {   // oyuncunun izinde, arkaya doğru "dist" metre; yön ile
    const p = P(); let px = p.x, pz = p.z, acc = 0;
    for (let i = TRAIL.length - 1; i >= 0; i--) { const q = TRAIL[i], d = Math.hypot(q.x - px, q.z - pz); if (acc + d >= dist && d > 1e-4) { const k = (dist - acc) / d, x = px + (q.x - px) * k, z = pz + (q.z - pz) * k; return { x, z, dx: (px - q.x) / d, dz: (pz - q.z) / d }; } acc += d; px = q.x; pz = q.z; }
    const f = G.facing, rest = dist - acc; return { x: px - Math.sin(f) * rest, z: pz - Math.cos(f) * rest, dx: Math.sin(f), dz: Math.cos(f) };
  }
  function downedList(bot) { return (X.downed || []).filter(t => t.b !== bot); }
  function revTaken(t) { return (X.rvN && X.rvN.get(t.k === 'me' ? 'me' : t.k === 'pl' ? 'pl:' + t.id : t.b)) || 0; }
  const plDead = id => { try { const q = G.MP.players[id]; return !!(q && q.st && q.st.dd); } catch (e) { return false; } };
  function threatNear(pos, R, foes) { let best = null, bd = R; for (const t of foes) { const d = Math.hypot(t.p.x - pos.x, t.p.z - pos.z) - (t.r || 0); if (d < bd) { bd = d; best = t; } } return best; }
  function aggList(foes) { const t = now(), L = []; for (const [id, e] of AGG) { if (e < t) { AGG.delete(id); continue; } if (typeof id === 'string' && id.startsWith('pl:')) { const pid = id.slice(3); if (pvpOn()) { const pt = plTarget(pid); if (pt) L.push(pt); } let rl = X.plT && X.plT.get(pid); if (!rl) { rl = remTargets(pid); const pt = plTarget(pid); if (pt) rl.push(pt); if (X.plT) X.plT.set(pid, rl); } for (const t of rl) if (t.rb) L.push(t); } else { const f = foes.find(o => o.id === id); if (f) L.push(f); } } return L; }
  function allies() { const L = [{ k: 'me', p: P() }]; for (const o of mpOthers()) { const p = plPos(o.id); if (p) L.push({ k: 'pl', id: o.id, p }); } return L; }
  function think(b, dt, X) {
    const p = b.pos, cmd = b.cmd, sc = b.sc; let goal = null, spd = 0, face = null, arms = null, fight = null, pose = {};
    if (b.down) { b.downT += dt; if (b.downT > DIE_T && !b.dead) { b.dead = true; DEADQ.push(b); } return { goal: null, spd: 0, pose: { down: true } }; }
    // ❤️‍🩹 diriltme görevi (kendiliğinden ya da emirle)
    if (b.rv) { const t = b.rv, alive = t.k === 'me' ? G.dead : t.k === 'pl' ? plDead(t.id) && !!plPos(t.id) : t.b && t.b.down && !t.b.dead; if (!alive) { b.rv = null; b.revT = 0; } else { const q = t.k === 'me' ? P() : t.k === 'pl' ? plPos(t.id) : t.b.pos, d = Math.hypot(q.x - p.x, q.z - p.z);
        if (d > 1.4 * Math.max(1, sc * .6)) { goal = q; spd = d > 6 ? 9 : 4; } else { b.revT += dt; face = Math.atan2(q.x - p.x, q.z - p.z); pose.crouch = true; arms = { R: [-1.3, 0, -.3], L: [-1.3, 0, -.3], k: 10 }; if (Math.random() < dt * 14) dust(q.x + rnd(-.6, .6), q.y + rnd(.2, 1), q.z + rnd(-.6, .6), .3, 1.4, 0, 0, 0x8dffb0);
          if (b.revT > 1.6) { if (t.k === 'me') reviveMe(); else if (t.k === 'pl') netSend({ k: 'rv', to: t.id }); else reviveBot(t.b); b.rv = null; b.revT = 0; if (b.v) bubble(b.v, say('rev'), 1.8); } } return { goal, spd, face, arms, pose }; } }
    else if ((cmd.k === 'revive' || (cmd.k !== 'attack' && cmd.k !== 'crush' && cmd.k !== 'build')) && (FR + b.slot) % 15 === 0) { const L = downedList(b); let best = null, bd = cmd.k === 'revive' ? 300 : 45; for (const t of L) { const d = Math.hypot(t.p.x - p.x, t.p.z - p.z); if (d < bd && revTaken(t) < (cmd.k === 'revive' ? 6 : 2)) { bd = d; best = t; } } if (best) { b.rv = best.k === 'me' ? { k: 'me' } : best.k === 'pl' ? { k: 'pl', id: best.id } : best; const kk = best.k === 'me' ? 'me' : best.k === 'pl' ? 'pl:' + best.id : best.b; X.rvN.set(kk, (X.rvN.get(kk) || 0) + 1); } }
    const foes = X.foes, big = sc > 1.5;
    switch (cmd.k) {
      case 'stay': { const h = b.hold || p; if (Math.hypot(h.x - p.x, h.z - p.z) > 1) { goal = h; spd = 4; } const t = threatNear(p, 4 * sc, foes); if (t) fight = t; break; }
      case 'turan': { const g = TUR.get(cmd.tid); if (!g || !g.T || !b.tu) { goal = X.ring(b); spd = 6; break; } const r = turanGoal(b, g); goal = r.goal; spd = r.spd; if (r.face != null) face = r.face; if (r.fight) fight = r.fight; break; }
      case 'attack': {
        if (cmd.to && cmd.to.startsWith('pl:')) { const id = cmd.to.slice(3); let L = X.plT.get(id); if (!L) { L = remTargets(id); const pt = plTarget(id); if (pt) L.push(pt); X.plT.set(id, L); }
          if (!L.length) { if (!b.saidNo) { b.saidNo = 1; if (b.v) bubble(b.v, say('none')); } goal = X.ring(b); spd = 6; break; }
          fight = b.tg && (FR + b.slot) % 20 && L.includes(b.tg) ? b.tg : threatNear(p, 500, L); break; }
        fight = b.tg && foes.includes(b.tg) && (FR + b.slot) % 30 ? b.tg : threatNear(p, 160, foes);
        if (!fight) { if (now() - cmd.t0 > 1.2 && !b.saidNo) { b.saidNo = 1; if (b.v) bubble(b.v, say(noFight() ? 'school' : 'none')); } goal = X.ring(b); spd = 7; }
        break; }
      case 'crush': { if (!giantOK()) { if (!b.saidNo) { b.saidNo = 1; if (b.v) bubble(b.v, say(noFight() ? 'school' : 'giant'), 3); } goal = X.ring(b); spd = 7; break; } fight = threatNear(p, 200, foes); if (!fight) { if (!b.saidNo && now() - cmd.t0 > 1.2) { b.saidNo = 1; if (b.v) bubble(b.v, say('none')); } goal = X.ring(b); spd = 7; } break; }
      case 'defend': case 'protect': {
        const who = cmd.k === 'protect' ? 'me' : cmd.who || 'me'; let E = null;
        if (who === 'me') E = P(); else if (who.startsWith('pl:')) E = plPos(who.slice(3)) || P(); else { E = null; }
        const ag = aggList(foes); let thr = null;
        if (E) { thr = threatNear(E, cmd.k === 'protect' ? 20 : 16, foes.concat(ag)); if (!thr && ag.length) thr = threatNear(E, 60, ag); }
        else { let bd = 15; for (const a of X.allies) { const t = threatNear(a.p, bd, foes.concat(ag)); if (t) { bd = Math.hypot(t.p.x - a.p.x, t.p.z - a.p.z); thr = t; } } E = X.allyFor(b); }
        if (thr) fight = thr; else { const a = (b.slot * 2.39996) % TAU, ix = Math.max(0, X.idx(b)), r = (ix < 48 ? 2.6 + Math.floor(ix / 8) * 1.5 : 11.6 + Math.sqrt(ix - 48) * 1.1) * Math.max(1, sc * .7); goal = V3(E.x + Math.cos(a) * r, 0, E.z + Math.sin(a) * r); const d = Math.hypot(goal.x - p.x, goal.z - p.z); spd = d > 1 ? clamp(d * 1.8, 3, 12) : 0; if (!spd) { face = Math.atan2(p.x - E.x, p.z - E.z); pose.shield = CFG.ab.shield; } }
        break; }
      case 'line': { const L = X.group('line'), i = b.gi, n = L.length, C = Math.max(1, Math.ceil(Math.sqrt(n * 1.6))), s = 1.9 * X.maxSc('line'), f = X.lineF, row = (i / C) | 0, col = i % C, fx = Math.sin(f), fz = Math.cos(f), ax = X.lineA.x - fx * 3.2, az = X.lineA.z - fz * 3.2, lat = (col - (C - 1) / 2) * s;
        goal = V3(ax - fx * row * s + fz * lat, 0, az - fz * row * s - fx * lat); const d = Math.hypot(goal.x - p.x, goal.z - p.z); spd = d > .35 ? clamp(d * 2.4, 2.5, 13) : 0; if (!spd) face = f; break; }
      case 'queue': { const L = X.group('queue'), i = b.gi, C = 4 * Math.max(1, Math.ceil(L.length / 160)), s = 1.7 * X.maxSc('queue'), row = (i / C) | 0, col = i % C, q = trailAt(2.6 + row * s); const lat = (col - (C - 1) / 2) * 1.25 * Math.max(1, X.maxSc('queue') * .8);   // 4'lü kuyruk (160'tan çok botta 8'li, 12'li…)
        goal = V3(q.x + q.dz * lat, 0, q.z - q.dx * lat); const d = Math.hypot(goal.x - p.x, goal.z - p.z); spd = d > .3 ? clamp(d * 2.6, 2.5, 14) : 0; if (!spd) face = Math.atan2(q.dx, q.dz); break; }
      case 'build': { const S = STR.find(s => s.sid === cmd.sid); if (!S || S.placed >= S.pcs.length) { if (S && !b.saidDone) { b.saidDone = 1; if (b.v) bubble(b.v, say('done')); } goal = X.ring(b); spd = 6; break; }
        if (b.claim != null && S.done[b.claim]) b.claim = null;
        if (b.claim == null) { b.tryT = 0; b.bT = 0; for (let i = S.next; i < S.pcs.length; i++) if (!S.done[i] && !S.claimed.has(i)) { b.claim = i; S.claimed.add(i); break; } }
        if (b.claim == null) { goal = V3(S.x + Math.cos(b.slot) * 7, 0, S.z + Math.sin(b.slot) * 7); spd = 5; arms = { R: [0, -2.75, -.2], k: 10 }; break; }   // yer kalmadı: kenarda bekle
        const q = pieceWorld(S, S.pcs[b.claim]), d = Math.hypot(q.x - p.x, q.z - p.z), near = 3.4 + Math.max(q.w, q.d) * .5 + (q.y - S.y) * .45;
        b.tryT = (b.tryT || 0) + dt;
        if (d > near && b.tryT < 4) { goal = V3(q.x, 0, q.z); spd = 9; } else { face = Math.atan2(q.x - p.x, q.z - p.z); b.bT = (b.bT || 0) + dt; arms = { R: [-2.2 + Math.sin(now() * 18) * .7, -.2, -1.1], L: [-1.1, .2, -.6], k: 22 };   // 🔨 çakıyor (ulaşamazsa tahtayı yukarı fırlatır)
          if (b.bT > .32) { b.bT = 0; S.claimed.delete(b.claim); placeOne(S, b.claim); b.claim = null; snd('hit', { at: b.pos, gain: .2 }); dust(q.x, q.y, q.z, .5, 1, 0, 0, 0xc49a6c);
            if (now() - S.last > .5 || S.placed >= S.pcs.length) { S.last = now(); netSend({ k: 'bp', sid: S.sid, n: S.placed }); } if (S.placed >= S.pcs.length) msg('🏗️ ' + tt(SDEF[S.type].tr + ' bitti!', SDEF[S.type].en + ' done!'), 2); } }
        break; }
      case 'guard': { const h = b.hold || p; const t = threatNear(h, 18, foes); if (t) fight = t; else { const a = (b.slot * 2.39996) % TAU, r = 1.5 + (X.idx(b) % 6) * .8; goal = V3(h.x + Math.cos(a) * r, 0, h.z + Math.sin(a) * r); const d = Math.hypot(goal.x - p.x, goal.z - p.z); spd = d > .6 ? 4 : 0; if (!spd) { b.lookT = (b.lookT || 0) + dt; face = b.face + Math.sin(b.lookT * .7 + b.slot) * dt * .6; } } break; }
      case 'patrol': { const c = cmd.c || (cmd.c = P().clone()), R = 14 + (b.slot % 5) * 3; b.pa = (b.pa ?? b.slot) + dt * 4 / R; goal = V3(c.x + Math.cos(b.pa) * R, 0, c.z + Math.sin(b.pa) * R); spd = 3.6; const t = threatNear(p, 12, foes); if (t) fight = t; break; }
      case 'dance': { b.dT = (b.dT || 0) + dt; face = b.face + dt * 3.2; arms = Math.floor(b.dT * 2 + b.slot) % 2 ? { R: [0, -2.75, -.2], L: [0, 2.75, -.2], k: 16 } : { R: [0, -1.2, -1.4], L: [0, 1.2, -1.4], k: 16 }; if (!b.air && Math.random() < dt * 1.4) { b.vy = 4.5; b.air = true; } break; }
      case 'wave': { const q = P(); face = Math.atan2(q.x - p.x, q.z - p.z); arms = { R: [0, -2.4, -.5 + Math.sin(now() * 12 + b.slot) * .5], k: 14 }; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d > 9) { goal = q; spd = 5; } break; }
      case 'cheer': { arms = { R: [0, -2.75, -.2], L: [0, 2.75, -.2], k: 16 }; if (!b.air && Math.random() < dt * 2) { b.vy = 6; b.air = true; } const q = P(); face = Math.atan2(q.x - p.x, q.z - p.z); break; }
      case 'sit': pose.gsit = true; break;
      case 'train': { b.tT = (b.tT || 0) - dt; if (b.tT <= 0) { b.tT = .45; punchV(b.v, Math.random() < .5 ? 1 : -1); } break; }
      case 'explore': case 'custom': { const c = P(); if (!b.wg || Math.hypot(b.wg.x - p.x, b.wg.z - p.z) < 1.2 || (FR + b.slot) % 600 === 0) { const a = rnd(0, TAU), r = rnd(8, 45); b.wg = V3(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r); } goal = b.wg; spd = 3.4; const t = threatNear(p, 6, foes); if (t) fight = t; break; }
      default: { // 👣 takip
        goal = X.ring(b); const d = Math.hypot(goal.x - p.x, goal.z - p.z); spd = d > 2.2 ? clamp(d * 1.6, 3.4, 14) : 0; const t = threatNear(p, 3 * sc, foes); if (t) fight = t; if (!spd) { const q = P(); if (Math.hypot(q.x - p.x, q.z - p.z) < 12) face = Math.atan2(q.x - p.x, q.z - p.z); } break; }
    }
    if (b.salT > 0) { b.salT -= dt; if (!fight && !arms) arms = { R: [-.3, -2.3, -2.2], k: 14 }; }   // 🫡 selam durur
    if (fight) { b.tg = fight; const r = fightTick(b, fight, dt); goal = r.goal; spd = r.spd; face = r.face; if (r.arms) arms = r.arms; if (r.pose) Object.assign(pose, r.pose); }
    else if (b.item && itemKind(b.item) === 'fun' && !spd) { b.useT -= dt; if (b.useT <= 0) { b.useT = rnd(3, 7); useFun(b); } }
    return { goal, spd, face, arms, pose };
  }
  // 👊 dövüş: yumruk / silah / dev ezmesi
  function fightTick(b, t, dt) {
    const p = b.pos, sc = b.sc, kind = itemKind(b.item), d = Math.hypot(t.p.x - p.x, t.p.z - p.z) - (t.r || 0), face = Math.atan2(t.p.x - p.x, t.p.z - p.z), big = sc > 1.5;
    const reach = big ? 2.2 * sc : kind === 'melee' ? 2.6 : kind === 'gun' ? 22 : 1.9, out = { goal: null, spd: 0, face, arms: null, pose: {} };
    if (d > reach * .92) { out.goal = t.p; out.spd = big ? 11 : d > 30 ? 13 : 9.5; if (CFG.ab.slide && !big && !b.fly && d > 5 && d < 16 && b.slideCd <= 0 && !b.air) { b.slideT = .65; b.slideCd = 2.2; snd('slide', { at: p, gain: .3 }); } }
    if (kind === 'gun' && !big) out.arms = { R: [-1.5, 0, -.1], k: 18 };
    if (CFG.ab.shield && d < 7) out.pose.shield = kind !== 'gun' && !big;
    b.punchCd -= dt; if (d <= reach && b.punchCd <= 0) { const dir = tmp.set(t.p.x - p.x, 0, t.p.z - p.z).normalize();
      if (big) { b.punchCd = 1.1; b.slamT = 0; setTimeout(() => stomp(b), 380); }
      else if (kind === 'gun') { b.punchCd = .38; const a = tmp2.set(p.x + Math.sin(b.face) * .5, p.y + 1.35 * sc, p.z + Math.cos(b.face) * .5), c = V3(t.p.x, t.p.y + (t.h || 1.8) * .55, t.p.z); tracer(a, c, itemColor(b.item)); snd(b.item === 'rifle' ? 'rifle' : 'gun', { at: p, gain: .18 }); hitT(t, 16, dir, 2); }
      else { b.punchCd = kind === 'melee' ? .6 : .48; punchV(b.v, kind === 'melee' ? -1 : Math.random() < .5 ? 1 : -1); snd(kind === 'melee' ? 'swing' : 'hit', { at: p, gain: .35 }); hitT(t, kind === 'melee' ? 42 : 28, dir, 3);
        for (let i = 0; i < 5; i++) dust(t.p.x, t.p.y + 1.1, t.p.z, .3, 2, dir.x * 2, dir.z * 2, 0xffe0a0); } }
    return out;
  }
  function hitT(t, dmg, dir, knock) {
    if (t.pl) { let q = PQ.get(t.pl); if (!q) PQ.set(t.pl, q = { d: 0, x: 0, z: 0 }); q.d += dmg * .5; q.x += dir.x; q.z += dir.z; const pp = plPos(t.pl); if (pp && Math.random() < .5) dust(pp.x, pp.y + 1.1, pp.z, .3, 2, dir.x * 2, dir.z * 2, 0xffe0a0); return; }   // 🧑 arkadaşa vuruş (toplu gider)
    try { t.hit && t.hit(dmg, dir.clone(), knock); } catch (e) {}
  }
  function stomp(b) {   // 🦶 dev ezmesi: çevresindeki düşmanları ezer
    if (b.dead || b.down) return; const p = b.pos, R = 2.4 * b.sc + 1.5, foes = enemies(); snd('hit', { at: p, gain: .8 }); snd('monster', { at: p, gain: .3 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; dust(p.x + Math.cos(a) * R * .6, p.y + .3, p.z + Math.sin(a) * R * .6, .8, 1.6, Math.cos(a) * 5, Math.sin(a) * 5, 0xb8a88a); }
    for (const t of foes) { const d = Math.hypot(t.p.x - p.x, t.p.z - p.z) - (t.r || 0); if (d < R) hitT(t, 90, tmp.set(t.p.x - p.x, 0, t.p.z - p.z).normalize(), 7); }
    if (b.cmd.to && b.cmd.to.startsWith && b.cmd.to.startsWith('pl:')) { const id = b.cmd.to.slice(3), q = plPos(id); if (q && Math.hypot(q.x - p.x, q.z - p.z) < R) hitT({ pl: id }, 30, tmp.set(q.x - p.x, 0, q.z - p.z).normalize(), 0); for (const t of remTargets(id)) if (Math.hypot(t.p.x - p.x, t.p.z - p.z) < R) t.hit(90, tmp.set(t.p.x - p.x, 0, t.p.z - p.z).normalize(), 7); }
    const me = P(), dm = Math.hypot(me.x - p.x, me.z - p.z); if (dm < 60) try { A.shake = Math.max(A.shake || 0, .35 * (1 - dm / 60)); } catch (e) {}
  }
  function useFun(b) { const p = b.pos, c = itemColor(b.item) || 0xffffff; punchV(b.v, -1); for (let i = 0; i < 12; i++) dust(p.x + Math.sin(b.face) * .7, p.y + 1.3 * b.sc, p.z + Math.cos(b.face) * .7, .4, 2.2, rnd(-2, 2), rnd(-2, 2), [0xff7ab6, 0x7cf7ff, 0xffe066, 0x9dff8a][i % 4]); beep(rnd(500, 900), rnd(900, 1400), .12, 'triangle', .02); }
  function reviveBot(b) { b.down = false; b.downT = 0; b.hp = 70; if (b.v) { bubble(b.v, say('thx'), 2); } for (let i = 0; i < 14; i++) dust(b.pos.x, b.pos.y + 1, b.pos.z, .6, 2.4, 0, 0, 0x8dffb0); snd('magic', { at: b.pos, gain: .3 }); }
  function reviveMe() { try { if (!G.dead) return; G.dead = false; G.hp = Math.round((G.HPMAX || 100) * .7); G.charHolder.rotation.x = 0; G.charHolder.position.y = 0; msg('❤️‍🩹 ' + tt('Botlar seni diriltti!', 'Your bots revived you!'), 2.2); const q = P(); for (let i = 0; i < 20; i++) dust(q.x, q.y + 1, q.z, .7, 2.6, 0, 0, 0x8dffb0); snd('magic', { gain: .5 }); } catch (e) {} }
  // 🩸 botlar da yorulur: yakındaki düşmanlar can götürür (kalkan çoğunu durdurur)
  function hurt1(b, dmg, shieldK = .3) { if (b.down || b.dead) return; if (CFG.ab.shield) { dmg *= shieldK; if (b.shT <= 0 && Math.random() < .25) b.shT = .35; } b.hp -= dmg; if (b.hp <= 0) downBot(b); }
  function downBot(b) { if (b.down) return; b.hp = 0; b.down = true; b.downT = 0; b.rv = null; b.claim = null; if (b.v) bubble(b.v, say('ow'), 1.5); snd('hit', { at: b.pos, gain: .4 }); }
  function hurtBots(dt, foes) { if (!foes.length) return;
    for (const t of foes) { const cx = Math.floor(t.p.x / 2.5), cz = Math.floor(t.p.z / 2.5), R = t.r || 0;
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const L = GRID.get((cx + i) * 100003 + cz + j); if (!L) continue;
        for (const b of L) { if (b.down || b.hf === FR) continue; if (Math.hypot(t.p.x - b.pos.x, t.p.z - b.pos.z) - R < .9 * b.sc + .8) { b.hf = FR; hurt1(b, 11 * dt * (b.sc > 1.5 ? .25 : 1)); } } } } }

  /* ---------- 🚶 hareket + çizim ---------- */
  const GRID = new Map(), V3T = V3();
  // ⚡ çok bot için: zemin yüksekliği ve "bu karede engel var mı" 1 m'lik karelerde birkaç saniye saklanır (uzaktakiler bundan okur)
  const GC = new Map(), BC = new Map(); let gcT = 0, gcK = '', gcO = 0;
  function gcTick() { const o = (G.obstacles || []).length; if (now() - gcT > 4 || gcK !== G.curKey || gcO !== o || GC.size > 40000 || BC.size > 40000) { GC.clear(); BC.clear(); gcT = now(); gcK = G.curKey; gcO = o; } }
  const cellK = (x, z, y) => ((Math.floor(x) + 40000) * 80000 + (Math.floor(z) + 40000)) * 64 + (Math.floor((y + 60) / 2.5) & 63);
  const BUD = { g: 0, b: 0 };   // bu karede kaç yeni ölçüm yapılabilir (2000 bot yeni bir yere girince takılmasın)
  function gAt(x, z, y, force) { const gx = Math.floor(x / 2) * 2, gz = Math.floor(z / 2) * 2, k = -1 - cellK(gx / 2, gz / 2, y); let v = GC.get(k); if (v === undefined) { if (!force && BUD.g <= 0) return null; BUD.g--; v = safeGround(gx + 1, gz + 1, y); GC.set(k, v); } return v; }
  function blocked(x, z, y) { const k = cellK(x, z, y); let v = BC.get(k); if (v === undefined) { if (BUD.b <= 0) return 0; BUD.b--; const q = tmp2.set(Math.floor(x) + .5, y + .3, Math.floor(z) + .5); try { G.collideObstacles(q, .42, 0); } catch (e) {} v = Math.abs(q.x - Math.floor(x) - .5) + Math.abs(q.z - Math.floor(z) - .5) > .02 ? 1 : 0; BC.set(k, v); } return v; }
  function sepPush(b, dt) { const cx = Math.floor(b.pos.x / 2.5), cz = Math.floor(b.pos.z / 2.5); let px = 0, pz = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = GRID.get((cx + i) * 100003 + cz + j); if (!L) continue; for (const o of L) { if (o === b) continue; const dx = b.pos.x - o.pos.x, dz = b.pos.z - o.pos.z, d = Math.hypot(dx, dz), m = .9 * (b.sc + o.sc) * .5; if (d < m && d > 1e-4) { const k = (m - d) / m; px += dx / d * k; pz += dz / d * k; } } } b.pos.x += px * dt * 6; b.pos.z += pz * dt * 6; }
  function drive(b, r, dt, X) {
    const p = b.pos, sc = b.sc; let spd = r.spd || 0;
    // dev / normal boy
    const wantSc = giantOK() ? 4 : 1; b.sc += (wantSc - b.sc) * Math.min(1, dt * 2.2); if (Math.abs(b.sc - wantSc) < .01) b.sc = wantSc;
    if (b.slideT > 0) { b.slideT -= dt; spd *= 1.7; } b.slideCd -= dt; if (b.shT > 0) b.shT -= dt;
    const g = r.goal; let dx = 0, dz = 0, dist = 0; if (g && spd) { dx = g.x - p.x; dz = g.z - p.z; dist = Math.hypot(dx, dz); }
    // 🕊️ uçma: uzak hedef, yüksekte hedef ya da uçan oyuncu
    const tgY = g && g.y != null ? g.y : P().y;
    b.fly = CFG.ab.fly && !b.down && (dist > 26 || (r.goal && tgY - p.y > 3.5) || (G.flyingNow && b.cmd.k === 'follow')) && b.sc < 1.5;
    const sMul = sc > 1.5 ? 1.6 : 1, v = spd * sMul;
    if (dist > .05 && v) { b.vel.x += (dx / dist * v - b.vel.x) * Math.min(1, dt * 9); b.vel.z += (dz / dist * v - b.vel.z) * Math.min(1, dt * 9); } else { b.vel.x *= Math.exp(-10 * dt); b.vel.z *= Math.exp(-10 * dt); }
    const ox = p.x, oz = p.z; p.x += b.vel.x * dt; p.z += b.vel.z * dt; { const lf = b.v && b.v.far, ve = lf && !X.hq ? (Math.abs(b.pos.x - X.cx) + Math.abs(b.pos.z - X.cz) > 64 ? 4 : 2) : 1; if ((FR + b.slot) % ve === 0) sepPush(b, dt * ve); }
    const dm = X.dMe(b), near = dm < 70, lo = !b.v || b.v.far, ph = FR + b.slot;
    // 🧱 uzaktakiler: engelli kareye girmez (önbellekten), kayarak yanından geçer
    if (lo && near && !b.fly && sc < 1.5 && !b.air && (Math.floor(p.x) !== Math.floor(ox) || Math.floor(p.z) !== Math.floor(oz)) && blocked(p.x, p.z, p.y)) {
      if (!blocked(ox, p.z, p.y)) p.x = ox; else if (!blocked(p.x, oz, p.y)) p.z = oz; else { p.x = ox; p.z = oz; }
      b.stuck += dt * 2; if (b.stuck > .5 && spd > 1) { b.stuck = 0; if (CFG.ab.jump) { b.vy = 8.5; b.air = true; } } }
    // ⚡ zemin: yakındakiler tam ölçer, uzaktakiler 1 m'lik kare önbelleğinden okur; duran bot hiç ölçmez
    const mv = Math.abs(p.x - b.gx) + Math.abs(p.z - b.gz);
    if (lo) { if ((b.air || b.fly) ? ph % 3 === 0 : !(mv < .5) || ph % 120 === 0) { const g = gAt(p.x, p.z, p.y + 1.2 * sc); if (g != null) { b.gy = g; b.gx = p.x; b.gz = p.z; } } }
    else if ((b.air || b.fly) ? ph % 2 === 0 : (!(mv < .08) && ph % 3 === 0) || ph % 90 === 0) { b.gy = safeGround(p.x, p.z, p.y + 1.2 * sc); b.gx = p.x; b.gz = p.z; }
    if (b.fly) { const ty = Math.max(b.gy + 2.5, (G.flyingNow && b.cmd.k === 'follow') ? P().y + rnd(-.1, .1) : b.gy + 3); p.y += (ty - p.y) * Math.min(1, dt * 2); b.air = true; b.vy = 0; }
    else { if (CFG.ab.jump && !b.air && v > 2 && Math.random() < dt * .18) { b.vy = 7.2; b.air = true; }
      if (b.air || p.y > b.gy + .05) { b.vy -= 24 * dt; p.y += b.vy * dt; b.air = true; if (p.y <= b.gy) { p.y = b.gy; b.vy = 0; b.air = false; } } else p.y = lo && Math.abs(b.gy - p.y) < 2 ? p.y + (b.gy - p.y) * Math.min(1, dt * 10) : b.gy; }
    if (!lo && near && !b.fly && sc < 1.5 && !b.air && ph % 2 === 0 && !(Math.abs(p.x - b.cx) + Math.abs(p.z - b.cz) < .02)) { b.cx = p.x; b.cz = p.z; const q = tmp.set(p.x, p.y + .3, p.z), bx = q.x, bz = q.z; try { G.collideObstacles(q, .38, 0); } catch (e) {} if (Math.hypot(q.x - bx, q.z - bz) > .005) { p.x = q.x; p.z = q.z; b.stuck += dt * 2; if (b.stuck > .5 && v > 1) { b.stuck = 0; if (CFG.ab.jump) { b.vy = 8.5; b.air = true; } else { p.x += rnd(-.4, .4); p.z += rnd(-.4, .4); } } } else b.stuck = Math.max(0, b.stuck - dt); }
    // çok geride kaldıysa yanına ışınlanır
    if (dm > 220 && b.cmd.k !== 'stay' && b.cmd.k !== 'guard' && b.cmd.k !== 'build') { const q = P(), a = rnd(0, TAU); p.set(q.x + Math.cos(a) * 4, q.y, q.z + Math.sin(a) * 4); b.gy = safeGround(p.x, p.z, p.y + 2); p.y = b.gy; }
    const sp = Math.hypot(b.vel.x, b.vel.z), want = r.face != null ? r.face : sp > .6 ? Math.atan2(b.vel.x, b.vel.z) : b.face; b.face += wrap(want - b.face) * Math.min(1, dt * 9);
    return sp;
  }
  const ANIM = { speed: 0, running: false, airborne: false, vy: 0, sliding: false, fly: null, shield: false, down: false, crouch: false, gsit: false, arms: null, slamT: null };
  function drawBot(v, dt, st, X) {
    // st: { pos, face, sp, air, vy, fly, slide, down, pose, arms, sc, shield, color, slamT }
    const far = st.dCam > (v.far ? 46 : 52) * Math.max(1, st.sc * .6) || v.lod !== true;   // çok bot varken yalnızca en yakındakiler tam çizilir
    v.far = far; if (v.bubT > 0) { v.bubT -= dt; if (v.bubT <= 0 && v.bub) v.bub.visible = false; }
    if (far) { if (v.holder) { if (v.holder.parent) v.holder.parent.remove(v.holder); v.farT += dt; if (v.farT > 1.5) rigOff(v); } } else { v.farT = 0; rigOn(v); const H = v.holder; H.visible = true; if (!H.parent) G.scene.add(H); H.position.copy(st.pos); H.rotation.y = st.face; H.scale.setScalar(st.sc);
      v.tilt += ((st.down ? -1.45 : st.fly && st.sp > 9 ? 1.1 : 0) - v.tilt) * Math.min(1, dt * 5); v.body.rotation.x = v.tilt; v.body.position.y = st.down ? .12 : 0; }
    if (far) { if (st.dCam > X.dd || ((st.pos.x - X.cx) * X.dx + (st.pos.z - X.cz) * X.dz < -5 * st.sc && st.dCam > 8 * st.sc)) return;   // kameranın arkası / görüş dışı
      if (!X.hq && st.dCam > 45 * Math.max(1, st.sc * .5)) { const I = IMP, j = I.d++; if (j < I.CAP2) {   // 🟦 çok uzak: basit kutu çöp adam
          I.q.setFromAxisAngle(tmp2.set(0, 1, 0), st.face); if (st.down) I.q.multiply(I.qx.setFromAxisAngle(tmp2.set(1, 0, 0), -1.45));
          I.m.compose(st.pos, I.q, I.s.setScalar(st.sc)); I.dot.setMatrixAt(j, I.m); I.dotH.setMatrixAt(j, I.m); I.dot.setColorAt(j, st.col || I.c.set(st.color)); } return; }
      const I = IMP, i = I.n++; if (i < I.CAP) {
        v.wp = (v.wp || 0) + dt * Math.min(14, st.sp) * 1.15 / Math.max(1, st.sc * .8);   // adım sayacı: hızlandıkça bacaklar daha sık değişir
        const pi = st.down || st.fly ? 0 : st.arms && st.arms.R && Math.abs(st.arms.R[1]) > 2 ? 3 : (v.pu || now() - v.puT < .3) ? 4 : st.gsit ? 5 : st.crouch ? 6 : st.sp > .5 ? [1, 0, 2, 0][Math.floor(v.wp) & 3] : 0, j = I.k[pi]++; if (v.pu && now() - v.puT > .3) v.pu = null;
        I.q.setFromAxisAngle(tmp2.set(0, 1, 0), st.face); const tx = st.down ? -1.45 : st.fly && st.sp > 9 ? 1.1 : 0; if (tx) I.q.multiply(I.qx.setFromAxisAngle(tmp2.set(1, 0, 0), tx));
        const y0 = st.pos.y + (st.sp > .5 && !st.fly && !st.down ? Math.abs(Math.sin(v.wp * PI / 2)) * .05 * st.sc : 0);
        I.m.compose(tmp2.set(st.pos.x, y0, st.pos.z), I.q, I.s.setScalar(st.sc)); I.bodies[pi].setMatrixAt(j, I.m); I.bodies[pi].setColorAt(j, st.col || I.c.set(st.color));
        if (I.HY[pi]) { I.m.compose(tmp2.set(st.pos.x, y0 + I.HY[pi] * st.sc, st.pos.z), I.q, I.s); } I.head.setMatrixAt(i, I.m);
        if (X.hq && st.itc != null && I.ni < I.CAP) { const h = I.HAND[pi], k = I.ni++; I.m.compose(tmp2.set(h[0], h[1], h[2]).multiplyScalar(st.sc).applyQuaternion(I.q).add(V3T.set(st.pos.x, y0, st.pos.z)), I.q, I.s); I.itm.setMatrixAt(k, I.m); I.itm.setColorAt(k, I.c.setHex(st.itc)); } } return; }
    // yakındakiler: tam animasyon (uzaktakiler yarı hızda)
    v.pt += dt; if (st.dCam > 24 && (FR & 1)) return; const adt = v.pt; v.pt = 0;
    const o = v.o || (v.o = Object.assign({}, ANIM)); o.speed = st.sp / Math.max(1, st.sc * .8); o.running = o.speed > 5; o.airborne = st.air && !st.fly; o.vy = st.vy; o.sliding = !!st.slide; o.fly = st.fly ? (st.sp > 9 ? 'super' : 'hover') : null; o.shield = !!st.shield; o.down = !!st.down; o.crouch = !!st.crouch; o.gsit = !!st.gsit; o.arms = st.arms || null; o.slamT = st.slamT;
    try { G.animateStick(v.rig, Math.min(adt, .1), o); } catch (e) {}
    const r = v.rig; if (v.pu) { r.punch = v.pu; v.pu = null; } if (r.punch) { r.punch.t += adt; if (r.punch.t > .3) r.punch = null; }
    if (st.shT > 0 || st.shOn) { if (!v.sh) { v.sh = new T.Mesh(SH_G, SH_M); v.sh.position.y = 1.05; v.holder.add(v.sh); } v.sh.visible = true; } else if (v.sh) v.sh.visible = false;
  }
  /* ---------- 🪖 yedek ordu: tam akıllı botların üstündeki herkes (1.000.000'a kadar) ----------
     Her biri için nesne tutulmaz: düzenli bir ızgarada durdukları yer hesaplanır, 1024'lük parçalar halinde GPU'da çizilir ve yürütülür.
     Yalnızca kameranın gördüğü ve sise girmeyen parçalar çizilir. Akıllı botlar öldükçe yerlerini bunlar doldurur. */
  const CR = { n: 0, S: 1.86, W: 32, pool: [], free: [], own: null, rem: new Map(), base: null, sendT: 0, mov: false, dmgT: 0 };
  const actCap = t => t <= 10000 ? ACT : (G.touchMode || G.IS_COARSE) ? 1200 : 4000, total = () => BOTS.length + CR.n, fmt = n => n.toLocaleString(EN() ? 'en' : 'tr');
  const hash2 = (x, y) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function crBase() {   // ortak geometriler: yakın (kapsül), uzak (kutu), en uzak (iki parça)
    if (CR.base) return CR.base; const merge = window.__LIB.mergeGeometries, W = CR.W;
    const tag = (g, sw, pv, hd) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = sw; a[i * 3 + 1] = pv; a[i * 3 + 2] = hd; } g.setAttribute('aL', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };   // sw: 1/-1 bacak, 2/-2 kol
    const cap = (r, l, x, y) => new T.CapsuleGeometry(r, l, 2, 6).translate(x, y - l / 2, 0), bx = (w, h, d, x, y) => new T.BoxGeometry(w, h, d).translate(x, y, 0);
    const near = merge([tag(cap(.075, .58, 0, 1.58), 0, 0, 0), tag(new T.SphereGeometry(.17, 10, 8).translate(0, 1.84, 0), 0, 0, 1), tag(cap(.062, .86, .06, 1), 1, 1, 0), tag(cap(.062, .86, -.06, 1), -1, 1, 0), tag(cap(.052, .62, .13, 1.54), -2, 1.54, 0), tag(cap(.052, .62, -.13, 1.54), 2, 1.54, 0)]);
    const mid = merge([tag(bx(.13, .62, .11, 0, 1.29), 0, 0, 0), tag(new T.OctahedronGeometry(.19, 0).translate(0, 1.84, 0), 0, 0, 1), tag(bx(.1, .95, .1, .06, .52), 1, 1, 0), tag(bx(.1, .95, .1, -.06, .52), -1, 1, 0), tag(bx(.08, .62, .08, .14, 1.23), -2, 1.54, 0), tag(bx(.08, .62, .08, -.14, 1.23), 2, 1.54, 0)]);
    const fr = merge([tag(new T.CylinderGeometry(.13, .11, 1.6, 3, 1, true).translate(0, .82, 0), 0, 0, 0), tag(new T.TetrahedronGeometry(.25, 0).translate(0, 1.84, 0), 0, 0, 1)]);
    const o = new Float32Array(W * W * 3); for (let i = 0; i < W * W; i++) { const x = i % W, z = (i / W) | 0; o[i * 3] = (x + .5 + (hash2(x, z) - .5) * .5) * CR.S; o[i * 3 + 1] = (z + .5 + (hash2(z + 91, x) - .5) * .5) * CR.S; o[i * 3 + 2] = hash2(x + 7, z + 33); }
    return CR.base = { g: [near, mid, fr], o: new T.InstancedBufferAttribute(o, 3) };
  }
  function crMat(color) {
    const m = new T.MeshStandardMaterial({ color, roughness: .65 }), u = m.userData.u = { uT: { value: 0 }, uW: { value: 0 }, uA: { value: 0 }, uF: { value: 0 }, uP: { value: 0 } };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aL; attribute vec3 aO; attribute vec2 aY; uniform float uT, uW, uA, uF, uP; varying float vHd; float crH;`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
crH = uF + (aO.z - .5) * (uP > .5 ? 1.6 : .35 + (1. - uA) * .8); { float c = cos(crH), s = sin(crH); objectNormal.xz = vec2(c * objectNormal.x + s * objectNormal.z, -s * objectNormal.x + c * objectNormal.z); }`)
        .replace('#include <begin_vertex>', `vec3 transformed = position; vHd = aL.z; {
 float ph = uW + aO.z * 6.283, a = sign(aL.x) * sin(ph) * .62 * uA, leg = step(.5, abs(aL.x)) * step(abs(aL.x), 1.5), arm = step(1.5, abs(aL.x));
 if (uP > .5 && uP < 1.5) a = arm * (2.6 + sin(uT * 7. + aO.z * 6.283 + aL.x) * .35);
 if (uP > 1.5) a = leg * -1.45 + arm * -.3;
 float c = cos(a), s = sin(a), y = transformed.y - aL.y, z = transformed.z; if (abs(aL.x) > .5) { transformed.y = aL.y + y * c - z * s; transformed.z = y * s + z * c; }
 transformed.y += abs(sin(ph)) * .05 * uA + (uP > .5 && uP < 1.5 ? abs(sin(uT * 5. + aO.z * 6.283)) * .12 : 0.) - (uP > 1.5 ? .88 : 0.);
 c = cos(crH); s = sin(crH); transformed.xz = vec2(c * transformed.x + s * transformed.z, -s * transformed.x + c * transformed.z);
 transformed *= aY.y; transformed.xz += aO.xy; transformed.y += aY.x; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHd;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93), step(.5, vHd));'); };
    m.customProgramCacheKey = () => 'sftKalabalik'; return m;
  }
  const crNew = color => ({ n: 0, x: 0, y: 0, z: 0, f: 0, sp: 0, w: 0, amp: 0, pose: 0, cmd: { k: 'follow' }, color, mat: crMat(color), ch: new Map(), rIn: 0, rOut: 0, key: '' });
  function crChunk() {   // havuzdan bir parça ağı
    let q = CR.free.pop(); if (q) return q; const B = crBase(), a = new T.InstancedBufferAttribute(new Float32Array(CR.W * CR.W * 2), 2); a.setUsage(T.DynamicDrawUsage);
    q = { a, g: B.g.map(b => { const g = new T.InstancedBufferGeometry(); for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setAttribute('aO', B.o); g.setAttribute('aY', a); g.instanceCount = CR.W * CR.W; return g; }) };
    q.m = new T.Mesh(q.g[1], undefined); q.m.frustumCulled = false; q.m.castShadow = false; q.m.matrixAutoUpdate = false; q.m.userData.noIc = 1; G.scene.add(q.m); CR.pool.push(q); return q;
  }
  function crDrop(C, k) { const q = C.ch.get(k); if (!q) return; q.m.visible = false; C.ch.delete(k); CR.free.push(q); }
  function crClear(C) { for (const k of [...C.ch.keys()]) crDrop(C, k); }
  const crY = (x, z, y) => { const f = G.XMAP.ground[G.curKey]; try { if (f) return f(x, z, 1e4, -1e4); if (/city|yasam|atlantis|race|maker|blok|space|quest/.test(G.curKey)) return safeGround(x, z, y + 4); return G.terrH(x, z); } catch (e) { return y; } };
  function crFill(C, q, i, j) {   // bu parçadaki herkesin zemin yüksekliği ve gerçekten var olup olmadığı
    const W = CR.W, S = CR.S, L = W * S, N = 6, H = q.H || (q.H = new Float32Array(N * N)), ox = C.x + i * L, oz = C.z + j * L, o = crBase().o.array, a = q.a.array, A = G.curArea, lim = A && !A.box ? (A.r || 300) + 60 : 1e9, r0 = C.rIn * C.rIn, r1 = C.rOut * C.rOut; let any = 0;
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) H[v * N + u] = crY(ox + u / (N - 1) * L, oz + v / (N - 1) * L, C.y);
    for (let k = 0; k < W * W; k++) { const lx = o[k * 3], lz = o[k * 3 + 1], x = i * L + lx, z = j * L + lz, r = x * x + z * z; let on = r >= r0 && r < r1; if (on && Math.hypot(C.x + x - A.cx, C.z + z - A.cz) > lim) on = false;
      if (!on) { a[k * 2 + 1] = 0; continue; } const fu = Math.min(N - 1.001, lx / L * (N - 1)), fv = Math.min(N - 1.001, lz / L * (N - 1)), u = fu | 0, v = fv | 0, tu = fu - u, tv = fv - v, b = v * N + u;
      a[k * 2] = (H[b] * (1 - tu) + H[b + 1] * tu) * (1 - tv) + (H[b + N] * (1 - tu) + H[b + N + 1] * tu) * tv; a[k * 2 + 1] = .94 + o[k * 3 + 2] * .12; any++; }
    q.a.needsUpdate = true; q.sx = C.x; q.sz = C.z; q.any = any; q.t = now();
  }
  const crFr = new T.Frustum(), crM4 = new T.Matrix4(), crSp = new T.Sphere();
  function crDraw(C) {   // yalnızca ekranda görünen parçalar
    const cam = G.camera, g = G.GFX || {}, coarse = G.touchMode || G.IS_COARSE, D = Math.min((G.scene.fog && G.scene.fog.far) || 600, coarse ? 150 : g.rtx ? 520 : g.q === 'ultra' ? 420 : g.q === 'high' ? 340 : g.q === 'mid' ? 260 : 180), L = CR.W * CR.S, cx = cam.position.x - C.x, cz = cam.position.z - C.z, R = Math.min(D, 700), want = [];
    crFr.setFromProjectionMatrix(crM4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (let j = Math.floor((cz - R) / L); j <= Math.floor((cz + R) / L); j++) for (let i = Math.floor((cx - R) / L); i <= Math.floor((cx + R) / L); i++) {
      const x0 = i * L, z0 = j * L, dx = Math.max(x0 - cx, 0, cx - x0 - L), dz = Math.max(z0 - cz, 0, cz - z0 - L), d = Math.hypot(dx, dz); if (d > R) continue;
      const mx = Math.max(x0, 0, -x0 - L), mz = Math.max(z0, 0, -z0 - L); if (Math.hypot(mx, mz) > C.rOut || Math.hypot(Math.max(Math.abs(x0), Math.abs(x0 + L)), Math.max(Math.abs(z0), Math.abs(z0 + L))) < C.rIn) continue;
      const q0 = C.ch.get(i + ',' + j), y = q0 && q0.H ? (q0.H[0] + q0.H[35]) / 2 : C.y; crSp.center.set(C.x + x0 + L / 2, y + 1, C.z + z0 + L / 2); crSp.radius = L * .71 + 6; if (!crFr.intersectsSphere(crSp)) continue; want.push([d, i, j, i + ',' + j]); }
    want.sort((a, b) => a[0] - b[0]); const keep = new Set(), cap = coarse ? 26 : 160; let bud = coarse ? 2 : 6;
    for (const [d, i, j, k] of want.slice(0, cap)) { let q = C.ch.get(k); if (!q) { if (bud <= 0) continue; bud--; q = crChunk(); C.ch.set(k, q); q.m.material = C.mat; crFill(C, q, i, j); } else if (q.dirty !== C.ver || Math.hypot(q.sx - C.x, q.sz - C.z) > (d < 60 ? 1.2 : 3)) { if (bud > 0) { bud--; crFill(C, q, i, j); q.dirty = C.ver; } }
      keep.add(k); q.dirty = C.ver; const lod = d < (coarse ? 12 : 34) ? 0 : d < (coarse ? 55 : 130) ? 1 : 2; q.m.geometry = q.g[lod]; q.m.visible = q.any > 0; q.m.matrix.makeTranslation(C.x + i * L, 0, C.z + j * L); q.m.matrixWorld.copy(q.m.matrix); q.m.matrixWorldNeedsUpdate = false; }
    for (const k of [...C.ch.keys()]) if (!keep.has(k)) crDrop(C, k);
  }
  function crSize(C, act) { const rIn = act > 0 ? (act > 60 ? 15 + Math.sqrt(act - 60) * 1.1 : 12) : 2.5, rOut = Math.sqrt(rIn * rIn + C.n * CR.S * CR.S / PI); if (Math.abs(rIn - C.rIn) > .6 || Math.abs(rOut - C.rOut) > .3) { C.rIn = rIn; C.rOut = rOut; C.ver = (C.ver || 0) + 1; for (const q of C.ch.values()) q.sx = 1e9; } }
  function crMove(C, dt, foes) {
    const p = P(), c = C.cmd, k = c.k; let tx = p.x, tz = p.z, go = true, stop = 5; C.pose = k === 'dance' || k === 'cheer' || k === 'wave' || k === 'train' ? 1 : k === 'sit' ? 2 : 0;
    if (k === 'stay' || k === 'guard' || k === 'build' || C.pose) go = false;
    if ((k === 'attack' || k === 'crush' || k === 'protect' || k === 'defend') && !noFight()) { let b = null, bd = 260; if (c.to && String(c.to).startsWith('pl:')) { const q = plPos(String(c.to).slice(3)); if (q) b = q; } else for (const t of foes) { const d = Math.hypot(t.p.x - C.x, t.p.z - C.z); if (d < bd) { bd = d; b = t.p; } } if (b) { tx = b.x; tz = b.z; stop = 3; } }
    const dx = tx - C.x, dz = tz - C.z, d = Math.hypot(dx, dz), far = d > 260; if (C.key !== G.curKey || (far && go && k === 'follow')) { C.x = p.x; C.z = p.z; C.y = p.y; C.sp = 0; C.key = G.curKey; crClear(C); return; }
    const v = go && (d > stop || (C.sp > .5 && d > 1.5)) ? Math.min(11, 2 + d * 1.1) : 0; C.sp += (v - C.sp) * Math.min(1, dt * 3); if (C.sp > .05 && d > .01) { const s = Math.min(d, C.sp * dt); C.x += dx / d * s; C.z += dz / d * s; C.f += wrap(Math.atan2(dx, dz) - C.f) * Math.min(1, dt * 4); } C.y = p.y;
    if (foes.length && !noFight() && (CR.dmgT -= dt) <= 0) { CR.dmgT = .5; const dm = Math.min(160, 6 + Math.sqrt(C.n) * .16); for (const t of foes) { const r = Math.hypot(t.p.x - C.x, t.p.z - C.z); if (r > C.rIn - 2 && r < C.rOut + 2 || (k === 'attack' && r < C.rOut + 4)) try { t.hit(dm, tmp.set(rnd(-1, 1), 0, rnd(-1, 1)).normalize(), 0); } catch (e) {} } }
  }
  function crAnim(C, dt) { const a = C.sp > .3 ? Math.min(1, C.sp / 3) : 0; C.amp += (a - C.amp) * Math.min(1, dt * 6); C.w += dt * (3 + C.sp * 1.5) * (C.sp > .3 ? 1 : 0); const u = C.mat.userData.u; u.uT.value = now() % 1000; u.uW.value = C.w % (PI * 200); u.uA.value = C.amp; u.uF.value = C.f; u.uP.value = C.pose; }
  function crowdTick(dt) {
    const C = CR.own; if (C) { C.n = CR.n; if (!CR.n) crClear(C); else { if (C.color !== CFG.color) { C.color = CFG.color; C.mat.color.set(CFG.color); } let foes = []; try { foes = enemies(); } catch (e) {} crMove(C, dt, foes); crSize(C, BOTS.length); crAnim(C, dt); crDraw(C); } }
    for (const [id, R] of CR.rem) { if (!(G.MP && G.MP.on && G.MP.players[id]) || now() - R.seen > 8 || R.a !== G.curKey || !R.n) { crClear(R); if (now() - R.seen > 8) CR.rem.delete(id); continue; } const k = Math.min(1, dt * 2.5), ox = R.x, oz = R.z; if (Math.hypot(R.tx - R.x, R.tz - R.z) > 60) { R.x = R.tx; R.z = R.tz; } R.x += (R.tx - R.x) * k; R.z += (R.tz - R.z) * k; R.sp = R.sp * .85 + Math.hypot(R.x - ox, R.z - oz) / Math.max(dt, .001) * .15; crAnim(R, dt); crDraw(R); }
    if (CR.n || CR.had) { CR.sendT -= dt; if (CR.sendT <= 0) { CR.sendT = CR.n && CR.own.sp > .5 ? .5 : 2; CR.had = CR.n > 0; const C = CR.own; try { if (G.MP && G.MP.on) G.mpSend({ t: 'ins', k: 'cr', a: G.curKey, n: CR.n, x: r1(C.x), y: r1(C.y), z: r1(C.z), f: r1(C.f), i: r1(C.rIn), o: r1(C.rOut), c: CFG.color, p: C.pose }); } catch (e) {} } }
  }
  function crowdNet(m, f) { let R = CR.rem.get(f); const n = clamp(m.n | 0, 0, MAX); if (!R) { if (!n) return; CR.rem.set(f, R = crNew('#1e88e5')); R.x = +m.x || 0; R.z = +m.z || 0; } R.seen = now(); R.n = n; R.a = m.a; R.tx = +m.x || 0; R.tz = +m.z || 0; R.y = +m.y || 0; R.f = +m.f || 0; R.pose = m.p | 0; const c = /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#1e88e5'; if (c !== R.color) { R.color = c; R.mat.color.set(c); } if (Math.abs(R.rIn - m.i) > .5 || Math.abs(R.rOut - m.o) > .3) { R.rIn = +m.i || 0; R.rOut = Math.min(2000, +m.o || 0); R.ver = (R.ver || 0) + 1; for (const q of R.ch.values()) q.sx = 1e9; } }
  function crowdAdd(n) { if (!CR.own) { const p = P(); CR.own = crNew(CFG.color); CR.own.x = p.x; CR.own.y = p.y; CR.own.z = p.z; CR.own.f = G.facing; CR.own.key = G.curKey; } CR.n = Math.max(0, CR.n + n); CR.sendT = 0; }

  const ST = { pos: null };
  function tick(dt) {
    NF = null; NF = noFight(); X.col = X.colS === CFG.color ? X.col : (X.colS = CFG.color, new T.Color(CFG.color));
    if (!dt || dt > .25) dt = Math.min(dt || .016, .1); FR++; IMP.n = 0; IMP.d = 0; IMP.ni = 0; IMP.k.fill(0);
    // ⭐ "Tüm botlar eşit": yüksek / ultra / RTX grafikte (ya da ayardan açıkken) uzaktakiler de aynı çöp adam, her karede düşünür ve yürür
    { const g = G.GFX || {}, hq = CFG.hq === 'on' || (CFG.hq !== 'off' && (g.rtx || g.q === 'high' || g.q === 'ultra')); if (hq !== X.hq) { X.hq = hq; for (const m of [...IMP.bodies, IMP.head, IMP.itm]) m.castShadow = hq; } } gcTick(); flushHits(); { const tc = G.touchMode || G.IS_COARSE; BUD.g = (tc ? 14 : 24) * (X.hq ? 2 : 1); BUD.b = (tc ? 14 : 24) * (X.hq ? 2 : 1); }
    { const c = G.camera; c.getWorldDirection(tmp); const l = Math.hypot(tmp.x, tmp.z) || 1; X.dx = tmp.x / l; X.dz = tmp.z / l; X.cx = c.position.x; X.cz = c.position.z; X.dd = Math.max(160, Math.min(900, (G.scene.fog && G.scene.fog.far) || 400)); }
    trailTick(); tracersTick(dt); structTick(dt); placeTick(); netTick();
    const cam = G.camera.position, me = P();
    crowdTick(dt);
    if (!BOTS.length && !REM.size) { for (const m of IMP.bodies) m.count = 0; IMP.head.count = IMP.dot.count = IMP.dotH.count = IMP.itm.count = 0; RING.count = 0; return; }
    // 🧭 bölge değişince botlar seninle gelir
    if (BOTS.length && BOTS[0].key !== G.curKey && !G.teleporting) { for (const b of BOTS) { b.key = G.curKey; const a = rnd(0, TAU), r = rnd(2.5, 7); b.pos.set(me.x + Math.cos(a) * r, me.y, me.z + Math.sin(a) * r); b.gy = safeGround(b.pos.x, b.pos.z, me.y + 3); b.pos.y = b.gy; b.vel.set(0, 0, 0); b.rv = null; b.claim = null; if (b.cmd.k === 'build' || b.cmd.k === 'guard' || b.cmd.k === 'stay') b.cmd = { k: 'follow', t0: now() }; } }
    const foes = enemies(); if (BOTS.length < 1500 || FR & 1) { GRID.clear(); for (const b of BOTS) { const k = Math.floor(b.pos.x / 2.5) * 100003 + Math.floor(b.pos.z / 2.5); let L = GRID.get(k); if (!L) GRID.set(k, L = []); L.push(b); } }   // çok botta ızgara iki karede bir kurulur
    // ortak bilgiler
    const groups = {}; for (const b of BOTS) { const g = groups[b.cmd.k] || (groups[b.cmd.k] = []); b.gi = g.length; g.push(b); }
    X.downed = []; for (const b of BOTS) if (b.down && !b.dead) X.downed.push({ k: 'bot', b, p: b.pos }); if (G.dead) X.downed.push({ k: 'me', p: P() });
    try { if (G.MP && G.MP.on) for (const id in G.MP.players) { const q = G.MP.players[id]; if (q && q.st && q.st.dd && q.st.a === G.curKey) { const pp = plPos(id); if (pp) X.downed.push({ k: 'pl', id, p: pp }); } } } catch (e) {}   // 🧑 ölen arkadaşlar da diriltilir
    X.rvN = new Map(); for (const b of BOTS) if (b.rv) { const kk = b.rv.k === 'me' ? 'me' : b.rv.k === 'pl' ? 'pl:' + b.rv.id : b.rv.b; X.rvN.set(kk, (X.rvN.get(kk) || 0) + 1); }
    X.plT = new Map(); X.spawn = 0; turanTick(dt);
    const fol = BOTS.filter(b => !b.down); for (const b of BOTS) b.fi = -1; fol.forEach((b, i) => { b.fi = i; }); const allyL = allies();
    if (groups.line && (!X.lineA || Math.hypot(me.x - X.lineA.x, me.z - X.lineA.z) > 5 || Math.abs(wrap(G.facing - X.lineF)) > .6)) { X.lineA = me.clone(); X.lineF = G.facing; }
    X.foes = foes; X.allies = allyL; X.group = k => groups[k] || []; X.maxSc = k => { const g = groups[k]; if (!g) return 1; if (g.ms == null) { let m = 1; for (const b of g) m = Math.max(m, b.sc); g.ms = m; } return g.ms; }; X.idx = b => b.fi; X.dMe = b => Math.hypot(b.pos.x - me.x, b.pos.z - me.z);
    X.ring = b => { const i = Math.max(0, b.fi), s = Math.max(1, b.sc * .65); let a, r; if (i < 60) { const ring = Math.floor(i / 10); a = G.facing + PI + ((i % 10) - 4.5) * .32 * (1 - ring * .05); r = (2.8 + ring * 1.7) * s; } else { const k = i - 60; a = G.facing + PI + k * 2.39996; r = (12.5 + Math.sqrt(k) * 1.1) * s; }   // 60'tan sonrası ayçiçeği gibi sıkı dizilir
      return (b.gv || (b.gv = V3())).set(me.x + Math.sin(a) * r, me.y, me.z + Math.cos(a) * r); };
    X.allyFor = b => allyL[b.slot % allyL.length].p;
    hurtBots(dt, foes);
    if (FR % 10 === 0) { const all = [], LC = X.hq ? 70 : 40; const pick = (p, v) => { const d = Math.hypot(p.x - cam.x, p.z - cam.z); if (d < LC) all.push([d, v]); else v.lod = false; };   // yalnızca 40 m içindekiler sıralanır
      for (const b of BOTS) if (b.v) pick(b.pos, b.v); for (const R of REM.values()) for (const rb of R.bots.values()) if (rb.v) pick(rb.pos, rb.v);
      all.sort((a, b) => a[0] - b[0]); const FULL = window.__botFULL ?? (X.hq ? ((G.touchMode || G.IS_COARSE) ? 30 : 60) : (G.touchMode || G.IS_COARSE) ? 12 : 22); all.forEach((e, i) => { e[1].lod = i < FULL || (i < FULL + 5 && e[1].lod === true && e[0] < 40); }); }
    let ri = 0;
    for (const b of BOTS) {
      if (now() < b.born) continue;
      if (!b.v) { b.v = makeVis(CFG.color); if (X.spawn++ < 6 && Math.hypot(b.pos.x - cam.x, b.pos.z - cam.z) < 40) { for (let i = 0; i < 8; i++) dust(b.pos.x, b.pos.y + 1, b.pos.z, .6, 2, rnd(-1, 1), rnd(-1, 1), new T.Color(CFG.color).getHex()); if (b.slot % 7 === 0) bubble(b.v, say('hi'), 1.6); } if (b.gy == null || isNaN(b.gx)) { const g = gAt(b.pos.x, b.pos.z, b.pos.y + 3, X.spawn < 60); if (g != null) { b.gy = g; b.pos.y = g; } else b.gy = b.pos.y; } }
      // 🧠 uzaktakiler her 3 karede bir karar verir (aradaki karelerde son kararla yürür)
      const lo = b.v.far; b.tdt = (b.tdt || 0) + dt; let r;
      const dc0 = Math.abs(b.pos.x - cam.x) + Math.abs(b.pos.z - cam.z), ev = !lo || X.hq ? 1 : dc0 > 64 ? 6 : 3;   // çok uzaktakiler 6 karede bir
      if (!lo || !b.lr || (FR + b.slot) % ev === 0 || b.down !== b.lrD) { r = think(b, b.tdt, X); b.lr = r; b.lrD = b.down; b.tdt = 0; } else r = b.lr;
      b.ddt = (b.ddt || 0) + dt; let sp = b.lsp || 0; if (!lo || X.hq || dc0 < 64 || (FR + b.slot) & 1) { sp = drive(b, r, b.ddt, X); b.ddt = 0; b.lsp = sp; }   // çok uzaktakiler iki karede bir yürür
      if (b.slamT != null) { b.slamT += dt; if (b.slamT > .8) b.slamT = null; }
      const pose = r.pose || {}, dCam = Math.hypot(b.pos.x - cam.x, b.pos.z - cam.z);
      b.st = b.down ? 4 : pose.crouch ? 7 : b.fly ? 5 : b.slideT > 0 ? 6 : b.slamT != null ? 11 : b.shT > 0 ? 12 : (now() - b.v.puT < .3 ? 3 : r.arms ? 8 : pose.gsit ? 9 : sp > 5 ? 2 : sp > .5 ? 1 : 0);
      const ds = b.v.ds; ds.pos = b.pos; ds.face = b.face; ds.sp = sp; ds.air = b.air; ds.vy = b.vy; ds.fly = b.fly; ds.slide = b.slideT > 0; ds.down = b.down || pose.down; ds.crouch = pose.crouch; ds.gsit = pose.gsit; ds.arms = r.arms; ds.sc = b.sc; ds.shield = pose.shield; ds.shT = b.shT; ds.shOn = false; ds.color = CFG.color; ds.col = X.col; ds.itc = b.item && !(NF && /gun|melee/.test(itemKind(b.item))) ? itemColor(b.item) : null; ds.slamT = b.slamT != null ? Math.min(.79, b.slamT) : null; ds.dCam = dCam;
      drawBot(b.v, dt, ds, X);   // durum nesnesi her karede yeniden kullanılır (10000 botta çöp birikmesin)
      if (b.v.rig) setHeld(b.v, noFight() && /gun|melee/.test(itemKind(b.item)) ? null : b.item, b.hand);   // okulda silah elde görünmez
      label(b.v, b.n, CFG.color, UI.open && !b.v.far);
      if (SEL.has(b.n) && ri < ACT) { IMP.m.compose(tmp.set(b.pos.x, b.pos.y + .06, b.pos.z), IMP.q.identity(), IMP.s.setScalar(b.sc)); RING.setMatrixAt(ri++, IMP.m); }
    }
    RING.count = ri; RING.instanceMatrix.needsUpdate = true;
    if (DEADQ.length) { const L = DEADQ.splice(0).filter(b => BYSLOT.get(b.slot) === b); killBots(L); }
    remTick(dt, cam);
    const up = (m, n) => { m.count = n; for (const a of [m.instanceMatrix, m.instanceColor]) { if (!a) continue; const w = a.itemSize * n; if (a.addUpdateRange) { a.clearUpdateRanges(); if (w) a.addUpdateRange(0, w); } else if (a.updateRange) { a.updateRange.offset = 0; a.updateRange.count = w; } if (w) a.needsUpdate = true; } };   // yalnızca dolu kısım GPU'ya gider
    IMP.bodies.forEach((m, i) => up(m, Math.min(IMP.CAP, IMP.k[i]))); up(IMP.head, Math.min(IMP.CAP, IMP.n)); up(IMP.dot, Math.min(IMP.CAP2, IMP.d)); up(IMP.dotH, Math.min(IMP.CAP2, IMP.d)); up(IMP.itm, Math.min(IMP.CAP, IMP.ni));
    // gölge: yalnızca yakındaki 12 bot
    if (FR % 20 === 0) { const L = BOTS.filter(b => b.v && !b.v.far).sort((a, b) => X.dMe(a) - X.dMe(b)); L.forEach((b, i) => { const on = i < 12; if (b.v.shd !== on) { b.v.shd = on; if (b.v.rig) b.v.rig.stick.traverse(o => { if (o.isMesh) o.castShadow = on; }); } }); }
    if (UI.open && FR % 15 === 0) listRefresh();
  }
  const X = {}; const PF = window.__botPF = { all: 0 };   // ⏱️ botların kare başına harcadığı süre (ölçüm için)
  G.fx.onTick(dt => { const t = performance.now(); tick(dt); PF.all += performance.now() - t; });

  /* ---------- 🌐 çok oyunculu: botlar, konuşmalar, yapılar herkeste ---------- */
  const r1 = v => Math.round(v * 10) / 10;
  function netSend(m) { try { if (G.MP && G.MP.on) G.mpSend(Object.assign({ t: 'bot' }, m)); } catch (e) {} }
  function netSay(list, k) { netSend({ k: 'say', s: list.map(b => b.slot), w: k }); }
  let META = null, metaT = -9, outN = 0;
  function syncMeta(force) { META = { c: CFG.color, it: [...new Set(BOTS.map(b => b.item || ''))] }; if (force) metaT = -9; }
  // 🌐 botlar artık oyuncunun durum paketine binmiyor: kendi mesajlarıyla, saniyede ~3 kez gider (başka modül kancayı ezse de, dururken de akar)
  let netT = 0, netHad = false, strT = 0;
  // 🧑 öldüğümü arkadaşların botları bilsin (diriltebilsinler): oyuncu durum paketine küçük bir işaret
  try { const NH = A.net && A.net.hook; if (NH && Array.isArray(NH.outs)) NH.outs.push(m => { if (G.dead) m.dd = 1; }); } catch (e) {}
  function netTick() {
    let on = false; try { on = !!(G.MP && G.MP.on); } catch (e) {} if (!on) { netHad = false; return; }
    const low = !!(G.MPLOW && G.MPLOW.on), t = now();
    if (t - netT >= (low ? .6 : .3)) { netT = t;
      if (BOTS.length) { const m = { k: 'bt', a: G.curKey }; botsOut(m); if (m.bt) { netSend(m); netHad = true; } }
      else if (netHad) { netHad = false; netSend({ k: 'bt', a: G.curKey, bt: [0, 0, 0] }); }   // son bot da gitti: arkadaşlarda da silinsin
    }
    if (t - strT >= 6) { strT = t; const L = STR.filter(S => S.owner === 'me' && S.key === G.curKey).map(S => [S.sid, S.type, r1(S.x), r1(S.y), r1(S.z), S.rot, S.placed]); if (L.length || STR.some(S => S.owner === 'me')) netSend({ k: 'bS', a: G.curKey, L }); }   // 🏗️ sonradan gelen arkadaş da yapıları görsün
  }
  function botsOut(m) {
    if (!BOTS.length) return; const low = !!(G.MPLOW && G.MPLOW.on); outN++;
    const me = P(), it = (META || (syncMeta(), META)).it, a = [r1(me.x), r1(me.y), r1(me.z)];
    // 2000 bot tek mesaja sığmaz: her mesajda sırayla bir dilim (karşı taraf aradaki hareketi tahmin eder)
    const W = low ? 250 : 600, n = BOTS.length; let list = BOTS; if (n > W) { const o = X.wo = ((X.wo || 0) + W) % n; list = []; for (let i = 0; i < W; i++) list.push(BOTS[(o + i) % n]); m.btp = 1; }
    for (const b of list) { if (!b.v && now() < b.born) continue; const ii = Math.max(0, it.indexOf(b.item || '')), hd = b.hand === 'L' ? 1 : b.hand === '2' ? 2 : 0, fc = ((Math.round(b.face / TAU * 64) % 64) + 64) % 64, sc = Math.round(clamp(b.sc, 1, 4.5) * 3);
      a.push(Math.round((b.pos.x - me.x) * 10), Math.round((b.pos.y - me.y) * 10), Math.round((b.pos.z - me.z) * 10), ((((b.slot * 16 + (b.st & 15)) * 64 + fc) * 16 + sc) * 128 + (ii & 127)) * 4 + hd); }
    m.bt = a; if (now() - metaT > 2.5) { metaT = now(); m.btm = Object.assign({}, META, { ab: CFG.ab }); }
  }
  const REM = new Map();   // sahip id → { bots: Map(slot → rb), c, it, seen }
  function botsIn(p, st, here) {
    let R = REM.get(p.id); if (st.btm) { if (!R) REM.set(p.id, R = { bots: new Map(), c: '#1e88e5', it: [], seen: 0, here: false }); R.c = st.btm.c || R.c; R.it = st.btm.it || R.it; }
    if (!R) return; R.here = here; if (!Array.isArray(st.bt) || st.bt === R.last) return; R.last = st.bt; R.seen = now(); R.part = !!st.btp; const a = st.bt, ox = a[0], oy = a[1], oz = a[2], seen = new Set(), tn = now();
    for (let i = 3; i + 3 < a.length; i += 4) { let k = a[i + 3]; const hd = k % 4; k = Math.floor(k / 4); const ii = k % 128; k = Math.floor(k / 128); const sc = (k % 16) / 3; k = Math.floor(k / 16); const fc = k % 64; k = Math.floor(k / 64); const s = k % 16, slot = Math.floor(k / 16);
      seen.add(slot); let rb = R.bots.get(slot); if (!rb) { rb = { slot, pos: V3(ox + a[i] / 10, oy + a[i + 1] / 10, oz + a[i + 2] / 10), tp: V3(ox + a[i] / 10, oy + a[i + 1] / 10, oz + a[i + 2] / 10), tv: V3(), lt: tn, face: 0, tf: 0, sc: 1, st: 0, item: '', hand: 'R', v: null, sp: 0 }; R.bots.set(slot, rb); }
      const nx = ox + a[i] / 10, nz = oz + a[i + 2] / 10, du = tn - rb.lt; if (du > .05 && du < 5) { rb.tv.set((nx - rb.tp.x) / du, 0, (nz - rb.tp.z) / du); if (rb.tv.length() > 16) rb.tv.setLength(16); } rb.lt = tn;
      rb.tp.set(nx, oy + a[i + 1] / 10, nz); rb.tf = fc / 64 * TAU; rb.sc = Math.max(1, sc); rb.st = s; rb.item = R.it[ii] || ''; rb.hand = hd === 1 ? 'L' : hd === 2 ? '2' : 'R'; }
    if (!R.part) for (const [slot, rb] of R.bots) if (!seen.has(slot)) remDel(R, rb);
  }
  const ARMS_UP = { R: [0, -2.75, -.2], L: [0, 2.75, -.2], k: 16 };
  function remDel(R, rb, dead) { if (dead && rb.v && R.here) for (let i = 0; i < 10; i++) dust(rb.pos.x, rb.pos.y + .3, rb.pos.z, .7, 1.4, rnd(-1, 1), rnd(-1, 1), 0x9a9a9a); if (rb.v) disposeVis(rb.v); rb.gone = true; R.bots.delete(rb.slot); }
  function remTick(dt, cam) {
    const t = now();
    for (const [id, R] of REM) {
      if (t - R.seen > 5 || !(G.MP && G.MP.on && G.MP.players[id])) { for (const rb of R.bots.values()) remDel(R, rb); REM.delete(id); continue; }
      for (const rb of R.bots.values()) {
        if (R.part && t - rb.lt > 20) { remDel(R, rb); continue; }   // uzun süre haber gelmeyen bot
        if (!R.here) { if (rb.v && rb.v.holder) rigOff(rb.v); continue; }
        if (!rb.v) { rb.v = makeVis(R.c); rb.pos.copy(rb.tp); } if (rb.c !== R.c) { rb.c = R.c; setColor(rb.v, R.c); R.col = new T.Color(R.c); }
        // dilimli güncellemede: son hıza göre ileriyi tahmin et
        const age = Math.min(t - rb.lt, R.part ? 1.6 : .3), gx = rb.tp.x + rb.tv.x * age, gz = rb.tp.z + rb.tv.z * age;
        const k = Math.min(1, dt * 8), ox = rb.pos.x, oz = rb.pos.z; if (Math.hypot(rb.pos.x - gx, rb.pos.z - gz) > 25) rb.pos.set(gx, rb.tp.y, gz); else { rb.pos.x += (gx - rb.pos.x) * k; rb.pos.y += (rb.tp.y - rb.pos.y) * k; rb.pos.z += (gz - rb.pos.z) * k; } rb.sp = rb.sp * .8 + Math.hypot(rb.pos.x - ox, rb.pos.z - oz) / Math.max(dt, 1e-3) * .2; rb.face += wrap(rb.tf - rb.face) * k;
        if (rb.st === 3 && !rb.v.pu && now() - rb.v.puT > .3 && Math.random() < dt * 4) { punchV(rb.v, Math.random() < .5 ? 1 : -1);
          if (itemKind(rb.item) === 'gun' && Math.hypot(rb.pos.x - cam.x, rb.pos.z - cam.z) < 60) { const fx = Math.sin(rb.face), fz = Math.cos(rb.face), h = 1.3 * rb.sc; tracer(V3(rb.pos.x + fx * .5, rb.pos.y + h, rb.pos.z + fz * .5), V3(rb.pos.x + fx * 22, rb.pos.y + h, rb.pos.z + fz * 22), 0xffe08a); } }   // 🔫 arkadaşın botu ateş ediyor
        const s = rb.st;
        const ds = rb.v.ds; ds.pos = rb.pos; ds.face = rb.face; ds.sp = rb.sp; ds.air = s === 5; ds.vy = 0; ds.fly = s === 5; ds.slide = s === 6; ds.down = s === 4; ds.crouch = s === 7; ds.gsit = s === 9; ds.arms = s === 8 ? ARMS_UP : null; ds.sc = rb.sc; ds.shield = false; ds.shT = s === 12 ? .3 : 0; ds.shOn = false; ds.color = R.c;   // 🛡️ kalkan parlaması da görünür
        ds.color = R.c; ds.col = R.col || (R.col = new T.Color(R.c)); ds.itc = rb.item ? itemColor(rb.item) : null; ds.slamT = s === 11 ? .4 : null; ds.dCam = Math.hypot(rb.pos.x - cam.x, rb.pos.z - cam.z);
        drawBot(rb.v, dt, ds, X);
        if (rb.v.rig) setHeld(rb.v, rb.item, rb.hand);
      }
    }
  }
  function onMsg(m, f) {
    if (m.k === 'say') { const R = REM.get(f); if (!R) return; const txt = say(m.w || 'ok'); for (const s of m.s || []) { const rb = R.bots.get(s); if (rb && rb.v) bubble(rb.v, txt); } }
    else if (m.k === 'bs') { if (STR.some(s => s.sid === m.sid) || (m.a && m.a !== G.curKey)) return; const S = structMake(m.ty, m.x, m.z, m.r | 0, f, m.sid, m.y); if (S) S.key = m.a || G.curKey; }
    else if (m.k === 'bp') { const S = STR.find(s => s.sid === m.sid); if (S) structPlace(S, m.n | 0); }
    else if (m.k === 'hp') {   // 💥 arkadaşın botları bana vurdu (PvP kapalı olsa da)
      let me = null; try { me = G.MP.me.id; } catch (e) {} if (!me || m.to !== me || G.dead) return;
      AGG.set('pl:' + f, now() + 15); try { G.damagePlayer(clamp(+m.d || 0, 0, 250), V3(+m.x || 0, 0, +m.z || 0)); } catch (e) {}
      if (now() - (X.hpN || 0) > 2) { X.hpN = now(); let nm = '?'; try { nm = G.mpName ? G.mpName(f) : (G.MP.players[f] || {}).name || '?'; } catch (e) {} msg('🤖 ' + tt(nm + ' adlı oyuncunun botları sana saldırıyor!', nm + "'s bots are attacking you!"), 2); }
    }
    else if (m.k === 'rv') {   // ❤️‍🩹 arkadaşın botları beni diriltti
      let me = null; try { me = G.MP.me.id; } catch (e) {} if (me && m.to === me && G.dead) reviveMe(); }
    else if (m.k === 'bt') { let here = false; try { here = m.a === G.curKey && !!plPos(f); } catch (e) {} botsIn({ id: f }, m, here); }   // 🤖 arkadaşın botları
    else if (m.k === 'bS') {   // 🏗️ arkadaşın yapıları (sonradan gelen de görsün, kaçan mesaj da tamamlansın)
      if (m.a !== G.curKey || !Array.isArray(m.L)) return; const have = new Set();
      for (const q of m.L) { const [sid, ty, x, y, z, r, n] = q; have.add(sid); let S = STR.find(o => o.sid === sid); if (!S) { S = structMake(ty, x, z, r | 0, f, sid, y); if (!S) continue; S.key = m.a; structPlace(S, n | 0, true); } else if ((n | 0) > S.placed) structPlace(S, n | 0); }
      for (const S of STR.slice()) if (S.owner === f && S.key === m.a && !have.has(S.sid)) structRemove(S);
    }
    else if (m.k === 'bx') { for (const S of STR.slice()) if (S.owner === f && (!m.sid || S.sid === m.sid)) structRemove(S); }
    else if (m.k === 'bk') { const R = REM.get(f); if (!R) return; for (const s of m.s || []) { const rb = R.bots.get(s); if (rb) remDel(R, rb, !!m.d); } }   // 💀 arkadaşın botu öldü / kaldırıldı
    else if (m.k === 'bh') {   // 💥 arkadaş (ya da botları) benim botlarıma vurdu
      let me = null; try { me = G.MP.me.id; } catch (e) {} if (!me || m.to !== me || !Array.isArray(m.h)) return; let n = 0;
      for (let i = 0; i + 3 < m.h.length; i += 4) { const b = BYSLOT.get(m.h[i]); if (!b || b.down || b.dead || now() < b.born) continue; const d = clamp(+m.h[i + 1] || 0, 0, 120); hurt1(b, d, .5); n++; if (!b.down) { b.vel.x += (m.h[i + 2] || 0) / 100 * 3; b.vel.z += (m.h[i + 3] || 0) / 100 * 3; } }
      if (n) AGG.set('pl:' + f, now() + 15);   // savunan botlar ona ve botlarına karşılık verir
    }
  }
  window.__bots = {
    BOTS, STR, REM, CFG, MAX, TUR, turan: (spec, list) => turanStart(spec, list || BOTS.slice()), turanSpec, addBots, removeBots, order, structMake, structPlace, remTargets: () => pvpOn() ? remTargets() : [], kill: L => killBots(L), down: b => downBot(b), dbg: () => ({ hq: !!X.hq, box: IMP.d, itm: IMP.ni, FR, ui: UI.open, place: PLACE.on, view: UI.view, col: UI.col, hq: X.hqN || 0, rigs: BOTS.filter(b => b.v && b.v.rig).length, pool: POOL.length, imp: IMP.n }), ui: () => false, admHTML: () => window.__botsAdmHTML ? window.__botsAdmHTML() : '',
    msg: onMsg, hurtBot: hurt1, crowdNet, crowd: CR, total,
    hitBy: f => { AGG.set('pl:' + f, now() + 15); },
    hurt: () => { const p = P(); for (const t of enemies()) if (Math.hypot(t.p.x - p.x, t.p.z - p.z) - (t.r || 0) < 8) AGG.set(t.id, now() + 15); },
    holdRev: () => { if (!G.dead) { holdRev.t0 = 0; return false; } if (!holdRev.t0) holdRev.t0 = now(); const t = now() - holdRev.t0, p = P(); if (t > 14) return false; if (BOTS.some(b => !b.down && b.rv && b.rv.k === 'me')) return true; return t < 2.5 && BOTS.some(b => !b.down && !/attack|crush|build/.test(b.cmd.k) && Math.hypot(b.pos.x - p.x, b.pos.z - p.z) < 70); },
  };
  const holdRev = { t0: 0 };

  /* ---------- 🖥️ arayüz: admin panelinde diğerleri gibi bir bölüm (🤖 Botlar ▸) — bütün tuşlar burada ---------- */
  const css = document.createElement('style'); css.textContent = `
#admBotsW .bx{overflow:hidden;min-height:0}
#admBots{padding:2px 1px 4px}
#admBots .bt{font:700 11px system-ui,sans-serif;opacity:.75;margin:10px 2px 6px;letter-spacing:.2px}
#admBots .bt:first-child{margin-top:2px}
#admBots .bg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#admBots .bg.b5{grid-template-columns:repeat(5,1fr)}#admBots .bg.b3{grid-template-columns:repeat(3,1fr)}#admBots .bg.b4{grid-template-columns:repeat(4,1fr)}#admBots .bg.b2{grid-template-columns:repeat(2,1fr)}
#admBots button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:7px 3px;min-height:52px;border-radius:12px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.05);color:#e8eeff;font:600 11px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;text-align:center;line-height:1.15}
#admBots button i{font-style:normal;font-size:19px}#admBots button small{font-weight:500;opacity:.7;font-size:9.5px}
#admBots button:active{transform:scale(.95)}
#admBots button.on{background:linear-gradient(135deg,#3a7bff,#7a4dff);border-color:#9fb8ff;color:#fff}
#admBots button.red{background:rgba(220,50,50,.28);border-color:rgba(255,120,120,.5)}
#admBots button.go{background:linear-gradient(135deg,#2a9d62,#1b7a4a);border-color:#6fe0a5;color:#fff}
#admBots button.dis{opacity:.4}
#admBots button.sm{min-height:38px;padding:5px 2px}
#admBots .bg.b10{grid-template-columns:repeat(10,1fr);gap:5px}#admBots .sw{min-height:0!important;aspect-ratio:1/1;border-radius:50%!important;padding:0!important;border:2px solid rgba(255,255,255,.25)!important}
#admBots .sw.on{border-color:#fff!important;box-shadow:0 0 0 2px #7cf7ff}
#admBots .bl{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;max-height:172px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:1px}
#admBots .bl button{min-height:44px;padding:4px 1px;font-size:11px}#admBots .bl button i{font-size:10px}
#admBots .bl button.on{background:rgba(124,247,255,.28);border-color:#7cf7ff;color:#fff}
#admBots .it{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;max-height:300px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:1px}
#admBots .it button{min-height:58px}#admBots .it button i{font-size:21px}
#admBots .note{font-size:10.5px;opacity:.62;margin:6px 2px 0;line-height:1.35}
#admBots .hd{display:flex;align-items:center;gap:8px;margin:2px 0 8px}#admBots .hd b{flex:1;font-size:12.5px}
#admBots .hd button{flex-direction:row;min-height:34px;padding:6px 12px;font-size:12px}
#admBots .row{display:flex;gap:6px;align-items:center}
#admBots input[type=text]{flex:1;min-width:0;box-sizing:border-box;padding:9px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;font:13px system-ui,sans-serif;outline:none}
#admBots input[type=color]{width:100%;height:34px;border:0;border-radius:50%;background:none;padding:0}
#admin .ac.bots .bc{font-weight:600;opacity:.7;font-size:11px;margin-left:4px}
#botPlace{position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:100050;display:none;gap:8px}
#botPlace.on{display:flex}#botPlace button{border:0;border-radius:18px;padding:13px 16px;font:700 15px system-ui;color:#fff;background:rgba(18,22,30,.92);box-shadow:0 6px 20px rgba(0,0,0,.4);cursor:pointer;touch-action:manipulation}#botPlace .ok{background:#2e7d32}
#botCross{position:fixed;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #7cffb0;border-radius:50%;z-index:100049;display:none;pointer-events:none}#botCross.on{display:block}`;
  document.head.appendChild(css);
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UI = { open: false, view: 'main', col: true, hand: null };
  const admOn = () => { const a = $('admin'); return !!(a && a.classList.contains('on')); };
  const B_ = (attrs, ic, label, sub, cls = '') => `<button ${attrs}${cls ? ` class="${cls}"` : ''}><i>${ic}</i>${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
  const ST_IC = { follow: '👣', stay: '✋', attack: '⚔️', crush: '🦶', defend: '🛡️', protect: '🫡', line: '📏', queue: '🐍', build: '🏗️', revive: '❤️‍🩹', guard: '🗼', patrol: '🔄', dance: '💃', wave: '👋', cheer: '🎉', sit: '🪑', train: '🏋️', explore: '🧭', custom: '📝' };
  const SW = ['#1e88e5', '#e53935', '#43a047', '#fdd835', '#8e24aa', '#fb8c00', '#00acc1', '#212121', '#f5f5f5', '#ec407a'];
  const ABL = [['slide', '🛝', 'Kayma', 'Slide'], ['shield', '🛡️', 'Kalkan', 'Shield'], ['jump', '🦘', 'Zıplama', 'Jump'], ['fly', '🕊️', 'Uçma', 'Fly'], ['giant', '🦖', 'Dev', 'Giant']];
  const CMDS = [['attack', '⚔️', 'Saldır', 'Attack', 'kime?', 'whom?'], ['defend', '🛡️', 'Savun', 'Defend', 'kimi?', 'whom?'], ['protect', '🫡', 'Beni koru', 'Protect me', 'saldırana', 'attackers'], ['follow', '👣', 'Takip et', 'Follow', '', ''], ['stay', '✋', 'Bekle', 'Stay', '', ''], ['item', '🎒', 'Eşya al', 'Take item', 'tüm eşyalar', 'all items'], ['line', '📏', 'Sıraya gir', 'Line up', 'büyük sıra', 'big grid'], ['queue', '🐍', 'Kuyruk', 'Queue', '4\'lü', 'rows of 4'], ['build', '🏗️', 'İnşaat', 'Build', 'ev·kale·sur·kule', 'house·castle…'], ['revive', '❤️‍🩹', 'Dirilt', 'Revive', '', ''], ['crush', '🦶', 'Ez', 'Crush', 'dev', 'giant'], ['turan', '🐺', 'Turan taktiği', 'Turan tactic', 'kime?', 'whom?'], ['task', '📝', 'Özel görev', 'Task', '', '']];
  const secHead = () => `🤖 ${tt('Botlar', 'Bots')}<span class="bc" id="botCnt">${fmt(total())}/${fmt(MAX)}</span>`;
  const LISTN = 300;   // listede en fazla 300 bot (2000 tuş telefonu yorar); hepsine emir için "Hepsini seç"
  function listHTML() { return BOTS.slice(0, LISTN).map(b => `<button data-b="${b.n}"${SEL.has(b.n) ? ' class="on"' : ''}>🤖${b.n}<i>${b.down ? '💤' : ST_IC[b.cmd.k] || '•'}${b.item ? esc((itemDef(b.item) || {}).icon || '') : ''}</i></button>`).join(''); }
  function viewHTML() {
    const v = UI.view; let h = '';
    if (v === 'main') {
      h += `<div class="bt">➕ ${tt('Bot ekle', 'Add bots')} · ${fmt(total())}/${fmt(MAX)}</div><div class="bg b4">${[1, 10, 100, 1000, 10000, 100000, 500000, 1000000].map(n => B_(`data-add="${n}"`, '➕', '+' + fmt(n), '', 'sm')).join('')}</div>
        <div class="bg" style="margin-top:6px">${B_('data-a="rmSel"', '🗑️', tt('Seçiliyi kaldır', 'Remove selected'), '', 'sm')}${B_('data-a="rmAll"', '💥', tt('Hepsini kaldır', 'Remove all'), '', 'sm red')}${B_('data-a="rmStr"', '🧹', tt('Yapıları kaldır', 'Remove builds'), '', 'sm')}</div>
        <div class="bt">🎨 ${tt('Renk (bütün botlar, hep öyle kalır)', 'Color (all bots, remembered)')}</div><div class="bg b10">${SW.map(c => `<button class="sw${CFG.color === c ? ' on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
        <div class="row" style="margin-top:6px"><span class="note" style="margin:0;flex:1">${tt('Başka renk:', 'Other color:')}</span><input type="color" id="botCol" value="${CFG.color}" style="width:60px"></div>
        <div class="bt">⚡ ${tt('Yetenekler (bütün botlar)', 'Abilities (all bots)')}</div><div class="bg b5">${ABL.map(([k, ic, tr, en]) => B_(`data-ab="${k}"`, ic, tt(tr, en), '', CFG.ab[k] ? 'on' : '')).join('')}</div>
        <div class="bt">📋 ${tt('Botlar — dokun, seç', 'Bots — tap to select')} · <span id="botSelN"></span></div>
        <div class="bg b2" style="margin-bottom:6px">${B_('data-a="selAll"', '☑️', tt('Hepsini seç', 'Select all'), '', 'sm')}${B_('data-a="selNone"', '⬜', tt('Seçimi kaldır', 'Clear'), '', 'sm')}</div>
        <div class="bl">${listHTML() || `<div class="note" style="grid-column:1/-1">${tt('Henüz bot yok — yukarıdan ekle.', 'No bots yet — add some above.')}</div>`}</div><div class="note" id="botMore">${listMore()}</div>
        <div class="bt">🎖️ ${tt('Emirler', 'Orders')}</div><div class="bg">${CMDS.map(([k, ic, tr, en, s1, s2]) => B_(`data-cmd="${k}"`, ic, tt(tr, en), tt(s1, s2))).join('')}</div>
        <div class="note">${tt('Her emirde "Başım üstüne abi!" derler. En fazla ' + fmt(MAX) + ' bot: yakındaki binlercesi tam akıllı, gerisi yedek ordu (ölenlerin yerini doldurur). Yaralanan bot ' + DIE_T + ' sn içinde diriltilmezse ölür ve sayı azalır. Kendiliğinden düşmanlara vururlar; arkadaşlarına ve onların botlarına yalnızca "Saldır → arkadaşın adı" deyince. Ölen arkadaşlarını da diriltirler. Okulda kavga, silah, dev yok.', 'They answer "Yes sir, bro!". Up to ' + fmt(MAX) + ' bots: thousands nearby are fully smart, the rest are a reserve army that refills them. A wounded bot dies unless revived within ' + DIE_T + ' s, and the count drops. They hit enemies; friends and their bots only via "Attack → friend". No fighting at school.')}</div>`;
      return h;
    }
    const back = t => `<div class="hd"><button data-a="back">← ${tt('Geri', 'Back')}</button><b>${t}</b></div>`;
    if (v === 'turan') {
      const pl = mpOthers(), F = enemies();
      h += back('🐺 ' + tt('Turan taktiği — kime?', 'Turan tactic — on whom?')) + '<div class="bg b2">' + B_('data-tu="foes"', '👾', tt('En yakın düşman', 'Nearest enemy'), F.length + ' ' + tt('düşman burada', 'enemies here')) + B_('data-tu="big"', '👑', tt('En büyük düşman', 'Biggest enemy'), tt('dev / boss', 'giant / boss'));
      for (const o of pl) { const R = REM.get(o.id), nb = R && R.here ? R.bots.size : 0; h += B_(`data-tu="pl:${esc(o.id)}"`, '🧑', esc(o.name), o.here ? (nb ? tt('kendisi + ' + nb + ' botu', 'them + ' + nb + ' bots') : tt('oyuncu', 'player')) : tt('başka yerde', 'elsewhere'), o.here ? '' : 'dis'); }
      h += `</div><div class="bt">✍️ ${tt('Ya da kime olduğunu yaz', 'Or type who')}</div><div class="row"><input type="text" id="botTu" maxlength="40" enterkeyhint="go" placeholder="${tt('ör. Ali · en büyük · en yakın', 'e.g. Ali · biggest · nearest')}"><button data-a="tuGo">🐺 ${tt('Başla', 'Go')}</button></div>
        <div class="note">${tt('1) 🌙 Hilal düzeni: botlar hedefin önünde yay olur. 2) 😏 Sahte çekilme: merkez saldırır gibi yapıp kaçar, sağ ve sol kanat geniş dolanıp arkasına geçer. 3) 🐺 Kurt kapanı: çember her yönden daralır. 4) ⚔️ Hücum! Hedef düşünce "Kapan kapandı abi!" derler.', '1) 🌙 Crescent in front of the target. 2) 😏 Feigned retreat: the center fakes an attack and flees while both wings swing around behind. 3) 🐺 Wolf trap: the ring closes from every side. 4) ⚔️ Charge!')}</div>`;
    } else if (v === 'attack' || v === 'defend') {
      const pl = mpOthers(), atk = v === 'attack';
      h += back(atk ? '⚔️ ' + tt('Kime saldırsınlar?', 'Attack whom?') : '🛡️ ' + tt('Kimi savunsunlar?', 'Defend whom?')) + '<div class="bg b2">';
      if (atk) { h += B_('data-to="foes"', '👾', tt('Tüm düşmanlar', 'All enemies'), enemies().length + ' ' + tt('burada', 'here')); for (const o of pl) { const R = REM.get(o.id), nb = R && R.here ? R.bots.size : 0; h += B_(`data-to="pl:${esc(o.id)}"`, '🧑', esc(o.name), o.here ? (nb ? tt('kendisi + ' + nb + ' botu', 'them + ' + nb + ' bots') : tt('oyuncu', 'player')) : tt('başka yerde', 'elsewhere'), o.here ? '' : 'dis'); } }
      else { h += B_('data-who="me"', '🙋', tt('Beni', 'Me')) + B_('data-who="all"', '🤝', tt('Tüm müttefikler', 'All allies'), tt('ben + oyuncular', 'me + players')); for (const o of pl) h += B_(`data-who="pl:${esc(o.id)}"`, '🧑', esc(o.name), o.here ? tt('müttefik', 'ally') : tt('başka yerde', 'elsewhere')); }
      h += `</div>${!G.MP || !G.MP.on ? `<div class="note">${tt('Çok oyunculuya girince oyuncular da burada çıkar.', 'Players show up here in multiplayer.')}</div>` : atk ? `<div class="note">${tt('Arkadaşını seçersen botlar ona ve onun botlarına saldırır; botları ölebilir. Arkadaşın da hasar alır.', 'Pick a friend: bots attack them and their bots; their bots can die and the friend takes damage too.')}</div>` : ''}`;
    } else if (v === 'item') {
      const hand = UI.hand || CFG.hand;
      h += back('🎒 ' + tt('Hangi eşyayı alsınlar?', 'Which item?')) + `<div class="bg">${[['R', '🫱', tt('Sağ el', 'Right')], ['L', '🫲', tt('Sol el', 'Left')], ['2', '🙌', tt('İki el', 'Both')]].map(([k, ic, t]) => B_(`data-hand="${k}"`, ic, t, '', 'sm' + (hand === k ? ' on' : ''))).join('')}</div>
        <div class="it" style="margin-top:6px">${(G.ITEMS || []).filter(o => o.id).map(o => B_(`data-item="${esc(o.id)}"`, esc(o.icon || '❓'), esc(EN() && o.en ? o.en : o.name || o.id))).join('')}</div>
        <div class="note">${tt('Silahları düşmana kullanırlar, diğer eşyalarla oynarlar. Okulda silah kullanmazlar.', 'Weapons go to enemies; other items they play with. No weapons at school.')}</div>`;
    } else if (v === 'build') {
      h += back('🏗️ ' + tt('Ne yapsınlar?', 'What to build?')) + `<div class="bg b2">${Object.entries(SDEF).map(([k, D]) => B_(`data-bt="${k}"`, D.ic, tt(D.tr, D.en), D.mk().length + ' ' + tt('tahta', 'boards'))).join('')}</div>
        <div class="note">${tt('Battle Royale tahtalarıyla yaparlar. Seçince panel kapanır: ekranın ortasındaki yeşil çerçeveyi istediğin yere getir, ✅ Buraya yap. ↻ ile döndür.', 'Made of Battle Royale boards. The panel closes: aim the green frame, tap ✅ Build here, ↻ to rotate.')}</div>`;
    } else if (v === 'task') {
      const TK = [['guard', '🗼', 'Nöbet tut', 'Guard'], ['patrol', '🔄', 'Devriye', 'Patrol'], ['dance', '💃', 'Dans et', 'Dance'], ['wave', '👋', 'Selam ver', 'Wave'], ['cheer', '🎉', 'Kutlama', 'Cheer'], ['sit', '🪑', 'Otur', 'Sit'], ['train', '🏋️', 'Antrenman', 'Train'], ['explore', '🧭', 'Keşfet', 'Explore']];
      h += back('📝 ' + tt('Özel görev', 'Special task')) + `<div class="bg">${TK.map(([k, ic, tr, en]) => B_(`data-task="${k}"`, ic, tt(tr, en))).join('')}</div>
        <div class="bt">✍️ ${tt('Ya da kendin yaz', 'Or type one')}</div><div class="row"><input type="text" id="botTask" maxlength="60" enterkeyhint="send" placeholder="${tt('ör. dans edin, kaleyi yapın', 'e.g. dance, build a castle')}"><button data-a="taskGo" class="go" style="min-height:38px;flex-direction:row;padding:6px 12px">${tt('Ver', 'Give')}</button></div>`;
    }
    return h;
  }
  // admin panelinin içine (en üste) bölüm
  window.__botsAdmHTML = () => `<div class="ac bots${UI.col ? ' col' : ''}" data-botsec="1">${secHead()}</div><div class="agw${UI.col ? ' col' : ''}" id="admBotsW"><div class="bx"><div id="admBots">${viewHTML()}</div></div></div>`;
  function render(scroll) { const el = $('admBots'); if (el) { el.innerHTML = viewHTML(); listRefresh(); if (scroll) try { const h = document.querySelector('[data-botsec]'); (h || el).scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} } }
  function panelRefresh() { const c = $('botCnt'); if (c) c.textContent = fmt(total()) + '/' + fmt(MAX); if (UI.view === 'main' && !UI.col) render(); }
  function panelShow(on) { try { G.admToggle(on); } catch (e) {} if (on) { UI.col = false; UI.view = 'main'; const sec = document.querySelector('[data-botsec]'), W = $('admBotsW'); if (sec) sec.classList.remove('col'); if (W) W.classList.remove('col'); mount(); render(); } }
  function listMore() { const dn = BOTS.filter(b => b.down).length; return (BOTS.length > LISTN ? tt('Listede ilk ' + LISTN + ' bot var · ' + (BOTS.length - LISTN) + ' bot daha · hepsine emir için "Hepsini seç" ya da hiç seçme. ', 'First ' + LISTN + ' bots listed · ' + (BOTS.length - LISTN) + ' more · select none or all to order everyone. ') : '') + (dn ? '💤 ' + tt(dn + ' yaralı bot — ' + DIE_T + ' sn içinde diriltilmezse ölür.', dn + ' wounded — they die unless revived within ' + DIE_T + ' s.') : ''); }
  function listRefresh() {
    const mo = $('botMore'); if (mo) { const t = listMore(); if (mo.textContent !== t) mo.textContent = t; }
    const L = document.querySelector('#admBots .bl'), N = Math.min(BOTS.length, LISTN); if (L && UI.view === 'main') { if (L.children.length === N && N) BOTS.slice(0, N).forEach((b, i) => { const c = L.children[i], t = `${b.down ? '💤' : ST_IC[b.cmd.k] || '•'}${b.item ? (itemDef(b.item) || {}).icon || '' : ''}`, ii = c.querySelector('i'); if (ii && ii.textContent !== t) ii.textContent = t; c.classList.toggle('on', SEL.has(b.n)); }); else L.innerHTML = listHTML() || `<div class="note" style="grid-column:1/-1">${tt('Henüz bot yok — yukarıdan ekle.', 'No bots yet — add some above.')}</div>`; }
    const s = $('botSelN'); if (s) s.textContent = SEL.size ? SEL.size + ' ' + tt('seçili', 'selected') : tt('seçili yok → emirler hepsine', 'none → orders go to all');
    const c = $('botCnt'); if (c) c.textContent = fmt(total()) + '/' + fmt(MAX);
  }
  function mount() {   // admin yeniden çizilince bölüm kaybolursa geri koy
    const body = $('admBody'); if (!body) return; let sec = body.querySelector('[data-botsec]');
    if (!sec) { const host = $('cheatBox') || body.firstChild; const w = document.createElement('div'); w.innerHTML = window.__botsAdmHTML(); const nodes = [...w.childNodes]; for (const n of nodes) body.insertBefore(n, host || null); sec = body.querySelector('[data-botsec]'); }
    else return listRefresh(); sec.classList.toggle('col', UI.col); const W = $('admBotsW'); if (W) W.classList.toggle('col', UI.col); if (!UI.col) render();
  }
  setInterval(() => { if (admOn()) { mount(); const q = (($('admQ') || {}).value || '').trim().toLocaleLowerCase('tr'), sec = document.querySelector('[data-botsec]'), hit = !q || /bot|robot|asker|ordu|emir|army/.test(q) || 'botlar'.includes(q); if (sec) { sec.classList.toggle('hid', !hit); const W = $('admBotsW'); if (W) W.classList.toggle('hid', !hit); } } }, 700);
  document.body.insertAdjacentHTML('beforeend', `<div id="botPlace"><button class="ok" data-pl="ok">✅ ${tt('Buraya yap', 'Build here')}</button><button data-pl="rot">↻ ${tt('Döndür', 'Rotate')}</button><button data-pl="no">✕</button></div><div id="botCross"></div>`);
  const PB = $('botPlace'); for (const ev of ['pointerdown', 'touchstart', 'mousedown']) PB.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  PB.addEventListener('click', e => { const b = e.target.closest('[data-pl]'); if (!b) return; e.stopPropagation(); snd('ui'); if (b.dataset.pl === 'ok') placeDone(true); else if (b.dataset.pl === 'rot') PLACE.rot = (PLACE.rot + 1) & 3; else placeDone(false); });
  addEventListener('keydown', e => { if (!PLACE.on) return; if (e.code === 'Enter') { placeDone(true); e.preventDefault(); } else if (e.code === 'KeyR') PLACE.rot = (PLACE.rot + 1) & 3; else if (e.code === 'Escape') placeDone(false); }, true);
  function placeUI(on) { PB.classList.toggle('on', on); $('botCross').classList.toggle('on', on); if (on) { try { G.admToggle(false); } catch (e) {} } }
  function setCfgColor(c) { CFG.color = c; saveCfg(); for (const b of BOTS) if (b.v) setColor(b.v, c); syncMeta(true); for (const s of document.querySelectorAll('#admBots .sw')) s.classList.toggle('on', s.dataset.c === c); }
  function taskText(s) {   // 📝 yazılan görevi anla (anahtar kelimeler)
    const t = (s || '').toLocaleLowerCase('tr'); if (!t.trim()) return; const has = (...w) => w.some(x => t.includes(x));
    let c = { k: 'custom', txt: s };
    if (has('turan', 'kurt kapanı', 'hilal', 'kuşat', 'sahte çekil')) { turanStart(t.replace(/turan|taktiği|taktik|kurt kapanı|hilal|kuşat\w*|sahte çekil\w*|yap\w*|uygula\w*/g, ' ')); UI.view = 'main'; render(true); return; }
    if (has('saldır', 'attack', 'vur', 'döv')) c = { k: 'attack', to: 'foes' }; else if (has('ezin', 'ez ', 'crush', 'stomp') || t.trim() === 'ez') c = { k: 'crush' }; else if (has('koru', 'protect', 'savun', 'defend')) c = { k: has('beni', 'me') ? 'protect' : 'guard' };
    else if (has('nöbet', 'guard')) c = { k: 'guard' }; else if (has('devriye', 'patrol')) c = { k: 'patrol' }; else if (has('dans', 'dance', 'oyna')) c = { k: 'dance' }; else if (has('selam', 'wave', 'merhaba')) c = { k: 'wave' }; else if (has('kutla', 'cheer', 'sevin')) c = { k: 'cheer' };
    else if (has('otur', 'sit')) c = { k: 'sit' }; else if (has('antrenman', 'train', 'spor')) c = { k: 'train' }; else if (has('keşfet', 'gez', 'explore', 'dolaş')) c = { k: 'explore' }; else if (has('sıra', 'line')) c = { k: 'line' }; else if (has('kuyruk', 'queue', 'peşimden')) c = { k: 'queue' };
    else if (has('takip', 'follow', 'gel')) c = { k: 'follow' }; else if (has('bekle', 'dur', 'stay', 'wait')) c = { k: 'stay' }; else if (has('dirilt', 'revive', 'iyileştir')) c = { k: 'revive' };
    else if (has('kale', 'castle')) { UI.view = 'main'; placeStart('castle'); return; } else if (has('kule', 'tower')) { UI.view = 'main'; placeStart('tower'); return; } else if (has('sur', 'duvar', 'wall')) { UI.view = 'main'; placeStart('wall'); return; } else if (has('ev ', 'house', 'ev yap', 'evi', 'ev')) { UI.view = 'main'; placeStart('house'); return; }
    order(c); if (c.k === 'custom') for (const b of selected()) if (b.v) bubble(b.v, '📝 ' + s, 4); UI.view = 'main'; render(true);
  }
  // tıklamalar (admin gövdesi kalıcı: içerik yenilense de çalışır)
  const ABODY = $('admBody');
  ABODY.addEventListener('click', e => {
    const q = s => e.target.closest(s), root = q('#admBots'); if (q('[data-botsec]')) { UI.col = !UI.col; if (!UI.col) render(); return; }   // başlık: admin kendisi açar / kapatır
    if (!root) return; const btn = q('button'); if (!btn) return; e.stopPropagation(); snd('ui');
    const d = btn.dataset;
    if (d.add) { addBots(+d.add); return; }
    if (d.a) { const k = d.a;
      if (k === 'back') { UI.view = 'main'; render(true); }
      else if (k === 'rmSel') { const L = BOTS.filter(b => SEL.has(b.n)); if (L.length) removeBots(L); else msg('🤖 ' + tt('Önce listeden bot seç', 'Select bots in the list first'), 2); }
      else if (k === 'rmAll') { if (CR.n) { CR.n = 0; CR.sendT = 0; } if (BOTS.length) removeBots(BOTS.slice()); } else if (k === 'rmStr') { for (const S of STR.slice()) if (S.owner === 'me') structRemove(S); netSend({ k: 'bx' }); msg('🧹 ' + tt('Yapılar kaldırıldı', 'Buildings removed'), 1.4); }
      else if (k === 'selAll') { for (const b of BOTS) SEL.add(b.n); listRefresh(); } else if (k === 'selNone') { SEL.clear(); listRefresh(); } else if (k === 'tuGo') { const v = ($('botTu') || {}).value || ''; turanStart(v); UI.view = 'main'; render(true); } else if (k === 'taskGo') taskText(($('botTask') || {}).value);
      return; }
    if (d.b) { const n = +d.b; if (SEL.has(n)) SEL.delete(n); else SEL.add(n); btn.classList.toggle('on', SEL.has(n)); listRefresh(); return; }
    if (d.ab) { const k = d.ab; CFG.ab[k] = !CFG.ab[k]; saveCfg(); btn.classList.toggle('on', CFG.ab[k]); syncMeta(true); if (k === 'giant' && CFG.ab.giant && noFight()) msg('🏫 ' + tt('Okulda dev olunmaz', 'No giants at school'), 2); return; }
    if (d.c) { setCfgColor(d.c); return; }
    if (d.cmd) { const k = d.cmd; if (['attack', 'defend', 'item', 'build', 'task', 'turan'].includes(k)) { UI.view = k; render(true); return; } order({ k }); if (k === 'crush' && !giantOK()) msg('🦖 ' + tt('Önce ⚡ Yetenekler\'den 🦖 Dev\'i aç', 'Turn on 🦖 Giant in ⚡ Abilities first'), 2.4); return; }
    if (d.tu) { if (btn.classList.contains('dis')) { msg('🐺 ' + tt('Bu oyuncu başka yerde — aynı bölgeye gidin', 'That player is elsewhere — go to the same area'), 2.6); return; } turanStart(d.tu); UI.view = 'main'; render(true); return; }
    if (d.to) { if (btn.classList.contains('dis')) { msg('⚔️ ' + tt('Bu oyuncu başka yerde — aynı bölgeye gidin', 'That player is elsewhere — go to the same area'), 2.6); return; } order({ k: 'attack', to: d.to }); UI.view = 'main'; render(true); return; }
    if (d.who) { order({ k: 'defend', who: d.who }); UI.view = 'main'; render(true); return; }
    if (d.hand) { UI.hand = d.hand; for (const x of document.querySelectorAll('#admBots [data-hand]')) x.classList.toggle('on', x === btn); return; }
    if (d.item) { giveItem(d.item, UI.hand || CFG.hand); UI.view = 'main'; render(true); return; }
    if (d.bt) { UI.view = 'main'; placeStart(d.bt); return; }
    if (d.task) { order({ k: d.task }); UI.view = 'main'; render(true); return; }
  });
  ABODY.addEventListener('input', e => { if (e.target.id === 'botCol') setCfgColor(e.target.value); });
  ABODY.addEventListener('keydown', e => { if (e.target.id === 'botTu') { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); turanStart(e.target.value); UI.view = 'main'; render(true); } return; } if (e.target.id === 'botTask') { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); taskText(e.target.value); } } });
  // her karede: etiketler / liste yalnızca bölüm açıkken
  setInterval(() => { UI.open = admOn() && !UI.col; }, 250);
  try { if (G.admRender) G.admRender(); } catch (e) {} mount();
  // ⚙️ Ayarlar → 🖼️ Grafik: "Tüm botlar eşit" tuşları
  function hqUI() {
    const sg = $('sGfx'), row = sg && sg.closest('.setRow'); if (!row) return false; if ($('sBotQ')) return true;
    row.insertAdjacentHTML('afterend', `<div class="setRow"><span>🤖 ${tt('Botlar', 'Bots')}</span></div><div class="btns" id="sBotQ"><button class="btn" data-bq="auto">⚙️ ${tt('Otomatik', 'Auto')}</button><button class="btn" data-bq="on">⭐ ${tt('Hepsi eşit', 'All equal')}</button><button class="btn" data-bq="off">⚡ ${tt('Hızlı', 'Fast')}</button></div><div class="hint" id="sBotQH"></div>`);
    $('sBotQ').addEventListener('click', e => { const b = e.target.closest('[data-bq]'); if (!b) return; CFG.hq = b.dataset.bq; saveCfg(); hqRefresh(); msg('🤖 ' + (CFG.hq === 'on' ? tt('Tüm botlar eşit: açık', 'All bots equal: on') : CFG.hq === 'off' ? tt('Botlar: hızlı', 'Bots: fast') : tt('Botlar: otomatik', 'Bots: auto')), 1.6); });
    hqRefresh(); return true;
  }
  function hqRefresh() { const w = $('sBotQ'); if (!w) return; w.querySelectorAll('[data-bq]').forEach(b => b.classList.toggle('on', b.dataset.bq === (CFG.hq || 'auto')));
    const h = $('sBotQH'); if (h) h.textContent = tt('⭐ Hepsi eşit: uzaktaki botlar da aynı çöp adam (adım, yumruk, oturma, çömelme, eldeki eşya, gölge) ve hepsi her karede düşünüp yürür; en yakın 60 bot (telefonda 30) tam çizilir. ⚙️ Otomatik: Yüksek / Ultra / RTX grafikte açık. ⚡ Hızlı: uzaktakiler sade. Şu an: ', '⭐ All equal: far bots use the same stickman (steps, punches, sitting, crouching, held items, shadows) and all think and walk every frame; the nearest 60 (30 on phones) are fully drawn. ⚙️ Auto: on with High / Ultra / RTX. ⚡ Fast: far bots simplified. Now: ') + (X.hq ? tt('eşit', 'equal') : tt('hızlı', 'fast')) + '.'; }
  if (!hqUI()) { const it = setInterval(() => { if (hqUI()) clearInterval(it); }, 1000); }
  setInterval(hqRefresh, 2000);
  console.log('🤖 botlar.js hazır');
}
})();
