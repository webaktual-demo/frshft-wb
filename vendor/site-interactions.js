// Enhance already rendered controls and links.
(() => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (nav && toggle && menu) {
    function setMenu(open) {
      toggle.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
    nav.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    nav.classList.add('nav-enhanced');
    window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 20), { passive: true });
  }
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    const update = () => backToTop.classList.toggle('visible', window.scrollY > 500);
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  const updateBadges = () => {
    const now = new Intl.DateTimeFormat('sk-SK', {
      timeZone: 'Europe/Bratislava', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date());
    const value = type => now.find(part => part.type === type).value;
    const weekend = /^(so|ne)/i.test(value('weekday'));
    const time = value('hour') + ':' + value('minute');
    document.querySelectorAll('.open-badge[data-weekday][data-weekend]').forEach(badge => {
      const [opens, closes] = badge.dataset[weekend ? 'weekend' : 'weekday'].split(',');
      const open = time >= opens && time < closes;
      badge.classList.toggle('is-open', open);
      badge.classList.toggle('is-closed', !open);
      badge.querySelector('.open-label').textContent = open ? 'Teraz otvorené' : 'Teraz zatvorené';
    });
  };
  if (document.querySelector('.open-badge[data-weekday]')) {
    updateBadges();
    window.setInterval(updateBadges, 60000);
  }

  const mapToggle = document.getElementById('mapToggle');
  const mapFrame = document.getElementById('mapFrame');
  if (mapToggle && mapFrame?.dataset.mapSrc) {
    mapToggle.hidden = false;
    mapToggle.addEventListener('click', () => {
      const open = mapFrame.hidden;
      if (open) {
        const iframe = document.createElement('iframe');
        iframe.title = 'Interaktívna mapa Fresh Fit v Google Maps';
        iframe.referrerPolicy = 'no-referrer';
        iframe.allowFullscreen = true;
        iframe.src = mapFrame.dataset.mapSrc;
        mapFrame.append(iframe);
      } else {
        mapFrame.replaceChildren();
      }
      mapFrame.hidden = !open;
      mapFrame.parentElement.classList.toggle('map-open', open);
      mapToggle.setAttribute('aria-expanded', String(open));
      mapToggle.textContent = open ? 'Skryť mapu' : 'Načítať mapu';
    });
  }

  const gallery = document.getElementById('galleryLightbox');
  const modal = gallery || document.getElementById('lightbox');
  if (!modal) return;
  const boxImage = modal.querySelector('img');
  const closeButton = document.getElementById(gallery ? 'galleryLbClose' : 'lightboxClose');
  const prev = document.getElementById(gallery ? 'galleryLbPrev' : 'lightboxPrev');
  const next = document.getElementById(gallery ? 'galleryLbNext' : 'lightboxNext');
  const caption = document.getElementById('galleryLbCaption');
  const counter = document.getElementById('galleryLbCounter');
  let items = [], cursor = 0, trigger, previousOverflow = '';
  function show() {
    const item = items[cursor];
    boxImage.src = item.href;
    boxImage.alt = item.querySelector('img')?.alt || '';
    if (caption) caption.textContent = item.querySelector('figcaption')?.textContent || '';
    if (counter) counter.textContent = `${cursor + 1} / ${items.length}`;
  }
  function move(delta) {
    cursor = (cursor + delta + items.length) % items.length;
    show();
  }
  function close() {
    modal.classList.remove('open');
    document.body.style.overflow = previousOverflow;
    trigger?.focus();
  }
  document.addEventListener('click', event => {
    const item = event.target.closest(gallery ? 'a[data-gallery-photo]' : 'a.priestory-item');
    if (!item || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const group = gallery ? item.closest('[data-photo-group]') : item.parentElement;
    items = [...group.querySelectorAll(gallery ? 'a[data-gallery-photo]' : 'a.priestory-item')];
    cursor = items.indexOf(item);
    if (cursor < 0) return;
    event.preventDefault();
    trigger = item;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    show();
    modal.classList.add('open');
    closeButton.focus();
  });
  closeButton.addEventListener('click', close);
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  modal.addEventListener('click', event => { if (event.target === modal) close(); });
  document.addEventListener('keydown', event => {
    if (!modal.classList.contains('open')) return;
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowLeft') move(-1);
    else if (event.key === 'ArrowRight') move(1);
    else if (event.key === 'Tab') {
      const controls = [...modal.querySelectorAll('button')];
      const focus = controls.indexOf(document.activeElement);
      event.preventDefault();
      controls[(focus + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
    }
  });
})();
