/* 📱 S.F.T · arayuz.js — 🪢 S.F.T çizgisi (oyunun kendi görünümü: her pencere bir ipte asılı, ipin üstünde çöp adam yürür) + Android 15 görünümü + ⌫ Delete / geri hareketiyle “bulunduğun yerden çık” + 🛡️ akıllı kasma önleyici.
   · Bütün paneller, menüler, düğmeler, anahtarlar (switch), kaydırıcılar, seçim kutuları ve bildirimler Android 15 gibi görünür;
     tema rengi seçilebilir (dinamik renk). Görünüm: S.F.T → Android 15 → Android 12 → Klasik (duraklat menüsü).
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
  if (lg('sftTemaV', '') !== '2') { ls('sftTemaV', '2'); ls('sftTema', 'sft'); }   // kendi görünümümüz geldi: bir kez herkese açılır
  const UI = { mode: lg('sftTema', 'sft'), hue: +lg('sftTemaRenk', '265') }, M3 = () => UI.mode === 'a15' || UI.mode === 'sft', ADLAR = { sft: 'S.F.T', a15: 'Android 15', a12: 'Android 12' };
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
#sftTheme .sw{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer;padding:0}#sftTheme .sw.on{border-color:#fff}
/* 🪢 S.F.T çizgisi */
body.sft,.ipP{--ip-z:#111a2c;--ip-k:#1c2942;--ip-k2:#283a5c;--ip-c:#e5332a;--ip-y:#f6f8fc;--ip-s:#b7c4da;--ip-p:#ffd166}
body.a15.sft{--m3-font:system-ui,'Segoe UI',Roboto,sans-serif}
body.a15.sft .m3card,body.a15.sft #pause .pbox{border-radius:14px!important;box-shadow:inset 0 3px 0 var(--ip-c),0 14px 36px rgba(6,12,24,.45)!important}
body.a15.sft #settings#settings,body.a15.sft #panel#panel{border-radius:14px!important;box-shadow:inset 0 3px 0 var(--ip-c),0 14px 36px rgba(6,12,24,.45)!important}body.a15.sft #settings#settings details,body.a15.sft #panel#panel details,body.a15.sft #settings #sftTheme{border-radius:12px!important}
body.a15.sft #pause#pause{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(9,14,26,.58)!important}
body.a15.sft .m3card.m3hud{border-radius:12px!important;box-shadow:inset 0 -3px 0 var(--ip-c),0 4px 14px rgba(6,12,24,.35)!important}
body.a15.sft .m3scrim{background:rgba(9,17,30,.55)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
body.a15.sft .m3card h1,body.a15.sft .m3card h2,body.a15.sft .m3card h3,body.a15.sft #pause h2{font-weight:800!important}
body.a15.sft .m3b,body.a15.sft #pause button{border-radius:10px!important;font-weight:650!important;box-shadow:inset 0 -2px 0 rgba(6,12,24,.35)!important;transition:background .15s,transform .12s!important}
body.a15.sft .m3b:active,body.a15.sft #pause button:active{border-radius:10px!important;transform:translateY(2px)}
body.a15.sft .m3tile{border-radius:12px!important}
body.a15.sft .m3x{border-radius:10px!important}
body.a15.sft input[type=checkbox]:not(.m3keep){border:0;background:linear-gradient(var(--m3-out),var(--m3-out)) 50%/100% 3px no-repeat}
body.a15.sft input[type=checkbox]:not(.m3keep)::before,body.a15.sft input[type=checkbox]:not(.m3keep):checked::before{width:24px;height:24px;background:radial-gradient(circle at 36% 48%,#101a2b 0 2px,transparent 2.6px),radial-gradient(circle at 64% 48%,#101a2b 0 2px,transparent 2.6px),#e7eef6;box-shadow:0 2px 5px rgba(6,12,24,.5)}
body.a15.sft input[type=checkbox]:not(.m3keep)::before{left:0;opacity:.72}
body.a15.sft input[type=checkbox]:not(.m3keep):checked{background:linear-gradient(var(--ip-c),var(--ip-c)) 50%/100% 5px no-repeat}
body.a15.sft input[type=checkbox]:not(.m3keep):checked::before{left:28px;opacity:1}
body.a15.sft input[type=checkbox]:not(.m3keep):checked::after{content:none}
body.a15.sft input[type=range]::-webkit-slider-runnable-track{height:24px;border-radius:0;background:linear-gradient(90deg,var(--ip-c) var(--p),transparent var(--p)) 0 50%/100% 5px no-repeat,linear-gradient(var(--m3-out),var(--m3-out)) 0 50%/100% 2px no-repeat!important}
body.a15.sft input[type=range]::-webkit-slider-thumb{width:24px;height:24px;margin-top:0;border-radius:50%;background:radial-gradient(circle at 36% 48%,#101a2b 0 2px,transparent 2.6px),radial-gradient(circle at 64% 48%,#101a2b 0 2px,transparent 2.6px),#e7eef6;box-shadow:0 2px 5px rgba(6,12,24,.5)}
body.a15.sft input[type=range]::-moz-range-track{height:3px;border-radius:0;background:var(--m3-out)}body.a15.sft input[type=range]::-moz-range-progress{height:5px;border-radius:0}
body.a15.sft input[type=range]::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#e7eef6}
body.a15.sft #msg{border-radius:10px!important;font-weight:700!important}
body.a15.sft #btnPause,body.a15.sft #btnInv,body.a15.sft #btnCar,body.a15.sft #btnFull,body.a15.sft #btnFp,body.a15.sft #btnAdmin{border-radius:10px!important;box-shadow:inset 0 -3px 0 var(--ip-c)!important}
body.a15.sft .m3in{transform-origin:50% 0;animation:ipSal .62s cubic-bezier(.3,.7,.3,1) both}
@keyframes ipSal{0%{opacity:0;rotate:-2.2deg;translate:0 -26px}42%{opacity:1;rotate:1.1deg;translate:0 3px}72%{rotate:-.45deg;translate:0 0}100%{opacity:1;rotate:0deg;translate:0 0}}
.ipP{position:fixed;z-index:58;display:none;flex-direction:column;color:var(--ip-y);font:500 14px/1.35 system-ui,'Segoe UI',Roboto,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.ipP.ac{display:flex}.ipP *{box-sizing:border-box}
.ipP.tam{inset:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
.ipP.yan{right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));bottom:max(10px,env(safe-area-inset-bottom));width:min(430px,calc(100vw - 20px));background:var(--ip-z);border-radius:14px;box-shadow:0 14px 36px rgba(6,12,24,.5);overflow:hidden}
.ipP.ac.yan{animation:ipSal .62s cubic-bezier(.3,.7,.3,1) both;transform-origin:50% 0}
.ipBas{position:relative;flex:none;height:86px}
.ipTel{position:absolute;left:0;top:0;width:100%;height:86px;overflow:visible;pointer-events:none}
.ipTel .t{fill:none;stroke:var(--ip-c);stroke-width:3.5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:0}
.ipP.ac .ipTel .t{animation:ipCiz .55s ease-out both}@keyframes ipCiz{from{stroke-dashoffset:1}}
.ipTel .a{fill:none;stroke:#f6f8fc;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.ipTel .b{fill:#e7eef6;stroke:none}.ipTel .g{fill:#101a2b;stroke:none}
.ipSek{position:absolute;left:12px;right:12px;top:43px;height:43px;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;align-items:flex-start}.ipSek::-webkit-scrollbar{display:none}
.ipP button{font:inherit;color:inherit;border:0;background:var(--ip-k);border-radius:10px;padding:0 12px;min-height:40px;cursor:pointer;touch-action:manipulation;transition:background .15s,transform .12s}
.ipP button:hover{background:var(--ip-k2)}.ipP button:active{transform:translateY(2px)}.ipP button:disabled{opacity:.45;cursor:default}
.ipP button:focus-visible,.ipP input:focus-visible{outline:2px solid var(--ip-p);outline-offset:1px}
.ipP button.an{background:var(--ip-c);color:#fff;font-weight:750}.ipP button.an:hover{background:#f34a40}
.ipP .ipSek button{position:relative;flex:none;min-height:34px;margin-top:5px;border-radius:0 0 10px 10px;font-weight:650;font-size:13.5px;transform-origin:50% -5px}
.ipSek button::before{content:'';position:absolute;top:-8px;left:50%;width:5px;height:12px;margin-left:-2.5px;border-radius:2px;background:#d9b98a}
.ipP .ipSek button.on{background:var(--ip-y);color:#111a2c}.ipP .ipSek button.ipSk{animation:ipSl .7s ease-out}@keyframes ipSl{0%{rotate:0deg}25%{rotate:5deg}55%{rotate:-3.4deg}80%{rotate:1.6deg}100%{rotate:0deg}}
.ipSag{position:absolute;right:12px;top:4px;display:flex;gap:8px;align-items:center;height:34px}
.ipP .ipX{width:34px;min-height:34px;padding:0;font-size:16px}
.ipIc{flex:1;min-height:0;position:relative}
.ipY{fill:none;stroke:currentColor;stroke-width:calc(.95*var(--k,1));stroke-linecap:round;stroke-linejoin:round;display:block;overflow:visible}
.ipY path{stroke-dasharray:1 1.2;animation:ipHarf .34s ease-out both;animation-delay:calc(var(--i)*38ms + .12s)}@keyframes ipHarf{from{stroke-dashoffset:1.05}to{stroke-dashoffset:0}}
.ipKay{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:var(--ip-k2) transparent}
.ipP input[type=range]{width:100%}
.ipP input[type=text]{width:100%;height:42px;border:0;border-radius:10px;background:#0c1322;color:var(--ip-y);font:inherit;padding:0 12px;user-select:text;-webkit-user-select:text}
/* 🎐 küçük hareketler: her arayüzde */
@keyframes ipDus{from{opacity:0;translate:0 -12px;rotate:-1.6deg}60%{opacity:1;translate:0 2px;rotate:.6deg}to{opacity:1;translate:0 0;rotate:0deg}}
@keyframes ipZip{0%{scale:1}35%{scale:1.16 .9}65%{scale:.95 1.07}100%{scale:1}}
@keyframes ipSars{0%,100%{rotate:0deg}30%{rotate:-7deg}65%{rotate:5deg}}
@keyframes ipNefes{0%,100%{box-shadow:inset 0 -2px 0 rgba(6,12,24,.35),0 0 0 0 rgba(229,51,42,.5)}60%{box-shadow:inset 0 -2px 0 rgba(6,12,24,.35),0 0 0 9px rgba(229,51,42,0)}}
@keyframes ipKiv{from{opacity:1;transform:translate(-50%,-50%) rotate(var(--a)) translateY(-9px) scaleY(1)}to{opacity:0;transform:translate(-50%,-50%) rotate(var(--a)) translateY(-30px) scaleY(.3)}}
body.sft button,body.sft select,body.sft .icard{transition:scale .16s cubic-bezier(.3,1.7,.5,1),background .15s,border-color .15s,filter .15s,transform .12s}
body.sft button:active{scale:.94}
@media (hover:hover){body.sft button:not(:disabled):hover{filter:brightness(1.1)}body.sft .m3x:hover,body.sft .ipX:hover{animation:ipSars .4s ease-out}body.sft .m3tile:hover,body.sft .icard:hover{scale:1.03}}
body.sft .ipD{animation:ipDus .42s cubic-bezier(.3,.8,.3,1) both;animation-delay:calc(var(--n)*24ms + 90ms)}
body.sft #pause .pbox{transform-origin:50% 0;animation:ipSal .62s cubic-bezier(.3,.7,.3,1) both}
body.sft #pause #pResume,body.sft #overlay #mmPlay{animation:ipNefes 1.9s ease-out infinite}
body.sft details[open]>:not(summary){animation:ipDus .36s cubic-bezier(.3,.8,.3,1) both}
body.sft #msg.ipG{animation:ipSal .5s cubic-bezier(.3,.7,.3,1) both}
body.sft .ipZ{animation:ipZip .42s ease-out}
body.hafif *,body.hafif *::before,body.hafif *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;text-shadow:none!important}
body.sft input[type=checkbox]:active,body.sft input[type=range]:active{scale:1.04}
.ipKv{position:fixed;z-index:99999;pointer-events:none;width:0;height:0}.ipKv i{position:absolute;width:3px;height:10px;border-radius:2px;background:var(--ip-c,#e5332a);animation:ipKiv .38s ease-out both}.ipKv i:nth-child(even){background:#fff}
@media (prefers-reduced-motion:reduce){body.sft button,body.sft .ipD,body.sft .ipZ,body.sft #msg,body.sft #pause .pbox,body.sft #pause #pResume,body.sft #mmPlay,body.sft details[open]>*,.ipP,.ipP *,body.sft .m3in{animation-duration:.01s!important;animation-delay:0s!important}}`;
  document.head.appendChild(css);
  // 🎨 dinamik renk: tohum renginden tonlar (koyu tema)
  const BIZ = { pri: '#e5332a', onpri: '#ffffff', pric: '#5c1a18', onpric: '#ffdcd8', sec: '#a5b4cd', secc: '#2a3c5e', onsecc: '#f6f8fc', ter: '#ffd166', terc: '#574514', surf: '#0c1322', sc0: '#090e1a', sc1: '#111a2c', sc2: '#172238', sc3: '#20304d', sc4: '#2b4066', on: '#f6f8fc', onv: '#b7c4da', out: '#7a8dac', outv: '#33486b', inv: '#e5332a', oninv: '#ffffff' };   // lacivert ve kırmızı: oyunumuzun rengi
  function palette(h) { const s = document.body.style, H = (sat, l) => `hsl(${h} ${sat}% ${l}%)`;
    const v = UI.mode === 'sft' ? BIZ : { pri: H(85, 83), onpri: H(55, 20), pric: H(40, 32), onpric: H(90, 93), sec: H(22, 80), secc: H(16, 30), onsecc: H(45, 91), ter: H(50, 82), terc: H(30, 30), surf: H(10, 7), sc0: H(10, 5), sc1: H(9, 10), sc2: H(9, 13), sc3: H(8, 18), sc4: H(8, 23), on: H(14, 91), onv: H(10, 80), out: H(6, 59), outv: H(7, 30), inv: H(16, 90), oninv: H(8, 20) };
    for (const k in v) s.setProperty('--m3-' + k, v[k]);
    // Android 12 kurallarının renkleri de bu paletten
    const map = { surf: 'sc1', surf2: 'sc3', surf3: 'sc4', on: 'on', onv: 'onv', pri: 'pri', onpri: 'onpri', sec: 'sec', ter: 'ter', terc: 'terc' }; for (const k in map) s.setProperty('--a12-' + k, 'var(--m3-' + map[k] + ')'); }
  /* =================== 🪢 S.F.T ÇİZGİSİ: kendi harflerimiz, ip, üstünde yürüyen çöp adam, asılı pencere =================== */
  // ✍️ harfler: her biri tek çizgi (4 × 6 kare); yazılır gibi çizilir
  const HARF = {
    A: 'M0 6 1.6 .7Q2 -.4 2.4 .7L4 6M.75 4.1H3.25', B: 'M0 0V6H2.2A1.55 1.55 0 0 0 2.2 2.8H0M2 2.8A1.4 1.4 0 0 0 2 0H0', C: 'M3.8 1.2A2 2 0 0 0 0 2V4A2 2 0 0 0 3.8 4.8', D: 'M0 0V6H1.6A2.4 2.4 0 0 0 4 3.6V2.4A2.4 2.4 0 0 0 1.6 0Z',
    E: 'M3.4 0H1.2Q0 0 0 1.2V4.8Q0 6 1.2 6H3.5M0 2.9H2.8', F: 'M3.4 0H1.2Q0 0 0 1.2V6M0 3H2.7', G: 'M3.8 1.2A2 2 0 0 0 0 2V4A2 2 0 0 0 4 4V3.2H2.3', H: 'M0 0V6M4 0V6M0 3H4', I: 'M.6 0V6', J: 'M3 0V4.3A1.6 1.6 0 0 1 0 4.6',
    K: 'M0 0V6M3.7 0 .1 3.4M1.4 2.3 3.8 6', L: 'M0 0V4.8Q0 6 1.2 6H3.3', M: 'M0 6V.4L2.3 3.7 4.6 .4V6', N: 'M0 6V.3L4 5.7V0', O: 'M0 2A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4Z', P: 'M0 6V0H2.2A1.65 1.65 0 0 1 2.2 3.4H0',
    Q: 'M0 2A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4ZM2.5 4.5 4.2 6.2', R: 'M0 6V0H2.1A1.6 1.6 0 0 1 2.1 3.2H0M2 3.2 3.8 6', S: 'M3.6 .9A1.7 1.5 0 0 0 .1 1.5C.1 3.4 3.8 2.6 3.8 4.5A1.9 1.5 0 0 1 0 5', T: 'M0 0H4M2 0V6', U: 'M0 0V4A2 2 0 0 0 4 4V0',
    V: 'M0 0 1.7 5.5Q2 6.3 2.3 5.5L4 0', W: 'M0 0 1.3 6 2.7 1.6 4.1 6 5.4 0', X: 'M0 0 3.8 6M3.8 0 0 6', Y: 'M0 0 2 3 4 0M2 3V6', Z: 'M.1 0H3.8L0 6H3.9',
    0: 'M0 1.8A1.8 1.8 0 0 1 3.6 1.8V4.2A1.8 1.8 0 0 1 0 4.2Z', 1: 'M0 1.3 1.5 0V6', 2: 'M.1 1.5A1.7 1.6 0 1 1 3 2.8L0 6H3.6', 3: 'M.2 .9A1.6 1.5 0 1 1 1.6 2.9 1.6 1.6 0 1 1 .1 5', 4: 'M2.7 6V0L0 4.2H3.8', 5: 'M3.3 0H.5L.2 2.7A1.8 1.7 0 1 1 .1 5.1', 6: 'M3 0Q0 2.2 0 4.2A1.8 1.8 0 1 0 3.6 4.2 1.8 1.8 0 0 0 .1 3.8', 7: 'M0 0H3.6L1.2 6', 8: 'M1.8 2.8A1.4 1.4 0 1 1 1.8 0 1.4 1.4 0 1 1 1.8 2.8 1.6 1.6 0 1 1 1.8 6 1.6 1.6 0 1 1 1.8 2.8', 9: 'M.6 6Q3.6 3.8 3.6 1.8A1.8 1.8 0 1 0 0 1.8 1.8 1.8 0 0 0 3.5 2.2',
    '.': 'M.3 5.95V6', ',': 'M.5 5.8 .1 7', ':': 'M.3 2V2.05M.3 5.5V5.55', '-': 'M0 3H2', '+': 'M0 3H3M1.5 1.5V4.5', '/': 'M0 6 2.6 0', '!': 'M.3 0V4M.3 5.95V6', '?': 'M0 1.3A1.6 1.4 0 1 1 1.7 2.8V4M1.7 5.95V6', '%': 'M0 6 3.6 0M.9 .4A.8 .8 0 1 0 .9 2 .8 .8 0 1 0 .9 .4M2.8 4A.8 .8 0 1 0 2.8 5.6 .8 .8 0 1 0 2.8 4', "'": 'M.3 0V1.2', '×': 'M0 2 2.6 5M2.6 2 0 5',
  };
  const EK = { 'Ç': ['C', 'M2 6Q2.7 7.5 1.4 7.6'], 'Ş': ['S', 'M1.9 6Q2.6 7.5 1.3 7.6'], 'Ğ': ['G', 'M1 -1.9Q2 -.8 3 -1.9'], 'İ': ['I', 'M.6 -1.6V-1.55'], 'Ö': ['O', 'M1.1 -1.5V-1.45M2.9 -1.5V-1.45'], 'Ü': ['U', 'M1.1 -1.5V-1.45M2.9 -1.5V-1.45'], 'Â': ['A', 'M1.1 -1.1 2 -1.9 2.9 -1.1'] };
  const EN = { I: 1.2, 'İ': 1.2, 1: 1.6, M: 4.6, W: 5.4, J: 3, L: 3.3, E: 3.5, F: 3.3, '.': .6, ',': .6, ':': .6, "'": .6, '-': 2, '+': 3, '/': 2.6, '!': .6, '?': 3.2, '%': 3.7, '×': 2.6, 0: 3.6, 2: 3.6, 3: 3.4, 4: 3.8, 5: 3.6, 6: 3.6, 7: 3.6, 8: 3.4, 9: 3.6 };
  function yazi(s, h = 22, k = 1) {
    let x = 0, o = '', n = 0;
    for (const c of String(s).toLocaleUpperCase('tr')) { if (c === ' ') { x += 2.4; continue; } const e = EK[c], d = HARF[e ? e[0] : c]; if (!d) { x += 2; continue; } o += `<path pathLength="1" style="--i:${n++}" transform="translate(${x.toFixed(2)} 0)" d="${d}${e ? e[1] : ''}"/>`; x += (EN[c] ?? 4) + 1.35; }
    return `<svg class="ipY" viewBox="-.8 -2.6 ${(x + .3).toFixed(2)} 10.9" style="height:${h}px;--k:${k}">${o}</svg>`;
  }

  function tuval(c, s, x, y, h, renk, kal = 1, orta = true) {   // aynı harfler tuvale (tabelalar): x ortası ya da solu, y üstü, h büyük harf boyu
    const L = [], k = h / 6; let w = 0; for (const q of String(s).toLocaleUpperCase('tr')) { if (q === ' ') { w += 2.4; continue; } const e = EK[q], d = HARF[e ? e[0] : q]; if (!d) { w += 2; continue; } L.push([w, d + (e ? e[1] : '')]); w += (EN[q] ?? 4) + 1.35; } w -= 1.35;
    c.save(); c.translate(x - (orta ? w * k / 2 : 0), y); c.scale(k, k); c.strokeStyle = renk; c.lineWidth = .95 * kal; c.lineCap = c.lineJoin = 'round'; let x0 = 0; for (const [q, d] of L) { c.translate(q - x0, 0); x0 = q; c.stroke(new Path2D(d)); } c.restore(); return w * k;
  }
  function tel(el, y0 = 44) {   // ip ve cambaz: cambaz(x) → oraya yürür, ip ağırlığıyla sarkar ve sallanır
    const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'ipTel');
    sv.innerHTML = '<path class="t" pathLength="1"/><g><path class="a c"/><path class="a s"/><path class="a l"/><circle class="b" r="6.2" cy="-31"/><circle class="g" r="1.15" cx="1.6" cy="-31.4"/><circle class="g" r="1.15" cx="4.4" cy="-31.4"/></g>'; el.prepend(sv);
    const Q = c => sv.querySelector(c), ip = Q('.t'), g = Q('g'), sopa = Q('.s'), ay = Q('.l'), S = { x: 30, h: 30, sag: 5, sv: 0, ph: 0, y: 1, run: 0, son: 0 };
    Q('.c').setAttribute('d', 'M0 -25V-13');
    const ciz = t => { const W = el.clientWidth || 300, dt = Math.min(.05, (t - S.son) / 1000 || .016); S.son = t; const d = S.h - S.x, v = Math.sign(d) * Math.min(Math.abs(d) / dt, 90 + Math.abs(d) * 3.2); S.x += v * dt; const yur = Math.abs(d) > .8; if (yur) S.y = Math.sign(d);
      const kx = Math.max(0, Math.min(1, S.x / W)), hed = 4 + 26 * kx * (1 - kx); S.sv += ((hed - S.sag) * 90 - S.sv * 5 + (yur ? Math.sin(S.ph * 2) * 60 : 0)) * dt; S.sag += S.sv * dt; const y = y0 - 8 + S.sag * .8; S.ph += dt * (yur ? 9 : 0);
      ip.setAttribute('d', `M0 ${y0 - 8} Q${S.x * .55} ${y0 - 8 + S.sag * .55} ${S.x} ${y} Q${S.x + (W - S.x) * .45} ${y0 - 8 + S.sag * .55} ${W} ${y0 - 8}`); const w = yur ? Math.sin(S.ph) * 5.5 : 2.6, e = Math.sin(S.sag * .9 + S.sv * .02) * 7;
      ay.setAttribute('d', `M${-w} -1 Q${-w * .3 + 1.6} -7 0 -13 Q${w * .3 + 1.6} -7 ${w} -1`); sopa.setAttribute('d', `M-17 ${-20 + e * .5} L17 ${-20 - e * .5} M-6 ${-20 + e * .18} 0 -23 6 ${-20 - e * .18}`); g.setAttribute('transform', `translate(${S.x} ${y - 1}) scale(${S.y} 1) rotate(${e * .35 * S.y})`);
      if (yur || Math.abs(S.sv) > .6 || Math.abs(hed - S.sag) > .3) S.run = requestAnimationFrame(ciz); else S.run = 0; };
    const git = (x, aninda) => { S.h = Math.max(18, x); if (aninda) { S.x = S.h; S.sv = 60; } if (!S.run) { S.son = performance.now(); S.run = requestAnimationFrame(ciz); } };
    return { git, S, sars: v => { S.sv += v; git(S.h); } };
  }
  // 🧺 pencere: ip, asılı sekmeler, içerik · tur: 'tam' ekranı kaplar, 'yan' sağda durur (oyun sürer)
  function pan({ id, sekme = [], tur = 'tam', sec, ac, kap, sag = '' }) {
    const e = document.createElement('div'); e.id = id; e.className = 'ipP ' + tur; e.innerHTML = `<div class="ipBas"><div class="ipSek">${sekme.map(([k, ic, n]) => `<button data-sek="${k}">${ic} ${n}</button>`).join('')}</div><div class="ipSag">${sag}<button class="ipX" title="${tr('Kapat')}" aria-label="${tr('Kapat')}">✕</button></div></div><div class="ipIc"></div>`; document.body.appendChild(e);
    const T_ = tel(e.firstChild), P = { e, ic: e.lastChild, sag: e.querySelector('.ipSag'), k: null, on: false, tel: T_ }, bul = k => e.querySelector(`[data-sek="${k}"]`);
    const yer = b => b.offsetLeft + b.offsetWidth / 2 - b.parentNode.scrollLeft + 0;
    P.sek = (k, ilk) => { const b = bul(k); if (!b) return; P.k = k; e.querySelectorAll('.ipSek .on').forEach(q => q.classList.remove('on')); b.classList.add('on'); b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2, behavior: ilk ? 'auto' : 'smooth' }); setTimeout(() => { T_.git(yer(b) + 12, ilk); b.classList.remove('ipSk'); void b.offsetWidth; b.classList.add('ipSk'); }, ilk ? 0 : 60); if (sec) sec(k, P); };
    P.ac = k => { if (!P.on) { P.on = true; e.classList.add('ac'); if (tur === 'tam') { try { G.clearInputs(); } catch (x) {} if (document.pointerLockElement) document.exitPointerLock(); } if (ac) ac(P); } const h = k || P.k || (sekme[0] || [])[0]; if (h) P.sek(h, true); else T_.git(40, true); };
    P.kap = () => { if (!P.on) return; P.on = false; e.classList.remove('ac'); if (document.activeElement && e.contains(document.activeElement)) document.activeElement.blur(); if (kap) kap(P); };
    e.querySelector('.ipSek').addEventListener('scroll', () => { const b = bul(P.k); if (b && P.on) T_.git(yer(b) + 12); }, { passive: true });
    e.addEventListener('click', x => { x.stopPropagation(); const b = x.target.closest('button'); if (!b) return; try { G.play('ui'); } catch (er) {} if (b.classList.contains('ipX')) P.kap(); else if (b.dataset.sek) P.sek(b.dataset.sek); });
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'pointerup', 'touchmove']) e.addEventListener(ev, x => x.stopPropagation(), { passive: true });
    addEventListener('keydown', x => { if (!P.on) return; const yaz = /^(INPUT|TEXTAREA)$/.test((x.target || {}).tagName || ''); if (x.code === 'Escape' || x.code === 'Tab') { x.preventDefault(); x.stopPropagation(); P.kap(); return; } if (tur === 'tam' && !yaz && x.code !== 'Delete' && x.code !== 'Backspace') { x.stopPropagation(); if (P.tus) P.tus(x); } else if (yaz) x.stopPropagation(); }, true);
    return P;
  }
  window.__ip = { yazi, tuval, tel, pan };
  function apply() { const on = M3(); document.body.classList.toggle('a15', on); document.body.classList.toggle('sft', UI.mode === 'sft'); try { G.A12.on = UI.mode !== 'klasik'; G.a12Apply(); } catch (e) {} if (on) palette(UI.hue); else for (const k of [...document.body.style]) if (k.startsWith('--m3-') || k.startsWith('--a12-')) document.body.style.removeProperty(k); scan(true); const b = document.getElementById('pA15'); if (b) b.innerHTML = '📱 ' + tr('Görünüm') + ' <small>' + (ADLAR[UI.mode] || tr('Klasik')) + '</small>'; }
  // ⏸ duraklat menüsünde görünüm düğmesi
  { const pR = document.querySelector('#pause .pR'), pf = document.getElementById('pFull'); if (pR && !document.getElementById('pA15')) { const b = document.createElement('button'); b.id = 'pA15'; (pf && pf.parentNode === pR ? pR.insertBefore(b, pf.nextSibling) : pR.appendChild(b)); b.addEventListener('click', e => { e.stopPropagation(); UI.mode = { sft: 'a15', a15: 'a12', a12: 'klasik' }[UI.mode] || 'sft'; ls('sftTema', UI.mode); apply(); try { G.play('ui'); } catch (er) {} }); } }
  // ⚙️ ayarlarda tema rengi
  function themeRow() { const st = document.getElementById('settings'); if (!st || document.getElementById('sftTheme')) return; const d = document.createElement('div'); d.id = 'sftTheme'; d.innerHTML = '<b style="margin-right:6px">🎨 ' + tr('Tema rengi (Android 15)') + '</b>' + SEEDS.map(h => `<button class="sw m3keepb" data-h="${h}" style="background:hsl(${h} 85% 75%)"></button>`).join('');
    const first = st.querySelector('details, .sec, h2, h3'); if (first && first.parentNode) first.parentNode.insertBefore(d, first.nextSibling); else st.prepend(d);
    const sync = () => d.querySelectorAll('.sw').forEach(b => b.classList.toggle('on', +b.dataset.h === UI.hue)); sync();
    d.addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; e.stopPropagation(); UI.hue = +b.dataset.h; ls('sftTemaRenk', UI.hue); if (UI.mode !== 'a15') { UI.mode = 'a15'; ls('sftTema', 'a15'); } apply(); sync(); }); for (const ev of ['pointerdown', 'mousedown', 'touchstart']) d.addEventListener(ev, e => e.stopPropagation(), { passive: true }); }

  // 🔎 ekrandaki pencereleri bul, Material 3 sınıflarını ver
  const CLOSE_RX = /^(✕|×|✖|✖️|❌|x|X|⨯)$/;
  const isClose = b => { const t = (b.textContent || '').trim(), id = b.id || '', at = ((b.title || '') + ' ' + (b.getAttribute('aria-label') || '')).toLowerCase(); return CLOSE_RX.test(t) || /^(✕|×|✖️?|❌)\s+\S{2,12}$/.test(t) || /^(Kapat|Close)$/i.test(t) || /(X|Close|Kapat|Cls)$/.test(id) || /\bkapat\b|\bclose\b/.test(at) || b.classList.contains('pzx') || b.dataset.x != null || b.dataset.a === 'x' || b.dataset.act === 'x'; };
  const vis = el => { if (!el || !el.isConnected) return false; if (el.checkVisibility) { if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; } else if (!el.getClientRects().length) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const SKIP = new Set(['kol', 'sftNetFps', 'sftBackHint', 'msg', 'sftIntro', 'e2Krono', 'photoUI', 'sftId', 'touchUI']);
  function bgOf(el) { const c = getComputedStyle(el); return c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent' || c.backgroundImage !== 'none' || (c.backdropFilter && c.backdropFilter !== 'none'); }
  // 🎐 yeni açılan pencerenin parçaları sırayla düşer; basılan düğmeden kıvılcım çıkar; değişen sayı zıplar
  function sirala(el, full) { let n = 0; const L = [...el.querySelectorAll('button, label, h2, h3, input, select, summary, .icard')].filter(b => !b.closest('.ipP') && b.offsetParent); if (L.length > 160) L.length = 160; for (const b of L) { if (n > 26) break; if (b.parentElement.closest('.ipD')) continue; b.style.setProperty('--n', n++); b.classList.add('ipD'); setTimeout(() => b.classList.remove('ipD'), 620 + n * 24); } if (full) for (const c of el.children) if (vis(c) && bgOf(c)) { c.classList.remove('m3in'); void c.offsetWidth; c.classList.add('m3in'); } }
  addEventListener('pointerdown', e => { if (UI.mode !== 'sft' || !e.target.closest) return; const b = e.target.closest('button, .icard, summary, input[type=checkbox]'); if (!b || b.disabled || b.closest('#touchUI')) return; const k = document.createElement('div'); k.className = 'ipKv'; k.style.left = e.clientX + 'px'; k.style.top = e.clientY + 'px'; k.innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<i style="--a:${i * 60 + 15}deg"></i>`).join(''); document.body.appendChild(k); setTimeout(() => k.remove(), 420); }, { capture: true, passive: true });
  const zipla = (el, sinif) => { if (!el || UI.mode !== 'sft') return; el.classList.remove(sinif); void el.offsetWidth; el.classList.add(sinif); };
  { const m = document.getElementById('msg'); if (m) new MutationObserver(() => zipla(m, 'ipG')).observe(m, { childList: true, characterData: true, subtree: true }); const p = document.getElementById('progHud'); if (p) { let s0 = ''; new MutationObserver(() => { const c = p.querySelector('.pc'), t = c && c.textContent; if (t && t !== s0) { s0 = t; zipla(c, 'ipZ'); } }).observe(p, { childList: true, characterData: true, subtree: true }); } }
  let scanT = 0;
  function scan(force) {
    if (!M3() && !force) return; const on = M3();
    for (const el of document.body.children) {
      if (el.tagName === 'CANVAS' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || SKIP.has(el.id) || el.id === 'pause' || el.id === 'overlay' || el.classList.contains('ipP')) continue;
      if (!on) { el.classList.remove('m3card', 'm3scrim', 'm3hud'); continue; }
      if (!vis(el)) { el.__m3v = false; continue; }
      const cs = getComputedStyle(el); if (cs.position !== 'fixed' && cs.position !== 'absolute') continue;
      const hasBtn = el.querySelector('button, input, select'); if (!hasBtn) continue;
      const r = el.getBoundingClientRect(), full = r.width > innerWidth * .985 && r.height > innerHeight * .985;   // kenarda boşluk bırakan pencere karttır, saydam olmaz
      if (!el.__m3v) { el.__m3v = true; if (!full && bgOf(el)) { el.classList.remove('m3in'); void el.offsetWidth; el.classList.add('m3in'); } if (UI.mode === 'sft') sirala(el, full); }
      if (full) { if (bgOf(el)) el.classList.add('m3scrim'); for (const c of el.children) { if (!vis(c) || !bgOf(c)) continue; const cr = c.getBoundingClientRect(); if (cr.width < innerWidth * .96 || cr.height < innerHeight * .9) c.classList.add('m3card'); } }
      else if (bgOf(el)) { el.classList.add('m3card'); el.classList.toggle('m3hud', r.height < 120 && r.width < innerWidth * .9); }
    }
    if (!on) { document.querySelectorAll('.m3b,.m3x,.m3tile').forEach(b => { b.classList.remove('m3b', 'm3x', 'm3pri', 'm3tile'); b.__m3 = 0; }); return; }
    for (const card of document.querySelectorAll('.m3card, #settings, .panel, #pause')) {
      if (!vis(card)) continue;
      for (const b of card.querySelectorAll('button')) { if (b.__m3) continue; const bh = b.getBoundingClientRect().height; if (!bh) continue; b.__m3 = 1; if (b.classList.contains('m3keepb') || b.closest('#sftTheme')) continue; if (isClose(b)) { b.classList.add('m3x'); continue; } const s = b.getAttribute('style') || ''; if (/background|border-image/.test(s) || !(b.textContent || '').trim()) continue; if (bh > 64) b.classList.add('m3tile'); else if (!b.querySelector('img,canvas,svg')) b.classList.add('m3b'); }
      for (const r of card.querySelectorAll('input[type=range]')) rangeP(r);
    }
    themeRow(); hafifSatir();
  }
  const rangeP = r => { const mn = +r.min || 0, mx = r.max === '' ? 100 : +r.max, v = +r.value; r.style.setProperty('--p', (mx > mn ? (v - mn) / (mx - mn) * 100 : 0) + '%'); };
  addEventListener('input', e => { if (e.target && e.target.type === 'range') rangeP(e.target); }, true);
  addEventListener('pointerdown', e => {   // 💧 dokunma dalgası (Material)
    if (UI.mode !== 'a15') return; const b = e.target.closest && e.target.closest('.m3b,.m3x'); if (!b) return; const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.2, s = document.createElement('span'); s.className = 'a12rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.appendChild(s); setTimeout(() => s.remove(), 600);
  }, true);
  const mo = new MutationObserver(() => { if (M3() && !scanT) scanT = setTimeout(() => { scanT = 0; scan(); }, 200); });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'open', 'hidden'] });
  apply(); setInterval(() => { if (M3()) scan(); }, 1500);

  /* =================== ⌫ DELETE / GERİ: bulunduğun yerden çık =================== */
  const hint = document.createElement('div'); hint.id = 'sftBackHint'; hint.textContent = '‹'; document.body.appendChild(hint);
  const flash = () => { hint.classList.add('on'); setTimeout(() => hint.classList.remove('on'), 260); };
  function zOf(el) { let z = 0; for (let e = el; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.position !== 'static') { const v = parseInt(c.zIndex); if (!isNaN(v)) z = Math.max(z, v); } } return z; }
  function topClose() { let best = null, bz = -1e9; for (const b of document.querySelectorAll('button, [role=button], .pzx, [data-x]')) { if (!isClose(b) || !vis(b) || b.disabled) continue; if (b.closest('#pause') || b.closest('#sftIntro')) continue; const z = zOf(b); if (z > bz || (z === bz && best && (best.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING))) { bz = z; best = b; } } return best; }
  function cardOf(b) { let c = b.closest('.m3card,.ipP'); if (c) return c; for (let e = b.parentElement; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed') return e; } return null; }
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
  // 🪶 hafif mod: 'oto' (kare hızı çok düşükse kendisi açar) · 'on' · 'off'
  const HF = G.HAFIF; HF.mod = lg('sftHafif', 'oto'); HF.ayar = v => { if (HF.on === v) return; HF.on = v; document.body.classList.toggle('hafif', v); const F = G.GFX; try { if (v) { HF.q = [F.q, F.rtx]; F.q = 'low'; F.rtx = false; } else if (HF.q) { [F.q, F.rtx] = HF.q; HF.q = null; } G.gfxBuild(); } catch (e) {} if (v) snack('🪶 ' + tr('Hafif mod açıldı: oyun daha hızlı çalışır'), 2.4); };
  HF.sec = m => { HF.mod = m; ls('sftHafif', m); HF.ayar(m === 'on'); }; if (HF.mod === 'on') setTimeout(() => HF.ayar(true), 1500);
  function hafifSatir() { const a = document.getElementById('sAkici'), HF = G.HAFIF; if (!a || !HF.mod || document.getElementById('sHafif')) return; a.closest('label').insertAdjacentHTML('afterend', `<div class="sftRow">🪶 ${tr('Hafif mod (zayıf telefon)')} <select id="sHafif"><option value="oto">${tr('Otomatik')}</option><option value="on">${tr('Açık')}</option><option value="off">${tr('Kapalı')}</option></select></div>`); const e = document.getElementById('sHafif'); e.value = HF.mod; e.addEventListener('change', () => HF.sec(e.value)); for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) e.addEventListener(ev, x => x.stopPropagation(), { passive: true }); }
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
    const GF = G.GFX; if (!GF || GF.toast) return; const dip = GF.q === 'low' || AK.lvl >= 3;   // kısılacak başka bir şey kalmadı
    if (dip && HF.mod === 'oto' && !HF.on) { AK.zor = fps < 24 ? (AK.zor || 0) + 1 : 0; if (AK.zor >= 3) HF.ayar(true); } if (GF.q === 'low' || HF.on) return;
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
