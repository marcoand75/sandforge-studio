(function () {
  try {
    document.documentElement.classList.add('js');
    var t = localStorage.getItem('sandforge_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', t);
    var l = localStorage.getItem('sandforge_lang') || 'it';
    document.documentElement.setAttribute('lang', l);
  } catch (e) {}
})();
