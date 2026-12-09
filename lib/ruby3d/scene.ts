import * as THREE from "three";
import { rubyGesture, rubyPulse, rubyTarget, type RubyTarget } from "./store";

/**
 * Le rubis : taille brillant procédurale (facettes réelles, pas de modèle à télécharger),
 * matière à transmission physique (indice 1,77 du corindon, dispersion), reflets d'un studio
 * construit en code, gangue de pierre brute qui éclate en éclats, scintillements.
 *
 * Qualité « high » : réfraction en temps réel. « low » : même pierre sans passe de transmission
 * (appareils modestes, ou bascule automatique si l'image ralentit).
 */
export type RubyQuality = "high" | "low";

type Ring = { r: number; y: number; n: number; off: number };

const RINGS: Ring[] = [
  { r: 0.56, y: 0.3, n: 8, off: 0 }, // table
  { r: 0.79, y: 0.2, n: 8, off: 0.5 }, // étoiles
  { r: 1.0, y: 0.035, n: 16, off: 0 }, // rondiste haut
  { r: 1.0, y: -0.035, n: 16, off: 0 }, // rondiste bas
  { r: 0.5, y: -0.46, n: 8, off: 0.5 }, // pavillon
];
const TABLE_Y = 0.3;
const APEX_Y = -0.88;

function ringPoints(ring: Ring) {
  const pts: { a: number; p: THREE.Vector3 }[] = [];
  for (let i = 0; i < ring.n; i++) {
    const a = ((i + ring.off) / ring.n) * Math.PI * 2;
    pts.push({ a, p: new THREE.Vector3(Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r) });
  }
  return pts;
}

/** Géométrie à facettes plates : chaque triangle garde sa normale (éclat net des facettes). */
function brilliantGeometry() {
  const tris: THREE.Vector3[][] = [];
  const push = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    const centroid = new THREE.Vector3().add(a).add(b).add(c).multiplyScalar(1 / 3);
    // Pierre convexe autour de l'origine : la normale doit pointer vers l'extérieur.
    tris.push(n.dot(centroid) >= 0 ? [a, b, c] : [a, c, b]);
  };
  const rings = RINGS.map(ringPoints);
  // Table
  const top = new THREE.Vector3(0, TABLE_Y, 0);
  rings[0].forEach((pt, i) => push(top, pt.p, rings[0][(i + 1) % rings[0].length].p));
  // Couronne, rondiste, pavillon : on « coud » les anneaux deux à deux par ordre d'angle.
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k];
    const B = rings[k + 1];
    const angA = (i: number) => A[i % A.length].a + Math.PI * 2 * Math.floor(i / A.length);
    const angB = (j: number) => B[j % B.length].a + Math.PI * 2 * Math.floor(j / B.length);
    let i = 0;
    let j = 0;
    while (i < A.length || j < B.length) {
      const nextA = i < A.length ? angA(i + 1) : Infinity;
      const nextB = j < B.length ? angB(j + 1) : Infinity;
      if (nextA <= nextB) {
        push(A[i % A.length].p, B[j % B.length].p, A[(i + 1) % A.length].p);
        i++;
      } else {
        push(A[i % A.length].p, B[j % B.length].p, B[(j + 1) % B.length].p);
        j++;
      }
    }
  }
  // Culasse
  const apex = new THREE.Vector3(0, APEX_Y, 0);
  const last = rings[rings.length - 1];
  last.forEach((pt, i) => push(apex, pt.p, last[(i + 1) % last.length].p));

  const pos = new Float32Array(tris.length * 9);
  tris.forEach((t, i) => t.forEach((v, k) => pos.set([v.x, v.y, v.z], i * 9 + k * 3)));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals(); // non indexée : normales plates
  return g;
}

/** Gangue brute : un polyèdre irrégulier dont chaque face est un éclat qui peut s'envoler. */
function crustGeometry() {
  const base = new THREE.IcosahedronGeometry(1.02, 1);
  const p = base.attributes.position as THREE.BufferAttribute;
  // Déformation cohérente par sommet (les sommets partagés restent joints quand la gangue est fermée)
  const seen = new Map<string, number>();
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!seen.has(key)) seen.set(key, 0.8 + rand() * 0.4);
    const s = seen.get(key)!;
    p.setXYZ(i, p.getX(i) * s * 1.05, p.getY(i) * s * 0.86, p.getZ(i) * s);
  }
  const g = base.index ? base.toNonIndexed() : base;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const tri = pos.count / 3;
  const center = new Float32Array(pos.count * 3);
  const dir = new Float32Array(pos.count * 3);
  const rnd = new Float32Array(pos.count);
  for (let t = 0; t < tri; t++) {
    const c = new THREE.Vector3();
    for (let k = 0; k < 3; k++) c.add(new THREE.Vector3().fromBufferAttribute(pos, t * 3 + k));
    c.multiplyScalar(1 / 3);
    const d = c.clone().normalize().add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.6)).normalize();
    const r = rand();
    for (let k = 0; k < 3; k++) {
      center.set([c.x, c.y, c.z], (t * 3 + k) * 3);
      dir.set([d.x, d.y, d.z], (t * 3 + k) * 3);
      rnd[t * 3 + k] = r;
    }
  }
  g.setAttribute("aCenter", new THREE.BufferAttribute(center, 3));
  g.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
  g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
  g.computeVertexNormals();
  return g;
}

/** Studio de prise de vue construit en code : boîtes à lumière blanches et une touche rosée. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x160306);
  const box = (w: number, h: number, color: number, intensity: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  box(7, 2.4, 0xffd9e0, 3, [0, 6, 1]); // zénith
  box(1.2, 7, 0xffffff, 8, [-5.5, 0.5, 2.5]); // bande gauche
  box(0.8, 6, 0xffffff, 6, [5.2, 0, 3]); // bande droite
  box(4.5, 1.4, 0xffe0e6, 3, [0, -1.2, 6]); // face, basse
  box(9, 6, 0xff1a40, 2.2, [0, 0, -6]); // contre-jour rubis
  box(9, 3, 0xd0102e, 1.6, [0, -5, 0]); // sol rubis
  // Couronne de fines bandes : les facettes s'allument tour à tour quand la pierre tourne.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    box(0.25, 3.2, i % 3 === 0 ? 0xffffff : 0xffc2cd, i % 2 ? 5 : 9, [Math.cos(a) * 6, 1.8, Math.sin(a) * 6]);
  }
  box(0.4, 0.4, 0xffffff, 40, [2.4, 3.2, 3.4]); // points chauds (étincelles)
  box(0.35, 0.35, 0xffffff, 30, [-3, 2.4, 3.8]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.015).texture;
  pmrem.dispose();
  env.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  return tex;
}

function starTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.12, "rgba(255,225,232,0.85)");
  grd.addColorStop(0.4, "rgba(255,80,110,0.12)");
  grd.addColorStop(1, "rgba(255,40,80,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = "lighter";
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.beginPath();
  g.moveTo(64, 2); g.lineTo(67, 61); g.lineTo(126, 64); g.lineTo(67, 67);
  g.lineTo(64, 126); g.lineTo(61, 67); g.lineTo(2, 64); g.lineTo(61, 61);
  g.closePath();
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(214,22,58,0.55)");
  grd.addColorStop(0.45, "rgba(140,10,36,0.18)");
  grd.addColorStop(1, "rgba(80,0,20,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));

export function createRubyScene(canvas: HTMLCanvasElement, initialQuality: RubyQuality, onReady?: () => void) {
  let quality = initialQuality;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const maxDpr = () => (quality === "high" ? 2 : 1.5);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr()));
  // La passe de transmission n'a pas besoin de la pleine définition.
  (renderer as unknown as { transmissionResolutionScale?: number }).transmissionResolutionScale = 0.6;

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 8);

  const root = new THREE.Group(); // position à l'écran
  const tiltGroup = new THREE.Group(); // inclinaison
  const spin = new THREE.Group(); // rotation
  root.add(tiltGroup);
  tiltGroup.add(spin);
  scene.add(root);

  // Halo derrière la pierre
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.set(5.2, 5.2, 1);
  glow.position.z = -1.2;
  root.add(glow);

  const gemGeo = brilliantGeometry();
  // Faces arrière, opaques : elles donnent à voir les facettes internes à travers la réfraction.
  const backMat = new THREE.MeshStandardMaterial({
    color: 0xff2347, metalness: 1, roughness: 0.07, side: THREE.BackSide, flatShading: true, envMapIntensity: 1.6,
    emissive: 0x6a0018, emissiveIntensity: 0.55,
  });
  const back = new THREE.Mesh(gemGeo, backMat);
  back.scale.setScalar(0.985);

  const makeFront = (q: RubyQuality) =>
    q === "high"
      ? new THREE.MeshPhysicalMaterial({
          color: 0xff3a5c, roughness: 0.03, metalness: 0, transmission: 0.94, thickness: 0.7, ior: 1.77, dispersion: 2,
          attenuationColor: new THREE.Color(0xe0002a), attenuationDistance: 1.1, specularIntensity: 1, clearcoat: 1,
          clearcoatRoughness: 0.03, envMapIntensity: 1.6, flatShading: true,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xd0103a, roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.5, clearcoat: 1, clearcoatRoughness: 0.04,
          envMapIntensity: 1.8, flatShading: true, depthWrite: false,
        });
  let frontMat = makeFront(quality);
  const front = new THREE.Mesh(gemGeo, frontMat);
  spin.add(back, front);

  // Scintillements posés sur les arêtes de la couronne
  const starMap = starTexture();
  const sparkles: { s: THREE.Sprite; phase: number; speed: number }[] = [];
  const sparkleAnchors = [
    [0.56, 0.3, 0], [-0.4, 0.3, 0.39], [0.79 * Math.cos(1.2), 0.2, 0.79 * Math.sin(1.2)], [1.0, 0.035, 0.0],
    [-1.0 * Math.cos(0.4), 0.035, 1.0 * Math.sin(0.4)], [0.2, 0.3, -0.53], [-0.7, 0.2, -0.36],
  ];
  sparkleAnchors.forEach(([x, y, z], i) => {
    const m = new THREE.SpriteMaterial({ map: starMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    const s = new THREE.Sprite(m);
    s.position.set(x * 1.03, y * 1.03 + 0.02, z * 1.03);
    s.scale.setScalar(0.5);
    spin.add(s);
    sparkles.push({ s, phase: i * 1.7, speed: 0.6 + (i % 3) * 0.35 });
  });

  // Gangue brute
  const crustMat = new THREE.MeshStandardMaterial({ color: 0x4a171d, roughness: 0.6, metalness: 0.25, flatShading: true, envMapIntensity: 0.9 });
  const crustUniform = { value: 0 };
  crustMat.onBeforeCompile = (shader) => {
    shader.uniforms.uCut = crustUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uCut;\nattribute vec3 aCenter;\nattribute vec3 aDir;\nattribute float aRand;",
      )
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = vec3(position);
        float t = clamp(uCut * 1.35 - aRand * 0.35, 0.0, 1.0);
        float e = t * t * (3.0 - 2.0 * t);
        transformed = aCenter + (transformed - aCenter) * max(0.0, 1.0 - e * 1.7) + aDir * e * 1.9;`,
      );
  };
  const crust = new THREE.Mesh(crustGeometry(), crustMat);
  spin.add(crust);

  // État courant (amorti vers la cible)
  const cur: RubyTarget = { ...rubyTarget, opacity: 0, scale: rubyTarget.scale * 0.82 };
  let autoTurn = 0;
  let gestureTurn = 0;
  let pointerX = 0;
  let pointerY = 0;
  let flash = 0;
  let active = true;
  let disposed = false;
  let width = 1;
  let height = 1;

  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr()));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Sur un écran étroit, on recule légèrement pour que la pierre garde ses proportions.
    camera.fov = width < height ? 34 : 30;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // Gouverneur : si l'image ralentit nettement, on passe en qualité légère.
  let frames = 0;
  let slowFrames = 0;
  const downgrade = () => {
    if (quality === "low") return;
    quality = "low";
    const old = frontMat;
    frontMat = makeFront("low");
    front.material = frontMat;
    old.dispose();
    resize();
  };

  const clock = new THREE.Clock();
  let readyCalled = false;

  const tick = () => {
    if (disposed) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!active) return;

    frames++;
    if (frames > 20 && frames < 140 && dt > 0.034) slowFrames++;
    if (frames === 140 && slowFrames > 45) downgrade();

    const T = rubyTarget;
    const L = 5.5;
    cur.x = damp(cur.x, T.x, L, dt);
    cur.y = damp(cur.y, T.y, L, dt);
    cur.scale = damp(cur.scale, T.scale, L, dt);
    cur.turn = damp(cur.turn, T.turn, 4, dt);
    cur.tilt = damp(cur.tilt, T.tilt, 4, dt);
    cur.crust = damp(cur.crust, T.crust, 3.2, dt);
    cur.polish = damp(cur.polish, T.polish, 3, dt);
    cur.opacity = damp(cur.opacity, T.opacity, readyCalled ? 6 : 0, dt);
    if (readyCalled && cur.opacity < 0.004 && T.opacity < 0.004) {
      // Pierre masquée (sections claires) : on ne dessine rien.
      canvas.style.opacity = "0";
      return;
    }

    // Geste : inertie, puis retour à la rotation lente
    gestureTurn += rubyGesture.velocity * dt;
    rubyGesture.velocity *= Math.exp(-2.4 * dt);
    autoTurn += dt * 0.045;
    pointerX = damp(pointerX, rubyGesture.pointerX, 3, dt);
    pointerY = damp(pointerY, rubyGesture.pointerY, 3, dt);
    if (rubyPulse.flash > 0) {
      flash = Math.max(flash, rubyPulse.flash);
      rubyPulse.flash = 0;
    }
    flash = damp(flash, 0, 2.2, dt);

    // Écran → monde (plan z = 0)
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visW = visH * camera.aspect;
    const base = Math.min(visH * 0.36, visW * 0.42);
    root.position.set((cur.x * visW) / 2, (cur.y * visH) / 2, 0);
    root.scale.setScalar(base * cur.scale);
    tiltGroup.rotation.set(cur.tilt + pointerY * 0.25, 0, pointerX * 0.12);
    spin.rotation.y = (autoTurn + gestureTurn + cur.turn) * Math.PI * 2 + pointerX * 0.35;

    crustUniform.value = cur.crust;
    crust.visible = cur.crust < 0.995;
    const p = cur.polish;
    frontMat.roughness = THREE.MathUtils.lerp(0.42, quality === "high" ? 0.035 : 0.06, p);
    frontMat.envMapIntensity = THREE.MathUtils.lerp(0.55, 1.75, p) + flash * 1.4;
    backMat.envMapIntensity = THREE.MathUtils.lerp(0.6, 2.2, p) + flash;
    glowMat.opacity = (0.55 + 0.45 * p + flash * 0.5) * cur.opacity;
    glow.scale.setScalar(5.2 + flash * 1.2);

    const time = clock.elapsedTime;
    sparkles.forEach(({ s, phase, speed }) => {
      const tw = Math.pow(Math.max(0, Math.sin(time * speed + phase)), 8);
      const o = (tw * 0.95 + flash * 0.9) * p * (1 - Math.min(1, (1 - cur.crust) * 3)) ;
      (s.material as THREE.SpriteMaterial).opacity = Math.min(1, o);
      s.scale.setScalar(0.32 + tw * 0.4 + flash * 0.5);
    });

    canvas.style.opacity = String(cur.opacity);
    renderer.render(scene, camera);
    if (!readyCalled) {
      readyCalled = true;
      onReady?.();
    }
  };
  // Shaders compilés en parallèle (KHR_parallel_shader_compile) : pas de gel du fil principal au premier rendu.
  let disposedEarly = false;
  renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      if (!disposedEarly) renderer.setAnimationLoop(tick);
    });

  return {
    setActive(v: boolean) {
      active = v;
      if (v) clock.getDelta();
    },
    get quality() {
      return quality;
    },
    dispose() {
      disposed = true;
      disposedEarly = true;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      gemGeo.dispose();
      crust.geometry.dispose();
      [frontMat, backMat, crustMat, glowMat].forEach((m) => m.dispose());
      glowMat.map?.dispose();
      starMap.dispose();
      sparkles.forEach(({ s }) => s.material.dispose());
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}

export type RubyScene = ReturnType<typeof createRubyScene>;
