// Ink pass vs colour pass slider. Native range input underneath, so it works with keyboard and screen readers.
import { panel, ink } from './data.js';

const FRAMES = [
  { n: 6, label: 'Viking', alt: 'A Viking in a horned helmet raises an axe against a gold burst.' },
  { n: 12, label: 'Magellan', alt: 'Magellan stands in the surf at Mactan as spears fly from both sides.' },
  { n: 20, label: 'Endeavour', alt: 'HMS Endeavour under full sail on a grey sea.' },
  { n: 9, label: 'Hoplite', alt: 'A spear glances off the crest of a Corinthian helmet.' },
];

export function initCompare({ gsap, reduceMotion }) {
  const box = document.getElementById('compare');
  const range = document.getElementById('compare-range');
  const inkImg = document.getElementById('compare-ink');
  const colorImg = document.getElementById('compare-color');
  const picker = document.getElementById('compare-picker');

  const set = (v) => {
    box.style.setProperty('--pos', `${v}%`);
    range.value = v;
    range.setAttribute('aria-valuetext', `${Math.round(v)}% colour`);
  };
  range.addEventListener('input', () => set(+range.value));

  function choose(i, focus) {
    const f = FRAMES[i];
    inkImg.src = ink(f.n);
    colorImg.src = panel(f.n);
    colorImg.alt = `Colour pass: ${f.alt}`;
    picker.querySelectorAll('button').forEach((b, j) => {
      b.setAttribute('aria-checked', String(i === j));
      b.tabIndex = i === j ? 0 : -1;
      if (i === j && focus) b.focus();
    });
  }
  picker.innerHTML = FRAMES.map((f) => `<button class="chip chip--light" type="button" role="radio">${f.label}</button>`).join('');
  picker.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => choose(i)));
  picker.addEventListener('keydown', (e) => {
    const btns = [...picker.querySelectorAll('button')];
    const i = btns.findIndex((b) => b.getAttribute('aria-checked') === 'true');
    if (e.key === 'ArrowRight') { e.preventDefault(); choose((i + 1) % btns.length, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); choose((i - 1 + btns.length) % btns.length, true); }
  });
  choose(0);

  // a one-time sweep when it first scrolls into view, so people see it moves
  if (!reduceMotion) {
    const o = { v: 12 };
    set(12);
    gsap.to(o, {
      v: 50, duration: 1.4, ease: 'power3.inOut', onUpdate: () => set(o.v),
      scrollTrigger: { trigger: box, start: 'top 70%', once: true },
    });
  }
}
