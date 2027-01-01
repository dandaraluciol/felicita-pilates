/* Felicitá · objetos de Pilates em 3D, na abertura
   Arco mágico, coluna em movimento, bola suíça e uma órbita fina de latão.
   Gerado em código, sem arquivos externos. Fica atrás da foto da Kercinha. */
import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './room-env.js';

export function iniciarHero3D(container, opts = {}) {
  const reduce = opts.reduceMotion || (() => false);
  const W = () => container.clientWidth, H = () => container.clientHeight;
  const small = Math.min(innerWidth, innerHeight) < 600;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opts.capture });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.8));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environmentIntensity = 0.7;

  const camera = new THREE.PerspectiveCamera(30, W() / H(), 0.1, 60);
  camera.position.set(0, 0, 14);

  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x51624a, 0.6));
  const key = new THREE.DirectionalLight(0xffecd6, 2.4); key.position.set(5, 7, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb8d0a6, 1.6); rim.position.set(-7, 3, -6); scene.add(rim);

  /* materiais */
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xeee4d3, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.28, sheen: 0.5, sheenColor: new THREE.Color(0xfff3e0) });
  const bone = new THREE.MeshPhysicalMaterial({ color: 0xf1e7d6, roughness: 0.44, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  const sage = new THREE.MeshPhysicalMaterial({ color: 0x24443a, roughness: 0.55, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0x7d9a86), clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const forest = new THREE.MeshPhysicalMaterial({ color: 0x1f3b2e, roughness: 0.62, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0x6f8f72) });
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xc9a66b, metalness: 1, roughness: 0.28, clearcoat: 0.3 });
  const disc = new THREE.MeshPhysicalMaterial({ color: 0xd8c29a, roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.15 });

  const world = new THREE.Group(); scene.add(world);
  const items = [];
  const add = (obj, base, f) => { obj.position.copy(base); world.add(obj); items.push({ obj, base: base.clone(), ...f }); return obj; };

  /* arco mágico (anel de Pilates) com as duas almofadas */
  const ring = new THREE.Group();
  ring.add(new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.055, 24, 120), ivory));
  [0, Math.PI].forEach(a => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 40, 1), forest);
    pad.rotation.z = a + Math.PI / 2;
    pad.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0); pad.scale.set(1, 1, 0.55);
    ring.add(pad);
  });
  ring.rotation.set(0.5, -0.6, 0.25);
  add(ring, new THREE.Vector3(small ? 1.75 : 2.05, small ? 2.35 : 2.25, -1.2), { amp: 0.12, sp: 0.55, ph: 0, rot: [0.0, 0.16, 0.05] });

  /* coluna em movimento: vértebras com discos ao longo de uma curva em S */
  const spine = new THREE.Group(); const verts = [];
  const NV = 11;
  for (let i = 0; i < NV; i++) {
    const g = new THREE.Group();
    const k = i / (NV - 1); const r = 0.26 - k * 0.09;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, 0.2, 32), bone); body.scale.z = 0.82; g.add(body);
    const pr = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 10), bone); pr.rotation.x = Math.PI / 2 + 0.5; pr.position.set(0, -0.04, -r - 0.1); g.add(pr);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.07, 28), disc); d.position.y = 0.14; d.scale.z = 0.82; g.add(d);
    spine.add(g); verts.push({ g, k });
  }
  spine.rotation.set(0.1, 0.9, 0.08);
  add(spine, new THREE.Vector3(small ? -1.95 : -2.3, small ? 1.05 : 0.8, -0.8), { amp: 0.08, sp: 0.42, ph: 1.3, rot: [0, 0.07, 0] });
  const layoutSpine = t => {
    let y = 0;
    verts.forEach(({ g, k }) => {
      const wave = Math.sin(k * Math.PI * 2 - 0.4) * 0.22 + Math.sin(t * 0.9 + k * 3.2) * 0.05;
      g.position.set(0, y, wave);
      g.rotation.x = Math.cos(k * Math.PI * 2 - 0.4) * 0.28 + Math.sin(t * 0.9 + k * 3.2) * 0.06;
      y += 0.28 - k * 0.05;
    });
  };
  layoutSpine(0);

  /* bola suíça */
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.78, 64, 48), sage);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.781, 0.008, 8, 120), new THREE.MeshPhysicalMaterial({ color: 0xc9a66b, metalness: 1, roughness: 0.3 }));
  ball.add(seam);
  ball.rotation.set(0.4, 0, 0.3);
  add(ball, new THREE.Vector3(small ? 1.95 : 2.55, small ? -1.25 : -1.55, -1.6), { amp: 0.1, sp: 0.5, ph: 2.4, rot: [0.03, 0.08, 0] });

  /* pequena bola de tonificação, em latão escovado */
  const tiny = new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 30), brass);
  add(tiny, new THREE.Vector3(small ? -1.6 : -2.05, small ? 2.9 : 3.05, -0.4), { amp: 0.14, sp: 0.7, ph: 0.7, rot: [0, 0, 0] });

  /* órbita de latão: o movimento ao redor dela */
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(small ? 2.7 : 3.05, 0.012, 8, 260), brass);
  orbit.rotation.set(1.16, 0.22, -0.5);
  add(orbit, new THREE.Vector3(0.1, 0.15, -2.6), { amp: 0.04, sp: 0.3, ph: 0, rot: [0, 0, 0.02] });
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), brass); orbit.add(bead);

  /* interação: leve paralaxe com o mouse ou o giro do celular */
  let tx = 0, ty = 0, cx = 0, cy = 0;
  const onMove = e => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); };
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', onMove, { passive: true });

  const resize = () => { if (!W() || !H()) return; renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(container);

  let visible = true, raf = 0, t0 = performance.now();
  const frame = now => {
    const t = (now - t0) / 1000;
    const still = reduce();
    items.forEach(it => {
      const s = still ? 0 : 1;
      it.obj.position.y = it.base.y + Math.sin(t * it.sp + it.ph) * it.amp * s;
      if (!still) { it.obj.rotation.x += it.rot[0] * 0.016; it.obj.rotation.y += it.rot[1] * 0.016; it.obj.rotation.z += it.rot[2] * 0.016; }
    });
    if (!still) layoutSpine(t);
    const a = t * 0.35; bead.position.set(Math.cos(a) * orbit.geometry.parameters.radius, Math.sin(a) * orbit.geometry.parameters.radius, 0);
    cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05;
    world.rotation.y = cx * 0.22; world.rotation.x = cy * 0.12;
    renderer.render(scene, camera);
    if (visible && !still) raf = requestAnimationFrame(frame);
  };
  const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
  new IntersectionObserver(es => es.forEach(x => { visible = x.isIntersecting && !document.hidden; if (visible) start(); }), { threshold: 0 }).observe(container);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) start(); });
  start();
  return { renderer, render: () => frame(performance.now()) };
}
