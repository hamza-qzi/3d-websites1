// Era Shift: the page takes the colours of whatever century is under the middle of the screen.
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function buildTimeline(episodes, onOpen) {
  const track = document.getElementById('eras-track');
  episodes.forEach((ep, i) => {
    const el = document.createElement('article');
    el.className = 'era';
    el.dataset.era = ep.eraKey;
    el.dataset.year = /^\d/.test(ep.year) ? `${ep.year} AD` : ep.year;
    el.innerHTML = `
      <div class="era__copy">
        <p class="era__year" aria-hidden="true">${ep.year}</p>
        <h3 class="era__title"><span class="plate__no">Pl. ${ROMAN[i + 1]}</span>${ep.title}</h3>
        <p class="era__desc">${ep.desc}</p>
        <button class="btn btn--line era__open" type="button" aria-haspopup="dialog">
          ${ep.src.length > 1 ? `Step through ${ep.src.length} frames` : 'View the frame'} <span aria-hidden="true">→</span>
        </button>
      </div>
      <figure class="plate era__plate">
        <div class="plate__frame"><img src="${ep.src[0]}" width="720" height="405" loading="lazy" decoding="async" alt="${ep.alts[0]}"></div>
      </figure>`;
    el.querySelector('.era__open').addEventListener('click', () => onOpen(ep));
    el.querySelector('.plate__frame').addEventListener('click', () => onOpen(ep));
    track.append(el);
  });
}

export function initEraSwitch() {
  const body = document.body;
  const chip = document.getElementById('year-chip');
  const live = new Map();
  function apply() {
    // the deepest, last-in-document element crossing the centre point wins
    let pick = null;
    for (const el of live.keys()) {
      if (!pick || pick.contains(el) || (pick.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) pick = el;
    }
    if (!pick) return;
    const era = pick.dataset.era || pick.closest('[data-era]')?.dataset.era;
    if (era && body.dataset.era !== era) body.dataset.era = era;
    const year = pick.dataset.year;
    if (year && chip.textContent !== year) {
      chip.textContent = year;
      chip.classList.remove('tick'); void chip.offsetWidth; chip.classList.add('tick');
    }
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? live.set(en.target, true) : live.delete(en.target)));
    apply();
  }, { rootMargin: '-50% -50% -50% -50%' });
  document.querySelectorAll('[data-era], [data-year]').forEach((el) => io.observe(el));
}

export function initHorizontal({ gsap, reduceMotion }) {
  if (reduceMotion) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const section = document.getElementById('eras');
    const track = document.getElementById('eras-track');
    const distance = () => track.scrollWidth - window.innerWidth;
    section.classList.add('is-horizontal');
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section, pin: true, scrub: 0.8, start: 'top top',
        end: () => `+=${distance()}`, invalidateOnRefresh: true,
        onUpdate: (self) => section.style.setProperty('--progress', self.progress.toFixed(4)),
      },
    });
    // plates drift slightly against the track for depth
    gsap.utils.toArray('.era__plate').forEach((plate) => {
      gsap.fromTo(plate, { xPercent: 8, rotate: 2.5 }, {
        xPercent: -8, rotate: -1, ease: 'none',
        scrollTrigger: { trigger: plate.closest('.era'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
      });
    });
    return () => section.classList.remove('is-horizontal');
  });
}
