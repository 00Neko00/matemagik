/* MateMagik official site — language switch, prices (from the app's config.js), contact */
(function () {
  const CFG = window.MM_CONFIG || {}, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  let lang = 'ms'; try { lang = localStorage.getItem('mm_lang') === 'en' ? 'en' : 'ms'; } catch (e) { /* */ }
  let period = 'y', pkgApps = 'rendah';
  const L = (ms, en) => (lang === 'en' ? en : ms);
  const money = (n) => 'RM' + Number(n).toFixed(2);

  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-en]').forEach((el) => { if (el.dataset.ms == null) el.dataset.ms = el.innerHTML; el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.ms; });
    $('#lang').textContent = lang === 'en' ? 'BM' : 'EN';
    renderPlans(); renderContact();
  }
  function renderPlans() {
    const P0 = CFG.plans || { parent: 12.9, student: 7.9, teacher: 24.9 }, pay = CFG.yearPayMonths || 11, y = period === 'y';
    const P = pkgApps === 'menengah' ? { ...P0, ...(CFG.plansMenengah || {}) } : pkgApps === 'both' ? { ...P0, ...(CFG.plansBoth || {}) } : P0;
    const pkgN = { rendah: L('Tahun 1–6', 'Year 1–6'), menengah: L('Tingkatan 1–5', 'Form 1–5'), both: L('Tahun 1–6 + Tingkatan 1–5', 'Year 1–6 + Form 1–5') }[pkgApps];
    const plan = (id, icon, name, who, perks, pop) => {
      const m = P[id], yr = Math.round(m * pay * 100) / 100;
      return `<div class="plan ${pop ? 'pop' : ''}">${pop ? `<span class="badge">${L('Paling popular', 'Most popular')}</span>` : ''}
        <div class="pi">${icon}</div><h3>${name}</h3><p class="pwho">${who}</p>
        <div class="price">${y ? money(yr) : money(m)}<small>/${y ? L('tahun', 'year') : L('bulan', 'month')}</small></div>
        <p class="per">${y ? `${L('Bersamaan', 'Just')} ${money(yr / 12)}/${L('bulan', 'month')} · 🎁 ${L('jimat', 'save')} ${money(m * 12 - yr)}` : `${L('atau', 'or')} ${money(yr)}/${L('tahun', 'year')} ${L('(1 bulan percuma)', '(1 month free)')}`}</p>
        <ul><li>📚 <b>${pkgN}</b></li>${perks.map((x) => `<li>${x}</li>`).join('')}</ul>
        <a class="btn ${pop ? 'primary' : ''}" href="rendah/#/langgan?pkg=${id}-${y ? 'y' : 'm'}&app=${pkgApps}">${L('Langgan', 'Subscribe')} ${name}</a></div>`;
    };
    $('#plans').innerHTML = `
      <div class="plan free"><div class="pi">🆓</div><h3>${L('Percuma', 'Free')}</h3><p class="pwho">${L('Untuk semua', 'For everyone')}</p>
        <div class="price">RM0</div><p class="per">${L('Selama-lamanya', 'Forever')}</p>
        <ul><li>${L('Nota, Momo, contoh & sifir', 'Notes, Momo, examples & times tables')}</li><li>${L('10 set latihan sehari', '10 practice sets a day')}</li><li>${L('3 permainan + Duel Keluarga', '3 games + Family Duel')}</li><li>${L('Sertai permainan kelas', 'Join class games')}</li></ul>
        <a class="btn" href="rendah/#/langgan?baru=1">${L('Daftar percuma', 'Sign up free')}</a></div>
      ${plan('student', '🎒', L('Murid', 'Student'), L('1 akaun murid', '1 student account'), [L('Semua ciri Premium', 'All Premium features'), L('Latihan tanpa had', 'Unlimited practice'), L('Ujian, KBAT & 20 permainan', 'Tests, HOTS & 20 games'), L('Bingkai & sijil', 'Frames & certificates')])}
      ${plan('parent', '👨‍👩‍👧', L('Ibu bapa', 'Parent'), L('Hingga 5 anak', 'Up to 5 children'), [L('Premium untuk 5 anak + Ayah & Ibu', 'Premium for 5 children + Dad & Mum'), L('📊 Pantau masa & kemajuan', '📊 Monitor time & progress'), L('ID anak tanpa e-mel & kunci PIN', 'Child IDs without e-mail & PIN lock'), L('Kerja rumah & lembaran kerja', 'Homework & worksheets')], true)}
      ${plan('teacher', '👩‍🏫', L('Guru', 'Teacher'), L('Kelas 30 murid', 'Class of 30'), [L('30 murid dapat Premium', '30 students get Premium'), L('ID murid tanpa e-mel', 'Student IDs without e-mail'), L('📊 Pantau & laporan kelas (PDF/Excel)', '📊 Monitor & class report (PDF/Excel)'), L('Kerja rumah, Kuiz Langsung & sijil AI', 'Homework, Live Quiz & AI certificates')])}`;
    $$('.period button[data-p]').forEach((b) => b.classList.toggle('on', b.dataset.p === period));
    $$('.period button[data-a]').forEach((b) => b.classList.toggle('on', b.dataset.a === pkgApps));
  }
  function renderContact() {
    const em = CFG.contactEmail || '', wa = String(CFG.whatsapp || '').replace(/\D/g, '');
    $('#contactCards').innerHTML = `
      ${em ? `<a class="ccard" href="mailto:${em}?subject=${encodeURIComponent('MateMagik')}"><span>✉️</span><b>${L('E-mel', 'E-mail')}</b><small>${em}</small></a>` : ''}
      ${wa ? `<a class="ccard" href="https://wa.me/${wa}?text=${encodeURIComponent(L('Salam, saya ingin bertanya tentang MateMagik.', 'Hi, I have a question about MateMagik.'))}" target="_blank" rel="noopener"><span>💬</span><b>WhatsApp</b><small>+${wa}</small></a>` : ''}
      <a class="ccard" href="rendah/"><span>🐞</span><b>${L('Lapor masalah dalam app', 'Report a problem in the app')}</b><small>${L('Butang 💬 Maklum balas di bahagian atas app', 'The 💬 Feedback button at the top of the app')}</small></a>
      <div class="ccard school"><span>🏫</span><b>${L('Pakej sekolah', 'School packages')}</b><small>${L('Ramai guru atau seluruh sekolah? Hubungi kami untuk harga khas.', 'Many teachers or a whole school? Contact us for special pricing.')}</small></div>`;
  }

  $('#lang').onclick = () => { lang = lang === 'en' ? 'ms' : 'en'; try { localStorage.setItem('mm_lang', lang); } catch (e) { /* */ } applyLang(); };
  $('#burger').onclick = () => document.body.classList.toggle('menu');
  $$('#links a').forEach((a) => (a.onclick = () => document.body.classList.remove('menu')));
  document.addEventListener('click', (e) => { const b = e.target.closest('.period button'); if (b) { if (b.dataset.a) pkgApps = b.dataset.a; else period = b.dataset.p; renderPlans(); } });
  $('#cform').onsubmit = (e) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    const body = `${d.m}\n\n— ${d.n} (${d.r})`;
    location.href = `mailto:${CFG.contactEmail || ''}?subject=${encodeURIComponent('MateMagik — ' + d.r + ' — ' + d.n)}&body=${encodeURIComponent(body)}`;
  };
  $('#yr').textContent = new Date().getFullYear();
  // the old site-wide service worker is replaced by one that removes itself
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => { if (/\/matemagik\/$/.test(new URL(r.scope).pathname)) r.update(); })).catch(() => {});
  // "Try free" asks Primary or Secondary first
  const pick = document.getElementById('pilih-tahap');
  document.addEventListener('click', (e) => {
    if (!pick) return;
    if (e.target.closest('[data-pick]')) { e.preventDefault(); pick.hidden = false; return; }
    if (e.target.closest('[data-pick-close]') || e.target === pick) pick.hidden = true;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pick) pick.hidden = true; });
  const nav = $('.nav'); window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 10), { passive: true });
  applyLang();
})();

// sections glide in as you scroll (skipped when the device asks for less motion)
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const go = () => {
    const els = [...document.querySelectorAll('main section, body > section, .sec')].filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => { el.classList.add('rv-wait'); io.observe(el); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
