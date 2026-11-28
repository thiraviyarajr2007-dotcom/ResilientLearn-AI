(function () {
  try {
    var KEY = 'rl_theme_preference';
    var stored = localStorage.getItem(KEY);
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = 'dark';
    if (stored === 'clean-alabaster' || stored === 'light') {
      resolved = 'light';
    } else if (stored === 'dark-slate' || stored === 'dark') {
      resolved = 'dark';
    } else {
      resolved = prefersDark ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.classList.remove('dark-slate', 'clean-alabaster', 'dark', 'light');
    document.documentElement.classList.add(resolved === 'dark' ? 'dark-slate' : 'clean-alabaster');
    if (resolved === 'dark') document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = resolved;
  } catch {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark-slate', 'dark');
    document.documentElement.style.colorScheme = 'dark';
  }
})();
