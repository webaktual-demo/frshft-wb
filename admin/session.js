(function () {
  'use strict';
  var expiryKey = 'freshfit-cms-expiry';
  var blocked = false;
  var originalFetch = window.fetch.bind(window);
  function readExpiry() {
    try { return Number(localStorage.getItem(expiryKey)) || 0; } catch (_) { return 0; }
  }
  function requireLogin() {
    blocked = true;
    if (document.getElementById('freshfit-auth-expired')) return;
    var box = document.createElement('div');
    box.id = 'freshfit-auth-expired';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;inset:0 0 auto;z-index:2147483647;padding:16px;background:#fff3cd;color:#222;font:16px sans-serif';
    box.textContent = 'Prihlásenie vypršalo alebo bolo zrušené. Pred novým prihlásením si skopírujte rozpracované zmeny. ';
    var button = document.createElement('button');
    button.textContent = 'Prihlásiť sa znova';
    button.onclick = function () {
      // Preserve Decap content backups and all unrelated browser data.
      localStorage.removeItem('decap-cms-user');
      localStorage.removeItem(expiryKey);
      window.location.reload();
    };
    box.appendChild(button);
    document.body.appendChild(box);
  }
  window.addEventListener('message', function (event) {
    if (event.origin !== window.location.origin || !event.source || event.source === window || typeof event.data !== 'string' || !event.data.startsWith('authorization:github:success:')) return;
    try {
      var auth = JSON.parse(event.data.slice('authorization:github:success:'.length));
      if (auth.provider !== 'github' || typeof auth.token !== 'string' || !auth.token) return;
      if (Number.isFinite(auth.expires_at)) localStorage.setItem(expiryKey, String(auth.expires_at));
      else localStorage.removeItem(expiryKey);
      blocked = false;
      var box = document.getElementById('freshfit-auth-expired');
      if (box) box.remove();
    } catch (_) { /* Ignore malformed messages. */ }
  });
  window.fetch = async function (input, init) {
    var url = new URL(typeof input === 'string' ? input : input.url || input.href, window.location.href);
    var headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init && init.headers).forEach(function (value, key) { headers.set(key, value); });
    var isGitHubAuth = url.origin === 'https://api.github.com' && headers.has('authorization');
    if (isGitHubAuth && (blocked || (readExpiry() && Date.now() >= readExpiry()))) {
      requireLogin();
      return new Response('{"message":"Authentication expired; sign in again"}', {status:401,headers:{'Content-Type':'application/json'}});
    }
    var response = await originalFetch(input, init);
    if (isGitHubAuth && response.status === 401) requireLogin();
    return response;
  };
})();
