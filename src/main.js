import { EPISODES, SERVICES, HELMETS } from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = 'hamza.qzi@gmail.com';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

$('#year').textContent = new Date().getFullYear();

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

/* ───── Episodes ───── */
const list = $('#episodes');
EPISODES.forEach((ep, i) => {
  const li = document.createElement('li');
  li.className = 'episode reveal';
  li.innerHTML = `
    <button class="episode__btn" type="button" aria-haspopup="dialog">
      <figure class="plate">
        <div class="plate__frame"><img src="${ep.src[0]}" width="720" height="405" loading="lazy" decoding="async" alt="${ep.alts[0]}"></div>
      </figure>
      <div class="episode__meta">
        <h3 class="episode__title"><span class="plate__no">Pl. ${ROMAN[i + 1]}</span>${ep.title}</h3>
        <span class="episode__era">${ep.era}</span>
      </div>
      <p class="episode__desc">${ep.desc}</p>
      <span class="episode__open">${ep.src.length > 1 ? `View storyboard · ${ep.src.length} frames` : 'View frame'}</span>
    </button>`;
  li.querySelector('button').addEventListener('click', () => openViewer(i));
  list.append(li);
});

/* ───── Storyboard viewer ───── */
const viewer = $('#viewer');
const vImg = $('#viewer-img');
const vStrip = $('#viewer-strip');
let cur = { ep: 0, frame: 0 };

function timecode(frame) {
  // pretend each board holds ~2s at 24fps, like the edit
  const f = frame * 48;
  const s = Math.floor(f / 24), ff = f % 24;
  const pad = (n) => String(n).padStart(2, '0');
  return `00:00:${pad(s)}:${pad(ff)}`;
}
function showFrame(n) {
  const ep = EPISODES[cur.ep];
  cur.frame = (n + ep.src.length) % ep.src.length;
  vImg.src = ep.src[cur.frame];
  vImg.alt = ep.alts[cur.frame];
  $('#viewer-tc').textContent = `${timecode(cur.frame)} · ${cur.frame + 1}/${ep.src.length}`;
  vStrip.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(i === cur.frame)));
}
function openViewer(epIndex) {
  cur = { ep: epIndex, frame: 0 };
  const ep = EPISODES[epIndex];
  $('#viewer-title').textContent = `${ep.title} — ${ep.era}`;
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
  if (e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l') { e.preventDefault(); showFrame(cur.frame + 1); }
  if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'j') { e.preventDefault(); showFrame(cur.frame - 1); }
});

/* ───── Rate card ───── */
const money = (n) => '$' + n.toLocaleString('en-US');
$('#ratecard').innerHTML = SERVICES.map((s, i) => `
  <li class="rate reveal">
    <span class="rate__no">${String(i + 1).padStart(2, '0')}</span>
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
const minutesOut = $('#minutes-out');
const emailBtn = $('#email-brief');
const copyBtn = $('#copy-brief');

function estimate() {
  const picked = [...form.querySelectorAll('input[name="service"]:checked')].map((c) => SERVICES[+c.value]);
  const mins = Math.max(1, Math.min(20, +minutes.value || 3));
  const rush = $('#rush').checked;
  const lines = picked.map((s) => ({ label: `${s.name} × ${mins} min`, amount: s.rate * mins }));
  const sub = lines.reduce((a, l) => a + l.amount, 0);
  const total = Math.round(sub * (rush ? 1.5 : 1));
  return { picked, mins, rush, lines, sub, total };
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
function render() {
  const est = estimate();
  minutesOut.textContent = `${est.mins} min`;
  minutes.setAttribute('aria-valuetext', `${est.mins} minutes`);
  const rows = est.lines.map((l) => `<li><span>${l.label}</span><span>${money(l.amount)}</span></li>`);
  if (est.rush && est.lines.length) rows.push(`<li><span>Rush delivery (+50%)</span><span>${money(est.total - est.sub)}</span></li>`);
  $('#receipt-lines').innerHTML = rows.join('');
  $('#total').textContent = money(est.total);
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
    status.textContent = `Couldn’t copy automatically. Use “Email this brief” instead.`;
  }
});
render();

/* ───── Reveal on scroll ───── */
if (!reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
}

/* ───── Current section in nav ───── */
const navLinks = [...document.querySelectorAll('.nav__list a')];
const sections = navLinks.map((a) => $(a.getAttribute('href')));
const navIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach((s) => s && navIO.observe(s));

/* ───── 3D forge: load three.js only when the section approaches ───── */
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
    const current = HELMETS.find((_, i) => picker.children[i].getAttribute('aria-checked') === 'true');
    forge = createForge($('#forge-canvas'), { reduceMotion, initial: current.key });
  } catch (err) {
    console.warn(err);
    $('.forge__fallback').hidden = false;
  }
}, { rootMargin: '400px 0px' });
forgeIO.observe($('#forge'));
