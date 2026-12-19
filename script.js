const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
menu?.addEventListener('click', () => nav.classList.toggle('open'));
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

// Scroll reveal: each element animates once as it enters the viewport.
const revealTargets = document.querySelectorAll('.section,.hero-copy,.hero-visual,.intro-strip,.project-card,.contact-grid,.timeline-item,.role-card,.strength-grid article,.academic-panel');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  }), { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealTargets.forEach((el, index) => {
    el.classList.add('reveal-ready');
    el.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 75}ms`);
    revealObserver.observe(el);
  });
}

// Animate technical learning indicators only when their panel is visible.
const meterPanel = document.querySelector('.skill-meter-panel');
if (meterPanel && 'IntersectionObserver' in window) {
  const meterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      meterPanel.querySelectorAll('.meter-track i').forEach((bar, index) => {
        window.setTimeout(() => bar.style.width = `${bar.dataset.level || 0}%`, index * 130);
      });
      meterObserver.disconnect();
    }
  }), { threshold: 0.25 });
  meterObserver.observe(meterPanel);
}

// Count-up metrics and chart columns in the featured project.
const projectVisual = document.querySelector('.project-visual');
if (projectVisual && 'IntersectionObserver' in window) {
  const metricObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    projectVisual.querySelectorAll('.count-up').forEach(el => {
      const target = Number(el.dataset.count || 0);
      const isPercent = el.dataset.format === 'percent';
      const duration = 1250;
      const start = performance.now();
      const tick = now => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        el.textContent = isPercent ? `${value.toFixed(2)}%` : Math.round(value).toLocaleString('en-IN');
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    projectVisual.querySelectorAll('.mini-chart i').forEach((bar, index) => {
      window.setTimeout(() => bar.style.height = `${bar.dataset.bar || 0}%`, index * 85);
    });
    metricObserver.disconnect();
  }), { threshold: 0.3 });
  metricObserver.observe(projectVisual);
}

// Subtle parallax on selected hero accents; disabled for reduced-motion and touch.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
if (!reduceMotion && finePointer) {
  const parallaxItems = [...document.querySelectorAll('[data-parallax]')];
  let scheduled = false;
  const updateParallax = () => {
    const y = window.scrollY;
    parallaxItems.forEach(el => {
      const factor = Number(el.dataset.parallax || 0);
      el.style.setProperty('--parallax-y', `${Math.max(-24, Math.min(24, y * factor))}px`);
    });
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (!scheduled) { requestAnimationFrame(updateParallax); scheduled = true; }
  }, { passive: true });
}

// Custom cursor: desktop only, with native cursor retained for touch devices.
if (!reduceMotion && finePointer) {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let x = -100, y = -100, ringX = -100, ringY = -100;
  window.addEventListener('pointermove', event => {
    x = event.clientX; y = event.clientY;
    dot?.style.setProperty('transform', `translate3d(${x}px, ${y}px, 0)`);
  }, { passive: true });
  const animateRing = () => {
    ringX += (x - ringX) * 0.18;
    ringY += (y - ringY) * 0.18;
    ring?.style.setProperty('transform', `translate3d(${ringX}px, ${ringY}px, 0)`);
    requestAnimationFrame(animateRing);
  };
  requestAnimationFrame(animateRing);
  document.querySelectorAll('a,button,.role-card').forEach(el => {
    el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
  });
}
