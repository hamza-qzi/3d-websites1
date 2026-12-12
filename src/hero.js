// Hero: an ink-only frame you colour in with a lens. Scrolling floods the whole frame with colour.
export function initHero({ gsap, ScrollTrigger, reduceMotion }) {
  const lens = document.getElementById('lens');
  const frame = lens.querySelector('.lens__frame');
  const hint = lens.querySelector('.lens__hint');
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (coarse) hint.textContent = 'Drag across the frame to colour it in';

  const state = { x: 0.5, y: 0.5, r: 0.16, flood: 0, user: false, t: 0 };
  let raf = 0;

  function paint() {
    raf = 0;
    const { width: w, height: h } = frame.getBoundingClientRect();
    const diag = Math.hypot(w, h);
    const r = state.r * w + state.flood * diag;
    frame.style.setProperty('--lx', `${state.x * 100}%`);
    frame.style.setProperty('--ly', `${state.y * 100}%`);
    frame.style.setProperty('--lr', `${r.toFixed(1)}px`);
    frame.classList.toggle('is-full', state.flood > 0.98);
  }
  const request = () => { if (!raf) raf = requestAnimationFrame(paint); };

  // Idle wander so the effect is visible before anyone touches it.
  let wanderRaf = 0;
  function wander(ts) {
    if (state.user) return;
    state.t = ts / 1000;
    state.x = 0.5 + 0.28 * Math.sin(state.t * 0.55);
    state.y = 0.52 + 0.22 * Math.sin(state.t * 0.9 + 1);
    paint();
    wanderRaf = requestAnimationFrame(wander);
  }

  function point(e) {
    const rect = frame.getBoundingClientRect();
    state.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    state.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    if (!state.user) { state.user = true; cancelAnimationFrame(wanderRaf); frame.classList.add('is-active'); }
    request();
  }
  frame.addEventListener('pointermove', point);
  frame.addEventListener('pointerdown', (e) => { point(e); frame.setPointerCapture?.(e.pointerId); });
  frame.addEventListener('pointerenter', () => gsap.to(state, { r: 0.22, duration: 0.4, ease: 'power2.out', onUpdate: request }));
  frame.addEventListener('pointerleave', () => gsap.to(state, { r: 0.16, duration: 0.5, ease: 'power2.out', onUpdate: request }));
  new ResizeObserver(request).observe(frame);

  if (reduceMotion) {
    state.r = 0.3; paint();
  } else {
    wanderRaf = requestAnimationFrame(wander);
    // Scroll floods the colour. Pin the hero on wide screens so the flood plays in place.
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=70%', scrub: 0.6, pin: true, anticipatePin: 1 },
      });
      tl.to(state, { flood: 1, ease: 'power1.in', onUpdate: request }, 0)
        .to('.hero__scroll', { autoAlpha: 0, duration: 0.2 }, 0)
        .to('.lens', { rotate: 0, scale: 1.04, ease: 'none' }, 0);
    });
    mm.add('(max-width: 899px)', () => {
      gsap.to(state, {
        flood: 1, ease: 'power1.in', onUpdate: request,
        scrollTrigger: { trigger: '#lens', start: 'top 60%', end: 'bottom 20%', scrub: 0.5 },
      });
    });
  }
  paint();

  // Audience tabs (channels & brands / designers & studios)
  const tabs = [...document.querySelectorAll('.audience__tab')];
  function select(i, focus) {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
    ScrollTrigger.refresh();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); select((i + 1) % tabs.length, true); }
    });
  });
}
