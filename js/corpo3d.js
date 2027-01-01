/* Felicitá · corpo em 3D
   Modelo anatômico estilizado, gerado em código (sem arquivos externos):
   coluna com 24 vértebras articuladas, sacro, costelas, esterno, crânio, pelve,
   fêmures, diafragma e musculatura profunda. Cada categoria anima o modelo (4D). */
import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './room-env.js';

export function iniciarCorpo3D(container, opts = {}) {
  const reduce = opts.reduceMotion || (() => false);
  const W = () => container.clientWidth, H = () => container.clientHeight;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W() / H(), 0.1, 100);
  camera.position.set(0, 0.6, 21);

  /* luz de estúdio: ambiente suave refletido + chave quente + recorte verde */
  try { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55; pm.dispose(); } catch (e) {}
  renderer.toneMappingExposure = 1.0;
  scene.add(new THREE.HemisphereLight(0xfff7ec, 0x5d6e50, 0.7));
  const key = new THREE.DirectionalLight(0xffeedb, 2.2); key.position.set(6, 9, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd3a8, 1.8); rim.position.set(-8, 4, -9); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xf2dccf, 0.45); fill.position.set(-5, -3, 7); scene.add(fill);

  /* materiais */
  const bone = new THREE.MeshPhysicalMaterial({ color: 0xf0e6d4, roughness: 0.46, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.5, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xfff4e2) });
  const boneHi = bone.clone();
  const disc = new THREE.MeshPhysicalMaterial({ color: 0xd6c29c, roughness: 0.28, transmission: 0.0, clearcoat: 0.8, clearcoatRoughness: 0.2, transparent: true, opacity: 0.92 });
  const muscle = new THREE.MeshStandardMaterial({ color: 0xc0705a, roughness: 0.45, transparent: true, opacity: 0.0, depthWrite: false, emissive: 0x7a2c1c, emissiveIntensity: 0.0 });
  const core = new THREE.MeshStandardMaterial({ color: 0xd88a6f, roughness: 0.5, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, emissive: 0x8a3a26, emissiveIntensity: 0.0 });
  const diaMat = new THREE.MeshStandardMaterial({ color: 0xe7a58e, roughness: 0.5, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide });
  const lineMat = new THREE.LineDashedMaterial({ color: 0x4f7335, dashSize: 0.25, gapSize: 0.18, transparent: true, opacity: 0.0 });

  const root = new THREE.Group(); scene.add(root);          // gira com o arrasto
  const sway = new THREE.Group(); root.add(sway);           // equilíbrio
  const pelvisG = new THREE.Group(); sway.add(pelvisG);     // base da coluna
  pelvisG.position.y = -4.2;

  /* ---------- pelve ---------- */
  const pelvisMeshes = [];
  const pelvisMat = bone.clone(); pelvisMat.side = THREE.DoubleSide;
  const prof = [[0.55,-0.95],[0.95,-0.7],[1.25,-0.35],[1.55,0.0],[1.85,0.35],[2.0,0.62],[1.92,0.78]].map(p => new THREE.Vector2(p[0], p[1]));
  const basin = new THREE.Mesh(new THREE.LatheGeometry(prof, 44, Math.PI * 0.78, Math.PI * 1.44), pelvisMat);
  basin.scale.set(1.0, 1.0, 0.62); basin.position.set(0, 0.25, -0.05);
  pelvisG.add(basin); pelvisMeshes.push(basin);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.15, 14, 48), pelvisMat);
  ring.scale.set(0.95, 0.75, 1); ring.rotation.x = Math.PI / 2 - 0.65; ring.position.set(0, -0.85, 0.55);
  pelvisG.add(ring); pelvisMeshes.push(ring);
  /* sacro e cóccix */
  const sac = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 5, 1), bone);
  sac.rotation.x = Math.PI + 0.45; sac.position.set(0, -0.35, -0.35); sac.scale.z = 0.5;
  pelvisG.add(sac);
  /* quadris e fêmures (só a parte de cima, some no degradê) */
  [-1, 1].forEach(s => {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14), bone);
    head.position.set(s * 1.45, -0.95, 0.35); pelvisG.add(head);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.8, 14), bone);
    neck.position.set(s * 1.8, -1.12, 0.3); neck.rotation.z = s * 1.0; pelvisG.add(neck);
    const fem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 4.6, 16), bone);
    fem.position.set(s * 1.75, -3.55, 0.3); fem.rotation.z = -s * 0.09; pelvisG.add(fem);
    const tro = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), bone);
    tro.position.set(s * 2.05, -1.3, 0.2); pelvisG.add(tro);
  });

  /* ---------- coluna: cadeia de 24 grupos ---------- */
  const N = { lumbar: 5, thoracic: 12, cervical: 7 };
  const segs = [];  // de baixo (L5) para cima (C1)
  let parent = pelvisG;
  const neutral = [];
  const total = N.lumbar + N.thoracic + N.cervical;
  for (let i = 0; i < total; i++) {
    const region = i < N.lumbar ? 'L' : i < N.lumbar + N.thoracic ? 'T' : 'C';
    const t = i / (total - 1);
    const h = region === 'L' ? 0.42 : region === 'T' ? 0.3 : 0.22;
    const r = region === 'L' ? 0.5 - (i * 0.01) : region === 'T' ? 0.42 - (i - 5) * 0.012 : 0.27;
    const g = new THREE.Group();
    g.position.y = i === 0 ? 0.25 : segs[i - 1].h + segs[i - 1].gap;
    parent.add(g);
    // disco
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, h * 0.28, 22), disc);
    d.position.y = h * 0.14; g.add(d);
    // corpo vertebral
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, h * 0.72, 22), bone);
    body.position.y = h * 0.28 + h * 0.36; body.position.z = 0.05; body.scale.z = 0.85; g.add(body);
    // arco e processo espinhoso
    const sp = new THREE.Mesh(new THREE.ConeGeometry(region === 'L' ? 0.17 : 0.12, region === 'C' ? 0.55 : region === 'T' ? 0.95 : 0.75, 8), bone);
    sp.rotation.x = -Math.PI / 2 - (region === 'T' ? 0.75 : region === 'C' ? 0.25 : 0.15);
    sp.position.set(0, h * 0.5, -r - (region === 'T' ? 0.35 : 0.3)); g.add(sp);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, 0.06, 8, 20, Math.PI), bone);
    arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI; arch.position.set(0, h * 0.62, -r * 0.65); g.add(arch);
    // processos transversos
    [-1, 1].forEach(s => {
      const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, region === 'L' ? 0.75 : region === 'C' ? 0.34 : 0.55, 8), bone);
      tp.rotation.z = Math.PI / 2; tp.rotation.y = s * 0.25;
      tp.position.set(s * (r + (region === 'C' ? 0.12 : 0.22)), h * 0.6, -r * 0.55); g.add(tp);
    });
    // musculatura profunda (multífidos e eretores)
    const mus = [];
    [-1, 1].forEach(s => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, h * 0.9, 4, 10), muscle);
      m.position.set(s * 0.42, h * 0.55, -r - 0.32); g.add(m); mus.push(m);
    });
    // costelas nos segmentos torácicos
    const ribs = [];
    if (region === 'T') {
      const k = i - N.lumbar;            // 0 = T12, 11 = T1
      const ribN = 12 - k;               // 12 ... 1
      const len = ribN <= 7 ? 1 : ribN <= 10 ? 0.82 : 0.55;
      const wid = 1.05 + Math.sin(Math.min(1, (ribN - 1) / 7) * Math.PI * 0.62) * 1.35 - (ribN > 9 ? (ribN - 9) * 0.12 : 0);
      [-1, 1].forEach(s => {
        const pts = [];
        const steps = 12;
        for (let j = 0; j <= steps; j++) {
          const a = (j / steps) * Math.PI * (0.55 + 0.45 * len);
          const x = s * (0.45 + Math.sin(a) * wid);
          const z = -0.45 - Math.cos(a) * 0.15 + (1 - Math.cos(a)) * (0.95 + wid * 0.38) * 0.6;
          const y = h * 0.55 - (1 - Math.cos(a)) * (0.42 + ribN * 0.02);
          pts.push(new THREE.Vector3(x, y, z));
        }
        const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.075, 7), bone);
        g.add(rib); ribs.push(rib);
      });
    }
    segs.push({ g, h, gap: 0, region, mus, ribs, body });
    segs[i].gap = 0.02;
    parent = g;
  }
  /* esterno, ligado à T4 */
  const T4 = segs[N.lumbar + 8];
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.34, 2.3, 0.12), bone);
  sternum.position.set(0, -0.85, 1.62); sternum.rotation.x = -0.18; T4.g.add(sternum);
  /* crânio no topo */
  const top = segs[segs.length - 1].g;
  const skull = new THREE.Group(); skull.position.set(0, 0.55, 0.25); top.add(skull);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(1.05, 36, 26), bone);
  cranium.scale.set(0.86, 0.95, 1.08); cranium.position.set(0, 0.95, -0.05); skull.add(cranium);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.72, 28, 18, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.5), bone);
  face.scale.set(0.82, 0.9, 0.82); face.position.set(0, 0.48, 0.52); skull.add(face);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 14), bone);
  jaw.scale.set(1.05, 0.55, 1.1); jaw.position.set(0, 0.02, 0.5); skull.add(jaw);

  /* centro de força: “cinta” profunda do abdômen, ligada à L3 */
  const L3 = segs[2];
  const cprof = [[1.65,-1.35],[1.5,-0.7],[1.38,0],[1.5,0.7],[1.75,1.3]].map(p => new THREE.Vector2(p[0], p[1]));
  const coreMesh = new THREE.Mesh(new THREE.LatheGeometry(cprof, 48), core);
  coreMesh.position.set(0, 0.35, 0.85); coreMesh.scale.z = 0.7; L3.g.add(coreMesh);
  /* diafragma: cúpula sob as costelas, ligada à T12 */
  const T12 = segs[N.lumbar];
  const dia = new THREE.Mesh(new THREE.SphereGeometry(1.9, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), diaMat);
  dia.scale.set(1, 0.55, 0.78); dia.position.set(0, 0.25, 1.0); T12.g.add(dia);

  /* linha de prumo (postura e equilíbrio) */
  const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -9, 0.4), new THREE.Vector3(0, 9.5, 0.4)]);
  const plumb = new THREE.Line(lg, lineMat); plumb.computeLineDistances(); scene.add(plumb);

  /* sombra suave no chão */
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const cx = cv.getContext('2d'); const gr = cx.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(36,54,28,.28)'); gr.addColorStop(1, 'rgba(36,54,28,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -8.6; scene.add(shadow);

  /* ---------- curvas naturais (postura neutra), em graus por segmento ---------- */
  const deg = THREE.MathUtils.degToRad;
  for (let i = 0; i < total; i++) {
    const region = segs[i].region;
    // + = flexão (inclina para a frente); a cadeia sobe da L5 até a C1
    neutral[i] = region === 'L' ? -6.5 : region === 'T' ? 3.6 : -3.2;
  }
  pelvisG.rotation.x = deg(14);

  /* estado animado */
  const st = { mode: 'postura', t0: performance.now(), drag: 0, yaw: -0.5, target: -0.5, auto: true, breath: 0 };
  const vis = { muscle: 0, core: 0, dia: 0, line: 0 };
  const visT = { muscle: 0, core: 0, dia: 0, line: 0.9 };
  const glow = { spine: 0, ribs: 0, pelvis: 0 };
  const glowT = { spine: 0.35, ribs: 0, pelvis: 0 };

  const MODES = {
    postura:   { line: 0.9, muscle: 0,   core: 0,   dia: 0,   spine: 0.35, ribs: 0, pelvis: 0,   yaw: -0.5 },
    mobilidade:{ line: 0,   muscle: 0.25,core: 0,   dia: 0,   spine: 0.25, ribs: 0, pelvis: 0,   yaw: -1.25 },
    flexibilidade:{ line: 0,muscle: 0.45,core: 0,   dia: 0,   spine: 0.15, ribs: 0, pelvis: 0,   yaw: -0.1 },
    fortalecimento:{ line: 0,muscle: 0.8,core: 0.55,dia: 0,   spine: 0,    ribs: 0, pelvis: 0.15, yaw: -0.65 },
    equilibrio:{ line: 0.9, muscle: 0.3, core: 0.3, dia: 0,   spine: 0,    ribs: 0, pelvis: 0.35, yaw: -0.25 },
    consciencia:{ line: 0,  muscle: 0,   core: 0,   dia: 0.6, spine: 0,    ribs: 0.3, pelvis: 0, yaw: -0.4 },
  };
  function setMode(m) {
    if (!MODES[m]) return;
    st.mode = m; st.t0 = performance.now();
    const c = MODES[m];
    Object.assign(visT, { muscle: c.muscle, core: c.core, dia: c.dia, line: c.line });
    Object.assign(glowT, { spine: c.spine, ribs: c.ribs, pelvis: c.pelvis });
    st.target = c.yaw; st.auto = true;
    kick();
  }

  /* ---------- arrastar para girar (toque e mouse) ---------- */
  let down = null;
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { down = { x: e.clientX, yaw: st.yaw }; st.auto = false; el.setPointerCapture(e.pointerId); kick(); });
  el.addEventListener('pointermove', e => { if (down) { st.yaw = down.yaw + (e.clientX - down.x) * 0.01; st.target = st.yaw; kick(); } });
  const up = () => { down = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  let tilt = 0, tiltT = 0;
  container.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = container.getBoundingClientRect(); tiltT = ((e.clientY - r.top) / r.height - 0.5) * 0.18; kick(); });

  /* ---------- etiquetas ---------- */
  const labels = opts.labels || {};
  const proj = new THREE.Vector3();
  function placeLabel(node, obj, dx = 0) {
    if (!node) return;
    obj.getWorldPosition(proj); proj.project(camera);
    node.style.transform = `translate(${(proj.x * 0.5 + 0.5) * W() + dx}px, ${(-proj.y * 0.5 + 0.5) * H()}px)`;
  }

  /* ---------- laço de animação (só roda quando visível) ---------- */
  let running = false, visible = true, raf = 0, last = performance.now();
  function kick() { if (!running && visible) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } }
  const ease = (a, b, k) => a + (b - a) * k;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const rm = reduce();
    const t = (now - st.t0) / 1000;
    const k = rm ? 1 : 1 - Math.pow(0.002, dt);

    /* pose por categoria */
    for (let i = 0; i < total; i++) {
      const s = segs[i]; let fx = neutral[i], lat = 0, rot = 0;
      const fromTop = (total - 1 - i) / (total - 1);   // 0 na base, 1 no topo
      if (st.mode === 'mobilidade' && !rm) {
        // rolamento: desce vértebra por vértebra a partir da cabeça e volta de baixo para cima
        const cyc = (t % 9) / 9;               // ciclo de 9 s
        const p = cyc < 0.5 ? cyc * 2 : 2 - cyc * 2;
        const wave = THREE.MathUtils.clamp(p * 1.6 - (1 - fromTop) * 0.6, 0, 1);
        const sm = wave * wave * (3 - 2 * wave);
        fx = neutral[i] + sm * (s.region === 'C' ? 2.6 : s.region === 'T' ? 2.3 : 2.4) - neutral[i] * sm * 0.45;
      } else if (st.mode === 'mobilidade') {
        fx = neutral[i] + (s.region === 'C' ? 2.5 : 1.8);
      }
      if (st.mode === 'flexibilidade') {
        const a = rm ? 0.8 : Math.sin(t * 0.7);
        const b = rm ? 0 : Math.sin(t * 0.7 + Math.PI / 2) * 0.5;
        lat = a * (s.region === 'L' ? 1.6 : s.region === 'T' ? 2.4 : 1.4);
        rot = b * (s.region === 'T' ? 3.2 : 1.2);
      }
      s.g.rotation.x = ease(s.g.rotation.x, deg(fx), k);
      s.g.rotation.z = ease(s.g.rotation.z, deg(lat), k);
      s.g.rotation.y = ease(s.g.rotation.y, deg(rot), k);
    }
    /* pelve acompanha o rolamento */
    const pTilt = st.mode === 'mobilidade' && !rm ? 14 - Math.max(0, Math.sin(((t % 9) / 9) * Math.PI)) * 6 : 14;
    pelvisG.rotation.x = ease(pelvisG.rotation.x, deg(pTilt), k);

    /* respiração (consciência corporal) */
    const br = st.mode === 'consciencia' && !rm ? (Math.sin(t * (Math.PI * 2 / 6)) + 1) / 2 : st.mode === 'consciencia' ? 0.7 : 0;
    st.breath = ease(st.breath, br, k);
    segs.forEach(s => s.ribs.forEach(r => { r.scale.set(1 + st.breath * 0.07, 1, 1 + st.breath * 0.1); }));
    dia.position.y = 0.25 - st.breath * 0.45; dia.scale.y = 0.55 - st.breath * 0.15;

    /* equilíbrio: oscilação mínima e retorno ao centro */
    const sw = st.mode === 'equilibrio' && !rm ? Math.sin(t * 1.1) * Math.exp(-((t % 8) / 3)) * 0.05 : 0;
    sway.rotation.z = ease(sway.rotation.z, sw, k);
    sway.rotation.x = ease(sway.rotation.x, sw * 0.4, k);

    /* força: pulso suave nos músculos profundos */
    const pulse = st.mode === 'fortalecimento' && !rm ? (Math.sin(t * 2.2) + 1) / 2 : 0.6;
    vis.muscle = ease(vis.muscle, visT.muscle, k); vis.core = ease(vis.core, visT.core, k);
    vis.dia = ease(vis.dia, visT.dia, k); vis.line = ease(vis.line, visT.line, k);
    muscle.opacity = vis.muscle; muscle.emissiveIntensity = vis.muscle * (0.25 + pulse * 0.6);
    core.opacity = vis.core * 0.42; core.emissiveIntensity = vis.core * (0.2 + pulse * 0.5);
    diaMat.opacity = vis.dia;
    lineMat.opacity = vis.line;
    segs.forEach(s => s.mus.forEach(m => { m.visible = vis.muscle > 0.02; }));
    coreMesh.visible = vis.core > 0.02; dia.visible = vis.dia > 0.02; plumb.visible = vis.line > 0.02;

    /* destaque nos ossos */
    glow.spine = ease(glow.spine, glowT.spine, k); glow.ribs = ease(glow.ribs, glowT.ribs, k); glow.pelvis = ease(glow.pelvis, glowT.pelvis, k);
    boneHi.emissive.setRGB(0.55 * glow.spine, 0.28 * glow.spine, 0.18 * glow.spine);
    segs.forEach(s => { s.body.material = glow.spine > 0.02 ? boneHi : bone; });

    /* câmera e giro */
    if (st.auto && !rm && !down) st.target += dt * 0.12;
    st.yaw = ease(st.yaw, st.target, rm ? 1 : 1 - Math.pow(0.02, dt));
    root.rotation.y = st.yaw;
    tilt = ease(tilt, tiltT, k); root.rotation.x = tilt;

    renderer.render(scene, camera);
    placeLabel(labels.C, segs[total - 3].g, 26); placeLabel(labels.T, segs[N.lumbar + 6].g, 26); placeLabel(labels.L, segs[2].g, 26);

    const settling = ['muscle','core','dia','line'].some(n => Math.abs(vis[n] - visT[n]) > 0.004) || ['spine','ribs','pelvis'].some(n => Math.abs(glow[n] - glowT[n]) > 0.004) || (now - st.t0) < 2500;
    const timed = ['mobilidade','flexibilidade','fortalecimento','equilibrio','consciencia'].includes(st.mode);
    const animated = !rm ? (st.auto || down || timed || settling || Math.abs(st.yaw - st.target) > 0.001 || Math.abs(tilt - tiltT) > 0.001) : settling && (now - st.t0) < 300;
    if (visible && animated) raf = requestAnimationFrame(loop);
    else { running = false; }
  }

  const io = new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible) kick(); }), { threshold: 0.05 });
  io.observe(container);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) kick(); });
  const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); kick(); });
  ro.observe(container);

  /* enquadramento */
  camera.position.set(0, 1.2, 27); camera.lookAt(0, 1.0, 0);
  setMode('postura');
  function setView(y) { st.yaw = st.target = y; st.auto = false; kick(); }
  return { setMode, setView, kick, renderer };
}
