/* 🦴 S.F.T · Karakter stüdyosu (iskelet.js) — index.html yükler.
   Ayarlar → 🧍 Vücut ve gözler bölümüne eklenir: kemik boyları (üst kol, ön kol, uyluk, baldır, gövde, boyun, omuz / kalça genişliği),
   iskeleti göster (röntgen), duruş (kollar, dirsek, diz, eğilme, kafa), yürüyüş stilleri (havalı, robot, zıpzıp, sinsi, zombi, asker, podyum,
   kovboy, ninja, neşeli, yorgun, penguen, dede, kahraman, dansçı, kukla, ayı, uzaylı, ay yürüyüşü, karate, buz pateni, tavuk, sumo, yengeç),
   adım / kol / zıplama / hız ayarları, 21 bekleme hareketi (dans, yoga, asker selamı, alkış, düşünür, hava gitarı…) ve 🎭 ekstralar
   (kulak, kuyruk, boynuz / hale, burun, yüz ifadesi, göbek).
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
  ['penguin', '🐧', 'Penguen', 'Penguin'], ['old', '👴', 'Dede', 'Grandpa'], ['hero', '🦸', 'Kahraman', 'Hero'], ['dancer', '🕺', 'Dansçı', 'Dancer'],
  ['puppet', '🪆', 'Kukla', 'Puppet'], ['bear', '🐻', 'Ayı', 'Bear'], ['alien', '👽', 'Uzaylı', 'Alien'], ['moon', '🌙', 'Ay yürüyüşü', 'Moon walk'],
  ['karate', '🥋', 'Karateci', 'Karate'], ['skate', '⛸️', 'Buz pateni', 'Ice skater'], ['chicken', '🐔', 'Tavuk', 'Chicken'], ['sumo', '🍙', 'Sumocu', 'Sumo'], ['crab', '🦀', 'Yengeç', 'Crab']];
const IDLES = [['normal', '🧍', 'Normal', 'Normal'], ['cross', '🙅', 'Kollar bağlı', 'Arms crossed'], ['hips', '🦸', 'Eller belde', 'Hands on hips'], ['pocket', '👖', 'Eller cepte', 'Hands in pockets'],
  ['wave', '👋', 'El sallar', 'Waves'], ['tap', '🦶', 'Ayak vurur', 'Taps foot'], ['sway', '🎵', 'Sallanır', 'Sways'], ['stretch', '🙆', 'Gerinir', 'Stretches'], ['watch', '⌚', 'Saatine bakar', 'Checks watch'], ['phone', '📱', 'Telefona bakar', 'Looks at phone'],
  ['dance', '🪩', 'Dans eder', 'Dances'], ['yoga', '🧘', 'Yoga (tek ayak)', 'Yoga (one leg)'], ['salute', '🫡', 'Asker selamı', 'Salutes'], ['clap', '👏', 'Alkışlar', 'Claps'],
  ['scratch', '🤔', 'Kafa kaşır', 'Scratches head'], ['yawn', '🥱', 'Esner', 'Yawns'], ['think', '🧐', 'Düşünür', 'Thinks'], ['guitar', '🎸', 'Hava gitarı', 'Air guitar'],
  ['joy', '🥳', 'Sevinçten zıplar', 'Jumps for joy'], ['sleepy', '😴', 'Ayakta uyuklar', 'Dozes off'], ['shy', '🙈', 'Utangaç', 'Shy']];
const EXO = { ears: [['none', '🚫', 'Yok', 'None'], ['cat', '🐱', 'Kedi', 'Cat'], ['bunny', '🐰', 'Tavşan', 'Bunny'], ['bear', '🐻', 'Ayı', 'Bear'], ['mouse', '🐭', 'Fare', 'Mouse'], ['elf', '🧝', 'Elf', 'Elf']],
  tail: [['none', '🚫', 'Yok', 'None'], ['cat', '🐈', 'Kedi', 'Cat'], ['fox', '🦊', 'Tilki', 'Fox'], ['devil', '😈', 'Şeytan', 'Devil'], ['dino', '🦖', 'Dinozor', 'Dino'], ['bunny', '🐇', 'Ponpon', 'Pom-pom']],
  horns: [['none', '🚫', 'Yok', 'None'], ['devil', '😈', 'Şeytan', 'Devil'], ['uni', '🦄', 'Tek boynuz', 'Unicorn'], ['deer', '🦌', 'Geyik', 'Antlers'], ['ant', '🐜', 'Anten', 'Antennae'], ['halo', '😇', 'Hale', 'Halo']],
  nose: [['none', '🚫', 'Yok', 'None'], ['clown', '🤡', 'Palyaço', 'Clown'], ['long', '🤥', 'Uzun', 'Long'], ['pig', '🐷', 'Domuz', 'Pig'], ['cat', '😺', 'Bıyık', 'Whiskers']],
  face: [['none', '🚫', 'Yok', 'None'], ['smile', '😊', 'Gülen', 'Smile'], ['angry', '😠', 'Kızgın', 'Angry'], ['wow', '😮', 'Şaşkın', 'Surprised'], ['sad', '😢', 'Üzgün', 'Sad'], ['cool', '😎', 'Gözlüklü', 'Shades'], ['tongue', '😛', 'Dil çıkarır', 'Tongue out']] };
const EXL = { ears: ['👂', 'Kulak', 'Ears'], tail: ['🐾', 'Kuyruk', 'Tail'], horns: ['🦄', 'Boynuz / hale', 'Horns / halo'], nose: ['👃', 'Burun', 'Nose'], face: ['🙂', 'Yüz ifadesi', 'Expression'] };
const EXD = () => ({ ears: 'none', tail: 'none', horns: 'none', nose: 'none', face: 'none', belly: 0 });
const DEF = () => ({ len: Object.fromEntries(LEN.map(l => [l[0], 1])), pose: Object.fromEntries(POSE.map(p => [p[0], p[5]])), anim: Object.fromEntries(ANIM.map(a => [a[0], a[5]])), style: 'normal', idle: 'normal', bones: false, xray: true, ex: EXD() });
const ST = DEF();
try { const sv = JSON.parse(localStorage.getItem('sftIskelet') || 'null'); if (sv) { for (const g of ['len', 'pose', 'anim']) if (sv[g]) for (const k in ST[g]) if (typeof sv[g][k] === 'number') ST[g][k] = sv[g][k]; if (STYLES.some(s => s[0] === sv.style)) ST.style = sv.style; if (IDLES.some(s => s[0] === sv.idle)) ST.idle = sv.idle; ST.bones = !!sv.bones; ST.xray = sv.xray !== false;
  if (sv.ex) { for (const k in EXO) if (EXO[k].some(o => o[0] === sv.ex[k])) ST.ex[k] = sv.ex[k]; if (typeof sv.ex.belly === 'number') ST.ex.belly = clamp(sv.ex.belly, 0, 1); } } } catch (e) {}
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
  ['🥷', 'Ninja', 'Ninja', { len: { th: 1.05, sn: 1.05 }, pose: { knee: .2 }, style: 'ninja', idle: 'cross' }],
  ['🐻', 'Ayıcık', 'Teddy bear', { len: { shW: 1.3, hipW: 1.2, neck: .8 }, style: 'bear', idle: 'sway', ex: { ears: 'bear', tail: 'bunny', belly: .6 } }],
  ['👽', 'Uzaylı', 'Alien', { len: { neck: 1.4, ua: 1.2, fa: 1.2, th: .9, sn: .9 }, style: 'alien', ex: { horns: 'ant', face: 'wow' } }],
  ['😈', 'Şeytancık', 'Little devil', { style: 'sneaky', idle: 'think', ex: { horns: 'devil', tail: 'devil', face: 'angry' } }],
  ['🐱', 'Kedi', 'Cat', { style: 'model', idle: 'stretch', ex: { ears: 'cat', tail: 'cat', nose: 'cat', face: 'smile' } }],
  ['🦄', 'Tek boynuz', 'Unicorn', { style: 'happy', idle: 'joy', ex: { horns: 'uni', tail: 'fox', face: 'smile' } }],
  ['😇', 'Melek', 'Angel', { style: 'model', idle: 'yoga', ex: { horns: 'halo', face: 'smile' } }],
  ['🤡', 'Palyaço', 'Clown', { style: 'puppet', idle: 'dance', ex: { nose: 'clown', face: 'smile', belly: .4 } }],
  ['🥋', 'Karateci', 'Karate master', { style: 'karate', ex: { face: 'angry' } }],
  ['⛸️', 'Patenci', 'Figure skater', { len: { th: 1.1, sn: 1.1 }, style: 'skate', ex: { face: 'smile' } }],
  ['🐔', 'Tavuk', 'Chicken', { len: { neck: 1.3, th: .8, sn: .8 }, style: 'chicken', ex: { nose: 'long', tail: 'bunny' } }],
  ['🍙', 'Sumocu', 'Sumo wrestler', { len: { shW: 1.4, hipW: 1.5, th: .85, sn: .85 }, style: 'sumo', idle: 'clap', ex: { belly: 1 } }],
  ['🦀', 'Yengeç', 'Crab', { len: { ua: 1.2, th: .8, sn: .8 }, style: 'crab', ex: { horns: 'ant', face: 'wow' } }],
  ['🌙', 'Ay yürüyüşçüsü', 'Moon walker', { style: 'moon', idle: 'dance', ex: { face: 'cool' } }],
  ['🦖', 'Dino', 'Dino', { len: { ua: .6, fa: .6, th: 1.1, neck: 1.2 }, pose: { lean: .25 }, style: 'bear', idle: 'guitar', ex: { tail: 'dino', face: 'tongue' } }],
  ['🎸', 'Rockçı', 'Rocker', { style: 'swag', idle: 'guitar', ex: { face: 'cool', horns: 'devil' } }]];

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
  r.still = ST.idle !== 'normal' || ST.style !== 'normal';   // seçilmiş bekleme hareketi varken kendiliğinden esnemez
  const special = !!(o.sit || o.gsit || o.sliding || o.down || o.fly || o.airborne || o.slamT != null || o.stompT != null || o.reach > .01);
  const moving = !special && o.speed > .2, idleNow = !special && !moving;
  S.mv += ((moving ? 1 : 0) - S.mv) * Math.min(1, dt * 8); const mv = special ? 0 : S.mv, iw = special ? 0 : 1 - S.mv;
  const busy = !!(r.armsOn || r.punch), run = !!o.running, ph = r.phase || 0, sn = Math.sin(ph), cs = Math.cos(ph), t = S.t;
  // 1) uzun / kısa bacak: kalça yüksekliği dengesi · gövde boyuna göre omuz yüksekliği
  const comp = .47 * (L.th - 1) + .47 * (L.sn - 1), hy = hips.position.y; if (comp) pos(hips, 'y', hy + comp * clamp((hy - .17) / .83, 0, 1));
  if (L.torso !== 1) for (const a of [armL, armR]) pos(a.sh, 'y', a.sh.position.y - .54 + .54 * L.torso);
  // 2) animasyon hızı (yürüyüş evresi ilerler) ve stil hız katsayısı
  const sty = ST.style, spdK = A.speed * ({ tired: .8, old: .75, sneaky: .85, robot: .9, penguin: 1.35, happy: 1.1, soldier: .95, bear: .85, alien: .8, moon: .85, skate: .7, chicken: 1.35, sumo: .8, crab: 1.15 }[sty] || 1);
  if (moving && spdK !== 1 && dt > 0) r.phase = ph + dt * o.speed * (run ? 1.7 : 2.4) * (spdK - 1);
  // 3) adım boyu, kol sallama, zıplama, kafa ve kalça sallama
  const strideK = 1 + (A.stride * ({ sneaky: .75, tired: .75, penguin: .45, old: .55, cowboy: .85, soldier: 1.35, model: .9, bear: .8, alien: .9, chicken: .5, sumo: .6, crab: .6, karate: .9 }[sty] || 1) - 1) * mv;
  for (const lg of [legL, legR]) { mul(lg.hip, 'x', strideK); mul(lg.kn, 'x', strideK, .1); }
  if (!busy) { const armK = 1 + (A.arm * ({ robot: .6, zombie: 0, tired: .35, model: .5, penguin: 0, soldier: 1.7, happy: 1.8, hero: 1.3, sneaky: .4, ninja: run ? 0 : .5, bear: .4, alien: 0, moon: .5, karate: 0, skate: 0, chicken: 0, sumo: .5, crab: 0, puppet: 0 }[sty] ?? 1) - 1) * mv; for (const a of [armL, armR]) mul(a.sh, 'x', armK); }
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
    case 'puppet': { const jerk = Math.round(Math.sin(t * 7) * 2) / 2;   // 🪆 ipli kukla: sarsak, kollar iplerden asılı
      pos(hips, 'y', hips.position.y + Math.abs(sn) * .12 * mv + Math.abs(Math.sin(t * 2.4)) * .03 * iw);
      for (const lg of [legL, legR]) { mul(lg.hip, 'x', 1 + .5 * mv); mul(lg.kn, 'x', 1 + .9 * mv, .1); }
      if (!busy) { blendTo(armL.sh, 'z', 1.05 + Math.abs(cs) * .35 * mv + jerk * .05, 1); blendTo(armR.sh, 'z', -1.05 - Math.abs(sn) * .35 * mv - jerk * .05, 1); blendTo(armL.sh, 'x', 0, 1); blendTo(armR.sh, 'x', 0, 1); blendTo(armL.el, 'x', -.25 - Math.abs(sn) * .5, 1); blendTo(armR.el, 'x', -.25 - Math.abs(cs) * .5, 1); }
      add(neck, 'z', .3 + Math.sin(t * 1.3) * .12); add(torso, 'z', jerk * .04); break; }
    case 'bear': add(torso, 'x', .38); add(neck, 'x', -.3); add(torso, 'z', sn * .14 * mv + Math.sin(t * 1.1) * .05 * iw); add(hips, 'z', -sn * .07 * mv); add(legL.hip, 'z', .14); add(legR.hip, 'z', -.14); add(legL.kn, 'x', .15); add(legR.kn, 'x', .15); pos(hips, 'y', hips.position.y - .04);
      if (!busy) for (const a of [armL, armR]) { const s = a === armL ? 1 : -1; blendTo(a.sh, 'x', -.55 + sn * s * .25 * mv, 1); blendTo(a.sh, 'z', s * .32, 1); blendTo(a.el, 'x', -.45, 1); } break;
    case 'alien': pos(hips, 'y', hips.position.y + .06 + Math.sin(t * 2) * .045); for (const lg of [legL, legR]) { mul(lg.hip, 'x', .55); blendTo(lg.kn, 'x', .06 + Math.abs(sn) * .15, mv); }
      if (!busy) for (const a of [armL, armR]) { const s = a === armL ? 1 : -1; blendTo(a.sh, 'z', s * (.5 + Math.sin(t * 3 + s) * .22), 1); blendTo(a.sh, 'x', -.25 + Math.sin(t * 2.2 + s * 2) * .2, 1); blendTo(a.el, 'x', -.5 + Math.sin(t * 4 + s) * .4, 1); }
      add(neck, 'z', Math.sin(t * .7) * .28); add(neck, 'y', Math.sin(t * .45) * .45 * iw); add(torso, 'z', Math.sin(t * 1.2) * .05); break;
    case 'moon': add(torso, 'x', -.1); pos(hips, 'y', hips.position.y - .03 * mv);   // 🌙 geri kayar gibi: bacak evresi ters, bir ayak hep düz
      for (const lg of [legL, legR]) { const q = (lg === legL ? 1 : -1) * sn; blendTo(lg.hip, 'x', -q * .3, mv); blendTo(lg.kn, 'x', .05 + Math.max(0, q), mv); }
      if (!busy) for (const a of [armL, armR]) { const s = a === armL ? 1 : -1; blendTo(a.sh, 'x', -.2 + s * sn * .2 * mv, 1); blendTo(a.el, 'x', -1.3, 1); blendTo(a.sh, 'z', s * .12, 1); }
      if (iw > .3) { add(legR.kn, 'x', .5 * iw); add(legR.hip, 'x', -.1 * iw); add(hips, 'z', Math.sin(t * 3) * .05 * iw); } break;
    case 'karate': pos(hips, 'y', hips.position.y - (iw * .1 + mv * .05)); add(legL.kn, 'x', .35 * iw + .2 * mv); add(legR.kn, 'x', .35 * iw + .2 * mv); add(legL.hip, 'z', .3 * iw); add(legR.hip, 'z', -.3 * iw); add(legL.hip, 'x', -.15 * iw); add(legR.hip, 'x', -.15 * iw);
      if (!busy) { const pc = iw > .5 && (t % 2.2) < .3, pa = Math.floor(t / 2.2) % 2 ? armL : armR;   // 🥋 gard + boşluğa yumruk (kimseye değmez)
        for (const a of [armL, armR]) { const s = a === armL ? 1 : -1;
          if (pc && a === pa) { blendTo(a.sh, 'x', -1.55, 1); blendTo(a.sh, 'z', -s * .1, 1); blendTo(a.el, 'x', -.05, 1); }
          else if (a === armR) { blendTo(a.sh, 'x', -1.1, 1); blendTo(a.sh, 'z', -s * .15, 1); blendTo(a.el, 'x', -1.7, 1); }
          else { blendTo(a.sh, 'x', .35, 1); blendTo(a.sh, 'z', s * .22, 1); blendTo(a.el, 'x', -1.9, 1); } } } break;
    case 'skate': add(torso, 'x', .3 * mv); add(torso, 'y', sn * .25 * mv); pos(hips, 'y', hips.position.y - .05 * mv);
      for (const lg of [legL, legR]) { const s = lg === legL ? 1 : -1; mul(lg.hip, 'x', 1 - .7 * mv); add(lg.hip, 'z', s * Math.max(0, s * sn) * .5 * mv); blendTo(lg.kn, 'x', .25 + Math.max(0, -s * sn) * .3, mv); }
      if (!busy) for (const a of [armL, armR]) { const s = a === armL ? 1 : -1; blendTo(a.sh, 'z', s * ((.35 + Math.max(0, -s * sn) * .5) * mv + 1.2 * iw), 1); blendTo(a.sh, 'x', sn * .4 * mv, 1); blendTo(a.el, 'x', -.15, 1); }
      if (iw > .3) { add(legR.hip, 'x', .55 * iw); add(legL.kn, 'x', .12 * iw); add(torso, 'x', .15 * iw); add(hips, 'y', Math.sin(t * .6) * .3 * iw); } break;
    case 'chicken': add(neck, 'x', Math.sin(ph * 2) * .3 * mv + Math.max(0, Math.sin(t * 3)) ** 4 * .5 * iw); add(torso, 'x', .15); for (const lg of [legL, legR]) add(lg.kn, 'x', .2);
      if (!busy) for (const a of [armL, armR]) { const s = a === armL ? 1 : -1, f = Math.sin(t * (moving ? 16 : 6)) * (.25 * mv + .12 * iw); blendTo(a.sh, 'z', s * (.55 + f), 1); blendTo(a.sh, 'x', .15, 1); blendTo(a.el, 'x', -2.3, 1); } break;
    case 'sumo': add(legL.hip, 'z', .32); add(legR.hip, 'z', -.32); add(legL.kn, 'x', .4); add(legR.kn, 'x', .4); add(legL.hip, 'x', -.2); add(legR.hip, 'x', -.2); pos(hips, 'y', hips.position.y - .12); add(torso, 'z', sn * .12 * mv + Math.sin(t * .9) * .04 * iw);
      if (iw > .3) { const st = Math.max(0, Math.sin(t * 1.4)); add(legR.hip, 'z', -st * .7 * iw); add(legR.kn, 'x', -st * .3 * iw); add(torso, 'z', -st * .15 * iw); }   // 🍙 shiko: bacağını yana kaldırıp yere vurur
      if (!busy) for (const a of [armL, armR]) { const s = a === armL ? 1 : -1; blendTo(a.sh, 'z', s * .5, 1); blendTo(a.sh, 'x', -.35, 1); blendTo(a.el, 'x', -.7, 1); } break;
    case 'crab': add(hips, 'y', 1.25 * mv + .3 * iw); add(torso, 'y', -.25 * mv); for (const lg of [legL, legR]) { add(lg.kn, 'x', .45); add(lg.hip, 'x', -.25); } add(legL.hip, 'z', .25); add(legR.hip, 'z', -.25); pos(hips, 'y', hips.position.y - .1);   // 🦀 yan yan yürür, kıskaçlar şakırdar
      if (!busy) for (const a of [armL, armR]) { const s = a === armL ? 1 : -1; blendTo(a.sh, 'z', s * .95, 1); blendTo(a.sh, 'x', -.4, 1); blendTo(a.el, 'x', -1.6 + Math.max(0, Math.sin(t * 7 + s)) * .6, 1); } break;
  }
  // 5) bekleme hareketi (dururken, eller boşken)
  if (idleNow && !busy && iw > .05 && !(['hero', 'model', 'ninja', 'zombie', 'penguin', 'karate', 'skate', 'crab', 'chicken', 'alien', 'puppet', 'sumo'].includes(sty) && ST.idle === 'normal')) {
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

      case 'dance': { const b = Math.sin(t * 6), up = Math.floor(t * 1.5) % 2; add(hips, 'z', b * .06 * w); pos(hips, 'y', hips.position.y - Math.abs(b) * .04 * w); add(legL.kn, 'x', Math.abs(b) * .25 * w); add(legR.kn, 'x', Math.abs(b) * .25 * w);
        blendTo(armR.sh, 'z', up ? -2.5 : -.6, w); blendTo(armL.sh, 'z', up ? .6 : 2.5, w); blendTo(armR.el, 'x', -.3, w); blendTo(armL.el, 'x', -.3, w); add(neck, 'z', b * .1 * w); break; }
      case 'yoga': blendTo(legR.hip, 'x', -1.25, w); blendTo(legR.kn, 'x', 1.75, w); add(legR.hip, 'z', -.2 * w); blendTo(armL.sh, 'z', 2.95, w); blendTo(armR.sh, 'z', -2.95, w); blendTo(armL.sh, 'x', 0, w); blendTo(armR.sh, 'x', 0, w); blendTo(armL.el, 'x', -.3, w); blendTo(armR.el, 'x', -.3, w); add(torso, 'z', Math.sin(t * .9) * .025 * w); break;
      case 'salute': if (cyc(8, 3)) { blendTo(armR.sh, 'z', -1.95, w); blendTo(armR.sh, 'x', -.5, w); blendTo(armR.el, 'x', -2.35, w); blendTo(armL.sh, 'z', .03, w); blendTo(armL.el, 'x', -.05, w); add(torso, 'x', -.05 * w); } break;
      case 'clap': { const c = Math.abs(Math.sin(t * 7)); blendTo(armL.sh, 'x', -1.05, w); blendTo(armR.sh, 'x', -1.05, w); blendTo(armL.sh, 'z', -.1 + c * .45, w); blendTo(armR.sh, 'z', .1 - c * .45, w); blendTo(armL.el, 'x', -1, w); blendTo(armR.el, 'x', -1, w); break; }
      case 'scratch': if (cyc(9, 3)) { blendTo(armR.sh, 'z', -2.35, w); blendTo(armR.sh, 'x', -.2, w); blendTo(armR.el, 'x', -2.2 + Math.sin(t * 22) * .12, w); add(neck, 'z', -.2 * w); add(neck, 'x', .1 * w); } break;
      case 'yawn': if (cyc(10, 2.6)) { const q = Math.sin(Math.min(1, (t % 10) / 2.6) * Math.PI) * w; blendTo(armR.sh, 'x', -1.1, q); blendTo(armR.sh, 'z', .35, q); blendTo(armR.el, 'x', -2.3, q); blendTo(armL.sh, 'z', 2.2, q * .7); add(neck, 'x', -.4 * q); add(torso, 'x', -.1 * q); } break;
      case 'think': blendTo(armR.sh, 'x', -.85, w); blendTo(armR.sh, 'z', .3, w); blendTo(armR.el, 'x', -2.45, w); blendTo(armL.sh, 'x', -.55, w); blendTo(armL.sh, 'z', -.35, w); blendTo(armL.el, 'x', -1.55, w); add(neck, 'z', .18 * w); add(neck, 'x', .12 * w + Math.sin(t * .7) * .04 * w); break;
      case 'guitar': blendTo(armL.sh, 'x', -.85, w); blendTo(armL.sh, 'z', .35, w); blendTo(armL.el, 'x', -.55, w); blendTo(armR.sh, 'x', -.45, w); blendTo(armR.sh, 'z', .05, w); blendTo(armR.el, 'x', -1.45 + Math.sin(t * 15) * .3, w); add(neck, 'x', Math.max(0, Math.sin(t * 5)) * .3 * w); add(legR.kn, 'x', Math.abs(Math.sin(t * 5)) * .2 * w); add(torso, 'x', -.08 * w); break;
      case 'joy': { const j = Math.abs(Math.sin(t * 5)); pos(hips, 'y', hips.position.y + j * .1 * w); blendTo(armL.sh, 'z', 2.5 + j * .2, w); blendTo(armR.sh, 'z', -2.5 - j * .2, w); blendTo(armL.el, 'x', -.2, w); blendTo(armR.el, 'x', -.2, w); add(legL.kn, 'x', (1 - j) * .3 * w); add(legR.kn, 'x', (1 - j) * .3 * w); break; }
      case 'sleepy': { const c2 = (t % 6) / 6, nod = c2 < .85 ? c2 / .85 : (1 - c2) / .15; add(neck, 'x', nod * .65 * w); add(torso, 'x', nod * .12 * w); add(torso, 'z', Math.sin(t * .7) * .04 * w); for (const a of [armL, armR]) blendTo(a.el, 'x', -.05, w); break; }
      case 'shy': blendTo(armL.sh, 'x', .45, w); blendTo(armR.sh, 'x', .45, w); blendTo(armL.sh, 'z', -.06, w); blendTo(armR.sh, 'z', .06, w); blendTo(armL.el, 'x', -.4, w); blendTo(armR.el, 'x', -.4, w); add(neck, 'x', .3 * w); add(neck, 'z', .15 * w); add(legR.hip, 'y', Math.sin(t * 3) * .35 * w); add(legR.kn, 'x', .2 * w); break;
    }
  }
  // 6) duruş ayarları (her zaman, eklenir)
  if (!busy) { add(armL.sh, 'z', Pz.out); add(armR.sh, 'z', -Pz.out); add(armL.el, 'x', -Pz.elb); add(armR.el, 'x', -Pz.elb); }
  if (Pz.knee && !o.sit && !o.gsit) { for (const lg of [legL, legR]) { add(lg.kn, 'x', Pz.knee); add(lg.hip, 'x', -Pz.knee * .5); } pos(hips, 'y', hips.position.y - Pz.knee * .13 * (L.th + L.sn) / 2); }
  add(torso, 'x', Pz.lean); add(torso, 'z', Pz.side); add(neck, 'z', Pz.tilt); add(neck, 'x', Pz.nod);
  if (!o.sit && !o.gsit) { add(legL.hip, 'z', Pz.stance); add(legR.hip, 'z', -Pz.stance); }
  if (Pz.shrug) for (const a of [armL, armR]) pos(a.sh, 'y', a.sh.position.y + Pz.shrug * .05);
  if (r === G.playerRig) try { exTick(); } catch (e) {}   // 🎭 ekstralar (kulak, kuyruk…) her karede güncel
}
G.playerRig.pre = pre; G.playerRig.post = post;


/* ---------- 🎭 ekstralar: kulak, kuyruk, boynuz / hale, burun, yüz ifadesi, göbek ---------- */
const XM = {}; const xm = (c, o) => { const k = c + '|' + (o ? JSON.stringify(o) : ''); return XM[k] || (XM[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .55 }, o || {}))); };
const mk = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; return m; };
const tube = (pts, r, mat) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), 20, r, 8, false), mat);
function exClear(r) { for (const g of r._skx || []) { if (g.parent) g.parent.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } r._skx = null; r._skxH = r._skxT = r._skxB = null; }
function exBuild(r) {
  exClear(r); const E = ST.ex, body = r.bodyMat, skin = r.headMat, pink = xm(0xff8fb1), dark = xm(0x1a1a1a), white = xm(0xffffff), red = xm(0xd32f2f), brown = xm(0x8d6e63);
  const gold = xm(0xffd54f, { metalness: .7, roughness: .3, emissive: 0x7a5a00, emissiveIntensity: .6 });
  const hg = new T.Group(), tg = new T.Group(), bg = new T.Group(); r.head.add(hg); r.hips.add(tg); r.torso.add(bg); r._skx = [hg, tg, bg]; r._skxT = tg;
  tg.position.set(0, .02, -.07);
  for (const s of [-1, 1]) {
    if (E.ears === 'cat') { hg.add(mk(new T.ConeGeometry(.06, .13, 4), body, s * .1, .15, -.01, 0, Math.PI / 4, -s * .38), mk(new T.ConeGeometry(.034, .08, 4), pink, s * .1, .145, .014, 0, Math.PI / 4, -s * .38)); }
    if (E.ears === 'bunny') { hg.add(mk(new T.CapsuleGeometry(.032, .2, 4, 8), body, s * .06, .29, -.02, 0, 0, -s * .15), mk(new T.BoxGeometry(.028, .17, .01), pink, s * .06, .29, .012, 0, 0, -s * .15)); }
    if (E.ears === 'bear') { const e = mk(new T.SphereGeometry(.06, 12, 8), body, s * .12, .12, -.02); e.scale.z = .55; hg.add(e); }
    if (E.ears === 'mouse') { hg.add(mk(new T.CylinderGeometry(.085, .085, .02, 20), body, s * .13, .14, -.02, Math.PI / 2, 0, 0), mk(new T.CylinderGeometry(.06, .06, .01, 20), pink, s * .13, .14, -.006, Math.PI / 2, 0, 0)); }
    if (E.ears === 'elf') hg.add(mk(new T.ConeGeometry(.035, .15, 8), skin, s * .19, .04, -.02, 0, 0, -s * 1.12));
    if (E.horns === 'devil') hg.add(mk(new T.ConeGeometry(.028, .11, 10), red, s * .075, .17, .03, .15, 0, -s * .35));
    if (E.horns === 'deer') { hg.add(mk(new T.CylinderGeometry(.011, .015, .2, 6), brown, s * .11, .23, 0, 0, 0, -s * .45)); hg.add(mk(new T.CylinderGeometry(.008, .01, .09, 6), brown, s * .13, .27, .04, .7, 0, -s * .2), mk(new T.CylinderGeometry(.008, .01, .08, 6), brown, s * .17, .31, .02, .5, 0, -s * .7)); }
    if (E.horns === 'ant') hg.add(mk(new T.CylinderGeometry(.006, .006, .17, 6), dark, s * .065, .23, .07, .3, 0, -s * .3), mk(new T.SphereGeometry(.022, 10, 8), xm(0xff5252, { emissive: 0xff1744, emissiveIntensity: .5 }), s * .093, .31, .095));
  }
  if (E.horns === 'uni') hg.add(mk(new T.ConeGeometry(.032, .22, 14), xm(0xfff2c4, { metalness: .4, roughness: .3, emissive: 0x664400, emissiveIntensity: .2 }), 0, .22, .14, .55, 0, 0));
  if (E.horns === 'halo') { const h = mk(new T.TorusGeometry(.12, .012, 8, 32), gold, 0, .34, 0, Math.PI / 2, 0, 0); h.castShadow = false; hg.add(h); r._skxH = h; }
  // burun
  if (E.nose === 'clown') hg.add(mk(new T.SphereGeometry(.045, 14, 10), xm(0xff1744, { roughness: .25 }), 0, -.01, .17));
  if (E.nose === 'long') hg.add(mk(new T.ConeGeometry(.025, .16, 10), skin, 0, -.01, .24, Math.PI / 2, 0, 0));
  if (E.nose === 'pig') { hg.add(mk(new T.CylinderGeometry(.045, .045, .03, 16), pink, 0, -.025, .172, Math.PI / 2, 0, 0)); for (const s of [-1, 1]) hg.add(mk(new T.SphereGeometry(.009, 6, 6), dark, s * .015, -.025, .188)); }
  if (E.nose === 'cat') { hg.add(mk(new T.ConeGeometry(.018, .025, 3), pink, 0, -.005, .172, Math.PI, 0, 0)); for (const s of [-1, 1]) for (const k of [-1, 0, 1]) hg.add(mk(new T.BoxGeometry(.11, .004, .004), dark, s * .1, -.03 + k * .014, .155, 0, -s * .3, s * k * .15)); }
  // yüz ifadesi
  const brow = (rz, y = .085) => { for (const s of [-1, 1]) hg.add(mk(new T.BoxGeometry(.05, .011, .012), dark, s * .06, y, .142, 0, 0, s * rz)); };
  const arc = (r0, y, up, z = .156, len = Math.PI) => hg.add(mk(new T.TorusGeometry(r0, .008, 6, 14, len), dark, 0, y, z, 0, 0, up ? Math.PI : 0));
  if (E.face === 'smile' || E.face === 'tongue') { arc(.04, -.045, true, .158); if (E.face === 'tongue') hg.add(mk(new T.CapsuleGeometry(.018, .03, 4, 8), pink, 0, -.095, .158, .5, 0, 0)); }
  if (E.face === 'sad') { arc(.035, -.1, false, .15); brow(-.35); }
  if (E.face === 'angry') { brow(.4); hg.add(mk(new T.BoxGeometry(.06, .01, .01), dark, 0, -.07, .155)); }
  if (E.face === 'wow') { hg.add(mk(new T.TorusGeometry(.022, .007, 6, 16), dark, 0, -.07, .155)); brow(0, .11); }
  if (E.face === 'cool') { for (const s of [-1, 1]) hg.add(mk(new T.BoxGeometry(.075, .045, .012), xm(0x111111, { metalness: .6, roughness: .2 }), s * .062, .035, .178)); hg.add(mk(new T.BoxGeometry(.05, .01, .01), dark, 0, .045, .18)); hg.add(mk(new T.TorusGeometry(.03, .007, 6, 12, Math.PI * .7), dark, .01, -.06, .157, 0, 0, Math.PI + .3)); }
  // kuyruk
  if (E.tail === 'cat') tg.add(tube([[0, 0, 0], [0, -.06, -.12], [0, .02, -.26], [0, .2, -.34], [0, .36, -.3]], .022, body));
  if (E.tail === 'fox') { tg.add(tube([[0, 0, 0], [0, -.08, -.15], [0, -.06, -.32], [0, .06, -.44]], .055, xm(0xff7a1a))); tg.add(mk(new T.SphereGeometry(.06, 12, 8), white, 0, .09, -.47)); }
  if (E.tail === 'devil') { tg.add(tube([[0, 0, 0], [0, -.15, -.15], [0, -.2, -.35], [0, -.05, -.5]], .012, red)); tg.add(mk(new T.ConeGeometry(.04, .08, 4), red, 0, -.01, -.53, -.8, 0, 0)); }
  if (E.tail === 'dino') { tg.add(mk(new T.ConeGeometry(.11, .6, 10), body, 0, -.06, -.3, -(Math.PI / 2 + .25), 0, 0)); for (let i = 0; i < 3; i++) tg.add(mk(new T.ConeGeometry(.025, .07, 4), xm(0x43a047), 0, .06 - i * .04, -.12 - i * .14)); }
  if (E.tail === 'bunny') tg.add(mk(new T.SphereGeometry(.07, 12, 10), white, 0, .02, -.04));
  // göbek
  const b = mk(new T.SphereGeometry(.1, 16, 12), body, 0, .2, .02); bg.add(b); r._skxB = b;
}
const exKey = () => ['ears', 'tail', 'horns', 'nose', 'face'].map(k => ST.ex[k]).join('|');
function exTick() {
  const r = G.playerRig; if (!r || !r.head || !r.hips || !r.bodyMat) return; const k = exKey();
  if (r._skxK !== k || !r._skx || r._skx[0].parent !== r.head) { try { exBuild(r); } catch (e) { console.warn('iskelet ekstra', e); } r._skxK = k; }
  const t = performance.now() / 1000, sp = r.lastO ? r.lastO.speed || 0 : 0, bl = ST.ex.belly;
  if (r._skxT) r._skxT.rotation.y = Math.sin(t * (sp > .5 ? 9 : 3)) * (sp > .5 ? .35 : .18);
  if (r._skxH) r._skxH.position.y = .34 + Math.sin(t * 2) * .012;
  if (r._skxB) { r._skxB.visible = bl > .02; r._skxB.scale.set(1 + .55 * bl, 1 + .35 * bl, .5 + 1.2 * bl); r._skxB.position.z = .02 + .07 * bl; }
}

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
  <div class="grpT">🎭 ${tt('Ekstralar', 'Extras')}</div>
  ${Object.keys(EXO).map(k => `<div class="hint">${EXL[k][0]} ${tt(EXL[k][1], EXL[k][2])}</div><div class="skStyles">${EXO[k].map(o => `<button type="button" data-ex="${k}:${o[0]}">${o[1]} ${tt(o[2], o[3])}</button>`).join('')}</div>`).join('')}
  ${sl('ex', 'belly', '🍔 ' + tt('Göbek', 'Belly'), 0, 1, .01)}
  <div class="grpT">✨ ${tt('Hazır karakterler', 'Presets')}</div>
  <div class="btns" id="skPre">${PRESETS.map((p, i) => `<button class="btn" data-pre="${i}">${p[0]} ${tt(p[1], p[2])}</button>`).join('')}<button class="btn" data-pre="rand">🎲 ${tt('Rastgele', 'Random')}</button><button class="btn" data-pre="reset">↺ ${tt('Sıfırla', 'Reset')}</button></div>
  </div>`);
  const box = $('skStudio');
  const show = () => { box.querySelectorAll('input[type=range]').forEach(i => { const v = ST[i.dataset.g][i.dataset.k]; if (document.activeElement !== i) i.value = v; const b = box.querySelector(`[data-v="${i.dataset.g}.${i.dataset.k}"]`); if (b) b.textContent = i.dataset.g === 'pose' ? (v > 0 ? '+' : '') + v.toFixed(2) : i.dataset.g === 'ex' ? Math.round(v * 100) + '%' : v.toFixed(2) + '×'; });
    box.querySelectorAll('[data-ex]').forEach(b => { const [k, v] = b.dataset.ex.split(':'); b.classList.toggle('on', ST.ex[k] === v); });
    box.querySelectorAll('[data-sty]').forEach(b => b.classList.toggle('on', b.dataset.sty === ST.style)); box.querySelectorAll('[data-idl]').forEach(b => b.classList.toggle('on', b.dataset.idl === ST.idle));
    box.querySelectorAll('[data-skp]').forEach(b => b.classList.toggle('on', G.SKP.mode === b.dataset.skp)); $('skBones').checked = ST.bones; $('skXray').checked = ST.xray; };
  box.addEventListener('input', e => { const i = e.target; if (!i.dataset || !i.dataset.g) return; ST[i.dataset.g][i.dataset.k] = +i.value; if (i.dataset.g === 'len') applyLen(); save(); show(); });
  box.addEventListener('change', e => { if (e.target.id === 'skBones') { ST.bones = e.target.checked; save(); } if (e.target.id === 'skXray') { ST.xray = e.target.checked; save(); } });
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); try { G.play('ui'); } catch (er) {}
    if (b.dataset.sty) { ST.style = b.dataset.sty; if (G.SKP.mode === 'idle') G.SKP.mode = 'walk'; }
    else if (b.dataset.idl) { ST.idle = b.dataset.idl; G.SKP.mode = 'idle'; }
    else if (b.dataset.skp) G.SKP.mode = b.dataset.skp;
    else if (b.dataset.ex) { const [k, v] = b.dataset.ex.split(':'); ST.ex[k] = v; }
    else if (b.dataset.pre) {
      const d = DEF(); d.bones = ST.bones; d.xray = ST.xray;
      if (b.dataset.pre === 'rand') { for (const k in d.len) d.len[k] = +(.75 + Math.random() * .6).toFixed(2); for (const p of POSE) d.pose[p[0]] = +((Math.random() - .5) * (p[4] - p[3]) * .35).toFixed(2); d.style = STYLES[Math.random() * STYLES.length | 0][0]; d.idle = IDLES[Math.random() * IDLES.length | 0][0]; d.anim.stride = +(.8 + Math.random() * .5).toFixed(2);
        for (const k in EXO) d.ex[k] = Math.random() < .45 ? EXO[k][1 + (Math.random() * (EXO[k].length - 1) | 0)][0] : 'none'; d.ex.belly = Math.random() < .3 ? +(Math.random()).toFixed(2) : 0; }
      else if (b.dataset.pre !== 'reset') { const p = PRESETS[+b.dataset.pre][3]; for (const g of ['len', 'pose', 'anim', 'ex']) Object.assign(d[g], p[g] || {}); if (p.style) d.style = p.style; if (p.idle) d.idle = p.idle; }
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
window.__iskelet = { ST, applyLen, pre, post, exBuild };
})(window.__sftG);
