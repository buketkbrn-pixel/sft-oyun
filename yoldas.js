/* 🧭 S.F.T · yoldas.js — çok oyunculuda arkadaşının yeri: ekranda görünmüyorsa kenarda onu gösteren ok, görünüyorsa başının üstünde işaret (adı ve uzaklığı).
   Işınlanma isteği: bilgisayarda 1 = evet, 2 = hayır; kalan süreyi ipte yürüyen çöp adam gösterir. */
(() => {
'use strict';
const boot = () => { const G = window.__sftG; if (!G || !G.THREE || !G.MP || !window.__ip || !G.XMAP || !document.getElementById('mpVote')) return setTimeout(boot, 400); try { init(G); } catch (e) { console.error('yoldas.js', e); } };
boot();
function init(G) {
const T = G.THREE, IP = window.__ip, tr = s => (G.adT ? G.adT(s) : s), v = new T.Vector3(), E = new Map(), K = document.createElement('div'); K.id = 'yoldas'; document.body.appendChild(K);
document.head.insertAdjacentHTML('beforeend', `<style>
#yoldas{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden}body.mgAcik #yoldas,body.dress #yoldas,body.admHud #yoldas,body.isinS #yoldas{display:none}
.yd{position:absolute;left:0;top:0;width:0;height:0;will-change:transform;transition:opacity .2s}.yd svg{position:absolute;left:-24px;top:-24px;width:48px;height:48px;overflow:visible}.yd .y{transform-box:view-box;transform-origin:24px 24px}.yd .y path{animation:ydN .9s ease-in-out infinite alternate}@keyframes ydN{to{translate:3px 0}}
.yd b{position:absolute;top:22px;left:-70px;width:140px;text-align:center;font:750 12.5px/1.25 system-ui,sans-serif;color:#fff;text-shadow:0 0 4px #0a1322,0 1px 3px #0a1322,0 0 2px #0a1322}.yd b span{display:block;font-weight:650;opacity:.92;font-variant-numeric:tabular-nums}.yd.g .y{display:none}.yd.g svg{width:26px;height:26px;left:-13px;top:-40px}.yd.g b{top:-14px}
body:not(#x) #mpVote{padding:52px 16px 12px!important;background:#111a2c!important;color:#f6f8fc!important;border:0!important;border-radius:14px!important;min-width:min(330px,88vw)!important;box-shadow:0 14px 36px rgba(6,12,24,.5)!important;animation:ipSal .62s cubic-bezier(.3,.7,.3,1) both!important;transform-origin:50% 0;overflow:hidden;font:600 15px/1.4 system-ui,sans-serif!important}
body:not(#x) #mpVote button{background:#1c2942!important;border:0!important;border-radius:10px!important;padding:9px 16px 9px 12px!important;min-height:44px;font-weight:700!important;transition:background .15s,transform .12s}body:not(#x) #mpVote button:active{transform:translateY(2px)}body:not(#x) #mpVote button.on{background:#e5332a!important;color:#fff!important}
#mpVote kbd{display:inline-grid;place-items:center;min-width:24px;height:24px;margin-right:8px;border-radius:6px;background:#f6f8fc;color:#111a2c;font:800 14px system-ui,sans-serif;box-shadow:0 2px 0 #7d93b3}body.touch #mpVote kbd{display:none}</style>`);

/* ---------- ok ---------- */
function el(id, q) { const d = document.createElement('div'); d.className = 'yd'; const c = q.color || 0x46e08a, cr = typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c; d.innerHTML = `<svg viewBox="0 0 48 48"><g class="y"><path d="M37 15 47 24 37 33" fill="none" stroke="#111a2c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M37 15 47 24 37 33" fill="none" stroke="#e5332a" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="24" cy="24" r="12" fill="${cr}" stroke="#111a2c" stroke-width="2.5"/><circle cx="20" cy="23" r="2" fill="#111a2c"/><circle cx="28" cy="23" r="2" fill="#111a2c"/></svg><b></b>`; K.appendChild(d); const o = { d, y: d.querySelector('.y'), b: d.querySelector('b'), x: 0, z: 0, t: '', c }; E.set(id, o); return o; }
function tik() {
  const M = G.MP, on = !__yoldas.kapali && M.on && M.started && !G.paused && !G.photoMode && !M.map && !M.ctlTgt, P = G.player.position, W = innerWidth, H = innerHeight; for (const [id, o] of E) if (!on || !M.players[id] || M.players[id].color !== o.c && M.players[id].color) { o.d.remove(); E.delete(id); } if (!on) return;
  const dik = H > W, L = 40, U = (dik ? 150 : 84), A = dik ? 210 : 74;   // üstteki düğmeler ve alttaki tuşlar boş kalsın
  for (const id in M.players) {
    if (id === M.me.id) continue; const q = M.players[id], h = q.av && q.av.holder, o = E.get(id) || el(id, q); if (!h || !h.visible) { o.d.style.opacity = 0; continue; }
    const p = h.position, d = Math.hypot(p.x - P.x, p.y - P.y, p.z - P.z); v.set(p.x, p.y + 2.35 * (h.scale.y || 1), p.z).project(G.camera); const arka = v.z > 1; let x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H; const ic = !arka && x > 14 && x < W - 14 && y > 14 && y < H - 20;
    o.d.classList.toggle('g', ic); o.d.style.opacity = ic && d < 14 ? 0 : 1; if (!ic) { let dx = x - W / 2, dy = y - H / 2; if (arka) { dx = -dx; dy = Math.abs(dy) + H * .3; } const c = (U + H - A) / 2, k = Math.min((W / 2 - L) / Math.max(1, Math.abs(dx)), (H - A - U) / 2 / Math.max(1, Math.abs(dy))); x = W / 2 + dx * k; y = c + dy * k; o.y.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; }
    if (o.ic === ic && !ic) { o.x += (x - o.x) * .3; o.z += (y - o.z) * .3; } else { o.x = x; o.z = y; } o.ic = ic; o.d.style.transform = `translate(${o.x.toFixed(1)}px,${o.z.toFixed(1)}px)`; const t = q.name + '|' + (d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'); if (t !== o.t) { o.t = t; const s = t.split('|'); o.b.textContent = s[0]; const e = document.createElement('span'); e.textContent = s[1]; o.b.appendChild(e); }
  }
}
G.XMAP.tick.push(tik);

/* ---------- istek: 1 evet, 2 hayır ---------- */
const V = document.getElementById('mpVote'), [ev, ha] = V.querySelectorAll('button[data-v]'); ev.innerHTML = `<kbd>1</kbd>👍 ${tr('Evet')}`; ha.innerHTML = `<kbd>2</kbd>👎 ${tr('Hayır')}`; const TL = IP.tel(V, 46), acik = () => V.style.display === 'block';
setInterval(() => { if (acik()) { const s = (+V.dataset.until - performance.now()) / 15000; TL.git(18 + Math.max(0, Math.min(1, 1 - s)) * (V.clientWidth - 36), V.dataset.id !== TL.id); TL.id = V.dataset.id; } }, 200);
addEventListener('keydown', e => { if (!acik() || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return; const b = { Digit1: ev, Numpad1: ev, Digit2: ha, Numpad2: ha }[e.code]; if (!b) return; e.preventDefault(); e.stopPropagation(); b.click(); try { G.play('ui'); } catch (x) {} }, true);
window.__yoldas = { tik, E };
}
})();
