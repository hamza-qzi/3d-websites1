import * as THREE from 'three';

/* Toon-shaded helmets with a boiling inverted-hull outline, built from primitives. */

const INK = 0x14110d;
const PAL = {
  steel: 0x9a958c,
  steelDark: 0x6f6a62,
  bronze: 0xc28a3c,
  brass: 0xc9a24a,
  crest: 0xa82c1a,
  horn: 0xeee6d2,
  leather: 0x6b4a2e,
};

function toonRamp() {
  // three hard steps: shadow, mid, light
  const data = new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const outlineUniforms = { uSeed: { value: 0 }, uWidth: { value: 0.035 } };
const outlineMat = new THREE.ShaderMaterial({
  uniforms: outlineUniforms,
  side: THREE.BackSide,
  vertexShader: /* glsl */ `
    uniform float uSeed;
    uniform float uWidth;
    float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719)) + uSeed) * 43758.5453); }
    void main() {
      vec3 n = normalize(normal);
      // hand-drawn wobble: line weight varies per vertex and re-rolls 12x a second
      float w = uWidth * (0.65 + 0.7 * hash(floor(position * 9.0)));
      vec4 mv = modelViewMatrix * vec4(position + n * w, 1.0);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `void main() { gl_FragColor = vec4(${(INK >> 16) / 255}, ${((INK >> 8) & 255) / 255}, ${(INK & 255) / 255}, 1.0); }`,
});

let ramp;
function part(geo, color, { outline = true } = {}) {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color, gradientMap: ramp }));
  g.add(mesh);
  if (outline) g.add(new THREE.Mesh(geo, outlineMat));
  return g;
}
function dark(geo) {
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK }));
}
function lathe(points, segs = 48) {
  return new THREE.LatheGeometry([...points].reverse().map(([x, y]) => new THREE.Vector2(x, y)), segs);
}
function taperedTube(curve, r0, r1, tubular = 40, radial = 12) {
  const geo = new THREE.TubeGeometry(curve, tubular, 1, radial, false);
  // taper radius along length
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const center = curve.getPointAt(t);
    const r = r0 + (r1 - r0) * t;
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/* ───── Helmets ───── */
const BUILD = {
  bascinet() {
    const g = new THREE.Group();
    // pointed skull, flaring slightly at the neck
    g.add(part(lathe([[0, 1.55], [0.18, 1.32], [0.5, 1.0], [0.78, 0.55], [0.9, 0.05], [0.92, -0.45], [1.0, -0.8], [1.06, -0.95], [0, -0.95]]), PAL.steel));
    // aventail (mail) skirt
    const mail = part(lathe([[1.0, -0.8], [1.12, -1.05], [1.22, -1.35], [1.2, -1.38], [0, -1.38]], 40), PAL.steelDark);
    g.add(mail);
    // pig-faced visor: elongated cone pointing forward
    const visorGeo = new THREE.ConeGeometry(0.62, 1.1, 32, 1, true);
    visorGeo.rotateX(Math.PI / 2);
    visorGeo.scale(1, 0.95, 1);
    const visor = part(visorGeo, PAL.steel);
    visor.position.set(0, -0.08, 0.95);
    g.add(visor);
    // eye slits + breaths
    [-0.22, 0.22].forEach((x) => {
      const s = dark(new THREE.BoxGeometry(0.28, 0.05, 0.08));
      s.position.set(x, 0.12, 0.98); s.rotation.y = x * -1.3; g.add(s);
    });
    for (let i = 0; i < 5; i++) {
      const h = dark(new THREE.SphereGeometry(0.025, 8, 8));
      h.position.set(-0.16 + i * 0.08, -0.28, 1.12); g.add(h);
    }
    // visor pivots
    [-1, 1].forEach((s) => {
      const p = part(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 16).rotateZ(Math.PI / 2), PAL.brass);
      p.position.set(s * 0.9, 0.05, 0.05); g.add(p);
    });
    return g;
  },

  greathelm() {
    const g = new THREE.Group();
    g.add(part(lathe([[0, 1.15], [0.55, 1.12], [0.82, 1.02], [0.9, 0.8], [0.92, -0.2], [0.94, -1.1], [0, -1.1]], 40), PAL.steel));
    // eye slit band
    const slit = dark(new THREE.TorusGeometry(0.925, 0.04, 6, 48, Math.PI * 0.62));
    slit.rotation.set(Math.PI / 2, 0, Math.PI * 0.19);
    slit.position.y = 0.38;
    g.add(slit);
    // brass cross
    const v = part(new THREE.BoxGeometry(0.16, 1.4, 0.08), PAL.brass);
    v.position.set(0, -0.15, 0.93); g.add(v);
    const h = part(new THREE.BoxGeometry(0.8, 0.14, 0.08), PAL.brass);
    h.position.set(0, 0.6, 0.88); h.rotation.x = -0.12; g.add(h);
    // breathing holes
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const d = dark(new THREE.SphereGeometry(0.028, 8, 8));
      d.position.set(0.25 + c * 0.11, -0.25 - r * 0.13, 0.9 - c * 0.04); g.add(d);
    }
    // rivets
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rv = part(new THREE.SphereGeometry(0.045, 10, 10), PAL.steelDark, { outline: false });
      rv.position.set(Math.sin(a) * 0.93, 0.85, Math.cos(a) * 0.93); g.add(rv);
    }
    return g;
  },

  corinthian() {
    const g = new THREE.Group();
    g.add(part(lathe([[0, 1.25], [0.5, 1.18], [0.82, 0.92], [0.95, 0.45], [0.95, -0.4], [0.88, -0.95], [0.96, -1.2], [0, -1.2]], 48), PAL.bronze));
    // T-shaped face opening
    const eyes = dark(new THREE.BoxGeometry(0.95, 0.24, 0.5));
    eyes.position.set(0, 0.12, 0.78); g.add(eyes);
    const mouth = dark(new THREE.BoxGeometry(0.2, 0.95, 0.5));
    mouth.position.set(0, -0.45, 0.82); g.add(mouth);
    // nose guard
    const nose = part(new THREE.BoxGeometry(0.12, 0.5, 0.1), PAL.bronze);
    nose.position.set(0, -0.05, 0.97); g.add(nose);
    // horsehair crest along the top
    const arc = new THREE.EllipseCurve(0, 0, 1.25, 1.35, Math.PI * 0.05, Math.PI * 0.95);
    const shape = new THREE.Shape();
    const pts = arc.getPoints(40);
    shape.moveTo(pts[0].x, pts[0].y);
    pts.forEach((p) => shape.lineTo(p.x, p.y));
    const inner = new THREE.EllipseCurve(0, 0, 0.95, 1.05, Math.PI * 0.95, Math.PI * 0.05, true).getPoints(40);
    inner.forEach((p) => shape.lineTo(p.x, p.y));
    const crestGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
    crestGeo.translate(0, 0, -0.09);
    crestGeo.rotateY(Math.PI / 2);
    const crest = part(crestGeo, PAL.crest);
    crest.position.y = 0.15;
    g.add(crest);
    return g;
  },

  viking() {
    const g = new THREE.Group();
    g.add(part(lathe([[0, 1.25], [0.45, 1.16], [0.78, 0.86], [0.92, 0.35], [0.94, -0.35], [0, -0.35]], 48), PAL.steel));
    // brow band + crown bands
    const band = part(new THREE.TorusGeometry(0.95, 0.07, 10, 56), PAL.brass);
    band.rotation.x = Math.PI / 2; band.position.y = -0.3; g.add(band);
    const strap = part(new THREE.TorusGeometry(0.98, 0.05, 8, 48, Math.PI), PAL.brass);
    strap.position.y = -0.3; strap.scale.set(0.97, 1.55, 0.97); g.add(strap);
    // nose guard
    const nose = part(new THREE.BoxGeometry(0.16, 0.62, 0.1), PAL.steelDark);
    nose.position.set(0, -0.55, 0.96); g.add(nose);
    // horns
    [-1, 1].forEach((s) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.78, 0.25, 0),
        new THREE.Vector3(s * 1.3, 0.45, 0.05),
        new THREE.Vector3(s * 1.6, 0.95, 0.12),
        new THREE.Vector3(s * 1.5, 1.55, 0.2),
      ]);
      g.add(part(taperedTube(curve, 0.2, 0.025), PAL.horn));
    });
    return g;
  },
};

export function createForge(canvas, { reduceMotion = false, initial = 'bascinet' } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  ramp = toonRamp();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.25, 7.2);

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-3, 4, 5);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.9));

  // ground shadow: an ink smudge, not a real shadow
  const smudge = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 40),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }),
  );
  smudge.rotation.x = -Math.PI / 2; smudge.scale.set(1, 0.55, 1); smudge.position.y = -1.6;
  scene.add(smudge);

  const pivot = new THREE.Group();
  scene.add(pivot);
  const cache = {};
  let active = null;
  let pop = 1;

  function setHelmet(k) {
    if (!BUILD[k]) return;
    if (active) pivot.remove(active);
    active = cache[k] ||= BUILD[k]();
    pivot.add(active);
    pop = reduceMotion ? 1 : 0;
    requestRender();
  }

  // drag to rotate
  let spin = 0;
  let rotY = -0.5, rotX = 0.08, velY = reduceMotion ? 0 : 0.0035;
  let dragging = false, lastX = 0, lastY = 0, idleSince = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    rotY += dx * 0.01; rotX = Math.max(-0.5, Math.min(0.6, rotX + dy * 0.006));
    requestRender();
  });
  const end = () => { dragging = false; idleSince = performance.now(); };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  }
  new ResizeObserver(resize).observe(canvas);

  let visible = true, raf = 0, lastBoil = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestRender(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestRender(); });

  function frame(t) {
    raf = 0;
    if (!reduceMotion && !dragging && t - idleSince > 1500) rotY += velY * 16;
    if (!reduceMotion && t - lastBoil > 1000 / 12) { outlineUniforms.uSeed.value = Math.random() * 100; lastBoil = t; }
    if (pop < 1) pop = Math.min(1, pop + 0.06);
    const s = 0.85 + 0.15 * (1 - Math.pow(1 - pop, 3));
    pivot.scale.setScalar(s);
    pivot.rotation.set(rotX, rotY + spin, 0);
    renderer.render(scene, camera);
    const animating = !reduceMotion || pop < 1 || dragging;
    if (animating && visible && !document.hidden) requestRender();
  }
  function requestRender() { if (!raf) raf = requestAnimationFrame(frame); }

  setHelmet(initial);
  resize();
  return { setHelmet, setSpin(v) { spin = v; requestRender(); } };
}
