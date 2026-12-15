// Restore the original heading timing while keeping rendered text readable without JavaScript.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lite = document.documentElement.hasAttribute('data-lite');
  if ('ResizeObserver' in window) {
    const speed = new ResizeObserver(entries => {
      for (const {target, contentRect} of entries) {
        target.parentElement.style.setProperty('--marquee-duration', `${contentRect.width / 60}s`);
      }
    });
    document.querySelectorAll('.marquee-group:first-child').forEach(group => speed.observe(group));
  }
  const word = document.getElementById('rotWord');
  const words = word ? JSON.parse(word.dataset.words || '[]') : [];
  let wordIndex = words.indexOf(word?.textContent);
  let rotation, swap;
  const stop = () => {
    clearInterval(rotation);
    clearTimeout(swap);
    if (word) word.style.cssText = '';
  };
  const start = () => {
    stop();
    if (reduce.matches || lite || document.hidden || words.length < 2) return;
    rotation = setInterval(() => {
      word.style.opacity = '0';
      word.style.transform = 'translateY(10px)';
      swap = setTimeout(() => {
        wordIndex = (wordIndex + 1) % words.length;
        word.textContent = words[wordIndex];
        word.style.opacity = '1';
        word.style.transform = 'none';
      }, 380);
    }, 2300);
  };
  start();
  document.addEventListener('visibilitychange', start);
  reduce.addEventListener?.('change', start);

  const count = (element, duration) => {
    const target = Number(element.dataset.count);
    const suffix = element.dataset.suffix || '';
    const startTime = performance.now();
    function frame(time) {
      const progress = Math.min(1, (time - startTime) / duration);
      element.textContent = Math.round(target * (1 - (1 - progress) ** 3)) + suffix;
      if (progress < 1 && !reduce.matches) requestAnimationFrame(frame);
      else element.textContent = target + suffix;
    }
    requestAnimationFrame(frame);
  };
  if (!reduce.matches && !lite) {
    document.querySelectorAll('.hcount').forEach(element => count(element, 1400));
    if ('IntersectionObserver' in window) {
      const entrance = new IntersectionObserver(entries => {
        entries.forEach(({target, isIntersecting}) => {
          if (!isIntersecting) return;
          entrance.unobserve(target);
          if (reduce.matches) return;
          if (target.hasAttribute('data-count')) {
            count(target, 1100);
            return;
          }
          const direction = target.classList.contains('reveal-left') ? 'translateX(-14px)' :
            target.classList.contains('reveal-right') ? 'translateX(14px)' : 'translateY(16px)';
          const index = Number(target.style.getPropertyValue('--i')) || 0;
          target.animate([{opacity:.58,transform:direction},{opacity:1,transform:'none'}], {
            duration:530, delay:Math.min(index,3)*55, easing:'cubic-bezier(.22,.61,.36,1)',
          });
        });
      }, {threshold:.09});
      document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .why-statnum [data-count]')
        .forEach(element => entrance.observe(element));
      reduce.addEventListener?.('change', () => {
        if (reduce.matches) document.getAnimations().forEach(animation => animation.cancel());
      });
    }
  }
  const text = document.querySelector('.hero-text');
  const desktop = matchMedia('(min-width: 769px)');
  let ticking = false;
  function update() {
    ticking = false;
    if (reduce.matches || !desktop.matches || lite) {
      text.style.opacity = '';
      text.style.transform = '';
      return;
    }
    const p = Math.min(1, Math.max(0, (scrollY - 220) / 420));
    const ease = p * p * (3 - 2 * p);
    text.style.opacity = String(1 - ease);
    text.style.transform = 'translateY(' + ease * 40 + 'px)';
  }
  if (text) {
    addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    desktop.addEventListener?.('change', update);
    reduce.addEventListener?.('change', update);
    update();
  }
})();
