import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EPISODES, SERVICES, HELMETS } from './data.js';
import { initHero } from './hero.js';
import { buildTimeline, initEraSwitch, initHorizontal } from './eras.js';
import { initEditBay } from './editbay.js';
import { initCompare } from './compare.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = 'hamza.qzi@gmail.com';
const ctx = { gsap, ScrollTrigger, reduceMotion };
const TIMELINE = EPISODES.filter((e) => e.year !== 'Series');

$('#year').textContent = new Date().getFullYear();
if (reduceMotion) document.documentElement.classList.add('reduce-motion');

/* ───── Mobile menu ───── */
const menuBtn = $('.menu-btn');
const menu = $('#mobile-menu');
function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.querySelector('.menu-btn__label').textContent = open ? 'Close' : 'Menu';
  menu.hidden = !open;
}
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

/* ───── Storyboard viewer ───── */
const viewer = $('#viewer');
const vImg = $('#viewer-img');
const vStrip = $('#viewer-strip');
let cur = { ep: null, frame: 0 };
const pad = (n) => String(n).padStart(2, '0');
function timecode(frame) {
  const f = frame * 48;
  return `00:00:${pad(Math.floor(f / 24))}:${pad(f % 24)}`;
}
function showFrame(n) {
  const ep = cur.ep;
  cur.frame = (n + ep.src.length) % ep.src.length;
  vImg.src = ep.src[cur.frame];
  vImg.alt = ep.alts[cur.frame];
  $('#viewer-tc').textContent = `${timecode(cur.frame)} · ${cur.frame + 1}/${ep.src.length}`;
  vStrip.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(i === cur.frame)));
}
function openViewer(ep) {
  cur = { ep, frame: 0 };
  $('#viewer-title').textContent = `${ep.title} — ${ep.year}`;
  vStrip.innerHTML = '';
  ep.src.forEach((src, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" aria-label="Frame ${i + 1}"><img src="${src}" alt="" width="112" height="63" loading="lazy"></button>`;
    li.querySelector('button').addEventListener('click', () => showFrame(i));
    vStrip.append(li);
  });
  const single = ep.src.length < 2;
  $('#viewer-prev').hidden = single;
  $('#viewer-next').hidden = single;
  vStrip.hidden = single;
  showFrame(0);
  viewer.showModal();
}
$('#viewer-prev').addEventListener('click', () => showFrame(cur.frame - 1));
$('#viewer-next').addEventListener('click', () => showFrame(cur.frame + 1));
$('#viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l') { e.preventDefault(); showFrame(cur.frame + 1); }
  if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'j') { e.preventDefault(); showFrame(cur.frame - 1); }
});

/* ───── Sections ───── */
buildTimeline(TIMELINE, openViewer);
initHero(ctx);
initHorizontal(ctx);
initEditBay({ episodes: TIMELINE, reduceMotion });
initCompare(ctx);
initEraSwitch();

/* ───── Rate card ───── */
const money = (n) => '$' + n.toLocaleString('en-US');
$('#ratecard').innerHTML = SERVICES.map((s, i) => `
  <li class="rate reveal">
    <span class="rate__no">${pad(i + 1)}</span>
    <h3 class="rate__name">${s.name}</h3>
    <span class="rate__price">${money(s.rate)}<small>/ min</small></span>
    <p class="rate__desc">${s.desc}</p>
  </li>`).join('');

/* ───── Estimate ───── */
const form = $('#estimate-form');
$('#service-checks').innerHTML = SERVICES.map((s, i) => `
  <label class="check">
    <input type="checkbox" name="service" value="${i}" ${i === 0 ? 'checked' : ''}>
    <span class="check__label">${s.name}</span>
    <span class="check__rate">${money(s.rate)}/min</span>
  </label>`).join('');
const minutes = $('#minutes');
const emailBtn = $('#email-brief');
const copyBtn = $('#copy-brief');
function estimate() {
  const picked = [...form.querySelectorAll('input[name="service"]:checked')].map((c) => SERVICES[+c.value]);
  const mins = Math.max(1, Math.min(20, +minutes.value || 3));
  const rush = $('#rush').checked;
  const lines = picked.map((s) => ({ label: `${s.name} × ${mins} min`, amount: s.rate * mins }));
  const sub = lines.reduce((a, l) => a + l.amount, 0);
  return { picked, mins, rush, lines, sub, total: Math.round(sub * (rush ? 1.5 : 1)) };
}
function brief(est) {
  return [
    'Project brief for Hamza Qazi',
    `What: ${est.picked.map((s) => s.name).join(', ') || '(none yet)'}`,
    `Length: ${est.mins} min`,
    `Rush (3 days): ${est.rush ? 'yes' : 'no'}`,
    `Starting estimate: ${money(est.total)}`,
    `Script / topic: ${$('#topic').value.trim()}`,
    `My channel: ${$('#channel').value.trim()}`,
  ].join('\n');
}
let shown = 360;
function render() {
  const est = estimate();
  $('#minutes-out').textContent = `${est.mins} min`;
  minutes.setAttribute('aria-valuetext', `${est.mins} minutes`);
  const rows = est.lines.map((l) => `<li><span>${l.label}</span><span>${money(l.amount)}</span></li>`);
  if (est.rush && est.lines.length) rows.push(`<li><span>Rush delivery (+50%)</span><span>${money(est.total - est.sub)}</span></li>`);
  $('#receipt-lines').innerHTML = rows.join('');
  // the total rolls to its new value like a till
  const out = $('#total');
  if (reduceMotion) out.textContent = money(est.total);
  else {
    const o = { v: shown };
    gsap.to(o, { v: est.total, duration: 0.45, ease: 'power2.out', onUpdate: () => { out.textContent = money(Math.round(o.v)); } });
  }
  shown = est.total;
  const empty = est.picked.length === 0;
  $('#estimate-error').hidden = !empty;
  emailBtn.setAttribute('aria-disabled', String(empty));
  copyBtn.disabled = empty;
  emailBtn.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Video project brief')}&body=${encodeURIComponent(brief(est))}`;
  $('#copy-status').textContent = '';
}
form.addEventListener('input', render);
form.addEventListener('submit', (e) => e.preventDefault());
copyBtn.addEventListener('click', async () => {
  const status = $('#copy-status');
  try {
    await navigator.clipboard.writeText(brief(estimate()));
    status.textContent = 'Brief copied. Paste it into an email or DM.';
  } catch {
    status.textContent = 'Couldn’t copy automatically. Use “Email this brief” instead.';
  }
});
render();

/* ───── Reveals, ink wipes and counters ───── */
const revealables = document.querySelectorAll('.reveal, .wipe');
if (!reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  revealables.forEach((el) => io.observe(el));
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', snap: { v: 1 }, onUpdate: () => { el.textContent = o.v; },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
} else {
  revealables.forEach((el) => el.classList.add('is-in'));
}

/* ───── Current section in nav ───── */
const navLinks = [...document.querySelectorAll('.nav__list a')];
const navIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s) navIO.observe(s); });

/* ───── 3D forge: three.js loads only when the section approaches ───── */
const picker = $('#helmet-picker');
const specs = $('#helmet-specs');
let forge = null;
function selectHelmet(i, focus = false) {
  picker.querySelectorAll('button').forEach((b, j) => {
    b.setAttribute('aria-checked', String(i === j));
    b.tabIndex = i === j ? 0 : -1;
    if (i === j && focus) b.focus();
  });
  specs.innerHTML = HELMETS[i].specs.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  forge?.setHelmet(HELMETS[i].key);
}
picker.innerHTML = HELMETS.map((h) => `<button class="chip" type="button" role="radio">${h.name}</button>`).join('');
picker.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => selectHelmet(i)));
picker.addEventListener('keydown', (e) => {
  const btns = [...picker.querySelectorAll('button')];
  const i = btns.findIndex((b) => b.getAttribute('aria-checked') === 'true');
  if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); selectHelmet((i + 1) % btns.length, true); }
  if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); selectHelmet((i - 1 + btns.length) % btns.length, true); }
});
selectHelmet(0);

const forgeIO = new IntersectionObserver(async (entries) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  forgeIO.disconnect();
  try {
    const { createForge } = await import('./forge.js');
    const idx = [...picker.children].findIndex((b) => b.getAttribute('aria-checked') === 'true');
    forge = createForge($('#forge-canvas'), { reduceMotion, initial: HELMETS[idx].key });
    if (!reduceMotion) {
      ScrollTrigger.create({
        trigger: '#forge', start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => forge.setSpin((self.progress - 0.5) * Math.PI * 1.6),
      });
    }
  } catch (err) {
    console.warn(err);
    $('.forge__fallback').hidden = false;
  }
}, { rootMargin: '400px 0px' });
forgeIO.observe($('#forge'));

// images and fonts change layout heights; let pinned sections re-measure
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
