/* 📱 S.F.T · arayuz.js — Android 15 (Material 3) görünümü + ⌫ Delete / geri hareketiyle “bulunduğun yerden çık” + 🛡️ akıllı kasma önleyici.
   · Bütün paneller, menüler, düğmeler, anahtarlar (switch), kaydırıcılar, seçim kutuları ve bildirimler Android 15 gibi görünür;
     tema rengi seçilebilir (dinamik renk). Görünüm: Android 15 → Android 12 → Klasik (duraklat menüsü).
   · ⌫ Delete / Backspace (yazı yazmıyorken) ve telefonda geri hareketi: en üstteki pencereyi kapatır (✕'e basmana gerek yok) →
     duraklat menüsünü kapatır → başka bir bölgedeysen iki kez basınca köye döner → köyde duraklat menüsünü açar.
   · 🛡️ Akıllı kasma önleyici: kare hızı uzun süre düşük kalırsa önce ışık hüzmeleri ve parlama, sonra yumuşak gölge ve canlı filtre,
     en son gölge çözünürlüğü kısılır; ekranda olmayan insanlar yavaşlar. Düzelince sırayla geri açılır. Bölge değişince gölgelendiriciler
     önceden hazırlanır (ilk bakışta takılma olmaz). */
(() => {
'use strict';
const boot = () => { const G = window.__sftG; if (!G || !G.THREE || !G.renderer || !G.tabPressed || !document.body) return setTimeout(boot, 300); try { init(G); } catch (e) { console.error('arayuz.js', e); } };
boot();
function init(G) {
  const tr = s => (G.adT ? G.adT(s) : s), ls = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, lg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const snack = (t, d = 1.6) => { try { G.showMsg(t, d); } catch (e) {} };

  /* =================== 🎨 ANDROID 15 TEMASI =================== */
  const UI = { mode: lg('sftTema', 'a15'), hue: +lg('sftTemaRenk', '265') };
  const SEEDS = [265, 210, 150, 25, 340];
  const css = document.createElement('style'); css.id = 'sftA15css';
  css.textContent = `
body.a15{--m3-font:'Google Sans','Roboto','Segoe UI',system-ui,sans-serif;font-family:var(--m3-font)}
body.a15 .m3card{background:var(--m3-sc1)!important;color:var(--m3-on)!important;border-radius:28px!important;border:0!important;box-shadow:0 1px 3px rgba(0,0,0,.3),0 8px 28px rgba(0,0,0,.38)!important;font-family:var(--m3-font)!important;backdrop-filter:none!important}
body.a15 .m3card.m3hud{background:color-mix(in srgb,var(--m3-sc2) 86%,transparent)!important;border-radius:24px!important;box-shadow:0 2px 10px rgba(0,0,0,.3)!important}
body.a15 .m3scrim{background:rgba(8,6,14,.42)!important;backdrop-filter:blur(8px) saturate(1.1)!important;-webkit-backdrop-filter:blur(8px)!important}
body.a15 .m3card h1,body.a15 .m3card h2,body.a15 .m3card h3{font-family:var(--m3-font)!important;font-weight:400!important;letter-spacing:0!important;color:var(--m3-on)!important}
body.a15 .m3b{position:relative;overflow:hidden;background:var(--m3-sc3)!important;color:var(--m3-on)!important;border:0!important;border-radius:999px!important;font-family:var(--m3-font)!important;font-weight:500!important;box-shadow:none!important;transition:background .2s,border-radius .25s cubic-bezier(.2,.9,.3,1.2),transform .15s!important}
body.a15 .m3b:hover{background:var(--m3-sc4)!important}
body.a15 .m3tile{background:var(--m3-sc2)!important;color:var(--m3-on)!important;border:0!important;border-radius:20px!important;box-shadow:none!important;font-family:var(--m3-font)!important;transition:background .2s,border-radius .25s,transform .15s!important}body.a15 .m3tile:hover{background:var(--m3-sc3)!important}body.a15 .m3tile:active{border-radius:28px!important;transform:scale(.98)}
body.a15 .m3b:active{border-radius:14px!important;transform:scale(.97)}
body.a15 .m3b.m3pri{background:var(--m3-pri)!important;color:var(--m3-onpri)!important}
body.a15 .m3b small{color:inherit!important;opacity:.72}
body.a15 .m3x{width:40px!important;height:40px!important;min-width:40px!important;padding:0!important;border-radius:50%!important;background:var(--m3-sc3)!important;color:var(--m3-onv)!important;border:0!important;font-size:18px!important;line-height:40px!important;display:inline-flex!important;align-items:center;justify-content:center;box-shadow:none!important;transition:background .2s,transform .15s!important}
body.a15 .m3x:hover{background:var(--m3-sc4)!important;color:var(--m3-on)!important}body.a15 .m3x:active{transform:scale(.9)}
body.a15 input[type=checkbox]:not(.m3keep){-webkit-appearance:none;appearance:none;width:52px;height:32px;min-width:52px;border-radius:16px;background:var(--m3-sc4);border:2px solid var(--m3-out);position:relative;cursor:pointer;vertical-align:middle;margin:2px 8px 2px 0;transition:background .2s,border-color .2s;flex:0 0 auto}
body.a15 input[type=checkbox]:not(.m3keep)::before{content:'';position:absolute;left:6px;top:50%;width:16px;height:16px;border-radius:50%;background:var(--m3-out);transform:translateY(-50%);transition:all .22s cubic-bezier(.2,.9,.3,1.25)}
body.a15 input[type=checkbox]:not(.m3keep):checked{background:var(--m3-pri);border-color:var(--m3-pri)}
body.a15 input[type=checkbox]:not(.m3keep):checked::before{left:22px;width:24px;height:24px;background:var(--m3-onpri)}
body.a15 input[type=checkbox]:not(.m3keep):checked::after{content:'✓';position:absolute;left:28px;top:50%;transform:translateY(-52%);font:700 13px var(--m3-font);color:var(--m3-pri)}
body.a15 input[type=checkbox]:not(.m3keep):active::before{width:28px;height:28px}
body.a15 input[type=range]{-webkit-appearance:none;appearance:none;height:44px;background:transparent;cursor:pointer;--p:50%}
body.a15 input[type=range]::-webkit-slider-runnable-track{height:16px;border-radius:8px;background:linear-gradient(90deg,var(--m3-pri) 0,var(--m3-pri) calc(var(--p) - 6px),transparent calc(var(--p) - 6px),transparent calc(var(--p) + 6px),var(--m3-secc) calc(var(--p) + 6px))}
body.a15 input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:4px;height:44px;margin-top:-14px;border-radius:2px;background:var(--m3-pri);box-shadow:none}
body.a15 input[type=range]::-moz-range-track{height:16px;border-radius:8px;background:var(--m3-secc)}body.a15 input[type=range]::-moz-range-progress{height:16px;border-radius:8px;background:var(--m3-pri)}
body.a15 input[type=range]::-moz-range-thumb{width:4px;height:44px;border:0;border-radius:2px;background:var(--m3-pri)}
body.a15 select{-webkit-appearance:none;appearance:none;background:var(--m3-sc3) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23cac4d0' stroke-width='2' fill='none'/%3E%3C/svg%3E") no-repeat right 12px center!important;color:var(--m3-on)!important;border:1px solid var(--m3-outv)!important;border-radius:12px!important;padding:8px 34px 8px 12px!important;font-family:var(--m3-font)!important}
body.a15 input[type=text],body.a15 input[type=search],body.a15 input[type=number],body.a15 input[type=password],body.a15 textarea{background:var(--m3-sc3)!important;color:var(--m3-on)!important;border:0!important;border-bottom:2px solid var(--m3-onv)!important;border-radius:12px 12px 4px 4px!important;font-family:var(--m3-font)!important;outline:none}
body.a15 input[type=text]:focus,body.a15 textarea:focus{border-bottom-color:var(--m3-pri)!important}
body.a15 #msg{background:var(--m3-inv)!important;color:var(--m3-oninv)!important;border-radius:12px!important;font-family:var(--m3-font)!important;font-weight:500!important;box-shadow:0 4px 16px rgba(0,0,0,.4)!important}
body.a15 #pause .pbox{background:var(--m3-sc1)!important;border-radius:28px!important}
body.a15 #pause button{border-radius:999px!important;background:var(--m3-sc3)!important;transition:border-radius .25s cubic-bezier(.2,.9,.3,1.2),background .2s!important}
body.a15 #pause button:active{border-radius:16px!important}
body.a15 #pause #pResume{background:var(--m3-pri)!important;color:var(--m3-onpri)!important}
body.a15 #pause h2{font:400 24px var(--m3-font)!important}
body.a15 #btnPause,body.a15 #btnInv,body.a15 #btnCar,body.a15 #btnFull,body.a15 #btnFp,body.a15 #btnAdmin{border-radius:16px!important;background:color-mix(in srgb,var(--m3-sc2) 82%,transparent)!important;color:var(--m3-on)!important;border:0!important;box-shadow:0 2px 8px rgba(0,0,0,.28)!important}
body.a15 ::-webkit-scrollbar{width:6px;height:6px}body.a15 ::-webkit-scrollbar-thumb{background:var(--m3-outv);border-radius:3px}body.a15 ::-webkit-scrollbar-track{background:transparent}
body.a15 .m3in{animation:m3in .34s cubic-bezier(.05,.7,.1,1) both}
@keyframes m3in{from{opacity:0;scale:.92}to{opacity:1;scale:1}}
#sftBackHint{position:fixed;left:0;top:50%;z-index:90;width:28px;height:96px;margin-top:-48px;border-radius:0 48px 48px 0;background:rgba(230,224,233,.92);display:flex;align-items:center;justify-content:center;font:700 18px system-ui;color:#322f35;pointer-events:none;transform:translateX(-30px);opacity:0;transition:transform .18s,opacity .18s}
#sftBackHint.on{transform:none;opacity:1}
#sftTheme{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.06)}
#sftTheme .sw{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer;padding:0}#sftTheme .sw.on{border-color:#fff}`;
  document.head.appendChild(css);
  // 🎨 dinamik renk: tohum renginden tonlar (koyu tema)
  function palette(h) { const s = document.body.style, H = (sat, l) => `hsl(${h} ${sat}% ${l}%)`;
    const v = { pri: H(85, 83), onpri: H(55, 20), pric: H(40, 32), onpric: H(90, 93), sec: H(22, 80), secc: H(16, 30), onsecc: H(45, 91), ter: H(50, 82), terc: H(30, 30), surf: H(10, 7), sc0: H(10, 5), sc1: H(9, 10), sc2: H(9, 13), sc3: H(8, 18), sc4: H(8, 23), on: H(14, 91), onv: H(10, 80), out: H(6, 59), outv: H(7, 30), inv: H(16, 90), oninv: H(8, 20) };
    for (const k in v) s.setProperty('--m3-' + k, v[k]);
    // Android 12 kurallarının renkleri de bu paletten
    const map = { surf: 'sc1', surf2: 'sc3', surf3: 'sc4', on: 'on', onv: 'onv', pri: 'pri', onpri: 'onpri', sec: 'sec', ter: 'ter', terc: 'terc' }; for (const k in map) s.setProperty('--a12-' + k, 'var(--m3-' + map[k] + ')'); }
  function apply() { const on = UI.mode === 'a15'; document.body.classList.toggle('a15', on); try { G.A12.on = UI.mode !== 'klasik'; G.a12Apply(); } catch (e) {} if (on) palette(UI.hue); else for (const k of [...document.body.style]) if (k.startsWith('--m3-') || k.startsWith('--a12-')) document.body.style.removeProperty(k); scan(true); const b = document.getElementById('pA15'); if (b) b.innerHTML = '📱 ' + tr('Görünüm') + ' <small>' + (UI.mode === 'a15' ? 'Android 15' : UI.mode === 'a12' ? 'Android 12' : tr('Klasik')) + '</small>'; }
  // ⏸ duraklat menüsünde görünüm düğmesi
  { const pR = document.querySelector('#pause .pR'), pf = document.getElementById('pFull'); if (pR && !document.getElementById('pA15')) { const b = document.createElement('button'); b.id = 'pA15'; (pf && pf.parentNode === pR ? pR.insertBefore(b, pf.nextSibling) : pR.appendChild(b)); b.addEventListener('click', e => { e.stopPropagation(); UI.mode = UI.mode === 'a15' ? 'a12' : UI.mode === 'a12' ? 'klasik' : 'a15'; ls('sftTema', UI.mode); apply(); try { G.play('ui'); } catch (er) {} }); } }
  // ⚙️ ayarlarda tema rengi
  function themeRow() { const st = document.getElementById('settings'); if (!st || document.getElementById('sftTheme')) return; const d = document.createElement('div'); d.id = 'sftTheme'; d.innerHTML = '<b style="margin-right:6px">🎨 ' + tr('Tema rengi (Android 15)') + '</b>' + SEEDS.map(h => `<button class="sw m3keepb" data-h="${h}" style="background:hsl(${h} 85% 75%)"></button>`).join('');
    const first = st.querySelector('details, .sec, h2, h3'); if (first && first.parentNode) first.parentNode.insertBefore(d, first.nextSibling); else st.prepend(d);
    const sync = () => d.querySelectorAll('.sw').forEach(b => b.classList.toggle('on', +b.dataset.h === UI.hue)); sync();
    d.addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; e.stopPropagation(); UI.hue = +b.dataset.h; ls('sftTemaRenk', UI.hue); if (UI.mode !== 'a15') { UI.mode = 'a15'; ls('sftTema', 'a15'); } apply(); sync(); }); for (const ev of ['pointerdown', 'mousedown', 'touchstart']) d.addEventListener(ev, e => e.stopPropagation(), { passive: true }); }

  // 🔎 ekrandaki pencereleri bul, Material 3 sınıflarını ver
  const CLOSE_RX = /^(✕|×|✖|✖️|❌|x|X|⨯)$/;
  const isClose = b => { const t = (b.textContent || '').trim(), id = b.id || '', at = ((b.title || '') + ' ' + (b.getAttribute('aria-label') || '')).toLowerCase(); return CLOSE_RX.test(t) || /^(✕|×|✖️?|❌)\s+\S{2,12}$/.test(t) || /^(Kapat|Close)$/i.test(t) || /(X|Close|Kapat|Cls)$/.test(id) || /\bkapat\b|\bclose\b/.test(at) || b.classList.contains('pzx') || b.dataset.x != null || b.dataset.a === 'x' || b.dataset.act === 'x'; };
  const vis = el => { if (!el || !el.isConnected) return false; if (el.checkVisibility) { if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; } else if (!el.getClientRects().length) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const SKIP = new Set(['sftNetFps', 'sftBackHint', 'msg', 'sftIntro', 'e2Krono', 'photoUI', 'sftId', 'touchUI']);
  function bgOf(el) { const c = getComputedStyle(el); return c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent' || c.backgroundImage !== 'none' || (c.backdropFilter && c.backdropFilter !== 'none'); }
  let scanT = 0;
  function scan(force) {
    if (UI.mode !== 'a15' && !force) return; const on = UI.mode === 'a15';
    for (const el of document.body.children) {
      if (el.tagName === 'CANVAS' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || SKIP.has(el.id) || el.id === 'pause' || el.id === 'overlay') continue;
      if (!on) { el.classList.remove('m3card', 'm3scrim', 'm3hud'); continue; }
      if (!vis(el)) { el.__m3v = false; continue; }
      const cs = getComputedStyle(el); if (cs.position !== 'fixed' && cs.position !== 'absolute') continue;
      const hasBtn = el.querySelector('button, input, select'); if (!hasBtn) continue;
      const r = el.getBoundingClientRect(), full = r.width > innerWidth * .94 && r.height > innerHeight * .9;
      if (!el.__m3v) { el.__m3v = true; if (!full && bgOf(el)) { el.classList.remove('m3in'); void el.offsetWidth; el.classList.add('m3in'); } }
      if (full) { if (bgOf(el)) el.classList.add('m3scrim'); for (const c of el.children) { if (!vis(c) || !bgOf(c)) continue; const cr = c.getBoundingClientRect(); if (cr.width < innerWidth * .96 || cr.height < innerHeight * .9) c.classList.add('m3card'); } }
      else if (bgOf(el)) { el.classList.add('m3card'); el.classList.toggle('m3hud', r.height < 120 && r.width < innerWidth * .9); }
    }
    if (!on) { document.querySelectorAll('.m3b,.m3x,.m3tile').forEach(b => { b.classList.remove('m3b', 'm3x', 'm3pri', 'm3tile'); b.__m3 = 0; }); return; }
    for (const card of document.querySelectorAll('.m3card, #settings, .panel, #pause')) {
      if (!vis(card)) continue;
      for (const b of card.querySelectorAll('button')) { if (b.__m3) continue; const bh = b.getBoundingClientRect().height; if (!bh) continue; b.__m3 = 1; if (b.classList.contains('m3keepb') || b.closest('#sftTheme')) continue; if (isClose(b)) { b.classList.add('m3x'); continue; } const s = b.getAttribute('style') || ''; if (/background|border-image/.test(s) || !(b.textContent || '').trim()) continue; if (bh > 64) b.classList.add('m3tile'); else if (!b.querySelector('img,canvas,svg')) b.classList.add('m3b'); }
      for (const r of card.querySelectorAll('input[type=range]')) rangeP(r);
    }
    themeRow();
  }
  const rangeP = r => { const mn = +r.min || 0, mx = r.max === '' ? 100 : +r.max, v = +r.value; r.style.setProperty('--p', (mx > mn ? (v - mn) / (mx - mn) * 100 : 0) + '%'); };
  addEventListener('input', e => { if (e.target && e.target.type === 'range') rangeP(e.target); }, true);
  addEventListener('pointerdown', e => {   // 💧 dokunma dalgası (Material)
    if (UI.mode !== 'a15') return; const b = e.target.closest && e.target.closest('.m3b,.m3x'); if (!b) return; const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.2, s = document.createElement('span'); s.className = 'a12rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.appendChild(s); setTimeout(() => s.remove(), 600);
  }, true);
  const mo = new MutationObserver(() => { if (UI.mode === 'a15' && !scanT) scanT = setTimeout(() => { scanT = 0; scan(); }, 200); });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'open', 'hidden'] });
  apply(); setInterval(() => { if (UI.mode === 'a15') scan(); }, 1500);

  /* =================== ⌫ DELETE / GERİ: bulunduğun yerden çık =================== */
  const hint = document.createElement('div'); hint.id = 'sftBackHint'; hint.textContent = '‹'; document.body.appendChild(hint);
  const flash = () => { hint.classList.add('on'); setTimeout(() => hint.classList.remove('on'), 260); };
  function zOf(el) { let z = 0; for (let e = el; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.position !== 'static') { const v = parseInt(c.zIndex); if (!isNaN(v)) z = Math.max(z, v); } } return z; }
  function topClose() { let best = null, bz = -1e9; for (const b of document.querySelectorAll('button, [role=button], .pzx, [data-x]')) { if (!isClose(b) || !vis(b) || b.disabled) continue; if (b.closest('#pause') || b.closest('#sftIntro')) continue; const z = zOf(b); if (z > bz || (z === bz && best && (best.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING))) { bz = z; best = b; } } return best; }
  function cardOf(b) { let c = b.closest('.m3card'); if (c) return c; for (let e = b.parentElement; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed') return e; } return null; }
  const BK = { t: 0, exitT: 0 };
  function back(src) {
    if (!G.started) return false; flash();
    const x = topClose();
    if (x) { const c = cardOf(x); if (c && c.animate) { try { c.animate([{ scale: 1, opacity: 1 }, { scale: .9, opacity: .2 }], { duration: 140, easing: 'cubic-bezier(.3,0,.8,.15)' }); } catch (e) {} setTimeout(() => x.click(), 120); } else x.click(); try { G.play('ui'); } catch (e) {} return true; }
    if (G.backBusy && G.backBusy()) { G.tabPressed(); return true; }
    const now = performance.now();
    if (G.curKey && G.curKey !== 'hub') { if (now - BK.t < 2200) { BK.t = 0; G.tpGo('hub'); } else { BK.t = now; snack('‹ ' + tr('Köye dönmek için tekrar bas'), 2); } return true; }
    if (src === 'gesture') { if (now - BK.exitT < 2200) { BK.exitT = 0; return false; } BK.exitT = now; snack('‹ ' + tr('Çıkmak için tekrar geri kaydır'), 2); return true; }
    G.openPause(); return true;
  }
  const editing = () => { try { if (window.__ed && __ed.ED && __ed.ED.on) return true; if (window.__mk && __mk.edit && __mk.edit()) return true; if (window.__meka && __meka.edOn && __meka.edOn()) return true; } catch (e) {} return false; };
  addEventListener('keydown', e => {   // yakalama aşamasında: pencereler oyun tuşlarını yutsa da Delete çalışır
    if ((e.code !== 'Delete' && e.code !== 'Backspace') || e.repeat) return; const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (editing()) return;   // harita düzenleyici / yapıcı silmek için kullanıyor
    if (e.code === 'Backspace') e.preventDefault();   // tarayıcı geri gitmesin
    setTimeout(() => back('key'), 0);
  }, true);
  // 📱 telefonun geri hareketi
  let hOk = false; try { history.pushState({ sftBack: 1 }, ''); hOk = true; } catch (e) {}
  if (hOk) addEventListener('popstate', () => { if (back('gesture')) { try { history.pushState({ sftBack: 1 }, ''); } catch (e) {} } else { try { history.back(); } catch (e) {} } });

  /* =================== 🛡️ AKILLI KASMA ÖNLEYİCİ =================== */
  const AK = { on: lg('sftAkici', '1') === '1', lvl: 0, win: [], t0: performance.now(), n: 0, bad: 0, good: 0, lastCh: 0, saved: {}, told: false };
  G.AKICI = AK;
  AK.set = v => { AK.on = v; if (!v) while (AK.lvl > 0) stepUp(true); };
  function stepDown() { const GF = G.GFX; AK.lvl++; const L = AK.lvl;
    if (L === 1) { if (GF.rays) { AK.saved.rays = GF.rays; GF.rays.enabled = false; GF.rays = null; } if (GF.bloom) { AK.saved.bloomE = GF.bloom.enabled; GF.bloom.enabled = false; } if (G.FOCUS) { AK.saved.focus = G.FOCUS.always; G.FOCUS.always = true; } }
    else if (L === 2) { const R = G.renderer, T = G.THREE; AK.saved.st = R.shadowMap.type; if (R.shadowMap.type !== T.PCFShadowMap) { R.shadowMap.type = T.PCFShadowMap; G.scene.traverse(o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.needsUpdate = true; }); } try { const gs = window.__gercek; if (gs && gs.S && gs.S.vivid) { AK.saved.viv = gs.S.vivid.enabled; gs.S.vivid.enabled = false; } } catch (e) {} }
    else if (L === 3) { const sun = G.sun; if (sun && sun.shadow) { AK.saved.sm = sun.shadow.mapSize.x; if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } } }
    else { AK.lvl = 3; return; }
    if (!AK.told) { AK.told = true; snack('🛡️ ' + tr('Oyun akıcı kalsın diye bazı efektler kısıldı'), 2.2); } }
  function stepUp(force) { const GF = G.GFX, L = AK.lvl; if (L <= 0) return;
    if (L === 3) { const sun = G.sun; if (sun && AK.saved.sm && sun.shadow.mapSize.x !== AK.saved.sm) { sun.shadow.mapSize.set(AK.saved.sm, AK.saved.sm); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } }
    else if (L === 2) { const R = G.renderer; if (AK.saved.st != null && R.shadowMap.type !== AK.saved.st) { R.shadowMap.type = AK.saved.st; G.scene.traverse(o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.needsUpdate = true; }); } try { const gs = window.__gercek; if (gs && gs.S && gs.S.vivid && AK.saved.viv != null) gs.S.vivid.enabled = AK.saved.viv; } catch (e) {} }
    else if (L === 1) { if (AK.saved.rays && GF.composer && GF.composer.passes.includes(AK.saved.rays)) GF.rays = AK.saved.rays; AK.saved.rays = null; if (GF.bloom && AK.saved.bloomE != null) GF.bloom.enabled = AK.saved.bloomE; if (G.FOCUS && AK.saved.focus != null) G.FOCUS.always = AK.saved.focus; }
    AK.lvl--; }
  let lastF = performance.now();
  function mon(now) { requestAnimationFrame(mon); const d = now - lastF; lastF = now; if (!AK.on || !G.started || G.paused || document.hidden || d > 250) { AK.t0 = now; AK.n = 0; return; }
    AK.n++; if (now - AK.t0 < 2000) return; const fps = AK.n * 1000 / (now - AK.t0); AK.t0 = now; AK.n = 0; AK.fps = fps;
    const GF = G.GFX; if (!GF || GF.toast || GF.q === 'low') return;
    let cap = 0; try { const gs = window.__gercek; cap = gs && gs.S && gs.S.CF ? (gs.S.CF.save ? 30 : gs.S.CF.cap) : 0; } catch (e) {} const lowT = cap && cap <= 30 ? 22 : 27, hiT = cap ? cap * .92 : 54;
    if (fps < lowT) { AK.bad++; AK.good = 0; } else if (fps > hiT) { AK.good++; AK.bad = 0; } else { AK.bad = Math.max(0, AK.bad - 1); AK.good = 0; }
    if (AK.bad >= 2 && now - AK.lastCh > 5000 && AK.lvl < 3) { AK.bad = 0; AK.lastCh = now; stepDown(); }
    else if (AK.good >= 4 && now - AK.lastCh > 12000 && AK.lvl > 0) { AK.good = 0; AK.lastCh = now; stepUp(); } }
  requestAnimationFrame(mon);
  // grafik kalitesi değişince (yeniden kurulunca) kısılanlar sıfırlanır
  { let q0 = null; setInterval(() => { const GF = G.GFX; if (!GF) return; if (q0 !== null && GF.composer !== q0 && AK.lvl) { AK.lvl = 0; AK.saved = {}; } q0 = GF.composer; }, 1000); }

  /* ---------- ⚡ gölgelendiricileri önceden hazırla (yeni bölgede ilk bakışta takılma olmasın) ---------- */
  { let k0 = null, busy = false; const warm = () => { if (busy) return; const R = G.renderer, S = G.scene, C = G.camera; if (!R || !S || !C) return; busy = true; const done = () => { busy = false; };
      try { if (R.compileAsync && R.extensions.has('KHR_parallel_shader_compile')) R.compileAsync(S, C).then(done, done); else { R.compile(S, C); done(); } } catch (e) { done(); } };
    setInterval(() => { if (!G.started) return; const k = G.curKey; if (k !== k0) { k0 = k; setTimeout(warm, 900); } }, 700); }

  window.__sftArayuz = { UI, back, scan, apply, AK, topClose };
  console.log('📱 arayuz.js hazır (' + UI.mode + ')');
}
})();
