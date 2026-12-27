/* 🧍 S.F.T · Uzun süre kıpırdamayınca (bekle.js)
   1. ve 2. dakikada karakter kamerayı gösterip "SFT!" der. 30 dakika hiç kıpırdamazsan oyunda neler yapabileceğinizi sayıp hesap sorar;
   konuşma bitince 1 dakika daha durursan üstüne meteor düşer. Bir tuşa basmak, dokunmak ya da yürümek süreyi sıfırlar.
   💤 Admin → En iyi hileler → AFK modu: aynısını 10 saniye hareketsizlikten sonra, 5'er saniye arayla yapar. */
(() => {
'use strict';
const G = window.__sftG; if (!G || window.__bekle) return;
const T = G.THREE, PI = Math.PI, tt = (a, b) => G.LANG === 'en' ? b : a, on = (o, k) => { try { return !!(window[o] && (typeof window[o][k] === 'function' ? window[o][k]() : window[o][k])); } catch (e) { return false; } };
const B = { t: 0, n: 0, sp: null, say: '', sayT: 0, pt: 0, end: 0, met: 0, src: null, at: new T.Vector3(), key: '' }, BUF = {}, SURE = [60, 120, 1800, 60], AFK = [10, 17.6, 25.2, 5];   // 1. SFT, 2. SFT, konuşma (sn) · konuşmadan sonra meteor
// [başlangıç sn, süre sn, Türkçe, İngilizce, duruş: 0 kamerayı göster · 1 kollar açık · 2 kollar yukarı]
const L = [
  [0.0, 3.61, "Hey! Sen! Evet, sana diyorum, ekranın arkasındaki!", "Hey! You! Yes, you, behind the screen!", 0],
  [4.06, 4.48, "Tam yarım saattir burada dikiliyorum. Yarım saat! Ayaklarım kök saldı.", "I have been standing here for half an hour. Half an hour! I am growing roots.", 1],
  [9.09, 2.78, "Bu oyunda neler yapabilirdik, haberin var mı senin?", "Do you know what we could have done in this game?", 0],
  [12.27, 4.76, "Garajda onlarca araç var. Arabaya binip drift atabilirdik. Niye atmadık?", "There are dozens of vehicles in the garage. We could have drifted. Why didn't we?", 0],
  [17.53, 3.35, "Motorun üstünde ayağa kalkıp sörf yapabilirdik. Niye yapmadık?", "We could have surfed standing on a motorbike. Why didn't we?", 2],
  [21.38, 3.89, "Dönüşgen araçla bir anda uçağa, tanka, helikoptere dönüşebilirdik!", "With the shifter we could have turned into a plane, a tank, a helicopter!", 1],
  [25.72, 5.69, "Goril olup ağaçlara tırmanabilirdik. Dev olup şehri titretebilirdik. Uçabilirdik, uçabilirdik!", "We could have climbed trees as a gorilla. Shaken the city as a giant. We could have flown. Flown!", 2],
  [31.86, 4.83, "Canavar arenası orada duruyor. Zindan orada duruyor. Uzay bile var, uzay!", "The monster arena is right there. The dungeon is right there. There is even space, space!", 0],
  [37.19, 5.37, "Kendi binamızı yapabilirdik. Komşuda çay içebilirdik. Adam çayı demledi, hâlâ bekliyor!", "We could have built our own place. Had tea at the neighbour's. The man made tea, he is still waiting!", 1],
  [43.12, 2.67, "Arkadaşlarını çağırıp hep birlikte oynayabilirdik.", "We could have called your friends and played together.", 1],
  [46.24, 4.04, "Peki biz ne yaptık? Hiçbir şey! Durduk. Taş gibi durduk!", "And what did we do? Nothing! We stood. We stood like a rock!", 1],
  [50.97, 3.14, "Şimdi bana hesap ver. Niye yapmadın? Niye?", "Now explain yourself. Why didn't you? Why?", 0],
  [54.81, 4.47, "Bak, bir dakikan var. Bir tuşa bas, kıpırda, zıpla, ne yaparsan yap.", "Look, you have one minute. Press a key, move, jump, do anything.", 0],
  [59.73, 4.23, "Yoksa gökyüzünden bir şey gelecek. Benden söylemesi. SFT!", "Or something will come from the sky. Just saying. SFT!", 0]];
document.body.insertAdjacentHTML('beforeend', '<div id="bkB" class="bub me" style="max-width:min(360px,78vw);text-align:center;z-index:7"></div>');
const E = document.getElementById('bkB'), V = new T.Vector3();
function ses(f) {   // karakterin sesi
  const c = G.AU.ctx; if (!c || c.state !== 'running' || G.ADM.mute) return; const go = b => { sus(); const s = B.src = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 1.15; s.connect(g); g.connect(G.AU.out); s.start(); };
  if (BUF[f]) return go(BUF[f]); fetch('audio/' + f + '.mp3').then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => c.decodeAudioData(a, ok, no))).then(b => { BUF[f] = b; if (B.say) go(b); }).catch(() => {});
}
function sus() { if (B.src) { try { B.src.stop(); } catch (e) {} B.src = null; } }
function sifir() { if (B.sp || B.sayT > 0) sus(); B.t = B.n = B.end = B.met = B.sayT = B.pt = 0; B.sp = null; B.say = ''; }
for (const ev of ['keydown', 'pointerdown', 'touchstart', 'wheel']) addEventListener(ev, () => { if (B.t) sifir(); }, { capture: true, passive: true });
const uygun = () => G.started && !G.paused && !G.ADM.open && !G.dead && G.onGround && !G.RIDE.on && !G.sitting && !G.gSit && !G.GOR_ON && !G.CINE && !G.RACE_LOCK && !G.inRoyale && !G.inMaker && !on('__kontrol', 'on') && !on('__mac', 'on') && !on('__cos', 'on') && !on('__olum', 'on');
function de(s, d) { B.say = s; B.sayT = d; }
function meteor() {   // gökten tam üstüne
  const P = G.player.position, a = Math.random() * 6.283, dur = 2.2; B.met = dur; G.admFxInit().mets.push({ t: 0, tx: P.x, tz: P.z, ty: P.y, sx: P.x + Math.cos(a) * 60, sz: P.z + Math.sin(a) * 60, sy: P.y + 110, dur, big: true }); G.play('boost');
}
function ol() { const A = G.ADM, k = [A.god, A.bubbleShield, window.__rcSafe]; A.god = A.bubbleShield = false; window.__rcSafe = 0; try { G.damagePlayer(1e9, V.set(0, 0, 0)); } finally { [A.god, A.bubbleShield, window.__rcSafe] = k; } }
G.XMAP.tick.push(dt => {
  const P = G.player.position; if (!dt) { if (B.src && G.paused) sifir(); E.style.display = 'none'; return; }
  if (B.met > 0) { B.met -= dt; if (B.met <= 0) { if (!G.dead) ol(); sifir(); } }
  else if (!uygun() || P.distanceToSquared(B.at) > .16 || B.key !== G.curKey) { if (B.t) sifir(); B.at.copy(P); B.key = G.curKey; }
  else {
    B.t += dt; const Z = G.ADM.afk ? AFK : SURE;
    if (B.n < 2 && B.t > Z[B.n]) { B.n++; de('SFT!', 2.6); B.pt = 2.6; ses('sft_sesr' + B.n); }
    if (B.t > Z[2] && !B.sp && !B.end) { B.sp = { t: 0, i: -1 }; B.say = '…'; ses('sft_hesap'); }
    if (B.sp) { const S = B.sp; S.t += dt; while (S.i + 1 < L.length && S.t >= L[S.i + 1][0]) { S.i++; const q = L[S.i]; de(tt(q[2], q[3]), q[1] + .6); } B.pt = .3; if (S.t > L[L.length - 1][0] + L[L.length - 1][1] + .5) { B.sp = null; B.end = Z[3]; } }
    else if (B.end > 0 && (B.end -= dt) <= 0) { meteor(); de('☄️ …', 2.2); B.pt = 2.2; }
  }
  if (B.pt > 0) {   // kameraya dön, kolunla göster
    B.pt -= dt; const c = G.camera.position, dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz), i = B.sp && B.sp.i >= 0 ? L[B.sp.i][4] : 0; if (d > .8) { G.facing += G.wrapAng(Math.atan2(dx, dz) + (i ? 0 : .38) - G.facing) * (1 - Math.exp(-7 * dt)); const e = Math.atan2(c.y - P.y - 1.35, d); G.DRESS.poseT = .15; G.DRESS.pose = i === 1 ? { R: [-.7, -.6, -.75 + Math.sin(G.elapsed * 7) * .12], L: [-.7, .6, -.75 + Math.cos(G.elapsed * 7) * .12], k: 10 } : i === 2 ? { R: [0, -2.6 + Math.sin(G.elapsed * 9) * .15, -.25], L: [0, 2.6 - Math.sin(G.elapsed * 9) * .15, -.25], k: 12 } : { R: [-PI / 2 - e - .16 + Math.sin(G.elapsed * 8) * (B.sp ? .1 : .16), -.1, 0], L: [.25, .5, -1.5], k: 14 }; }
  }
  if (B.sayT > 0) { B.sayT -= dt; if (B.sayT <= 0) B.say = ''; }
  if (!B.say) { if (E.style.display !== 'none') E.style.display = 'none'; return; } if (E.textContent !== B.say) E.textContent = B.say;
  G.playerRig.head.getWorldPosition(V); V.y += .34; const near = V.distanceTo(G.camera.position) < .9; V.project(G.camera); const x = near || V.z > 1 ? innerWidth / 2 : (V.x + 1) / 2 * innerWidth, y = near || V.z > 1 ? innerHeight - 150 : (1 - V.y) / 2 * innerHeight; E.style.display = 'block'; const w = E.offsetWidth / 2 + 8; E.style.left = Math.max(w, Math.min(innerWidth - w, x)) + 'px'; E.style.top = Math.max(E.offsetHeight + 56, y) + 'px';
});
window.__bekle = B;
})();
