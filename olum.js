/* 💀 S.F.T · Ölüm ekranı (olum.js) — ölünce animasyonlu "ÖLDÜN" yazar, kendiliğinden köye dönülmez. Üç seçenek:
   🏡 Köye dön (odada arkadaşların oylamasıyla) · 👁️ İzleyici modu (arkadaşlarını ya da serbest kamerayla dünyayı izle) · ✨ Yeniden doğ (40 para, olduğun yerde).
   Botlar, admin ya da "yerinde diril" özelliği seni kaldırırsa ekran kendiliğinden kapanır. Battle royale, harita yapıcı ve Süper Macera kendi kurallarını kullanır. */
(function (G) {
'use strict';
const T = G.THREE, $ = id => document.getElementById(id), tt = (a, b) => G.LANG === 'en' ? b : a, COST = 40;
const O = { on: false, spec: false, how: '', wait: 0, i: 0, t: 0, d: 6, p: new T.Vector3(), c: new T.Vector3(), keep: null };
const mpBusy = () => { const M = G.MP; return !!(M && M.on && M.started && Object.keys(M.players).length > 1); };
const use = () => G.started && !G.inRoyale && !(G.inMaker && window.__mk) && !(window.__mac && __mac.on());

document.head.insertAdjacentHTML('beforeend', `<style>
#olm{position:fixed;inset:0;z-index:44;display:none;color:#fff;font-family:system-ui,sans-serif;-webkit-user-select:none;user-select:none}#olm.on{display:block}
#olm .bg{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,rgba(90,0,0,.35),rgba(20,0,0,.82) 62%,rgba(0,0,0,.95));animation:olmBg 1.1s ease-out both}
@keyframes olmBg{0%{opacity:0;background-color:rgba(255,0,0,.55)}35%{opacity:1;background-color:rgba(160,0,0,.4)}100%{opacity:1;background-color:transparent}}
#olm .bx{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;box-sizing:border-box}
#olm .sk{font-size:clamp(44px,11vh,84px);line-height:1;animation:olmSk .9s .15s cubic-bezier(.2,1.5,.4,1) both}
@keyframes olmSk{0%{opacity:0;transform:scale(5) rotate(-40deg)}100%{opacity:1;transform:none}}
#olm .tt{display:flex;font-weight:900;font-size:clamp(56px,17vw,150px);line-height:1;letter-spacing:.04em;color:#ff2b2b;text-shadow:0 0 18px rgba(255,30,30,.75),0 6px 0 #5a0000,0 12px 26px #000}
#olm .tt i{font-style:normal;display:inline-block;animation:olmL .62s cubic-bezier(.2,1.6,.35,1) both,olmP 2.6s ease-in-out infinite}
@keyframes olmL{0%{opacity:0;transform:translateY(-70vh) rotate(-24deg) scale(2)}62%{opacity:1;transform:translateY(8%) scale(1.12,.84)}80%{transform:translateY(-5%) scale(.97,1.04)}100%{opacity:1;transform:none}}
@keyframes olmP{0%,100%{filter:brightness(1)}50%{filter:brightness(1.45)}}
#olm .sb{font-size:15px;opacity:0;animation:olmUp .5s .95s ease-out both;text-align:center;min-height:20px}
#olm .bt{display:flex;flex-direction:column;gap:10px;width:min(340px,88vw)}
#olm button{font:700 16px system-ui,sans-serif;color:#fff;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);border-radius:14px;padding:13px 16px;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#olm .bt button{opacity:0;animation:olmUp .45s ease-out both}#olm .bt button:nth-child(1){animation-delay:1.05s}#olm .bt button:nth-child(2){animation-delay:1.17s}#olm .bt button:nth-child(3){animation-delay:1.29s}
@keyframes olmUp{0%{opacity:0;transform:translateY(26px)}100%{opacity:1;transform:none}}
#olm button small{display:block;font-weight:500;font-size:12px;opacity:.8;margin-top:2px}#olm button.pay{background:linear-gradient(135deg,#e5332a,#e63946);border-color:#ffd166}#olm button.no{filter:grayscale(.8);opacity:.6!important}
#olm button.sh{animation:olmSh .35s!important;opacity:1!important}@keyframes olmSh{25%{transform:translateX(-8px)}50%{transform:translateX(8px)}75%{transform:translateX(-5px)}}
#olm .sp{display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));width:min(420px,95vw);flex-direction:column;gap:7px;pointer-events:auto}
#olm .sp .r{display:flex;gap:7px}#olm .sp button{padding:9px 10px;font-size:13.5px;background:rgba(14,18,30,.86);flex:1}#olm .sp .nx{flex:0 0 46px;font-size:18px}#olm .sp .nm{flex:1;display:flex;align-items:center;justify-content:center;border-radius:14px;background:rgba(14,18,30,.86);font:700 14px system-ui;text-align:center;padding:0 6px}#olm .sp button.pay{background:linear-gradient(135deg,#e5332a,#e63946)}
#olm.spec{pointer-events:none}#olm.spec .bg,#olm.spec .bx{display:none}#olm.spec .sp{display:flex}#olm.spec::before{content:'';position:absolute;inset:0;box-shadow:inset 0 0 120px rgba(120,0,0,.55)}
body.olmSpec #joyBase{bottom:calc(130px + env(safe-area-inset-bottom))}body.olmSpec #touchUI .tb{display:none!important}
@media(max-height:480px){#olm .bx{gap:8px}#olm .sk{display:none}#olm .tt{font-size:64px}#olm .bt{flex-direction:row;width:min(720px,94vw)}#olm .bt button{flex:1;padding:9px 8px;font-size:14px}}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="olm"></div>');
const E = $('olm');
for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) E.addEventListener(ev, e => { if (!O.spec || e.target.closest('.sp')) e.stopPropagation(); }, { passive: true });

const coins = () => { try { return Math.floor(G.PROGC.coins || 0); } catch (e) { return 0; } };
function html() {
  const w = tt('ÖLDÜN', 'YOU DIED');
  E.innerHTML = `<div class="bg"></div><div class="bx"><div class="sk">💀</div><div class="tt">${[...w].map((c, i) => `<i style="animation-delay:${.18 + i * .09}s,${1.4 + i * .12}s">${c === ' ' ? '&nbsp;' : c}</i>`).join('')}</div><div class="sb"></div>
  <div class="bt"><button data-o="hub">🏡 ${tt('Köye dön', 'Return to village')}<small></small></button><button data-o="spec">👁️ ${tt('İzleyici modu', 'Spectate')}</button><button data-o="pay" class="pay">✨ ${tt('Yeniden doğ', 'Respawn')} · ${COST} 🪙<small></small></button></div></div>
  <div class="sp"><div class="r"><button class="nx" data-o="prev">◀</button><div class="nm"></div><button class="nx" data-o="next">▶</button></div><div class="r"><button data-o="hub">🏡 ${tt('Köye dön', 'Village')}</button><button data-o="pay" class="pay">✨ ${tt('Yeniden doğ', 'Respawn')} · ${COST} 🪙</button></div></div>`;
  E.querySelector('.tt').style.fontSize = w.length > 6 ? 'clamp(38px,11vw,110px)' : '';
}
function sync(txt) {
  const c = coins(), v = mpBusy(), s = E.querySelector('.sb'); if (!s) return;
  const a = E.querySelector('.bt [data-o=hub] small'); a.textContent = O.wait ? tt('🗳️ Oylama sürüyor…', '🗳️ Vote in progress…') : v ? tt('Oylama geçerse herkes köye döner', 'If the vote passes, everyone returns') : tt('Ücretsiz', 'Free');
  E.querySelector('.bt [data-o=pay] small').textContent = `${tt('Olduğun yerde', 'Right where you are')} · ${tt('paran', 'coins')}: ${c === Infinity ? '∞' : c} 🪙`;
  for (const b of E.querySelectorAll('[data-o=pay]')) b.classList.toggle('no', c < COST);
  if (txt != null) s.textContent = txt; const nm = E.querySelector('.nm'); if (nm && O.spec) { const q = tgs()[O.i]; nm.textContent = (q ? '👁️ ' + q.n : '🎥 ' + tt('Serbest kamera', 'Free camera')) + (O.wait ? ' · 🗳️' : ''); }
}
function open() {
  if (O.on || !use()) return; O.on = true; O.spec = false; O.how = ''; O.wait = 0; O.i = 0; html(); E.className = 'on'; sync('');
  try { if (document.pointerLockElement) document.exitPointerLock(); G.clearInputs(); } catch (e) {}
  try { if (G.inCity) G.cityDied(); } catch (e) {}
  try { G.play('fall', { gain: .7 }); G.play('boom', { gain: .4 }); G.shake = Math.max(G.shake, .5); } catch (e) {}
}
function close() {
  if (!O.on) return; O.on = false; if (O.spec) specOff(); E.className = ''; E.innerHTML = ''; O.wait = 0;
  try { G.clearInputs(); if (!G.touchMode && !G.lockFailed && !G.paused) G.tryLock(); } catch (e) {}
}
function goHub() { O.how = 'hub'; O.wait = 0; try { G.teleport(false, () => { G.deathRevive(); }); } catch (e) { G.deathRevive(); } }
function hub() {
  if (!mpBusy()) { goHub(); return; }
  if (O.wait) return; if (G.MP.vote) { say('🗳️ ' + tt('Başka bir oylama sürüyor, bitince dene', 'Another vote is running, try after it')); return; }
  O.wait = performance.now(); G.mpSend({ t: 'vs', key: 'hub', dv: 1 }); sync(tt('🗳️ Arkadaşların oyluyor…', '🗳️ Your friends are voting…'));
}
function voted(ok) { O.wait = 0; if (!O.on || !G.dead) return; if (ok) goHub(); else say('🗳️ ' + tt('Oylama geçmedi. Tekrar deneyebilir, izleyebilir ya da 40 paraya doğabilirsin.', 'Vote failed. Try again, spectate, or respawn for 40 coins.')); }
function say(t) { sync(t); if (O.spec) G.showMsg(t, 2.6); }
function pay(b) {
  if (!G.dead || G.teleporting) return; if (!G.progSpend(COST)) { for (const q of E.querySelectorAll('[data-o=pay]')) { q.classList.remove('sh'); void q.offsetWidth; q.classList.add('sh'); } say(`🪙 ${tt('Paran yetmiyor', 'Not enough coins')} (${coins()} / ${COST})`); return; }
  O.how = 'pay'; const P = G.player.position; try { P.y = Math.max(P.y, G.groundAt(P.x, P.z, P.y + 1.5)); } catch (e) {} G.vel.set(0, 0, 0); G.vy = 0; G.deathRevive(); window.__rcSafe = G.elapsed + 3;
  try { G.play('magic'); for (let i = 0; i < 40; i++) G.spawnDust(P.x, P.y + Math.random() * 2, P.z, .8, 2.6, 0, 0, i % 2 ? 0xffd166 : 0xfff3c4); } catch (e) {}
  G.showMsg(`✨ ${tt('Yeniden doğdun', 'You are back')} · −${COST} 🪙`, 2);
}

/* ---------- 👁️ izleyici ---------- */
function tgs() {   // 0: serbest kamera · sonra odadaki arkadaşlar, tek başınaysan yakındaki insanlar
  const L = [null], M = G.MP; if (M && M.on) for (const id in M.players) { const p = M.players[id]; if (id !== M.me.id && p.av && p.av.holder.visible) L.push({ n: p.name, h: p.av.holder }); }
  if (L.length === 1) { const P = G.player.position, A = []; for (const n of (G.inCity ? G.CITY.peds || [] : G.npcs || [])) if (n.holder && n.holder.visible && n.holder.parent && !n.dead) A.push(n); A.sort((a, b) => a.holder.position.distanceToSquared(P) - b.holder.position.distanceToSquared(P)); for (const n of A.slice(0, 12)) L.push({ n: n.name || tt('Köylü', 'Villager'), h: n.holder }); }
  return L;
}
function spec() {
  if (O.spec) return; O.spec = true; E.classList.add('spec'); document.body.classList.add('olmSpec'); O.p.copy(G.camera.position); O.p.y += 1.5; O.c.copy(O.p); O.i = tgs().length > 1 && mpBusy() ? 1 : 0; O.keep = G.camera.near; G.fx.api.setCam(cam); sync();
  G.showMsg(G.touchMode ? tt('👁️ Sürükle: bak · joystick: uç · ◀ ▶: kişi değiştir', '👁️ Drag to look · joystick to fly · ◀ ▶ to switch') : tt('👁️ Fareyle sürükle: bak · WASD, Boşluk, C: uç · ◀ ▶: kişi değiştir', '👁️ Drag to look · WASD, Space, C to fly · ◀ ▶ to switch'), 3);
}
function specOff() { O.spec = false; E.classList.remove('spec'); document.body.classList.remove('olmSpec'); try { G.fx.api.setCam(null); } catch (e) {} }
function cam(dt) {
  if (!O.spec) return; const L = tgs(); if (O.i >= L.length) O.i = 0; const q = L[O.i], c = G.camera, y = G.yaw, p = Math.max(-1.3, Math.min(1.4, G.pitch)), cp = Math.cos(p), f = O.v || (O.v = new T.Vector3()); f.set(-Math.sin(y) * cp, -Math.sin(p), -Math.cos(y) * cp);
  if (q) { const s = Math.max(1, q.h.scale.x), H = q.h.position; O.p.set(H.x, H.y + 1.5 * s, H.z).addScaledVector(f, -O.d * s); O.c.lerp(O.p, 1 - Math.exp(-9 * dt)); const g = G.groundAt(O.c.x, O.c.z, O.c.y + .3) + .3; if (O.c.y < g) O.c.y = g; c.position.copy(O.c); c.lookAt(H.x, H.y + 1.5 * s, H.z); O.p.copy(O.c); return; }
  const k = G.keys, j = G.joy || { x: 0, y: 0 }, fw = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - (j.y || 0), sd = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + (j.x || 0), up = (k.Space ? 1 : 0) - (k.KeyC ? 1 : 0), v = (k.ShiftLeft ? 34 : 13) * dt;
  O.p.addScaledVector(f, fw * v); O.p.x += Math.cos(y) * sd * v; O.p.z -= Math.sin(y) * sd * v; O.p.y += up * v; const g = G.groundAt(O.p.x, O.p.z, O.p.y + .5) + .4; if (O.p.y < g) O.p.y = g;
  O.c.copy(O.p); c.position.copy(O.p); c.lookAt(O.p.x + f.x, O.p.y + f.y, O.p.z + f.z);
}
let drag = null;   // 🖱️ fareyle bakış (dokunmatikte oyunun kendi bakışı çalışır)
addEventListener('pointerdown', e => { if (O.spec && e.pointerType === 'mouse' && e.target === G.renderer.domElement) { drag = { x: e.clientX, y: e.clientY }; e.stopImmediatePropagation(); } }, true);
for (const n of ['mousedown', 'click']) addEventListener(n, e => { if (O.spec && e.target === G.renderer.domElement) e.stopImmediatePropagation(); }, true);
addEventListener('pointermove', e => { if (!drag || !O.spec) return; G.yaw = G.yaw - (e.clientX - drag.x) * .005; G.pitch = Math.max(-1.3, Math.min(1.4, G.pitch + (e.clientY - drag.y) * .005)); drag.x = e.clientX; drag.y = e.clientY; }, true);
addEventListener('pointerup', () => { drag = null; }, true);

E.addEventListener('click', e => {
  const b = e.target.closest('[data-o]'); if (!b) return; e.stopPropagation(); G.play('ui'); const k = b.dataset.o;
  if (k === 'hub') hub(); else if (k === 'pay') pay(b); else if (k === 'spec') spec(); else { const n = tgs().length; O.i = (O.i + (k === 'next' ? 1 : n - 1)) % n; O.c.copy(G.camera.position); O.p.copy(O.c); } if (O.on) sync();
});
G.XMAP.tick.push((dt, rdt) => {
  if (!O.on) return; if (!G.dead) { close(); return; }   // bot, admin ya da büyü diriltti
  if (O.spec) G.fx.api.setCam(cam); if (O.wait && performance.now() - O.wait > 21000) { O.wait = 0; sync(''); }
  O.t -= rdt; if (O.t <= 0) { O.t = .4; sync(); }
});
window.__olum = { use, open, close, voted, spec, O, COST, get how() { return O.how; }, get on() { return O.on; } };
})(window.__sftG);
