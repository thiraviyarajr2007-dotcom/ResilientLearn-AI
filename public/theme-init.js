(function () {
  function applyLightFallback() {
    var root = document.documentElement;
    root.setAttribute('data-theme', 'light');
    root.classList.remove('dark-slate', 'dark');
    root.classList.add('clean-alabaster');
    root.style.colorScheme = 'light';
  }

  try {
    var KEY = 'rl_theme_preference';
    var stored = localStorage.getItem(KEY);
    var resolved = stored === 'dark-slate' || stored === 'dark' ? 'dark' : 'light';
    var root = document.documentElement;
    root.setAttribute('data-theme', resolved);
    root.classList.remove('dark-slate', 'clean-alabaster', 'dark', 'light');
    root.classList.add(resolved === 'dark' ? 'dark-slate' : 'clean-alabaster');
    if (resolved === 'dark') root.classList.add('dark');
    root.style.colorScheme = resolved;
  } catch {
    applyLightFallback();
  }
})();
