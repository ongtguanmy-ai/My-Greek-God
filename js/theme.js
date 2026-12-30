// Day / night view. Loaded in <head> (not a module) so the right colours are set before first paint.
// Follows the device setting until the learner picks one, then remembers it on this device.
(function () {
  var KEY = 'mgg1-theme';
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';

  function saved() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch (_e) { return null; }
  }

  var chosen = saved();
  var button = null;

  function apply() {
    var theme = chosen || (media.matches ? 'dark' : 'light');
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B1430' : '#F7F7F4');
    if (button) {
      var label = theme === 'dark' ? 'Switch to day view' : 'Switch to night view';
      button.innerHTML = theme === 'dark' ? SUN : MOON;
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }

  apply();
  if (media.addEventListener) media.addEventListener('change', apply);

  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.header-nav');
    if (!nav) return;
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'icon-btn theme-toggle';
    button.addEventListener('click', function () {
      chosen = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { window.localStorage.setItem(KEY, chosen); } catch (_e) { /* private mode: lasts until reload */ }
      apply();
    });
    nav.appendChild(button);
    apply();
  });
})();
