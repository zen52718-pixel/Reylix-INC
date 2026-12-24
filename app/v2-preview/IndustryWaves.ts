import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/**
 * A field of moving water for the industry pages.
 *
 * Deliberately not the hero's scene. That one carries a mirror, bloom, an environment map
 * and physical materials, and it manages eleven frames a second on an integrated GPU. This
 * is one plane with one shader: no lights, no post-processing, no second render pass. The
 * whole cost is a few thousand vertices and a short fragment program.
 *
 * Each industry gets its own water, because the page is about a different kind of work:
 * long heavy swells where decisions take months, quick ripples where the jobs are small
 * and many, something nearly still where the pace is deliberate.
 */
export type WavePreset = {
  amp: number;      // wave height
  freq: number;     // how close together
  speed: number;    // how fast they travel
  chop: number;     // >1 peaks the crests, <1 rounds them
  deep: string;
  shallow: string;
  crest: string;
};

export const WAVE_PRESETS: Record<string, WavePreset> = {
  // High-value transactions, long decision cycles: long, slow, heavy swells.
  'real-estate':   { amp:1.30, freq:0.52, speed:0.30, chop:1.50, deep:'#0c2a55', shallow:'#4287de', crest:'#d8e9ff' },
  // Many small jobs, quick turnaround: short, brisk, frequent.
  'home-services': { amp:0.52, freq:1.75, speed:0.95, chop:0.90, deep:'#0d2545', shallow:'#4f95e2', crest:'#e0efff' },
  // Deliberate and weighty: almost still, with depth under it.
  'legal':         { amp:1.55, freq:0.36, speed:0.15, chop:1.95, deep:'#0c1b3c', shallow:'#3662ad', crest:'#c0d2f2' },
  // Regular and dependable: even, repeating, no surprises.
  'insurance':     { amp:0.85, freq:0.92, speed:0.45, chop:1.00, deep:'#0c2341', shallow:'#4180c0', crest:'#d6e6fa' },
  // A calm, breathing rhythm.
  'healthcare':    { amp:0.70, freq:0.70, speed:0.34, chop:0.80, deep:'#0a2c3d', shallow:'#359bb6', crest:'#d4f4fa' },
};

const VERT = `
uniform float uTime, uAmp, uFreq, uSpeed, uChop;
varying float vH;
varying float vDist;
void main(){
  vec3 p = position;
  float t = uTime * uSpeed;
  float h = 0.0;
  h += sin(p.x * uFreq * 0.35 + t * 1.00) * 1.00;
  h += sin(p.y * uFreq * 0.27 - t * 0.80) * 0.75;
  h += sin((p.x * 0.6 + p.y * 0.8) * uFreq * 0.55 + t * 1.45) * 0.45;
  h += sin((p.x * 0.9 - p.y * 0.4) * uFreq * 0.95 - t * 2.00) * 0.22;
  h /= 2.42;
  h = sign(h) * pow(abs(h), uChop);
  p.z = h * uAmp;
  vH = h;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = `
precision mediump float;
uniform vec3 uDeep, uShallow, uCrest;
varying float vH;
varying float vDist;
void main(){
  float k = clamp(vH * 0.5 + 0.5, 0.0, 1.0);
  vec3 c = mix(uDeep, uShallow, smoothstep(0.10, 0.88, k));
  c = mix(c, uCrest, smoothstep(0.62, 0.99, k) * 0.72);
  // A dark line in the troughs gives the swell an edge to read against.
  c = mix(c * 0.62, c, smoothstep(0.02, 0.34, k));
  // Fade into the page rather than ending on a hard edge at the horizon.
  float fog = clamp((vDist - 19.0) / 52.0, 0.0, 1.0);
  c = mix(c, uDeep * 0.45, fog);
  gl_FragColor = vec4(c, (1.0 - fog * 0.88));
}`;

export type WavesController = { destroy: () => void };

export function createIndustryWaves(opts: {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  preset: WavePreset;
  reducedMotion: boolean;
  onReady?: () => void;
  onFailure?: (reason: string) => void;
}): WavesController {
  const { canvas, container, preset, reducedMotion, onReady, onFailure } = opts;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
  } catch {
    onFailure?.('WebGL unavailable');
    return { destroy: () => {} };
  }
  renderer.setClearColor(0x000000, 0);

  const mobile = window.matchMedia('(max-width: 760px)').matches;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  const light = mobile || fewCores;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 90);
  camera.position.set(0, 2.45, 5.6);
  camera.lookAt(0, -0.15, -12);

  const segX = light ? 86 : 150;
  const segY = light ? 56 : 96;
  const geo = new THREE.PlaneGeometry(74, 48, segX, segY);
  const uniforms = {
    uTime: { value: 0 },
    uAmp: { value: preset.amp },
    uFreq: { value: preset.freq },
    uSpeed: { value: preset.speed * (reducedMotion ? 0.32 : 1) },
    uChop: { value: preset.chop },
    uDeep: { value: new THREE.Color(preset.deep) },
    uShallow: { value: new THREE.Color(preset.shallow) },
    uCrest: { value: new THREE.Color(preset.crest) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: FRAG,
    transparent: true, depthWrite: false,
  });
  const water = new THREE.Mesh(geo, mat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.55, -13);
  scene.add(water);

  // Something turning above the water, because a sea on its own is a backdrop and these
  // pages were asked for the same moving, three-dimensional object the homepage has.
  //
  // Shaded by a hand-written fragment program rather than real lights: a fixed light
  // direction, a rim term and nothing else. No lights in the scene, no shadow maps, no
  // environment map - the three things that make the homepage's object expensive.
  const SHADE_V = `
    varying vec3 vN; varying vec3 vV; varying vec2 vUv;
    void main(){
      vUv = uv;
      vN = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position,1.0);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`;
  const SHADE_F = `
    precision mediump float;
    uniform vec3 uLit, uDark, uRim;
    uniform sampler2D uMap;
    uniform float uUseMap;
    varying vec3 vN; varying vec3 vV; varying vec2 vUv;
    void main(){
      vec3 l = normalize(vec3(-0.45, 0.72, 0.52));
      float d = clamp(dot(normalize(vN), l) * 0.5 + 0.5, 0.0, 1.0);
      float rim = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 2.4);
      vec3 c = mix(uDark, uLit, smoothstep(0.18, 0.95, d));
      c += uRim * rim * 0.75;
      if (uUseMap > 0.5) {
        vec4 m = texture2D(uMap, vUv);
        c = mix(c, vec3(0.96, 0.98, 1.0), m.a * 0.92);
      }
      gl_FragColor = vec4(c, 1.0);
    }`;
  // The brand mark, drawn once into a texture so every face of the cube carries it.
  const markTex = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d');
    if (g) {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = '#fff';
      g.font = '700 170px ui-sans-serif, system-ui, "Segoe UI", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('R', 128, 138);
    }
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 2;
    return t;
  })();

  const shade = (lit: string, dark: string, rim: string, mark = false) => new THREE.ShaderMaterial({
    uniforms: {
      uLit:{value:new THREE.Color(lit)}, uDark:{value:new THREE.Color(dark)}, uRim:{value:new THREE.Color(rim)},
      uMap:{value:markTex}, uUseMap:{value:mark?1:0},
    },
    vertexShader: SHADE_V, fragmentShader: SHADE_F,
  });

  const core = new THREE.Group();
  // Measured against where the CSS ring art stands on the owner's 1009x768: canvas-local
  // NDC (0.51, 0.00). The object now takes that exact spot and roughly that size, so the
  // moment the scene comes up reads as the same logo, not a second one arriving higher.
  core.position.set(2.904, 1.017, -4.1);
  core.scale.setScalar(1.05); // resize() refines this for the actual canvas
  scene.add(core);

  const tube = light ? 8 : 12, arc = light ? 52 : 86;
  const ringMat = shade('#cfe2ff', '#17305e', '#8fb8f5');
  const cube = new THREE.Mesh(
    new RoundedBoxGeometry(1.5, 1.5, 1.5, 3, 0.16) as unknown as THREE.BufferGeometry,
    shade('#7cb0f8', '#0f2a5c', '#cfe4ff', true),
  );
  core.add(cube);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, tube, arc), ringMat);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.032, tube, arc), ringMat);
  const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.022, tube, arc), shade('#eaf3ff','#2a4f8e','#bcd8ff'));
  ringA.rotation.set(1.18, 0.3, 0);
  ringB.rotation.set(-0.55, 0.9, 0.4);
  ringC.rotation.set(0.42, -0.7, 1.1);
  core.add(ringA, ringB, ringC);

  // A plain box reads as a placeholder. What makes the homepage's object look made is
  // what is happening at its edges and inside it, so this gets the same two things:
  // a lit wireframe along every edge, and a facet glowing within.
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.44, 1.44, 1.44)),
    new THREE.LineBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.55 }),
  );
  core.add(edges);
  const facet = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.62, 0),
    shade(preset.crest, preset.shallow, '#ffffff'),
  );
  core.add(facet);

  // The halo that bloom would have given it, for the price of one quad.
  const haloTex = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d');
    if (g) {
      const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      rg.addColorStop(0, 'rgba(150,200,255,0.55)');
      rg.addColorStop(0.4, 'rgba(70,140,245,0.22)');
      rg.addColorStop(1, 'rgba(30,90,220,0)');
      g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(cv);
  })();
  const haloMat = new THREE.SpriteMaterial({
    map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(6.4, 6.4, 1);
  halo.renderOrder = -2;
  core.add(halo);

  let alive = true, visible = true, frame = 0, last = 0, elapsed = 0;

  // Only draw while the section it belongs to is on screen.
  const observer = new IntersectionObserver(e => { visible = e[0]?.isIntersecting ?? false; }, { threshold: 0, rootMargin: '140px' });
  observer.observe(container);

  let lastW = 0, lastH = 0, lastDpr = 0;
  const resize = () => {
    const r = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, light ? 1 : 1.3);
    if (w === lastW && h === lastH && Math.abs(dpr - lastDpr) < 0.001) return;
    lastW = w; lastH = h; lastDpr = dpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // The camera's vertical field of view is fixed, so on a short canvas the object fills a
    // far larger share of it. Sized against the 667px canvas this was tuned on; without this
    // it runs off the edge of a laptop window.
    core.scale.setScalar(1.05 * Math.min(1.1, Math.max(0.5, h / 667)));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const lost = (e: Event) => { e.preventDefault(); alive = false; cancelAnimationFrame(frame); onFailure?.('WebGL context lost'); };
  canvas.addEventListener('webglcontextlost', lost);

  let ready = false;
  const render = (now: number) => {
    if (!alive) return;
    frame = requestAnimationFrame(render);
    if (document.hidden) return;
    // Stopping dead offscreen let the canvas go blank on a weak GPU, so coming back took
    // a second or two to look right. Offscreen it ticks over instead: about two frames a
    // second, which costs nothing and means there is always a frame to show.
    if (!visible) { if (now - last < 480) return; }
    else if (last && now - last < 32) return;
    const dt = last ? Math.min((now - last) * 0.001, 0.05) : 0;
    last = now;
    elapsed += dt;
    uniforms.uTime.value = elapsed;
    // Reduced motion asks for less movement, not for a thing that looks broken: at 0.3
    // this took half a minute to come round and read as frozen.
    const turn = reducedMotion ? 0.8 : 1;
    core.rotation.y = elapsed * 0.62 * turn;
    core.rotation.x = Math.sin(elapsed * 0.34 * turn) * 0.16;
    core.position.y = 1.35 + Math.sin(elapsed * 0.52 * turn) * 0.16;
    ringA.rotation.z = elapsed * 0.80 * turn;
    ringB.rotation.z = -elapsed * 0.58 * turn;
    ringC.rotation.z = elapsed * 1.05 * turn;
    facet.rotation.set(elapsed * 0.5 * turn, elapsed * 0.66 * turn, 0);
    renderer.render(scene, camera);
    if (!ready) { ready = true; onReady?.(); }
  };
  frame = requestAnimationFrame(render);

  return {
    destroy() {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      geo.dispose(); mat.dispose();
      core.traverse(o=>{const m=o as THREE.Mesh; m.geometry?.dispose?.(); (m.material as THREE.Material)?.dispose?.();});
      markTex.dispose(); haloTex.dispose(); haloMat.dispose();
      renderer.dispose();
    },
  };
}
