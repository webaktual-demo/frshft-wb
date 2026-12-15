// Remove only browser-readable data from the previous measurement integration.
(() => {
  try {
    localStorage.removeItem('ff_cookie_consent');
  } catch {
    // Storage can be unavailable in the browser.
  }

  const domains = [''];
  const host = location.hostname;
  if (host === 'freshfit.sk' || host === 'www.freshfit.sk') {
    domains.push('; Domain=freshfit.sk');
  } else if (host.includes('.')) {
    domains.push('; Domain=' + host);
  }

  const paths = new Set(['/']);
  const segments = location.pathname.split('/').filter(Boolean);
  for (let count = 1; count <= segments.length; count++) {
    const path = '/' + segments.slice(0, count).join('/');
    if (!/[;\s]/.test(path)) {
      paths.add(path);
      paths.add(path + '/');
    }
  }

  for (const entry of document.cookie.split(';')) {
    const name = entry.split('=', 1)[0].trim();
    if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
    for (const path of paths) {
      for (const domain of domains) {
        document.cookie = name + '=; Max-Age=0; Path=' + path + domain;
      }
    }
  }
})();
