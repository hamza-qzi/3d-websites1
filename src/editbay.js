// Edit bay: a tiny NLE. Clips are the episode frames, 2 seconds each at 24 fps.
const FPS = 24;
const CLIP = 48; // frames per clip
const SPEEDS = [1, 2, 4];

export function initEditBay({ episodes, reduceMotion }) {
  const clips = episodes.flatMap((ep) => ep.src.map((src, i) => ({ src, alt: ep.alts[i], title: ep.title, era: ep.eraKey })));
  const total = clips.length * CLIP;

  const root = document.getElementById('bay');
  const img = document.getElementById('bay-img');
  const tc = document.getElementById('bay-tc');
  const clipLabel = document.getElementById('bay-clip');
  const tracks = document.getElementById('bay-tracks');
  const v1 = document.getElementById('bay-v1');
  const a1 = document.getElementById('bay-a1');
  const head = document.getElementById('bay-head');
  const speedOut = document.getElementById('bay-speed');
  const playBtn = document.getElementById('bay-play');
  tracks.setAttribute('aria-valuemax', String(total - 1));

  // V1: one block per clip, coloured by era
  v1.innerHTML = clips.map((c, i) =>
    `<span class="bay__block" data-era-key="${c.era}" style="--i:${i}" title="${c.title}"><img src="${c.src}" alt="" loading="lazy"></span>`).join('');
  // A1: a hand-made waveform
  const bars = 220;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  a1.setAttribute('viewBox', `0 0 ${bars} 40`);
  a1.innerHTML = Array.from({ length: bars }, (_, i) => {
    const beat = (i % 18 === 0) ? 1 : 0.35 + 0.45 * Math.abs(Math.sin(i * 0.37)) * rnd();
    const h = Math.max(2, beat * 36);
    return `<rect x="${i}" y="${20 - h / 2}" width="0.6" height="${h}" />`;
  }).join('');

  let frame = 0, speed = 0, last = 0, raf = 0, currentClip = -1;
  const pad = (n) => String(n).padStart(2, '0');
  function timecode(f) {
    const s = Math.floor(f / FPS);
    return `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(f % FPS)}`;
  }
  function render(cut = true) {
    const ci = Math.min(clips.length - 1, Math.floor(frame / CLIP));
    if (ci !== currentClip) {
      const dir = ci > currentClip ? 1 : -1;
      currentClip = ci;
      img.src = clips[ci].src;
      img.alt = clips[ci].alt;
      clipLabel.textContent = `V1 · ${clips[ci].title} · ${pad(ci + 1)}/${clips.length}`;
      if (cut && !reduceMotion && speed !== 0) {
        root.style.setProperty('--dir', dir);
        root.classList.remove('is-cut'); void root.offsetWidth; root.classList.add('is-cut');
      }
    }
    tc.textContent = timecode(frame);
    head.style.left = `${(frame / (total - 1)) * 100}%`;
    tracks.setAttribute('aria-valuenow', String(frame));
    tracks.setAttribute('aria-valuetext', `${timecode(frame)}, ${clips[ci].title}`);
  }
  function setSpeed(s) {
    speed = s;
    root.classList.toggle('is-playing', s !== 0);
    playBtn.firstChild.textContent = s === 0 ? '▶ ' : '❚❚ ';
    speedOut.textContent = s === 0 ? 'Paused' : `${s > 0 ? '▶' : '◀'} ${Math.abs(s)}×`;
    if (s !== 0 && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    raf = 0;
    if (speed === 0) return;
    const adv = ((now - last) / 1000) * FPS * speed;
    if (Math.abs(adv) >= 1) {
      frame += Math.trunc(adv);
      last = now;
      if (frame >= total) frame = 0;
      if (frame < 0) frame = total - 1;
      render();
    }
    raf = requestAnimationFrame(tick);
  }
  function shuttle(key) {
    if (key === 'k') return setSpeed(speed === 0 ? 1 : 0);
    const dir = key === 'l' ? 1 : -1;
    if (Math.sign(speed) !== dir) return setSpeed(dir);
    const next = SPEEDS[Math.min(SPEEDS.length - 1, SPEEDS.indexOf(Math.abs(speed)) + 1)];
    setSpeed(dir * next);
  }
  root.querySelectorAll('.bay__btn').forEach((b) => b.addEventListener('click', () => shuttle(b.dataset.key)));

  // J/K/L work whenever the bay is on screen and you're not typing.
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (!inView) setSpeed(0); }, { threshold: 0.35 }).observe(root);
  document.addEventListener('keydown', (e) => {
    if (!inView || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, dialog')) return;
    const k = e.key.toLowerCase();
    if (['j', 'k', 'l'].includes(k)) { e.preventDefault(); shuttle(k); }
  });
  tracks.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? CLIP : 1;
    if (e.key === 'ArrowRight') frame = Math.min(total - 1, frame + step);
    else if (e.key === 'ArrowLeft') frame = Math.max(0, frame - step);
    else if (e.key === 'Home') frame = 0;
    else if (e.key === 'End') frame = total - 1;
    else return;
    e.preventDefault(); render(false);
  });

  // scrub
  function scrubTo(e) {
    const r = tracks.getBoundingClientRect();
    frame = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (total - 1));
    render(false);
  }
  let dragging = false;
  tracks.addEventListener('pointerdown', (e) => { dragging = true; setSpeed(0); tracks.setPointerCapture(e.pointerId); scrubTo(e); root.classList.add('is-scrubbing'); });
  tracks.addEventListener('pointermove', (e) => dragging && scrubTo(e));
  const end = () => { dragging = false; root.classList.remove('is-scrubbing'); };
  tracks.addEventListener('pointerup', end);
  tracks.addEventListener('pointercancel', end);

  render(false);
}
