/* Bahasa / Language: 'ms' (Bahasa Melayu) or 'en' (English, DLP). L(ms, en) returns the text for the current language. */
(function () {
  let lang = 'ms';
  try { lang = localStorage.getItem('mm_lang') || 'ms'; } catch (e) { /* storage blocked */ }
  window.LANG = () => lang;
  window.setLang = (l) => { lang = l === 'en' ? 'en' : 'ms'; try { localStorage.setItem('mm_lang', lang); } catch (e) { /* */ } document.documentElement.lang = lang === 'en' ? 'en' : 'ms'; };
  window.L = (ms, en) => (lang === 'en' && en != null ? en : ms);
  document.documentElement.lang = lang === 'en' ? 'en' : 'ms';
})();
