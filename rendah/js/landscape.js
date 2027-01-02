/* MateMagik — landscape on phones for the two action games: 🐾 Geng Haiwan Piksel and ⚡ Kancil Kilat.
   Both games add the class "pk-open" to <html> while they are open; this file watches for it.
   On a phone (short side < 600 px, touch screen) while a game is open:
     1. Android app 1.2.0+: asks the app to turn the screen to landscape (window.AndroidBridge.setLandscape).
     2. Browser / installed web app: tries screen.orientation.lock('landscape') (with full screen when the browser needs it).
     3. When the screen still stands upright (older app, iPhone, rotation lock on): the game itself is turned
        sideways, so it fills the phone when held sideways.
   Landscape layout (html.mm-land): the top bar and the touch buttons float over the game, so the game uses the whole screen.
   Tablets held upright (html.mm-tegak): the game and its map fill the whole screen without turning it.
   Laptops and the rest of the app are not changed. */
(function () {
  'use strict';
  const de = document.documentElement;
  let on = false, locked = false, fs = false, busy = false;

  const isPhone = () => Math.min(screen.width || 0, screen.height || 0) < 600 && (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window);
  const native = () => !!(window.AndroidBridge && typeof window.AndroidBridge.setLandscape === 'function');
  const gameOpen = () => de.classList.contains('pk-open') && !de.classList.contains('pk-free') && !!document.querySelector('.pk-root'); // pk-free: the Animal Shop may turn either way

  const TEGAK = `html.mm-tegak .pk-scr.pk-game{padding:0;gap:0}
html.mm-tegak .pk-game .pk-stage canvas{border-radius:0;box-shadow:none}
html.mm-tegak .pk-game .pk-hud{position:absolute;top:max(8px,env(safe-area-inset-top));left:10px;right:10px;z-index:6;pointer-events:none}
html.mm-tegak .pk-game .pk-hud button{pointer-events:auto}
html.mm-tegak .pk-game .pk-lv{text-shadow:0 1px 3px rgba(0,0,0,.8)}
html.mm-tegak .pk-game .pk-touch{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:0 14px max(14px,env(safe-area-inset-bottom));pointer-events:none}
html.mm-tegak .pk-game .pk-touch button{pointer-events:auto}
html.mm-tegak .pk-game .pk-stage .pk-coach{top:64px}
html.mm-tegak .pk-scr.pk-map{min-height:100%;display:flex;flex-direction:column;padding-bottom:max(20px,env(safe-area-inset-bottom))}
html.mm-tegak .pk-map .wp-world{flex:1;display:flex;flex-direction:column;padding:18px 18px 24px}
html.mm-tegak .pk-map .wp-t b{font-size:28px}html.mm-tegak .pk-map .wp-t span{font-size:18px}
html.mm-tegak .pk-map .wp-path{flex:1;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(5,1fr);align-items:center;gap:12px;margin:16px 8% 20px}
html.mm-tegak .pk-map .wp-path .wp-n{grid-row:auto;grid-column:auto;width:clamp(72px,10.5vh,128px);height:clamp(72px,10.5vh,128px)}
html.mm-tegak .pk-map .wp-path .wp-n:nth-child(4n+3){grid-column:2}html.mm-tegak .pk-map .wp-path .wp-n:nth-child(4n){grid-column:1}
html.mm-tegak .pk-map .wp-path .wp-n:nth-child(1),html.mm-tegak .pk-map .wp-path .wp-n:nth-child(2){grid-row:1}
html.mm-tegak .pk-map .wp-path .wp-n:nth-child(3),html.mm-tegak .pk-map .wp-path .wp-n:nth-child(4){grid-row:2}
html.mm-tegak .pk-map .wp-path .wp-n:nth-child(5),html.mm-tegak .pk-map .wp-path .wp-n:nth-child(6){grid-row:3}
html.mm-tegak .pk-map .wp-path .wp-n:nth-child(7),html.mm-tegak .pk-map .wp-path .wp-n:nth-child(8){grid-row:4}
html.mm-tegak .pk-map .wp-path .wp-n:nth-child(9),html.mm-tegak .pk-map .wp-path .wp-n:nth-child(10){grid-row:5}
html.mm-tegak .pk-map .wp-n b{font-size:32px}html.mm-tegak .pk-map .wp-n small{font-size:15px}
html.mm-tegak .pk-map .wp-foot{font-size:18px}`;
  function css() {
    if (document.getElementById('mmLandCss')) return;
    const s = document.createElement('style'); s.id = 'mmLandCss';
    s.textContent = `
html.mm-rot .pk-root{inset:auto;top:0;left:100%;width:var(--mm-w,100vh);height:var(--mm-h,100vw);transform-origin:0 0;transform:rotate(90deg)}
html.mm-land .pk-scr.pk-game{padding:0;gap:0}
html.mm-land .pk-game .pk-stage{border-radius:0}
html.mm-land .pk-game .pk-stage canvas{border-radius:0;box-shadow:none}
html.mm-land .pk-game .pk-hud{position:absolute;top:6px;left:8px;right:8px;z-index:6;pointer-events:none;gap:6px}
html.mm-land .pk-game .pk-hud button{pointer-events:auto}
html.mm-land .pk-game .pk-ib{width:36px;height:36px;font-size:16px;border-radius:10px}
html.mm-land .pk-game .pk-chip{font-size:12px}
html.mm-land .pk-game .pk-lv{font-size:12px;opacity:.85;text-shadow:0 1px 2px rgba(0,0,0,.6)}
html.mm-land .pk-game .pk-touch{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:0 14px 10px;pointer-events:none}
html.mm-land .pk-game .pk-touch button{pointer-events:auto;width:68px;height:68px;font-size:26px;opacity:.88}
html.mm-land .pk-game .pk-touch button.j{width:80px;height:80px}
html.mm-land .pk-game .pk-touch div{gap:14px}
html.mm-land .pk-scr{padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right))}
html.mm-land .pk-game .pk-coach{max-width:min(560px,70%);margin:0 auto}
@media (max-height:600px){
html.mm-land .pk-scr.pk-menu{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);column-gap:18px;align-content:center;align-items:center;min-height:100%;padding:8px max(16px,env(safe-area-inset-right)) 12px max(16px,env(safe-area-inset-left));max-width:none}
html.mm-land .pk-menu>*{grid-column:1;margin-top:2px;margin-bottom:2px}
html.mm-land .pk-menu>.pk-top{grid-column:1/-1}
html.mm-land .pk-menu>.pk-menubtns{grid-column:2;grid-row:2/span 5;align-self:center;grid-template-columns:1fr;gap:8px}
html.mm-land .pk-menu>.pk-help{display:none}
html.mm-land .pk-menu .pk-title{margin:0}
html.mm-land .pk-menu .pk-title span{font-size:15px}
html.mm-land .pk-menu .pk-title b{font-size:clamp(28px,7vh,44px);text-shadow:3px 3px 0 #b3263a,5px 5px 0 #1d1240}
html.mm-land .pk-menu .pk-parade .pk-spr{width:34px;height:34px}
html.mm-land .pk-menu .pk-hero{margin:2px auto;padding:4px 12px 4px 6px}
html.mm-land .pk-menu .pk-hero .pk-spr.big{width:60px;height:60px}
html.mm-land .pk-menu .pk-hero b{font-size:15px}html.mm-land .pk-menu .pk-hero small{font-size:12px}
html.mm-land .pk-menu .pk-big{padding:9px 14px;font-size:16px;border-radius:14px;box-shadow:0 4px 0 rgba(0,0,0,.35)}
html.mm-land .pk-menu .pk-big small{font-size:11px;margin-top:2px}
html.mm-land .pk-menu .kk-runway{height:56px;width:100%}
html.mm-land .pk-menu .kk-chars{max-height:84px;overflow:auto}
html.mm-land .pk-scr.pk-map{padding-top:6px;padding-bottom:8px;min-height:100%;display:flex;flex-direction:column;justify-content:center}
html.mm-land .pk-map>.pk-help{font-size:12px;margin:6px 0 0}
html.mm-land .pk-map>h2{display:none}
html.mm-land .pk-map>.pk-top{position:relative;z-index:2;margin-bottom:-38px;pointer-events:none}
html.mm-land .pk-map>.pk-top>*{pointer-events:auto}
html.mm-land .pk-map .pk-coins{visibility:hidden}
html.mm-land .pk-map .pk-ib{width:38px;height:38px;font-size:16px}
html.mm-land .pk-map .wp-world{padding:6px 56px 15px;border-radius:14px}
html.mm-land .pk-map .wp-head .wp{width:36px;height:36px;font-size:15px}
html.mm-land .pk-map .wp-t b{font-size:17px}html.mm-land .pk-map .wp-t span{font-size:13px}
html.mm-land .pk-map .wp-path{gap:3vh 6px;margin:2vh 0 1vh}
html.mm-land .pk-map .wp-n{width:min(92px,23vh);height:min(92px,23vh);border-width:3px}
html.mm-land .pk-map .wp-n b{font-size:22px}html.mm-land .pk-map .wp-n small{font-size:10px}
html.mm-land .pk-map .wp-foot{font-size:13px}html.mm-land .pk-map .wp-foot .wp{height:32px}
html.mm-land .pk-scr.pk-online,html.mm-land .pk-scr.pk-shop{padding-top:6px}
html.mm-land .pk-online>h2,html.mm-land .pk-shop>h2{font-size:18px;margin:4px 0}
html.mm-land .pk-online .pk-card{padding:8px 12px;margin:6px 0;border-radius:14px}
html.mm-land .pk-online .pk-card h3{font-size:15px;margin:0 0 4px}html.mm-land .pk-online .pk-card p{font-size:12px;margin:2px 0}
html.mm-land .pk-online .pk-help{font-size:11px;margin:4px 0}
html.mm-land .pk-online .pk-code{font-size:18px;padding:5px;width:140px}
html.mm-land .pk-online .pk-btn{padding:6px 12px;font-size:14px}
html.mm-land .pk-online .pk-btn.big{font-size:16px;padding:8px 16px}
html.mm-land .pk-scr.pk-online{display:grid;grid-template-columns:1fr 1fr;column-gap:10px;align-content:start}
html.mm-land .pk-online>*{grid-column:1/-1}
html.mm-land .pk-online>.pk-card:not(.center){grid-column:auto}
}`;
    s.textContent += `
${TEGAK}`;
    document.head.appendChild(s);
  }

  function refit() { // let the games measure their stage again
    if (busy) return; busy = true;
    try { window.dispatchEvent(new Event('resize')); } catch (e) { /* */ }
    busy = false;
  }

  function update() {
    if (busy) return;
    const was = de.className;
    if (!on) { if (isPhone()) de.classList.remove('mm-land', 'mm-rot'); else de.classList.remove('mm-rot'); } // tablets: tablet() decides mm-land
    else {
      const W = window.innerWidth, H = window.innerHeight;
      const a = document.activeElement, typing = !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
      const rot = H > W && !typing; // still upright: turn the game sideways (not while typing a room code)
      if (rot) { de.style.setProperty('--mm-w', H + 'px'); de.style.setProperty('--mm-h', W + 'px'); }
      de.classList.toggle('mm-rot', rot);
      de.classList.toggle('mm-land', rot || W > H);
    }
    const sz = window.innerWidth + 'x' + window.innerHeight; if (de.className !== was || (on && sz !== update.sz)) refit(); update.sz = sz; // only when the layout really changed
  }

  function lockWeb() {
    const so = screen.orientation; if (!so || typeof so.lock !== 'function') return;
    so.lock('landscape').then(() => { locked = true; }).catch(() => {
      if (!on) return; // most phone browsers only allow the lock in full screen
      const rq = de.requestFullscreen || de.webkitRequestFullscreen; if (!rq || document.fullscreenElement) return;
      Promise.resolve(rq.call(de, { navigationUI: 'hide' })).then(() => { fs = true; if (!on) return leave(); return so.lock('landscape').then(() => { locked = true; }); }).catch(() => {});
    });
  }

  function enter() {
    if (on || !isPhone()) return; on = true; css();
    if (native()) { try { window.AndroidBridge.setLandscape(true); } catch (e) { /* */ } } else lockWeb();
    update();
  }
  function leave() {
    if (locked) { try { screen.orientation.unlock(); } catch (e) { /* */ } locked = false; }
    if (fs) { fs = false; if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); }
  }
  function exit() {
    if (!on) return; on = false;
    if (native()) { try { window.AndroidBridge.setLandscape(false); } catch (e) { /* */ } }
    leave(); update();
  }

  // Tablets: never forced to turn, but when held sideways the game gets the same full-screen layout as phones
  const isTouch = () => matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  function tablet() {
    if (isPhone()) return; css();
    const main = gameOpen() && isTouch(), want = main && window.innerWidth > window.innerHeight, tegak = main && !want;
    if (de.classList.contains('mm-tegak') !== tegak) { de.classList.toggle('mm-tegak', tegak); refit(); }
    if (de.classList.contains('mm-land') !== want) { de.classList.toggle('mm-land', want); refit(); }
  }
  function check() { if (gameOpen()) enter(); else exit(); tablet(); }

  new MutationObserver(() => { if (gameOpen() !== on) check(); else tablet(); }).observe(de, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', () => { update(); tablet(); });
  window.addEventListener('orientationchange', () => setTimeout(update, 120));
  document.addEventListener('focusin', update); document.addEventListener('focusout', () => setTimeout(update, 60));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) fs = false; update(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && on && native()) { try { window.AndroidBridge.setLandscape(true); } catch (e) { /* */ } } });
  window.MMLAND = { check, get on() { return on; } };
  check();
})();
