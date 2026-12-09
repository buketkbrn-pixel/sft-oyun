/* 🦴 S.F.T · Karakter stüdyosu (iskelet.js) — index.html yükler.
   Ayarlar → 🧍 Vücut ve gözler bölümüne eklenir: kemik boyları (üst kol, ön kol, uyluk, baldır, gövde, boyun, omuz / kalça genişliği),
   iskeleti göster (röntgen), duruş (kollar, dirsek, diz, eğilme, kafa), yürüyüş stilleri (havalı, robot, zıpzıp, sinsi, zombi, asker, podyum,
   kovboy, ninja, neşeli, yorgun, penguen, dede, kahraman, dansçı), adım / kol / zıplama / hız ayarları ve bekleme hareketleri.
   Hepsi tarayıcıda saklanır; kankan da aynı ayarlarla hareket eder. */
(function (G) {
'use strict';
if (!G || !G.SKEL || !G.playerRig) { console.warn('iskelet: oyun hazır değil'); return; }
const T = G.THREE, $ = id => document.getElementById(id), tt = (tr, en) => G.LANG === 'en' ? en : tr;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- ⚙️ ayarlar ---------- */
const LEN = [['ua', '💪', 'Üst kol', 'Upper arm'], ['fa', '🤚', 'Ön kol', 'Forearm'], ['th', '🦵', 'Uyluk', 'Thigh'], ['sn', '🦶', 'Baldır', 'Shin'],
  ['torso', '🫁', 'Gövde boyu', 'Torso length'], ['neck', '🦒', 'Boyun', 'Neck'], ['shW', '↔️', 'Omuz genişliği', 'Shoulder width'], ['hipW', '⬌', 'Kalça genişliği', 'Hip width']];
const POSE = [['out', 'Kolları yana aç', 'Arms out', -.3, 1.3, 0], ['elb', 'Dirsek bükme', 'Elbow bend', 0, 1.6, 0], ['knee', 'Diz bükme', 'Knee bend', 0, 1, 0],
  ['lean', 'Öne / arkaya eğil', 'Lean fwd / back', -.45, .6, 0], ['side', 'Yana yatma', 'Side lean', -.35, .35, 0], ['tilt', 'Kafa yana', 'Head tilt', -.5, .5, 0],
  ['nod', 'Kafa aşağı / yukarı', 'Head down / up', -.5, .5, 0], ['stance', 'Bacak açıklığı', 'Stance width', -.1, .5, 0], ['shrug', 'Omuz kaldırma', 'Shoulder shrug', -.6, 1, 0]];
const ANIM = [['stride', 'Adım boyu', 'Stride', .3, 1.8, 1], ['arm', 'Kol sallama', 'Arm swing', 0, 2.2, 1], ['bounce', 'Zıplayarak yürü', 'Bounce', 0, 2, 0],
  ['speed', 'Animasyon hızı', 'Animation speed', .5, 1.8, 1], ['head', 'Kafa sallama', 'Head bob', 0, 2, 0], ['sway', 'Kalça sallama', 'Hip sway', 0, 2, 0]];
const STYLES = [['normal', '🚶', 'Normal', 'Normal'], ['swag', '😎', 'Havalı', 'Swag'], ['robot', '🤖', 'Robot', 'Robot'], ['bouncy', '🐰', 'Zıpzıp', 'Bouncy'],
  ['sneaky', '🥷', 'Sinsi', 'Sneaky'], ['zombie', '🧟', 'Zombi', 'Zombie'], ['soldier', '💂', 'Asker', 'Soldier'], ['model', '💃', 'Podyum', 'Runway'],
  ['cowboy', '🤠', 'Kovboy', 'Cowboy'], ['ninja', '🌀', 'Ninja koşusu', 'Ninja run'], ['happy', '😄', 'Neşeli', 'Happy'], ['tired', '😮‍💨', 'Yorgun', 'Tired'],
  ['penguin', '🐧', 'Penguen', 'Penguin'], ['old', '👴', 'Dede', 'Grandpa'], ['hero', '🦸', 'Kahraman', 'Hero'], ['dancer', '🕺', 'Dansçı', 'Dancer']];
const IDLES = [['normal', '🧍', 'Normal', 'Normal'], ['cross', '🙅', 'Kollar bağlı', 'Arms crossed'], ['hips', '🦸', 'Eller belde', 'Hands on hips'], ['pocket', '👖', 'Eller cepte', 'Hands in pockets'],
  ['wave', '👋', 'El sallar', 'Waves'], ['tap', '🦶', 'Ayak vurur', 'Taps foot'], ['sway', '🎵', 'Sallanır', 'Sways'], ['stretch', '🙆', 'Gerinir', 'Stretches'], ['watch', '⌚', 'Saatine bakar', 'Checks watch'], ['phone', '📱', 'Telefona bakar', 'Looks at phone']];
const DEF = () => ({ len: Object.fromEntries(LEN.map(l => [l[0], 1])), pose: Object.fromEntries(POSE.map(p => [p[0], p[5]])), anim: Object.fromEntries(ANIM.map(a => [a[0], a[5]])), style: 'normal', idle: 'normal', bones: false, xray: true });
const ST = DEF();
try { const sv = JSON.parse(localStorage.getItem('sftIskelet') || 'null'); if (sv) { for (const g of ['len', 'pose', 'anim']) if (sv[g]) for (const k in ST[g]) if (typeof sv[g][k] === 'number') ST[g][k] = sv[g][k]; if (STYLES.some(s => s[0] === sv.style)) ST.style = sv.style; if (IDLES.some(s => s[0] === sv.idle)) ST.idle = sv.idle; ST.bones = !!sv.bones; ST.xray = sv.xray !== false; } } catch (e) {}
let saveT = 0; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('sftIskelet', JSON.stringify(ST)); } catch (e) {} }, 250); };
const PRESETS = [
  ['🏀', 'Basketbolcu', 'Basketball', { len: { ua: 1.2, fa: 1.15, th: 1.3, sn: 1.3, torso: 1.1, neck: 1.05 }, style: 'swag' }],
  ['🧱', 'Kısa bodur', 'Short & stocky', { len: { ua: .8, fa: .8, th: .7, sn: .7, torso: .85, neck: .7, shW: 1.4, hipW: 1.3 }, pose: { stance: .15 }, style: 'cowboy' }],
  ['🦍', 'Goril kollu', 'Gorilla arms', { len: { ua: 1.45, fa: 1.45, th: .8, sn: .8, shW: 1.5 }, pose: { lean: .3, knee: .25, out: .15 }, style: 'normal', anim: { arm: 1.6 } }],
  ['🦒', 'Zürafa boyunlu', 'Giraffe neck', { len: { neck: 2, torso: 1.05 }, style: 'happy' }],
  ['🕷️', 'Örümcek bacaklı', 'Spider legs', { len: { th: 1.7, sn: 1.7, ua: 1.3, fa: 1.3, torso: .8 }, pose: { knee: .35, stance: .3 }, style: 'sneaky' }],
  ['🤖', 'Robot', 'Robot', { len: { shW: 1.3 }, pose: { elb: .2 }, style: 'robot', idle: 'normal' }],
  ['🧟', 'Zombi', 'Zombie', { pose: { tilt: .3, lean: .15 }, style: 'zombie', idle: 'sway' }],
  ['🦸', 'Süper kahraman', 'Superhero', { len: { shW: 1.4, torso: 1.08 }, pose: { lean: -.1 }, style: 'hero', idle: 'hips' }],
  ['👴', 'Dede', 'Grandpa', { pose: { lean: .35, knee: .2 }, style: 'old', idle: 'normal' }],
  ['🥷', 'Ninja', 'Ninja', { len: { th: 1.05, sn: 1.05 }, pose: { knee: .2 }, style: 'ninja', idle: 'cross' }]];

/* ---------- 🦴 kemik boyları ---------- */
function applyLen() {
  for (const k in G.SKEL) G.SKEL[k] = clamp(ST.len[k], .4, 2);
  try { G.applyBodyShape(); } catch (e) { console.warn('iskelet boy', e); }
  clearTimeout(applyLen.t); applyLen.t = setTimeout(() => { try { G.buddyRebuild(); } catch (e) {} }, 400);
}

/* ---------- 🎞️ duruş ve stil kancası (animateStick sonrası) ---------- */
function pre(r) {
  const S = r._sk; if (!S) return;
  for (let i = S.sv.length - 1; i >= 0; i--) { const e = S.sv[i]; e[0].rotation[e[1]] = e[2]; }
  for (let i = S.sp.length - 1; i >= 0; i--) { const e = S.sp[i]; e[0].position[e[1]] = e[2]; }
  S.sv.length = 0; S.sp.length = 0;
}
function post(r, dt, o) {
  const S = r._sk || (r._sk = { sv: [], sp: [], t: 0, mv: 0, wv: 0 });
  if (!r.hips || !r.armL) return; S.t += dt;
  const rot = (ob, ax, v) => { S.sv.push([ob, ax, ob.rotation[ax]]); ob.rotation[ax] = v; };
  const add = (ob, ax, d) => { if (d) rot(ob, ax, ob.rotation[ax] + d); };
  const mul = (ob, ax, k, base = 0) => { if (k !== 1) rot(ob, ax, base + (ob.rotation[ax] - base) * k); };
  const pos = (ob, ax, v) => { S.sp.push([ob, ax, ob.position[ax]]); ob.position[ax] = v; };
  const blendTo = (ob, ax, v, w) => { if (w > .001) rot(ob, ax, ob.rotation[ax] + (v - ob.rotation[ax]) * w); };
  const { hips, torso, neck, armL, armR, legL, legR } = r, L = G.SKEL, A = ST.anim, Pz = ST.pose;
  const special = !!(o.sit || o.gsit || o.sliding || o.down || o.fly || o.airborne || o.slamT != null || o.stompT != null || o.reach > .01);
  const moving = !special && o.speed > .2, idleNow = !special && !moving;
  S.mv += ((moving ? 1 : 0) - S.mv) * Math.min(1, dt * 8); const mv = special ? 0 : S.mv, iw = special ? 0 : 1 - S.mv;
  const busy = !!(r.armsOn || r.punch), run = !!o.running, ph = r.phase || 0, sn = Math.sin(ph), cs = Math.cos(ph), t = S.t;
  // 1) uzun / kısa bacak: kalça yüksekliği dengesi · gövde boyuna göre omuz yüksekliği
  const comp = .47 * (L.th - 1) + .47 * (L.sn - 1), hy = hips.position.y; if (comp) pos(hips, 'y', hy + comp * clamp((hy - .17) / .83, 0, 1));
  if (L.torso !== 1) for (const a of [armL, armR]) pos(a.sh, 'y', a.sh.position.y - .54 + .54 * L.torso);
  // 2) animasyon hızı (yürüyüş evresi ilerler) ve stil hız katsayısı
  const sty = ST.style, spdK = A.speed * ({ tired: .8, old: .75, sneaky: .85, robot: .9, penguin: 1.35, happy: 1.1, soldier: .95 }[sty] || 1);
  if (moving && spdK !== 1 && dt > 0) r.phase = ph + dt * o.speed * (run ? 1.7 : 2.4) * (spdK - 1);
  // 3) adım boyu, kol sallama, zıplama, kafa ve kalça sallama
  const strideK = 1 + (A.stride * ({ sneaky: .75, tired: .75, penguin: .45, old: .55, cowboy: .85, soldier: 1.35, model: .9 }[sty] || 1) - 1) * mv;
  for (const lg of [legL, legR]) { mul(lg.hip, 'x', strideK); mul(lg.kn, 'x', strideK, .1); }
  if (!busy) { const armK = 1 + (A.arm * ({ robot: .6, zombie: 0, tired: .35, model: .5, penguin: 0, soldier: 1.7, happy: 1.8, hero: 1.3, sneaky: .4, ninja: run ? 0 : .5 }[sty] ?? 1) - 1) * mv; for (const a of [armL, armR]) mul(a.sh, 'x', armK); }
  let bob = A.bounce * .07 * Math.abs(cs) * mv; if (sty === 'bouncy') bob += .13 * Math.abs(cs) * mv; if (sty === 'happy') bob += .16 * Math.max(0, Math.sin(ph * 2)) * mv;
  if (bob) pos(hips, 'y', hips.position.y + bob);
  if (A.head) add(neck, 'x', Math.sin(ph * 2) * .07 * A.head * mv + Math.sin(t * 2.2) * .03 * A.head * iw);
  if (A.sway) { add(hips, 'z', sn * .1 * A.sway * mv); add(torso, 'z', -sn * .07 * A.sway * mv); }
  // 4) yürüyüş stilleri
  switch (sty) {
    case 'swag': add(torso, 'x', -.12 * mv); add(torso, 'y', sn * .16 * mv); add(neck, 'z', sn * .06 * mv); if (!busy) { add(armR.el, 'x', -.35 * mv); add(armL.sh, 'z', .12); add(armR.sh, 'z', -.12); } add(legR.kn, 'x', .22 * iw); add(torso, 'z', .05 * iw); break;
    case 'robot': for (const lg of [legL, legR]) { rot(lg.hip, 'x', Math.round(lg.hip.rotation.x * 5) / 5); rot(lg.kn, 'x', .08 + (lg.kn.rotation.x - .08) * .2); }
      if (!busy) for (const a of [armL, armR]) { blendTo(a.el, 'x', -1.45, mv); rot(a.sh, 'x', Math.round(a.sh.rotation.x * 4) / 4); } blendTo(hips, 'y', 0, 1); blendTo(torso, 'y', 0, 1); add(neck, 'y', Math.round(Math.sin(t * .9)) * .35 * iw); break;
    case 'bouncy': if (!busy) { add(armL.sh, 'z', Math.abs(sn) * .5 * mv); add(armR.sh, 'z', -Math.abs(sn) * .5 * mv); } for (const lg of [legL, legR]) mul(lg.kn, 'x', 1 + .35 * mv, .1); if (iw > .5) pos(hips, 'y', hips.position.y + Math.abs(Math.sin(t * 4)) * .05 * iw); break;
    case 'sneaky': pos(hips, 'y', hips.position.y - .2 * mv - .1 * iw); for (const lg of [legL, legR]) { add(lg.hip, 'x', -.35 * mv - .2 * iw); add(lg.kn, 'x', .7 * mv + .4 * iw); } add(torso, 'x', .42 * mv + .2 * iw);
      if (!busy) for (const a of [armL, armR]) { blendTo(a.sh, 'x', -.65 + sn * .15 * (a === armL ? 1 : -1), mv); blendTo(a.el, 'x', -1.7, mv); } break;
    case 'zombie': if (!busy) for (const a of [armL, armR]) { blendTo(a.sh, 'x', -1.5 + Math.sin(t * 2 + (a === armL ? 0 : 1)) * .06, .9); blendTo(a.sh, 'z', a === armL ? .08 : -.08, .9); blendTo(a.el, 'x', -.12, .9); }
      add(torso, 'x', .18); add(neck, 'z', .3); mul(legR.hip, 'x', .45); blendTo(legR.kn, 'x', .1, mv); add(torso, 'z', Math.sin(t * 1.4) * .06 * iw); break;
    case 'soldier': for (const lg of [legL, legR]) rot(lg.kn, 'x', .05 + (lg.kn.rotation.x - .1) * .25 * mv + (lg.kn.rotation.x - .1) * (1 - mv)); if (!busy) for (const a of [armL, armR]) { blendTo(a.el, 'x', -.05, 1); blendTo(a.sh, 'z', a === armL ? .03 : -.03, iw); } blendTo(torso, 'x', -.03, 1); blendTo(hips, 'y', 0, .7); break;
    case 'model': add(hips, 'z', sn * .14 * mv); add(hips, 'y', sn * .1 * mv); add(legL.hip, 'z', -.1 * mv); add(legR.hip, 'z', .1 * mv); add(torso, 'z', -sn * .09 * mv); add(torso, 'x', -.05);
      if (!busy) { add(armL.sh, 'z', .15 * mv); add(armR.sh, 'z', -.15 * mv); blendTo(armR.sh, 'z', -.85, iw); blendTo(armR.sh, 'x', .25, iw); blendTo(armR.el, 'x', -1.7, iw); } add(hips, 'z', .07 * iw); add(legL.kn, 'x', .2 * iw); break;
    case 'cowboy': add(legL.hip, 'z', .22); add(legR.hip, 'z', -.22); add(legL.kn, 'x', .22); add(legR.kn, 'x', .22); add(torso, 'y', sn * .14 * mv); pos(hips, 'y', hips.position.y - .05); if (!busy) { add(armL.sh, 'z', .28); add(armR.sh, 'z', -.28); add(armL.el, 'x', -.3); add(armR.el, 'x', -.3); } break;
    case 'ninja': if (run && moving) { add(torso, 'x', .5 * mv); if (!busy) for (const a of [armL, armR]) { blendTo(a.sh, 'x', 1.35, mv); blendTo(a.sh, 'z', a === armL ? .35 : -.35, mv); blendTo(a.el, 'x', -.08, mv); } }
      else { pos(hips, 'y', hips.position.y - .12); add(legL.kn, 'x', .45); add(legR.kn, 'x', .45); add(legL.hip, 'x', -.25); add(legR.hip, 'x', -.25); add(torso, 'x', .2); if (!busy && iw > .5) { blendTo(armR.sh, 'x', -1.1, iw); blendTo(armR.el, 'x', -1.2, iw); blendTo(armL.sh, 'x', -.5, iw); blendTo(armL.el, 'x', -1.8, iw); } } break;
    case 'happy': add(neck, 'z', sn * .12 * mv + Math.sin(t * 3) * .08 * iw); if (!busy) { add(armL.el, 'x', -.4 * mv); add(armR.el, 'x', -.4 * mv); } if (iw > .3) pos(hips, 'y', hips.position.y + Math.abs(Math.sin(t * 5)) * .03 * iw); break;
    case 'tired': add(torso, 'x', .38); add(neck, 'x', .4); pos(hips, 'y', hips.position.y - .04); if (!busy) for (const a of [armL, armR]) { blendTo(a.el, 'x', -.05, 1); add(a.sh, 'z', a === armL ? -.06 : .06); } add(torso, 'z', Math.sin(t * .8) * .04 * iw); break;
    case 'penguin': add(torso, 'z', sn * .2 * mv + Math.sin(t * 1.5) * .04 * iw); add(hips, 'z', -sn * .08 * mv); for (const lg of [legL, legR]) blendTo(lg.kn, 'x', .06, mv);
      if (!busy) for (const a of [armL, armR]) { blendTo(a.sh, 'z', (a === armL ? .55 : -.55) + Math.sin(t * 8) * .05 * mv, 1); blendTo(a.sh, 'x', 0, 1); blendTo(a.el, 'x', -.03, 1); } break;
    case 'old': add(torso, 'x', .55); add(neck, 'x', -.35); add(legL.kn, 'x', .28); add(legR.kn, 'x', .28); pos(hips, 'y', hips.position.y - .07); if (!busy) { blendTo(armR.sh, 'x', -.55, 1); blendTo(armR.el, 'x', -.6, 1); blendTo(armL.sh, 'x', .35, 1); blendTo(armL.el, 'x', -1.2, 1); } break;
    case 'hero': add(torso, 'x', -.12); add(neck, 'x', -.08); if (!busy && iw > .05) { blendTo(armL.sh, 'z', .75, iw); blendTo(armR.sh, 'z', -.75, iw); blendTo(armL.sh, 'x', .3, iw); blendTo(armR.sh, 'x', .3, iw); blendTo(armL.el, 'x', -1.65, iw); blendTo(armR.el, 'x', -1.65, iw); } add(legL.hip, 'z', .08 * iw); add(legR.hip, 'z', -.08 * iw); break;
    case 'dancer': add(hips, 'y', Math.sin(ph * 2) * .25 * mv + Math.sin(t * 4) * .2 * iw); add(torso, 'y', -Math.sin(ph * 2) * .2 * mv); if (!busy) { add(armL.sh, 'z', Math.sin(t * 8) * .18 + .2); add(armR.sh, 'z', -Math.sin(t * 8 + 1) * .18 - .2); add(armL.el, 'x', -.6); add(armR.el, 'x', -.6); } pos(hips, 'y', hips.position.y + Math.abs(Math.sin(t * 4)) * .04 * iw); break;
  }
  // 5) bekleme hareketi (dururken, eller boşken)
  if (idleNow && !busy && iw > .05 && !(['hero', 'model', 'ninja', 'zombie', 'penguin'].includes(sty) && ST.idle === 'normal')) {
    const w = iw, cyc = (p, len) => (t % p) < len;
    switch (ST.idle) {
      case 'cross': blendTo(armL.sh, 'x', -.95, w); blendTo(armR.sh, 'x', -.95, w); blendTo(armL.sh, 'z', -.55, w); blendTo(armR.sh, 'z', .55, w); blendTo(armL.el, 'x', -1.95, w); blendTo(armR.el, 'x', -1.85, w); break;
      case 'hips': blendTo(armL.sh, 'z', .75, w); blendTo(armR.sh, 'z', -.75, w); blendTo(armL.sh, 'x', .3, w); blendTo(armR.sh, 'x', .3, w); blendTo(armL.el, 'x', -1.65, w); blendTo(armR.el, 'x', -1.65, w); break;
      case 'pocket': blendTo(armL.sh, 'x', .14, w); blendTo(armR.sh, 'x', .14, w); blendTo(armL.sh, 'z', .07, w); blendTo(armR.sh, 'z', -.07, w); blendTo(armL.el, 'x', -.5, w); blendTo(armR.el, 'x', -.5, w); break;
      case 'wave': if (cyc(7, 1.8)) { blendTo(armR.sh, 'z', -2.4, w); blendTo(armR.sh, 'x', 0, w); blendTo(armR.el, 'x', -.5 + Math.sin(t * 12) * .5, w); } break;
      case 'tap': add(legR.kn, 'x', Math.max(0, Math.sin(t * 9)) * .3 * w); add(legR.hip, 'x', -.12 * w); break;
      case 'sway': add(torso, 'z', Math.sin(t * 1.6) * .07 * w); add(hips, 'z', -Math.sin(t * 1.6) * .05 * w); add(neck, 'z', Math.sin(t * 1.6 + .5) * .08 * w); break;
      case 'stretch': if (cyc(9, 2.4)) { const q = Math.sin(Math.min(1, (t % 9) / 2.4) * Math.PI) * w; blendTo(armL.sh, 'z', 2.85, q); blendTo(armR.sh, 'z', -2.85, q); blendTo(armL.el, 'x', -.1, q); blendTo(armR.el, 'x', -.1, q); add(torso, 'x', -.15 * q); add(neck, 'x', -.3 * q); } break;
      case 'watch': if (cyc(8, 2.6)) { blendTo(armL.sh, 'x', -1.15, w); blendTo(armL.sh, 'z', -.45, w); blendTo(armL.el, 'x', -1.75, w); add(neck, 'x', .4 * w); } break;
      case 'phone': blendTo(armR.sh, 'x', -.65, w); blendTo(armR.sh, 'z', .2, w); blendTo(armR.el, 'x', -2.05, w); add(neck, 'x', .45 * w); break;
    }
  }
  // 6) duruş ayarları (her zaman, eklenir)
  if (!busy) { add(armL.sh, 'z', Pz.out); add(armR.sh, 'z', -Pz.out); add(armL.el, 'x', -Pz.elb); add(armR.el, 'x', -Pz.elb); }
  if (Pz.knee && !o.sit && !o.gsit) { for (const lg of [legL, legR]) { add(lg.kn, 'x', Pz.knee); add(lg.hip, 'x', -Pz.knee * .5); } pos(hips, 'y', hips.position.y - Pz.knee * .13 * (L.th + L.sn) / 2); }
  add(torso, 'x', Pz.lean); add(torso, 'z', Pz.side); add(neck, 'z', Pz.tilt); add(neck, 'x', Pz.nod);
  if (!o.sit && !o.gsit) { add(legL.hip, 'z', Pz.stance); add(legR.hip, 'z', -Pz.stance); }
  if (Pz.shrug) for (const a of [armL, armR]) pos(a.sh, 'y', a.sh.position.y + Pz.shrug * .05);
}
G.playerRig.pre = pre; G.playerRig.post = post;

/* ---------- 🩻 iskeleti göster ---------- */
const SKV = { g: null, lines: null, pts: null, n: 0 };
function boneBuild() {
  const g = new T.Group(); g.renderOrder = 40;
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(15 * 2 * 3), 3));
  const lines = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x4dd8ff, depthTest: false, transparent: true, toneMapped: false })); lines.frustumCulled = false; lines.renderOrder = 40;
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(17 * 3), 3));
  const pts = new T.Points(pg, new T.PointsMaterial({ color: 0xffe14d, size: 9, sizeAttenuation: false, depthTest: false, transparent: true, toneMapped: false })); pts.frustumCulled = false; pts.renderOrder = 41;
  g.add(lines, pts); G.scene.add(g); Object.assign(SKV, { g, lines, pts });
}
const W = () => new T.Vector3(), VP = Array.from({ length: 17 }, W);
function boneTick() {
  const on = ST.bones && G.started;
  if (!on) { if (SKV.g) SKV.g.visible = false; xray(false); return; }
  if (!SKV.g) boneBuild(); SKV.g.visible = true; xray(ST.xray);
  const r = G.playerRig, L = G.SKEL; try { G.charHolder.updateMatrixWorld(true); } catch (e) { return; }
  const wp = (o, y, v) => { v.set(0, y, 0); return o.localToWorld(v); };
  const J = [wp(r.hips, 0, VP[0]), wp(r.neck, 0, VP[1]), wp(r.head, 0, VP[2]), wp(r.armL.sh, 0, VP[3]), wp(r.armL.el, 0, VP[4]), wp(r.armL.el, -.32 * L.fa, VP[5]), wp(r.armR.sh, 0, VP[6]), wp(r.armR.el, 0, VP[7]), wp(r.armR.el, -.32 * L.fa, VP[8]),
    wp(r.legL.hip, 0, VP[9]), wp(r.legL.kn, 0, VP[10]), wp(r.legL.kn, -.47 * L.sn, VP[11]), wp(r.legR.hip, 0, VP[12]), wp(r.legR.kn, 0, VP[13]), wp(r.legR.kn, -.47 * L.sn, VP[14])];
  const E = [[0, 1], [1, 2], [3, 6], [3, 4], [4, 5], [6, 7], [7, 8], [9, 12], [9, 10], [10, 11], [12, 13], [13, 14], [0, 9], [0, 12], [1, 3]];
  const la = SKV.lines.geometry.attributes.position; E.forEach(([a, b], i) => { la.setXYZ(i * 2, J[a].x, J[a].y, J[a].z); la.setXYZ(i * 2 + 1, J[b].x, J[b].y, J[b].z); }); la.needsUpdate = true;
  const pa = SKV.pts.geometry.attributes.position; J.forEach((v, i) => pa.setXYZ(i, v.x, v.y, v.z)); for (let i = J.length; i < 17; i++) pa.setXYZ(i, J[0].x, J[0].y, J[0].z); pa.needsUpdate = true;
}
let xrOn = false; function xray(on) { if (on === xrOn) return; xrOn = on; for (const m of [G.playerRig.bodyMat, G.playerRig.headMat]) { m.transparent = on; m.opacity = on ? .35 : 1; m.depthWrite = !on; m.needsUpdate = true; } }
(function loop() { try { boneTick(); } catch (e) {} requestAnimationFrame(loop); })();

/* ---------- 🖥️ ayarlar arayüzü ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
#skStudio .skStyles{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:5px;margin:4px 0 8px}
#skStudio .skStyles button{padding:6px 4px;font-size:12px;border-radius:10px;background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(255,255,255,.14);cursor:pointer}
#skStudio .skStyles button.on{background:linear-gradient(135deg,#5b8cff,#b46bff);border-color:transparent;color:#fff;font-weight:700}
#skStudio .sl b{min-width:42px;text-align:right}
</style>`);
function ui() {
  const host = $('bodyList'); if (!host || $('skStudio')) return;
  const sl = (grp, k, lab, mn, mx, st) => `<div class="sl"><span>${lab}</span><input type="range" data-g="${grp}" data-k="${k}" min="${mn}" max="${mx}" step="${st}" aria-label="${lab}"><b data-v="${grp}.${k}"></b></div>`;
  const btns = (cls, L, cur) => `<div class="skStyles ${cls}">${L.map(s => `<button type="button" data-${cls}="${s[0]}" class="${s[0] === cur ? 'on' : ''}">${s[1]} ${tt(s[2], s[3])}</button>`).join('')}</div>`;
  host.insertAdjacentHTML('afterend', `<div id="skStudio">
  <div class="grpT">🦴 ${tt('Karakter stüdyosu · iskelet', 'Character studio · skeleton')}</div>
  <div class="hint">${tt('Kemiklerin boyunu ayarla: uzun bacak, kısa kol, uzun boyun… Kankan da aynı iskelete geçer.', 'Set each bone length: long legs, short arms, long neck… Your buddy copies it too.')}</div>
  <div class="btns"><button class="btn" data-skp="idle">🧍 ${tt('Dur', 'Stand')}</button><button class="btn" data-skp="walk">🚶 ${tt('Yürü', 'Walk')}</button><button class="btn" data-skp="run">🏃 ${tt('Koş', 'Run')}</button></div>
  <label class="ck"><input type="checkbox" id="skBones"> 🩻 ${tt('İskeleti göster', 'Show skeleton')}</label> <label class="ck"><input type="checkbox" id="skXray"> ${tt('Vücut saydam olsun', 'See-through body')}</label>
  ${LEN.map(l => sl('len', l[0], l[1] + ' ' + tt(l[2], l[3]), .5, 1.8, .01)).join('')}
  <div class="grpT">🧍 ${tt('Duruş', 'Posture')}</div>
  ${POSE.map(p => sl('pose', p[0], tt(p[1], p[2]), p[3], p[4], .01)).join('')}
  <div class="grpT">🎞️ ${tt('Yürüyüş stili', 'Walk style')}</div>${btns('sty', STYLES, ST.style)}
  ${ANIM.map(a => sl('anim', a[0], tt(a[1], a[2]), a[3], a[4], .01)).join('')}
  <div class="grpT">⏸️ ${tt('Dururken', 'When standing')}</div>${btns('idl', IDLES, ST.idle)}
  <div class="grpT">✨ ${tt('Hazır karakterler', 'Presets')}</div>
  <div class="btns" id="skPre">${PRESETS.map((p, i) => `<button class="btn" data-pre="${i}">${p[0]} ${tt(p[1], p[2])}</button>`).join('')}<button class="btn" data-pre="rand">🎲 ${tt('Rastgele', 'Random')}</button><button class="btn" data-pre="reset">↺ ${tt('Sıfırla', 'Reset')}</button></div>
  </div>`);
  const box = $('skStudio');
  const show = () => { box.querySelectorAll('input[type=range]').forEach(i => { const v = ST[i.dataset.g][i.dataset.k]; if (document.activeElement !== i) i.value = v; const b = box.querySelector(`[data-v="${i.dataset.g}.${i.dataset.k}"]`); if (b) b.textContent = i.dataset.g === 'pose' ? (v > 0 ? '+' : '') + v.toFixed(2) : v.toFixed(2) + '×'; });
    box.querySelectorAll('[data-sty]').forEach(b => b.classList.toggle('on', b.dataset.sty === ST.style)); box.querySelectorAll('[data-idl]').forEach(b => b.classList.toggle('on', b.dataset.idl === ST.idle));
    box.querySelectorAll('[data-skp]').forEach(b => b.classList.toggle('on', G.SKP.mode === b.dataset.skp)); $('skBones').checked = ST.bones; $('skXray').checked = ST.xray; };
  box.addEventListener('input', e => { const i = e.target; if (!i.dataset || !i.dataset.g) return; ST[i.dataset.g][i.dataset.k] = +i.value; if (i.dataset.g === 'len') applyLen(); save(); show(); });
  box.addEventListener('change', e => { if (e.target.id === 'skBones') { ST.bones = e.target.checked; save(); } if (e.target.id === 'skXray') { ST.xray = e.target.checked; save(); } });
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); try { G.play('ui'); } catch (er) {}
    if (b.dataset.sty) { ST.style = b.dataset.sty; if (G.SKP.mode === 'idle') G.SKP.mode = 'walk'; }
    else if (b.dataset.idl) { ST.idle = b.dataset.idl; G.SKP.mode = 'idle'; }
    else if (b.dataset.skp) G.SKP.mode = b.dataset.skp;
    else if (b.dataset.pre) {
      const d = DEF(); d.bones = ST.bones; d.xray = ST.xray;
      if (b.dataset.pre === 'rand') { for (const k in d.len) d.len[k] = +(.75 + Math.random() * .6).toFixed(2); for (const p of POSE) d.pose[p[0]] = +((Math.random() - .5) * (p[4] - p[3]) * .35).toFixed(2); d.style = STYLES[Math.random() * STYLES.length | 0][0]; d.idle = IDLES[Math.random() * IDLES.length | 0][0]; d.anim.stride = +(.8 + Math.random() * .5).toFixed(2); }
      else if (b.dataset.pre !== 'reset') { const p = PRESETS[+b.dataset.pre][3]; for (const g of ['len', 'pose', 'anim']) Object.assign(d[g], p[g] || {}); if (p.style) d.style = p.style; if (p.idle) d.idle = p.idle; }
      Object.assign(ST, d); applyLen(); G.SKP.mode = b.dataset.pre === 'reset' ? 'idle' : 'walk';
    }
    save(); show();
  });
  box.addEventListener('pointerdown', e => e.stopPropagation());
  show();
}
// ayarlar kapanınca önizleme duruşa döner
setInterval(() => { const s = $('settings'); if (G.SKP.mode !== 'idle' && s && getComputedStyle(s).display === 'none') G.SKP.mode = 'idle'; }, 700);
ui(); if (!$('skStudio')) setTimeout(ui, 1500);
if (Object.values(ST.len).some(v => v !== 1)) applyLen();
window.__iskelet = { ST, applyLen, pre, post };
})(window.__sftG);
