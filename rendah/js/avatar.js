/* MateMagik — Chibi maker (SVG, no photos), activity frames (Biasa → Legenda) and the collection.
   The AI only reads a short text description and picks parts; no picture of the child is ever used. */
(function () {
  const L = (a, b) => window.L(a, b);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const SKIN = ['#ffe0c7', '#f9cfa8', '#eab98c', '#d19a6a', '#a8734a', '#7a5134'];
  const HAIRC = ['#2b2118', '#5a3a22', '#a8642c', '#e8b64c', '#8a8f98', '#e35d9b', '#4f7cff', '#ffffff', '#1f9d74', '#7c5cff'];
  const OUTC = ['#ff6b6b', '#ffb84d', '#ffd93d', '#3cc27a', '#2ec5ff', '#4f7cff', '#7c5cff', '#ff5d8f', '#ffffff', '#24304f'];
  const BG = ['#ffd6e0', '#ffe8c2', '#fff3b0', '#d6f5d6', '#cdeffd', '#dcd6ff', '#f3d6ff', '#e8e8ef', '#2b2d5c'];
  const PARTS = {
    hair: [['pendek', 'Short'], ['pacak', 'Spiky'], ['panjang', 'Long'], ['bob', 'Bob'], ['ekor kuda', 'Ponytail'], ['tudung', 'Hijab'], ['topi', 'Cap'], ['songkok', 'Songkok'], ['sanggul', 'Buns'], ['botak', 'Bald']],
    eyes: [['bulat', 'Round'], ['bersinar', 'Sparkly'], ['gembira', 'Happy'], ['kenyit', 'Wink'], ['cermin mata', 'Glasses'], ['bintang', 'Stars']],
    mouth: [['senyum', 'Smile'], ['ketawa', 'Laugh'], ['kucing', 'Cat'], ['O', 'O'], ['lidah', 'Tongue']],
    outfit: [['baju-T', 'T-shirt'], ['baju Melayu', 'Baju Melayu'], ['baju kurung', 'Baju kurung'], ['jersi', 'Jersey'], ['hud', 'Hoodie'], ['sut angkasa', 'Space suit']],
    acc: [['tiada', 'None'], ['klip bintang', 'Star clip'], ['bunga', 'Flower'], ['fon kepala', 'Headphones'], ['mahkota', 'Crown'], ['pensel', 'Pencil'], ['tanduk unikorn', 'Unicorn horn']],
  };
  // a few parts are earned by levelling up (adds to the collection)
  const PART_LOCK = { 'acc:4': 8, 'acc:6': 6, 'outfit:5': 5, 'eyes:5': 4, 'hair:8': 3 };
  const DEF = { skin: 1, hair: 0, hairC: 0, eyes: 0, mouth: 0, outfit: 0, outC: 4, acc: 0, bg: 4, blush: 1 };

  function chibiSVG(c, size) {
    c = { ...DEF, ...(c || {}) };
    const sk = SKIN[c.skin % SKIN.length], hc = HAIRC[c.hairC % HAIRC.length], oc = OUTC[c.outC % OUTC.length], bg = BG[c.bg % BG.length];
    const dark = '#2b2118';
    const hairBack = {
      2: `<path d="M30 52 Q28 98 40 104 L80 104 Q92 98 90 52 Z" fill="${hc}"/>`,
      4: `<path d="M86 40 Q106 52 98 84 Q94 70 86 62 Z" fill="${hc}"/>`,
      5: `<path d="M24 56 Q24 20 60 18 Q96 20 96 56 L98 98 Q60 112 22 98 Z" fill="${hc}"/>`,
      8: `<circle cx="34" cy="26" r="11" fill="${hc}"/><circle cx="86" cy="26" r="11" fill="${hc}"/>`,
    }[c.hair] || '';
    const outfit = [
      `<path d="M30 120 Q32 92 60 90 Q88 92 90 120 Z" fill="${oc}"/>`,
      `<path d="M30 120 Q32 92 60 90 Q88 92 90 120 Z" fill="${oc}"/><path d="M54 90 L60 104 L66 90" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="60" cy="108" r="1.8" fill="#fff"/><circle cx="60" cy="114" r="1.8" fill="#fff"/>`,
      `<path d="M28 120 Q30 90 60 90 Q90 90 92 120 Z" fill="${oc}"/><path d="M50 91 Q60 100 70 91" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.5"/><path d="M36 106 Q40 102 44 106 M76 106 Q80 102 84 106" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none"/>`,
      `<path d="M30 120 Q32 92 60 90 Q88 92 90 120 Z" fill="${oc}"/><text x="60" y="114" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="Arial">10</text><path d="M32 100 L44 96 M88 100 L76 96" stroke="#fff" stroke-width="3"/>`,
      `<path d="M30 120 Q32 92 60 90 Q88 92 90 120 Z" fill="${oc}"/><path d="M42 92 Q60 108 78 92" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="5"/><line x1="54" y1="100" x2="53" y2="112" stroke="#fff" stroke-width="2"/><line x1="66" y1="100" x2="67" y2="112" stroke="#fff" stroke-width="2"/>`,
      `<path d="M28 120 Q30 90 60 90 Q90 90 92 120 Z" fill="#eef2ff" stroke="#9aa3c7" stroke-width="2"/><rect x="50" y="100" width="20" height="12" rx="3" fill="${oc}"/><circle cx="55" cy="106" r="2" fill="#fff"/><circle cx="65" cy="106" r="2" fill="#ffd93d"/>`,
    ][c.outfit % 6];
    const neck = `<rect x="53" y="80" width="14" height="12" rx="5" fill="${sk}"/>`;
    const head = `<ellipse cx="60" cy="56" rx="31" ry="29" fill="${sk}"/><ellipse cx="29.5" cy="60" rx="5" ry="6.5" fill="${sk}"/><ellipse cx="90.5" cy="60" rx="5" ry="6.5" fill="${sk}"/>`;
    const hairFront = {
      0: `<path d="M29 54 Q28 24 60 24 Q92 24 91 54 Q84 38 72 40 Q62 32 50 40 Q36 38 29 54 Z" fill="${hc}"/>`,
      1: `<path d="M28 54 L30 30 L40 38 L44 20 L54 34 L60 16 L66 34 L76 20 L80 38 L90 30 L92 54 Q80 40 60 40 Q40 40 28 54 Z" fill="${hc}"/>`,
      2: `<path d="M28 60 Q26 22 60 22 Q94 22 92 60 Q86 40 70 38 Q60 46 46 38 Q32 42 28 60 Z" fill="${hc}"/>`,
      3: `<path d="M27 66 Q24 22 60 22 Q96 22 93 66 L86 66 Q86 42 60 40 Q34 42 34 66 Z" fill="${hc}"/>`,
      4: `<path d="M29 54 Q28 22 60 22 Q92 22 91 54 Q80 36 60 36 Q40 36 29 54 Z" fill="${hc}"/><circle cx="88" cy="38" r="4" fill="#ff5d8f"/>`,
      5: `<path d="M26 60 Q26 20 60 20 Q94 20 94 60 Q94 46 86 38 Q60 30 34 38 Q26 46 26 60 Z" fill="${hc}"/><path d="M30 66 Q30 32 60 30 Q90 32 90 66" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="3"/>`,
      6: `<path d="M28 50 Q28 20 60 20 Q92 20 92 50 Z" fill="${oc}"/><path d="M60 46 Q96 44 104 52 Q92 56 60 52 Z" fill="${oc}" stroke="rgba(0,0,0,.15)"/><path d="M30 52 Q40 40 56 44" stroke="${hc}" stroke-width="6" fill="none"/>`,
      7: `<path d="M32 44 L34 24 Q60 16 86 24 L88 44 Q60 38 32 44 Z" fill="#1d1d2b"/><path d="M34 30 Q60 24 86 30" stroke="#c79b2c" stroke-width="1.5" fill="none"/>`,
      8: `<path d="M29 54 Q28 22 60 22 Q92 22 91 54 Q80 36 60 36 Q40 36 29 54 Z" fill="${hc}"/>`,
      9: `<path d="M34 40 Q46 28 60 28" stroke="rgba(0,0,0,.08)" stroke-width="3" fill="none"/>`,
    }[c.hair] || '';
    const eyes = [
      `<circle cx="48" cy="60" r="5" fill="${dark}"/><circle cx="72" cy="60" r="5" fill="${dark}"/><circle cx="49.6" cy="58.2" r="1.7" fill="#fff"/><circle cx="73.6" cy="58.2" r="1.7" fill="#fff"/>`,
      `<ellipse cx="48" cy="60" rx="6" ry="7.5" fill="${dark}"/><ellipse cx="72" cy="60" rx="6" ry="7.5" fill="${dark}"/><circle cx="50" cy="57" r="2.6" fill="#fff"/><circle cx="74" cy="57" r="2.6" fill="#fff"/><circle cx="46.5" cy="63" r="1.2" fill="#fff"/><circle cx="70.5" cy="63" r="1.2" fill="#fff"/>`,
      `<path d="M42 62 Q48 54 54 62" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 62 Q72 54 78 62" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      `<circle cx="48" cy="60" r="5" fill="${dark}"/><circle cx="49.6" cy="58.2" r="1.7" fill="#fff"/><path d="M66 61 Q72 56 78 61" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      `<circle cx="48" cy="60" r="4" fill="${dark}"/><circle cx="72" cy="60" r="4" fill="${dark}"/><circle cx="48" cy="60" r="9" fill="rgba(255,255,255,.25)" stroke="${dark}" stroke-width="2.2"/><circle cx="72" cy="60" r="9" fill="rgba(255,255,255,.25)" stroke="${dark}" stroke-width="2.2"/><path d="M57 60 L63 60" stroke="${dark}" stroke-width="2.2"/>`,
      `<path d="M48 53 L50 58 L55 58 L51 61 L53 66 L48 63 L43 66 L45 61 L41 58 L46 58 Z" fill="#ffb400"/><path d="M72 53 L74 58 L79 58 L75 61 L77 66 L72 63 L67 66 L69 61 L65 58 L70 58 Z" fill="#ffb400"/>`,
    ][c.eyes % 6];
    const mouth = [
      `<path d="M53 72 Q60 78 67 72" stroke="${dark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
      `<path d="M52 70 Q60 82 68 70 Z" fill="#7a2a2a"/><path d="M55 75 Q60 79 65 75" fill="#ff8a8a"/>`,
      `<path d="M52 71 Q56 76 60 71 Q64 76 68 71" stroke="${dark}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
      `<ellipse cx="60" cy="73" rx="3.5" ry="4" fill="#7a2a2a"/>`,
      `<path d="M53 71 Q60 77 67 71" stroke="${dark}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M57 74 Q60 81 63 74 Z" fill="#ff6b8a"/>`,
    ][c.mouth % 5];
    const blush = c.blush ? `<ellipse cx="40" cy="70" rx="5" ry="3" fill="#ff8fa3" opacity=".55"/><ellipse cx="80" cy="70" rx="5" ry="3" fill="#ff8fa3" opacity=".55"/>` : '';
    const acc = ['',
      `<path d="M80 34 L82.5 39 L88 39.5 L84 43 L85.5 48.5 L80 45.5 L74.5 48.5 L76 43 L72 39.5 L77.5 39 Z" fill="#ffd93d" stroke="#e0a800"/>`,
      `<circle cx="38" cy="36" r="4" fill="#ffd93d"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${38 + 6 * Math.cos(a * Math.PI / 180)}" cy="${36 + 6 * Math.sin(a * Math.PI / 180)}" r="4" fill="#ff5d8f"/>`).join('')}`,
      `<path d="M28 58 Q28 20 60 20 Q92 20 92 58" stroke="#24304f" stroke-width="5" fill="none"/><rect x="21" y="52" width="10" height="16" rx="4" fill="#ff6b6b"/><rect x="89" y="52" width="10" height="16" rx="4" fill="#ff6b6b"/>`,
      `<path d="M42 26 L46 12 L53 22 L60 8 L67 22 L74 12 L78 26 Z" fill="#ffd93d" stroke="#e0a800" stroke-width="1.5"/><circle cx="60" cy="18" r="2.5" fill="#ff5d8f"/>`,
      `<g transform="rotate(-30 86 36)"><rect x="80" y="20" width="8" height="28" rx="1" fill="#ffd93d"/><path d="M80 48 L84 56 L88 48 Z" fill="#f2c6a0"/><rect x="80" y="18" width="8" height="5" fill="#ff8fa3"/></g>`,
      `<path d="M54 26 L60 2 L66 26 Z" fill="#fff3b0" stroke="#e8b64c" stroke-width="1.5"/><path d="M56 20 L64 16 M57 13 L63 10" stroke="#e8b64c" stroke-width="1.2"/>`,
    ][c.acc % 7];
    return `<svg viewBox="0 0 120 120" width="${size || 120}" height="${size || 120}" xmlns="http://www.w3.org/2000/svg" class="chibi"><circle cx="60" cy="60" r="60" fill="${bg}"/>${hairBack}${outfit}${neck}${head}${blush}${hairFront}${eyes}${mouth}${acc}</svg>`;
  }

  // ---- activity frames ----
  const FRAMES = [
    { id: 'biasa', ms: '🍃 Daun · Biasa', en: '🍃 Leaf · Common', need: 0, c: '#3aa35f' },
    { id: 'luarbiasa', ms: '💧 Air · Luar Biasa', en: '💧 Water · Uncommon', need: 300, c: '#3cc27a' },
    { id: 'jarang', ms: '⚡ Petir · Jarang', en: '⚡ Lightning · Rare', need: 1000, c: '#2e8bff' },
    { id: 'epik', ms: '🔥 Api · Epik', en: '🔥 Fire · Epic', need: 2500, c: '#9b5cff' },
    { id: 'legenda', ms: '🌌 Kosmik · Legenda', en: '🌌 Cosmic · Legendary', need: 5000, c: '#ffb400' },
  ];
  const activity = (p) => Math.round((p.xp || 0) + ((p.streak && p.streak.best) || (p.streak && p.streak.count) || 0) * 25 + (p.tests || []).length * 40 + Object.keys(p.stickers || {}).length * 15);
  const frameUnlocked = (p) => FRAMES.filter((f) => activity(p) >= f.need);
  // live particle layer for each element frame (pure CSS animation; nothing loaded from outside)
  const rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
  const fr = (i, m) => ((i * 0.6180339) % 1) * m; // spread delays evenly but not in step
  function frameFx(id) {
    if (id === 'epik') return `<i class="fx fx-fire" aria-hidden="true"><s></s><s class="f2"></s>${rep(26, (i) => `<b style="--a:${((i * 360) / 26 + fr(i + 9, 9)).toFixed(1)}deg;--d:-${fr(i, 1.2).toFixed(2)}s;--s:${(0.55 + fr(i + 3, 0.9)).toFixed(2)};--t:${(fr(i + 5, 50) - 10).toFixed(0)}deg;--u:${(0.5 + fr(i + 8, 0.5)).toFixed(2)}s"></b>`)}${rep(18, (i) => `<b class="in" style="--a:${((i * 360) / 18 + 7).toFixed(1)}deg;--d:-${fr(i + 7, 0.9).toFixed(2)}s;--s:${(0.5 + fr(i + 1, 0.7)).toFixed(2)};--t:${(fr(i + 2, 40) - 5).toFixed(0)}deg;--u:${(0.35 + fr(i + 4, 0.35)).toFixed(2)}s"></b>`)}${rep(9, (i) => `<u style="--a:${(i * 40 + 13) % 360}deg;--d:-${fr(i + 2, 2.4).toFixed(2)}s"></u>`)}</i>`;
    if (id === 'luarbiasa') return `<i class="fx fx-water" aria-hidden="true"><s></s><s class="w2"></s>${rep(12, (i) => `<b style="--a:${(i * 30 + 7) % 360}deg;--d:-${fr(i, 3).toFixed(2)}s;--s:${(0.6 + fr(i + 2, 0.7)).toFixed(2)}"></b>`)}</i>`;
    if (id === 'jarang') return `<i class="fx fx-zap" aria-hidden="true"><s></s>${rep(7, (i) => `<b style="--a:${(i * 51 + 20) % 360}deg;--d:-${fr(i, 2.6).toFixed(2)}s"></b>`)}${rep(10, (i) => `<u style="--a:${i * 36}deg;--d:-${fr(i + 4, 1.4).toFixed(2)}s"></u>`)}</i>`;
    if (id === 'biasa') return `<i class="fx fx-leaf" aria-hidden="true">${rep(9, (i) => `<b style="--a:${i * 40}deg;--d:-${fr(i, 4).toFixed(2)}s;--s:${(0.7 + fr(i + 5, 0.5)).toFixed(2)}"></b>`)}</i>`;
    if (id === 'legenda') return `<i class="fx fx-cosmic" aria-hidden="true"><s></s>${rep(16, (i) => `<b style="--a:${(i * 22.5 + 5) % 360}deg;--d:-${fr(i, 2.2).toFixed(2)}s;--s:${(0.5 + fr(i + 1, 0.8)).toFixed(2)};--r:${(108 + fr(i + 3, 22)).toFixed(0)}%"></b>`)}<u></u><u class="c2"></u></i>`;
    return '';
  }

  // ---- seasonal characters (Malaysian weather). Learn on different days during the season to unlock; kept forever. ----
  const SEASONS = [
    { id: 'tengkujuh', months: [11, 12, 1, 2, 3], ms: 'Musim Tengkujuh', en: 'Monsoon Season', when: ['Nov – Mac', 'Nov – Mar'], i: '🌧️', bg: 'linear-gradient(135deg,#d7ecff,#9cc6f2)',
      chars: [['🦆', 'Itik Hujan', 'Rain Duck'], ['🐌', 'Siput Lopak', 'Puddle Snail'], ['☔', 'Payung Ajaib', 'Magic Umbrella'], ['🌈', 'Pelangi Ceria', 'Happy Rainbow']] },
    { id: 'peralihan', months: [4, 5, 10], ms: 'Musim Peralihan (Ribut Petir)', en: 'Inter-monsoon (Thunderstorms)', when: ['Apr – Mei, Okt', 'Apr – May, Oct'], i: '⛈️', bg: 'linear-gradient(135deg,#e6e0ff,#b6a5f3)',
      chars: [['🪁', 'Wau Bulan', 'Moon Kite'], ['🐝', 'Lebah Ribut', 'Storm Bee'], ['🦩', 'Flamingo Angin', 'Windy Flamingo'], ['⚡', 'Kilat Pantas', 'Lightning Flash']] },
    { id: 'panas', months: [6, 7, 8, 9], ms: 'Musim Panas & Buah', en: 'Hot & Fruit Season', when: ['Jun – Sep', 'Jun – Sep'], i: '☀️', bg: 'linear-gradient(135deg,#fff3bf,#ffc56e)',
      chars: [['🍉', 'Tembikai Segar', 'Fresh Watermelon'], ['🥥', 'Kelapa Cool', 'Cool Coconut'], ['🦎', 'Biawak Berjemur', 'Sunbathing Monitor'], ['🥭', 'Mangga Raja', 'King Mango']] },
  ];
  const SEASON_NEED = [1, 3, 6, 10]; // learning days in the season for character 1..4
  const seasonNow = (d = new Date()) => SEASONS.find((x) => x.months.includes(d.getMonth() + 1));
  const seasonKey = (d = new Date()) => { const z = seasonNow(d), m = d.getMonth() + 1; return z.id + '-' + (z.id === 'tengkujuh' && m <= 3 ? d.getFullYear() - 1 : d.getFullYear()); };
  // count today once for the current season; returns the characters newly unlocked
  function seasonTick(p, today) {
    const z = seasonNow(), key = seasonKey();
    if (!p.season || p.season.key !== key) p.season = { key, n: 0, last: '' };
    p.seasonOwn = p.seasonOwn || [];
    if (p.season.last === today) return [];
    p.season.last = today; p.season.n += 1;
    const out = [];
    z.chars.forEach(([e], k) => { if (p.season.n >= SEASON_NEED[k] && !p.seasonOwn.includes(e)) { p.seasonOwn.push(e); out.push(z.chars[k]); } });
    return out;
  }
  const seasonDays = (p) => (p.season && p.season.key === seasonKey() ? p.season.n : 0);

  window.AVATAR = { chibiSVG, PARTS, SKIN, HAIRC, OUTC, BG, DEF, PART_LOCK, FRAMES, activity, frameUnlocked, frameFx, esc, SEASONS, SEASON_NEED, seasonNow, seasonKey, seasonTick, seasonDays };
})();
