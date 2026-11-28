// Runs before first paint so a saved Light/Dark choice never flashes the wrong theme.
try {
  var t = localStorage.getItem('theme')
  if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t)
} catch (e) {}