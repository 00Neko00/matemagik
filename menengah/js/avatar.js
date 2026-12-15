/* MateMagik Menengah — teen avatar maker (SVG portrait, no photos). A more grown-up look than the
   Tahun 1–6 chibi: real proportions, eyebrows, nose, school uniform / baju Melayu / baju kurung / blazer.
   Same saved fields (skin, hair, hairC, eyes, mouth, outfit, outC, acc, bg, blush) as Tahun 1–6. */
(function () {
  const L = (a, b) => window.L(a, b);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const SKIN = ['#f6dcc6', '#eccaa8', '#ddb08a', '#c69069', '#9c6b47', '#6e4a31'];
  const HAIRC = ['#1f1a17', '#3b2a20', '#6b4529', '#a8743e', '#c9a35a', '#7d8088', '#5a2f4f', '#22324f', '#1d4a3c', '#e8e2d6'];
  const OUTC = ['#2f4f8f', '#1f6f5c', '#7a2e3a', '#c0882b', '#4a4f5c', '#6b4fa3', '#2c7fb8', '#b5523b', '#e9e4da', '#1d2433'];
  const BG = ['#e8edf6', '#f3e9de', '#e4efe6', '#ece6f3', '#f4e4e4', '#dfe9ee', '#f1efe4', '#2a3245', '#3b2f45'];
  const PARTS = {
    hair: [['pendek kemas', 'Short neat'], ['belah tepi', 'Side part'], ['panjang', 'Long'], ['bob', 'Bob'], ['ekor kuda', 'Ponytail'], ['tudung', 'Hijab'], ['topi', 'Cap'], ['songkok', 'Songkok'], ['sanggul', 'Bun'], ['potong pendek', 'Buzz cut']],
    eyes: [['tenang', 'Calm'], ['cerah', 'Bright'], ['senyum', 'Smiling'], ['kenyit', 'Wink'], ['cermin mata', 'Glasses'], ['cermin mata hitam', 'Sunglasses']],
    mouth: [['senyum', 'Smile'], ['sengih', 'Grin'], ['senyum sinis', 'Smirk'], ['tenang', 'Calm'], ['ketawa', 'Laugh']],
    outfit: [['uniform sekolah', 'School uniform'], ['baju Melayu', 'Baju Melayu'], ['baju kurung', 'Baju kurung'], ['jersi bola sepak', 'Football jersey'], ['hud', 'Hoodie'], ['blazer', 'Blazer'], ['jersi bola keranjang', 'Basketball jersey']],
    scene: [['warna biasa', 'Plain colour'], ['kelas', 'Classroom'], ['gelanggang', 'Basketball court'], ['padang bola', 'Football field'], ['perpustakaan', 'Library'], ['senja', 'Sunset'], ['dewan SPM', 'SPM hall']],
    acc: [['tiada', 'None'], ['klip rambut', 'Hair clip'], ['fon telinga', 'Earphones'], ['fon kepala', 'Headphones'], ['pingat', 'Medal'], ['tali nama', 'Lanyard'], ['pen di telinga', 'Pen behind ear']],
  };
  // a few parts are earned by levelling up (adds to the collection)
  const PART_LOCK = { 'acc:4': 8, 'acc:6': 6, 'outfit:5': 5, 'eyes:5': 4, 'hair:8': 3, 'scene:5': 3, 'scene:6': 5 };
  const DEF = { skin: 1, hair: 0, hairC: 0, eyes: 0, mouth: 0, outfit: 0, outC: 0, acc: 0, bg: 0, blush: 0, scene: 0, num: 7, jn: '' };
  const JERSEY = [3, 6]; // outfits that show a name + number
  // background scenes inside the circle
  function sceneSVG(k, bgc) {
    return [
      '',
      `<rect width="120" height="120" fill="#e9ede2"/><rect x="14" y="12" width="92" height="44" rx="3" fill="#fbfcfd" stroke="#9aa3ad" stroke-width="2"/><text x="24" y="30" font-size="9" font-family="Georgia, serif" fill="#3a5a9a" font-style="italic">x² + 2x = 15</text><text x="24" y="46" font-size="8" font-family="Georgia, serif" fill="#b5523b" font-style="italic">y = mx + c</text><rect x="0" y="98" width="120" height="22" fill="#c9b79a"/>`,
      `<rect width="120" height="120" fill="#24345c"/><rect width="120" height="40" fill="#1b2747"/>${[14, 30, 46, 62].map((x) => `<circle cx="${x}" cy="12" r="2.2" fill="#ffe9a8" opacity=".8"/>`).join('')}<rect x="78" y="14" width="30" height="20" rx="1.5" fill="#f4f6fb" stroke="#b9c1d6"/><rect x="87" y="22" width="12" height="9" fill="none" stroke="#e0553b" stroke-width="1.4"/><ellipse cx="93" cy="35" rx="7" ry="2" fill="none" stroke="#ff7a1a" stroke-width="2"/><path d="M87 36 L90 46 M99 36 L96 46 M93 36 L93 46" stroke="#fff" stroke-width=".7" opacity=".8"/><rect x="0" y="86" width="120" height="34" fill="#c98a4b"/><path d="M0 92 L120 92 M0 100 L120 100 M0 110 L120 110" stroke="rgba(0,0,0,.08)"/>`,
      `<rect width="120" height="120" fill="#9fd3ef"/><circle cx="20" cy="20" r="8" fill="#fff6c9"/><path d="M0 70 Q60 62 120 70 L120 120 L0 120 Z" fill="#4ea85a"/>${[0, 24, 48, 72, 96].map((x) => `<rect x="${x}" y="70" width="12" height="50" fill="rgba(255,255,255,.07)"/>`).join('')}<path d="M80 70 L80 46 L114 46 L114 70" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M80 46 L84 52 L110 52 L114 46 M84 52 L84 70 M110 52 L110 70" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".8"/>`,
      `<rect width="120" height="120" fill="#6b4a35"/>${[10, 38, 66].map((y) => `<rect x="0" y="${y + 22}" width="120" height="4" fill="#4a3123"/>` + Array.from({ length: 16 }, (_, i) => `<rect x="${i * 7.5 + 1}" y="${y + (i % 3) * 2}" width="6" height="${22 - (i % 3) * 2}" rx="1" fill="${['#b5523b', '#2f4f8f', '#1f6f5c', '#c0882b', '#6b4fa3', '#e9e4da'][(i + y) % 6]}"/>`).join('')).join('')}`,
      `<defs><linearGradient id="mmsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4fbf"/><stop offset=".55" stop-color="#ff8f6b"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs><rect width="120" height="120" fill="url(#mmsun)"/><circle cx="60" cy="78" r="20" fill="#fff1b8" opacity=".9"/><path d="M0 88 Q30 80 60 86 Q90 92 120 84 L120 120 L0 120 Z" fill="#3b2f45" opacity=".55"/>`,
      `<rect width="120" height="120" fill="#ece6d8"/><rect x="30" y="8" width="60" height="14" rx="2" fill="#1f3d6b"/><text x="60" y="18.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff" font-family="Arial">SPM</text><circle cx="104" cy="16" r="7" fill="#fff" stroke="#55606e" stroke-width="1.5"/><path d="M104 16 L104 12 M104 16 L107 17" stroke="#55606e" stroke-width="1.2"/>${[0, 1, 2].map((r) => Array.from({ length: 5 }, (_, i) => `<rect x="${i * 24 + 2 + r * 4}" y="${60 + r * 18}" width="16" height="6" rx="1" fill="#b48a5a"/>`).join('')).join('')}`,
    ][k % 7] || '';
  }

  function chibiSVG(c, size) {
    c = { ...DEF, ...(c || {}) };
    const sk = SKIN[c.skin % SKIN.length], hc = HAIRC[c.hairC % HAIRC.length], oc = OUTC[c.outC % OUTC.length], bgc = BG[c.bg % BG.length];
    const ink = '#2a211c', lip = '#a5524f', brow = c.hairC === 9 ? '#8a7a6a' : hc, gid = 'mmbg' + (c.bg % BG.length);
    const hijab = c.hair === 5;
    const bg = `<defs><radialGradient id="${gid}" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="60" r="60" fill="${bgc}"/><circle cx="60" cy="60" r="60" fill="url(#${gid})"/>`;
    const hairBack = {
      2: `<path d="M36 46 Q33 98 46 104 L74 104 Q87 98 84 46 Z" fill="${hc}"/>`,
      3: `<path d="M35 48 Q33 78 42 80 L78 80 Q87 78 85 48 Z" fill="${hc}"/>`,
      4: `<path d="M79 38 Q101 46 95 84 Q91 66 82 58 Z" fill="${hc}"/>`,
      5: `<path d="M33 54 Q31 21 60 19 Q89 21 87 54 L91 96 Q60 106 29 96 Z" fill="${hc}"/>`,
      8: `<circle cx="60" cy="17" r="9.5" fill="${hc}"/>`,
    }[c.hair] || '';
    const jn = String(c.jn || '').toUpperCase().replace(/[^A-Z0-9 .'-]/g, '').slice(0, 10), num = String(Math.max(0, Math.min(99, parseInt(c.num, 10) || 0)));
    const jtxt = `${jn ? `<text x="60" y="${c.outfit % 7 === 6 ? 108 : 106}" text-anchor="middle" font-size="${jn.length > 7 ? 4.6 : 5.6}" font-weight="800" fill="rgba(255,255,255,.95)" font-family="Arial" letter-spacing=".4">${esc(jn)}</text>` : ''}<text x="60" y="119" text-anchor="middle" font-size="${jn ? 12 : 14}" font-weight="900" fill="rgba(255,255,255,.95)" font-family="Arial">${num}</text>`;
    const body = `M12 120 Q14 95 38 88.5 Q49 85.5 60 89 Q71 85.5 82 88.5 Q106 95 108 120 Z`;
    const outfit = [
      // school uniform: white shirt, collar, tie
      `<path d="${body}" fill="#f6f7fa"/><path d="M48 86 L58 96 L54 100 L44 90 Z M72 86 L62 96 L66 100 L76 90 Z" fill="#fff" stroke="#d5d9e3"/><path d="M57.5 90 L62.5 90 L61.5 95 L65 113 L60 119 L55 113 L58.5 95 Z" fill="${oc}"/><path d="M38 110 L40 120 M82 110 L80 120" stroke="#e1e4ec" stroke-width="1.5"/>`,
      // baju Melayu: cekak musang collar + buttons
      `<path d="${body}" fill="${oc}"/><path d="M50 86.5 Q60 91 70 86.5 L70 91 Q60 95.5 50 91 Z" fill="rgba(0,0,0,.18)"/><path d="M60 92 L60 120" stroke="rgba(0,0,0,.15)" stroke-width="1.2"/><circle cx="60" cy="99" r="1.6" fill="#e8c66a"/><circle cx="60" cy="106" r="1.6" fill="#e8c66a"/><circle cx="60" cy="113" r="1.6" fill="#e8c66a"/>`,
      // baju kurung: round neck, soft pattern
      `<path d="${body}" fill="${oc}"/><path d="M49 88 Q60 99 71 88" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>${[[34, 104], [46, 112], [76, 106], [88, 112], [60, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="rgba(255,255,255,.28)"/>`).join('')}`,
      // football jersey: V neck + stripe + own name & number
      `<path d="${body}" fill="${oc}"/><path d="M50 87 L60 99 L70 87" fill="none" stroke="#fff" stroke-width="3"/><path d="M22 104 L32 96 M98 104 L88 96" stroke="rgba(255,255,255,.7)" stroke-width="3"/>${jtxt}`,
      // hoodie: hood behind the neck + strings
      `<path d="M40 88 Q60 78 80 88 Q74 96 60 96 Q46 96 40 88 Z" fill="rgba(0,0,0,.22)"/><path d="${body}" fill="${oc}"/><path d="M44 89 Q60 101 76 89" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="4"/><path d="M54 96 L53 110 M66 96 L67 110" stroke="#f2f2f2" stroke-width="1.8" stroke-linecap="round"/>`,
      // blazer: dark jacket, lapels, white shirt, tie
      `<path d="${body}" fill="#232a3b"/><path d="M50 87 L60 104 L70 87 Z" fill="#f6f7fa"/><path d="M58 90 L62 90 L61.3 94 L64 110 L60 115 L56 110 L58.7 94 Z" fill="${oc}"/><path d="M44 89 L56 104 L50 120 M76 89 L64 104 L70 120" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/><rect x="74" y="104" width="10" height="2.5" rx="1" fill="rgba(255,255,255,.35)"/>`,
      // basketball jersey (sleeveless)
      `<path d="${body}" fill="${sk}"/><path d="M30 120 Q31 100 38 92 L46 88 Q50 101 60 101 Q70 101 74 88 L82 92 Q89 100 90 120 Z" fill="${oc}"/><path d="M46 88 Q50 101 60 101 Q70 101 74 88" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M38 92 Q33 104 31 120 M82 92 Q87 104 89 120" stroke="rgba(255,255,255,.7)" stroke-width="2" fill="none"/>${jtxt}`,
    ][c.outfit % 7];
    const neck = hijab ? '' : `<path d="M52 66 L52 86 Q60 91 68 86 L68 66 Z" fill="${sk}"/><path d="M52 72 Q60 80 68 72 L68 76 Q60 83 52 76 Z" fill="rgba(0,0,0,.08)"/>`;
    const ears = hijab ? '' : `<ellipse cx="39" cy="53" rx="3.6" ry="5.8" fill="${sk}"/><ellipse cx="81" cy="53" rx="3.6" ry="5.8" fill="${sk}"/>`;
    const face = `<path d="M39 47 Q39 25 60 25 Q81 25 81 47 Q81 65 71 73.5 Q60 81 49 73.5 Q39 65 39 47 Z" fill="${sk}"/><path d="M73 33 Q81 40 80.5 52 Q78 66 70 73 Q78 60 77 48 Q76.5 39 73 33 Z" fill="rgba(0,0,0,.05)"/>`;
    const hijabFront = hijab ? `<path d="M37 44 Q38 25 60 24 Q82 25 83 44 Q77 31 60 30.5 Q43 31 37 44 Z" fill="${hc}"/><path d="M38 60 Q42 78 60 81 Q78 78 82 60 L88 94 Q60 106 32 94 Z" fill="${hc}"/><path d="M42 74 Q60 88 78 74" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="2"/>` : '';
    const hairFront = {
      0: `<path d="M38.5 45 Q37 23 60 22.5 Q83 23 81.5 45 Q79 33 68 32 Q58 35.5 48 32 Q40.5 34 38.5 45 Z" fill="${hc}"/>`,
      1: `<path d="M38 47 Q36 21 60 20.5 Q84 21 82 45 Q80 32 70 30 Q57 29 49 33 Q41 37 40 49 Z" fill="${hc}"/><path d="M49 24 Q47 28 48 33" stroke="rgba(255,255,255,.25)" stroke-width="1.3" fill="none"/>`,
      2: `<path d="M37.5 56 Q35 21 60 21 Q85 21 82.5 56 Q80 35 66 31 Q55 37 44 33 Q38.5 40 37.5 56 Z" fill="${hc}"/>`,
      3: `<path d="M36.5 52 Q35 21 60 21 Q85 21 83.5 52 Q75 36 60 35 Q45 36 36.5 52 Z" fill="${hc}"/>`,
      4: `<path d="M38.5 46 Q37 21.5 60 21.5 Q83 21.5 81.5 46 Q74 32 60 31.5 Q46 32 38.5 46 Z" fill="${hc}"/><rect x="77" y="36" width="5" height="4" rx="1.5" fill="${oc}"/>`,
      6: `<path d="M39 46 Q40 36 46 34 L74 34 Q80 36 81 46 Q76 38 60 38 Q44 38 39 46 Z" fill="${hc}"/><path d="M37.5 40 Q38 19 60 18.5 Q82 19 82.5 40 Q60 33.5 37.5 40 Z" fill="${oc}"/><path d="M60 36 Q91 33.5 99 40.5 Q87 44 60 40.5 Z" fill="${oc}" stroke="rgba(0,0,0,.18)"/><circle cx="60" cy="20" r="1.8" fill="rgba(0,0,0,.25)"/>`,
      7: `<path d="M39 46 Q40 36 46 35 L74 35 Q80 36 81 46 Q76 39 60 39 Q44 39 39 46 Z" fill="${hc}"/><path d="M40 37 L41.5 17 Q60 12.5 78.5 17 L80 37 Q60 32.5 40 37 Z" fill="#1b1c28"/><path d="M41.5 23 Q60 18.5 78.5 23" stroke="#b8923a" stroke-width="1.2" fill="none"/>`,
      8: `<path d="M38.5 46 Q37 21.5 60 21.5 Q83 21.5 81.5 46 Q74 31 60 30.5 Q46 31 38.5 46 Z" fill="${hc}"/>`,
      9: `<path d="M39.5 44 Q39 24.5 60 24 Q81 24.5 80.5 44 Q72 33 60 33 Q48 33 39.5 44 Z" fill="${hc}" opacity=".7"/>`,
    }[c.hair] || '';
    const brows = `<path d="M44 43.5 Q49 40.5 54.5 42.5" stroke="${brow}" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M65.5 42.5 Q71 40.5 76 43.5" stroke="${brow}" stroke-width="2.1" fill="none" stroke-linecap="round"/>`;
    const almond = (x) => `<path d="M${x - 4.5} 51.5 Q${x} 47.5 ${x + 4.5} 51.5 Q${x} 54.5 ${x - 4.5} 51.5 Z" fill="#fff"/><circle cx="${x}" cy="51.2" r="2.6" fill="${ink}"/><circle cx="${x + 0.9}" cy="50.3" r=".8" fill="#fff"/><path d="M${x - 4.8} 51.4 Q${x} 47 ${x + 4.8} 51.4" stroke="${ink}" stroke-width="1.3" fill="none"/>`;
    const bright = (x) => `<ellipse cx="${x}" cy="51" rx="4.4" ry="3.6" fill="#fff"/><circle cx="${x}" cy="51" r="3" fill="#6b4529"/><circle cx="${x}" cy="51" r="1.6" fill="${ink}"/><circle cx="${x + 1}" cy="49.9" r="1" fill="#fff"/><path d="M${x - 4.8} 50.6 Q${x} 46 ${x + 4.8} 50.6" stroke="${ink}" stroke-width="1.4" fill="none"/>`;
    const closed = (x) => `<path d="M${x - 4.2} 52 Q${x} 48.5 ${x + 4.2} 52" stroke="${ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    const eyes = [
      almond(49.5) + almond(70.5),
      bright(49.5) + bright(70.5),
      closed(49.5) + closed(70.5),
      almond(49.5) + closed(70.5),
      almond(49.5) + almond(70.5) + `<rect x="42" y="46" width="15" height="11" rx="3.5" fill="rgba(255,255,255,.15)" stroke="#2b2f3a" stroke-width="1.6"/><rect x="63" y="46" width="15" height="11" rx="3.5" fill="rgba(255,255,255,.15)" stroke="#2b2f3a" stroke-width="1.6"/><path d="M57 50 Q60 48.5 63 50" stroke="#2b2f3a" stroke-width="1.6" fill="none"/>`,
      `<path d="M41.5 47 L57.5 47 L56 55 Q49.5 58.5 43 55 Z" fill="#20232d"/><path d="M62.5 47 L78.5 47 L77 55 Q70.5 58.5 64 55 Z" fill="#20232d"/><path d="M57.5 48 Q60 46.5 62.5 48" stroke="#20232d" stroke-width="1.6" fill="none"/><path d="M45 49 L50 49" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/><path d="M66 49 L71 49" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`,
    ][c.eyes % 6];
    const nose = `<path d="M60.5 54 Q58.2 60.5 60.8 61.6" stroke="rgba(0,0,0,.22)" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    const mouth = [
      `<path d="M54.5 66 Q60 70.2 65.5 66" stroke="${lip}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`,
      `<path d="M54 65.2 Q60 71.8 66 65.2 Z" fill="#6e2a2a"/><path d="M55.3 65.6 L64.7 65.6 Q60 67.8 55.3 65.6 Z" fill="#fff"/>`,
      `<path d="M55 67 Q61 69.2 66 64.8" stroke="${lip}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`,
      `<path d="M56 67 Q60 68 64 67" stroke="${lip}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      `<path d="M54 64.8 Q60 74 66 64.8 Z" fill="#6e2a2a"/><path d="M56.5 69 Q60 72.6 63.5 69 Q60 68 56.5 69 Z" fill="#e8737d"/><path d="M55.2 65.2 L64.8 65.2 Q60 66.8 55.2 65.2 Z" fill="#fff"/>`,
    ][c.mouth % 5];
    const blush = c.blush ? `<ellipse cx="46" cy="60" rx="4.2" ry="2.2" fill="#e88a8a" opacity=".28"/><ellipse cx="74" cy="60" rx="4.2" ry="2.2" fill="#e88a8a" opacity=".28"/>` : '';
    const acc = ['',
      `<rect x="70" y="31" width="10" height="3" rx="1.5" transform="rotate(-20 75 32.5)" fill="#e8c66a" stroke="#b8923a" stroke-width=".8"/>`,
      `<circle cx="38.5" cy="57" r="2.4" fill="#f4f4f4" stroke="#c8c8c8"/><circle cx="81.5" cy="57" r="2.4" fill="#f4f4f4" stroke="#c8c8c8"/><path d="M38.5 59 Q40 76 52 88 M81.5 59 Q80 76 68 88" stroke="#f4f4f4" stroke-width="1.2" fill="none"/>`,
      `<path d="M36.5 54 Q35 19 60 18.5 Q85 19 83.5 54" stroke="#2a2e38" stroke-width="4.5" fill="none"/><rect x="31" y="47" width="9" height="15" rx="4" fill="#2a2e38"/><rect x="80" y="47" width="9" height="15" rx="4" fill="#2a2e38"/><rect x="32.5" y="50" width="3" height="9" rx="1.5" fill="${oc}"/><rect x="84.5" y="50" width="3" height="9" rx="1.5" fill="${oc}"/>`,
      `<path d="M52 87 L57 104 L60 104 L56 87 Z M68 87 L63 104 L60 104 L64 87 Z" fill="#c23b3b"/><circle cx="60" cy="108" r="6" fill="#e8c66a" stroke="#b8923a" stroke-width="1.2"/><path d="M60 104.5 L61.1 107 L63.7 107.2 L61.7 108.8 L62.4 111.3 L60 109.9 L57.6 111.3 L58.3 108.8 L56.3 107.2 L58.9 107 Z" fill="#fff6cf"/>`,
      `<path d="M51 87 L57 106 M69 87 L63 106" stroke="${oc}" stroke-width="2.5"/><rect x="53" y="105" width="14" height="11" rx="2" fill="#fff" stroke="#c9ced8"/><rect x="55.5" y="108" width="9" height="1.6" rx=".8" fill="#9aa3b5"/><rect x="55.5" y="111" width="6" height="1.6" rx=".8" fill="#c9ced8"/>`,
      `<g transform="rotate(62 84 44)"><rect x="77" y="42.5" width="16" height="3" rx="1.2" fill="#2f4f8f"/><path d="M93 42.5 L96 44 L93 45.5 Z" fill="#e6d3b3"/><rect x="77" y="42.5" width="2.5" height="3" fill="#c9ced8"/></g>`,
    ][c.acc % 7];
    const sc = c.scene ? `<g clip-path="url(#mmclip)">${sceneSVG(c.scene)}</g>` : '';
    return `<svg viewBox="0 0 120 120" width="${size || 120}" height="${size || 120}" xmlns="http://www.w3.org/2000/svg" class="chibi"><clipPath id="mmclip"><circle cx="60" cy="60" r="60"/></clipPath>${bg}${sc}<g clip-path="url(#mmclip)">${hairBack}${outfit}${neck}${ears}${face}${hijabFront}${blush}${hairFront}${brows}${eyes}${nose}${mouth}${acc}</g></svg>`;
  }

  // ---- activity frames ----
  const FRAMES = [
    { id: 'biasa', ms: '🍃 Daun · Biasa', en: '🍃 Leaf · Common', need: 0, c: '#9aa3b5' },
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
    if (id === 'epik') return `<x-fx class="fx fx-fire" aria-hidden="true"><x-c></x-c><x-c class="f2"></x-c><x-c class="f3"></x-c>${rep(24, (i) => { const big = i % 5 === 0 || i % 7 === 3; return `<x-a class="${big ? 'big' : ''}" style="--a:${((i * 360) / 24 + fr(i + 9, 12)).toFixed(1)}deg;--d:-${fr(i, 1.4).toFixed(2)}s;--s:${(big ? 1.05 + fr(i + 3, 0.45) : 0.45 + fr(i + 3, 0.5)).toFixed(2)};--t:${(fr(i + 5, 40) - 20).toFixed(0)}deg;--f:${i % 3 ? 1 : -1};--u:${(0.55 + fr(i + 8, 0.5)).toFixed(2)}s"></x-a>`; })}${rep(7, (i) => `<x-b style="--a:${(i * 51 + 13) % 360}deg;--d:-${fr(i + 2, 2.4).toFixed(2)}s"></x-b>`)}</x-fx>`;
    if (id === 'luarbiasa') return `<x-fx class="fx fx-water" aria-hidden="true"><x-c></x-c><x-c class="w2"></x-c>${rep(12, (i) => `<x-a style="--a:${(i * 30 + 7) % 360}deg;--d:-${fr(i, 3).toFixed(2)}s;--s:${(0.6 + fr(i + 2, 0.7)).toFixed(2)}"></x-a>`)}</x-fx>`;
    if (id === 'jarang') return `<x-fx class="fx fx-zap" aria-hidden="true"><x-c></x-c>${rep(7, (i) => `<x-a style="--a:${(i * 51 + 20) % 360}deg;--d:-${fr(i, 2.6).toFixed(2)}s"></x-a>`)}${rep(10, (i) => `<x-b style="--a:${i * 36}deg;--d:-${fr(i + 4, 1.4).toFixed(2)}s"></x-b>`)}</x-fx>`;
    if (id === 'biasa') return `<x-fx class="fx fx-leaf" aria-hidden="true">${rep(9, (i) => `<x-a style="--a:${i * 40}deg;--d:-${fr(i, 4).toFixed(2)}s;--s:${(0.7 + fr(i + 5, 0.5)).toFixed(2)}"></x-a>`)}</x-fx>`;
    if (id === 'legenda') return `<x-fx class="fx fx-cosmic" aria-hidden="true"><x-c></x-c>${rep(16, (i) => `<x-a style="--a:${(i * 22.5 + 5) % 360}deg;--d:-${fr(i, 2.2).toFixed(2)}s;--s:${(0.5 + fr(i + 1, 0.8)).toFixed(2)};--r:${(108 + fr(i + 3, 22)).toFixed(0)}%"></x-a>`)}<x-b></x-b><x-b class="c2"></x-b></x-fx>`;
    return '';
  }

  // ---- seasonal characters (Malaysian weather). Learn on different days during the season to unlock; kept forever. ----
  const SEASONS = [
    { id: 'tengkujuh', months: [11, 12, 1, 2, 3], ms: 'Musim Tengkujuh', en: 'Monsoon Season', when: ['Nov – Mac', 'Nov – Mar'], i: '🌧️', bg: 'linear-gradient(135deg,#d7ecff,#9cc6f2)',
      chars: [['🦦', 'Memerang Hujan', 'Rain Otter'], ['🐋', 'Paus Tengkujuh', 'Monsoon Whale'], ['☔', 'Payung Malam', 'Night Umbrella'], ['🌈', 'Pelangi Selepas Ribut', 'After-storm Rainbow']] },
    { id: 'peralihan', months: [4, 5, 10], ms: 'Musim Peralihan (Ribut Petir)', en: 'Inter-monsoon (Thunderstorms)', when: ['Apr – Mei, Okt', 'Apr – May, Oct'], i: '⛈️', bg: 'linear-gradient(135deg,#e6e0ff,#b6a5f3)',
      chars: [['🪁', 'Wau Bulan', 'Moon Kite'], ['🌪️', 'Puting Beliung', 'Twister'], ['🦩', 'Flamingo Angin', 'Windy Flamingo'], ['⚡', 'Panahan Kilat', 'Lightning Strike']] },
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

  window.AVATAR = { chibiSVG, sceneSVG, JERSEY, PARTS, SKIN, HAIRC, OUTC, BG, DEF, PART_LOCK, FRAMES, activity, frameUnlocked, frameFx, esc, SEASONS, SEASON_NEED, seasonNow, seasonKey, seasonTick, seasonDays };
})();
