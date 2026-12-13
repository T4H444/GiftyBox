/* ============================================================================
   HERO 3D — le modèle Hello Kitty (public/models/hello-kitty.glb).
   - tourne lentement + flotte doucement
   - s'éloigne, monte et s'efface quand on descend la page (lerp dans rAF)
   - pause quand la scène n'est pas visible
   - objet statique si prefers-reduced-motion
   - SVG statique si WebGL n'est pas dispo
   - si le fichier .glb ne charge pas, un mug dessiné en géométrie prend le relais

   Pour changer de modèle : remplace public/models/hello-kitty.glb (même nom),
   ou change MODEL_URL plus bas. La taille et le cadrage sont calculés tout seuls.
   ========================================================================== */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { heroFallbackSVG } from './art.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export function initHero3D({ canvas, stage, fallback, hero }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    if (!renderer.getContext()) throw new Error('no-webgl');
  } catch (error) {
    showFallback();
    return { ok: false, dispose() {} };
  }

  function showFallback() {
    canvas.style.display = 'none';
    if (fallback) {
      fallback.innerHTML = heroFallbackSVG();
      fallback.hidden = false;
    }
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 2.6, 6.2);

  /* --------------------------------------------------------- lumière */
  scene.add(new THREE.HemisphereLight(0xfff4fa, 0xffb6d3, 1.1));

  const key = new THREE.DirectionalLight(0xfff4f8, 2.0);
  key.position.set(3.4, 5.4, 4.6);
  scene.add(key);

  const rimLight = new THREE.DirectionalLight(0x9fd8ff, 1.4);
  rimLight.position.set(-4.2, 1.8, -2.6);
  scene.add(rimLight);

  const kiss = new THREE.PointLight(0xff6fae, 18, 12, 2);
  kiss.position.set(-1.8, 1.4, 3.2);
  scene.add(kiss);

  // lumière douce d'appoint : les couleurs restent lisibles, sans ombres dures
  const ambient = new THREE.AmbientLight(0xffeef7, 0.75);
  scene.add(ambient);

  const fill = new THREE.DirectionalLight(0xffd9ec, 1.1);
  fill.position.set(-3.2, 2.2, 4.2);
  scene.add(fill);

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    pmrem.dispose();
  } catch {
    /* sans environnement, les lumières suffisent */
  }

  /* --------------------------------------------------------- matériaux */
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xff67aa,
    roughness: 0.19,
    metalness: 0.02,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffc0dc),
  });

  const innerMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9558f,
    roughness: 0.3,
    metalness: 0,
    clearcoat: 0.7,
    side: THREE.BackSide,
  });

  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9256f,
    roughness: 0.08,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.4,
  });

  const heartMat = new THREE.MeshPhysicalMaterial({
    color: 0xff5fa8,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });

  const blueMat = new THREE.MeshPhysicalMaterial({
    color: 0x9fd6ff,
    roughness: 0.25,
    clearcoat: 0.9,
    clearcoatRoughness: 0.2,
  });

  const yellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xffdf7a,
    roughness: 0.3,
    clearcoat: 0.6,
  });

  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0xa9edcd,
    roughness: 0.32,
    clearcoat: 0.6,
  });

  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff7fb,
    roughness: 0.18,
    clearcoat: 1,
  });

  const inkMat = new THREE.MeshStandardMaterial({
    color: 0x321e3b,
    roughness: 0.35,
  });

  const root = new THREE.Group();
  scene.add(root);

  // Groupe qui tourne et flotte : il contient le mug, puis le modèle Hello Kitty.
  const spinner = new THREE.Group();
  root.add(spinner);

  /* --------------------------------------------------------- le mug (secours) */
  const mug = new THREE.Group();
  spinner.add(mug);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.595, 1.04, 64, 1, true), shellMat);
  mug.add(body);

  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.598, 0.598, 0.04, 64), shellMat);
  bottom.position.y = -0.52;
  mug.add(bottom);

  const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(0.628, 0.042, 18, 64), shellMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.52;
  mug.add(rimMesh);

  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.588, 0.55, 0.94, 48, 1, true), innerMat);
  inner.position.y = 0.04;
  mug.add(inner);

  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.575, 48), liquidMat);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.455;
  mug.add(liquid);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.082, 18, 48), shellMat);
  handle.position.set(0.7, 0.0, 0);
  handle.rotation.z = -0.05;
  mug.add(handle);

  // petit pied de tasse : on comprend tout de suite que c'est un mug
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.625, 0.61, 0.055, 64), shellMat);
  foot.position.y = -0.535;
  mug.add(foot);

  // petit visage mignon sur le devant
  const eyeGeo = new THREE.SphereGeometry(0.034, 16, 16);
  const eyeL = new THREE.Mesh(eyeGeo, inkMat);
  eyeL.position.set(-0.15, 0.14, 0.585);
  eyeL.scale.z = 0.55;
  mug.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.15;
  mug.add(eyeR);

  const blushGeo = new THREE.SphereGeometry(0.05, 16, 16);
  const blushL = new THREE.Mesh(blushGeo, heartMat);
  blushL.position.set(-0.3, 0.02, 0.545);
  blushL.scale.set(1, 0.62, 0.4);
  mug.add(blushL);
  const blushR = blushL.clone();
  blushR.position.x = 0.3;
  mug.add(blushR);

  // petit cœur en relief sur la tasse
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.34);
  heartShape.bezierCurveTo(0, -0.16, -0.5, 0.02, -0.5, 0.24);
  heartShape.bezierCurveTo(-0.5, 0.48, -0.18, 0.52, 0, 0.3);
  heartShape.bezierCurveTo(0.18, 0.52, 0.5, 0.48, 0.5, 0.24);
  heartShape.bezierCurveTo(0.5, 0.02, 0, -0.16, 0, -0.34);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.03,
    bevelSegments: 3,
    curveSegments: 16,
  });
  heartGeo.center();

  const decal = new THREE.Mesh(heartGeo, whiteMat);
  decal.scale.setScalar(0.4);
  decal.position.set(0, -0.18, 0.545);
  mug.add(decal);

  mug.rotation.y = -0.2;

  /* --------------------------------------------------------- éléments flottants */
  const floaters = [];
  const addFloater = (mesh, pos, opts = {}) => {
    mesh.position.copy(pos);
    root.add(mesh);
    floaters.push({
      mesh,
      base: pos.clone(),
      phase: opts.phase ?? Math.random() * Math.PI * 2,
      amp: opts.amp ?? 0.07,
      speed: opts.speed ?? 1.1,
      spin: opts.spin ?? 0.4,
      baseRot: mesh.rotation.clone(),
    });
  };

  // cœur flottant
  const heart = new THREE.Mesh(heartGeo, heartMat);
  heart.scale.setScalar(0.42);
  addFloater(heart, new THREE.Vector3(1.4, 0.72, 0.2), {
    amp: 0.11,
    speed: 1.35,
    spin: 0.7,
  });

  // anneau bleu
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 12, 28), blueMat);
  ring.rotation.x = 0.5;
  addFloater(ring, new THREE.Vector3(-1.4, 0.56, 0.2), { amp: 0.09, speed: 1.0, spin: 0.9 });

  // sphère jaune
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 22, 18), yellowMat);
  addFloater(ball, new THREE.Vector3(1.22, -0.52, 0.55), { amp: 0.08, speed: 1.25, spin: 0.3 });

  // petit caillou menthe
  const pebble = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), mintMat);
  addFloater(pebble, new THREE.Vector3(-1.12, -0.54, 0.5), { amp: 0.07, speed: 0.9, spin: 1.4 });

  // étincelles
  const sparkShape = new THREE.Shape();
  const outer = 0.16;
  const innerR = 0.042;
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? outer : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) sparkShape.moveTo(x, y);
    else sparkShape.lineTo(x, y);
  }
  sparkShape.closePath();
  const sparkGeo = new THREE.ExtrudeGeometry(sparkShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.01,
    bevelSegments: 2,
  });
  const sparkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
    emissive: 0xffe6f2,
    emissiveIntensity: 0.5,
  });

  const sparkA = new THREE.Mesh(sparkGeo, sparkMat);
  addFloater(sparkA, new THREE.Vector3(-1.55, 1.02, -0.1), { amp: 0.1, speed: 1.6, spin: 0.8 });
  const sparkB = new THREE.Mesh(sparkGeo, sparkMat);
  sparkB.scale.setScalar(0.62);
  addFloater(sparkB, new THREE.Vector3(1.68, -0.18, 0.1), { amp: 0.08, speed: 1.2, spin: -0.9 });

  /* --------------------------------------------------------- ombre de contact */
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const ctx = shadowCanvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(168, 40, 96, 0.42)');
  grad.addColorStop(0.42, 'rgba(168, 40, 96, 0.2)');
  grad.addColorStop(1, 'rgba(168, 40, 96, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  shadowTex.colorSpace = THREE.SRGBColorSpace;

  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 2.9),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = -0.56;
  root.add(contact);

  let baseY = -0.02;
  root.position.y = baseY;

  /* --------------------------------------------------------- modèle Hello Kitty */
  const MODEL_URL = `${import.meta.env.BASE_URL}models/hello-kitty.glb`;
  const MODEL_HEIGHT = 2.15; // hauteur visée dans la scène, en unités
  const CUTE_WHITE = 0xfff7fb;
  const CUTE_PINK = 0xff7fbd;
  const CUTE_CREAM = 0xffe9a8;

  let modelRadius = 1.5;
  let usesModel = false;

  const isGreyish = (color) => {
    if (!color) return true;
    const max = Math.max(color.r, color.g, color.b);
    const min = Math.min(color.r, color.g, color.b);
    return max - min < 0.05;
  };

  function fixTexture(texture) {
    if (!texture) return;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
  }

  /* Un matériau gris sans texture ni couleurs de sommets serait terne :
     on lui donne une couleur mignonne (corps blanc, détails roses). */
  function cuteMaterial(mesh, material) {
    const mat = material || new THREE.MeshStandardMaterial();
    const hasVertexColors = Boolean(mesh.geometry?.getAttribute('color'));
    if (hasVertexColors || mat.map) {
      if (mat.color) mat.color.set(0xffffff);
      return mat;
    }
    if (!isGreyish(mat.color)) return mat;

    const name = `${mesh.name} ${mat.name || ''}`;
    const accent = /bow|ribbon|noeud|nœud|pink|rose|accent|heart|cœur|coeur|eye|nose|mouth|tongue/i.test(
      name
    );
    const yellow = /shoe|foot|feet|yellow|star/i.test(name);
    mat.color = new THREE.Color(accent ? CUTE_PINK : yellow ? CUTE_CREAM : CUTE_WHITE);
    if ('metalness' in mat) mat.metalness = 0;
    if ('roughness' in mat) mat.roughness = 0.55;
    mat.needsUpdate = true;
    return mat;
  }

  function fixModelMaterials(model) {
    model.traverse((child) => {
      if (!child.isMesh) return;
      const list = Array.isArray(child.material) ? child.material : [child.material];
      const fixed = list.map((mat) => {
        const out = cuteMaterial(child, mat || null);
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'].forEach(
          (key) => fixTexture(out[key])
        );
        out.needsUpdate = true;
        return out;
      });
      child.material = Array.isArray(child.material) ? fixed : fixed[0];
      // un maillage animé peut avoir des bornes fausses : on le garde toujours visible
      child.frustumCulled = false;
    });
  }

  /* Centre le modèle, le met à l'échelle et règle la caméra pour qu'il
     remplisse le hero, quelle que soit la taille de l'écran. */
  function installModel(gltf) {
    const model = gltf.scene;
    fixModelMaterials(model);

    model.updateMatrixWorld(true);
    const rawSize = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
    model.scale.multiplyScalar(MODEL_HEIGHT / maxDim);
    model.updateMatrixWorld(true);

    const scaled = new THREE.Box3().setFromObject(model);
    model.position.sub(scaled.getCenter(new THREE.Vector3()));
    model.updateMatrixWorld(true);

    const fitted = new THREE.Box3().setFromObject(model);
    const size = fitted.getSize(new THREE.Vector3());
    modelRadius = fitted.getBoundingSphere(new THREE.Sphere()).radius;

    contact.position.y = fitted.min.y - 0.005;
    contact.scale.setScalar(Math.max(size.x, size.z, 0.8) * 2.1 / 2.9);

    baseY = 0;
    root.position.y = baseY;
    usesModel = true;

    spinner.remove(mug);
    spinner.add(model);

    resize();
    renderer.render(scene, camera);
  }

  new GLTFLoader().load(
    MODEL_URL,
    (gltf) => installModel(gltf),
    undefined,
    () => {
      // Chargement impossible : le mug en géométrie reste affiché, le hero n'est jamais vide.
    }
  );

  /* --------------------------------------------------------- taille / scroll */
  let targetP = 0;
  let smoothP = 0;
  let raf = 0;
  let visible = true;
  let clock = 0;
  let lastTime = 0;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (usesModel) {
      // Distance calculée à partir de la taille réelle du modèle et du champ
      // de vision : le cadrage reste bon sur ordinateur comme sur mobile.
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      const dist = (modelRadius / Math.sin(Math.min(vFov, hFov) / 2)) * 1.06;
      camera.position.set(0, dist * 0.18, dist);
      camera.lookAt(0, -0.04, 0);
    } else {
      const dist = clamp(6.05 / camera.aspect, 5.9, 7.8);
      camera.position.set(0, dist * 0.4, dist);
      camera.lookAt(0, -0.06, 0);
    }
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  function updateScroll() {
    const heroHeight = hero ? hero.offsetHeight : window.innerHeight;
    targetP = clamp(window.scrollY / Math.max(320, heroHeight * 0.82), 0, 1);
  }

  function fade(p) {
    const out = smoothstep(0.02, 0.82, p);
    canvas.style.opacity = String(1 - out);
    const y = baseY + out * 2.1;
    const scale = 1 - out * 0.42;
    root.position.y = y;
    root.scale.setScalar(scale);
    root.rotation.x = -0.02 + out * 0.42;
    stage.classList.toggle('is-faded', p > 0.9);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!reduceMotion) clock += dt;
    smoothP += (targetP - smoothP) * Math.min(1, dt * 6.5);

    if (!reduceMotion) {
      spinner.rotation.y -= dt * 0.4;
      const bob = Math.sin(clock * 1.15) * 0.055;
      spinner.position.y = bob;
      floaters.forEach((f) => {
        f.mesh.position.y = f.base.y + Math.sin(clock * f.speed + f.phase) * f.amp;
        f.mesh.position.x = f.base.x + Math.cos(clock * f.speed * 0.7 + f.phase) * f.amp * 0.5;
        f.mesh.rotation.y = f.baseRot.y + clock * f.spin;
        f.mesh.rotation.z = f.baseRot.z + Math.sin(clock * f.speed * 0.8 + f.phase) * 0.22;
      });
    }

    fade(smoothP);
    renderer.render(scene, camera);
  }

  function start() {
    if (raf || reduceMotion) return;
    lastTime = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  /* --------------------------------------------------------- observateurs */
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !document.hidden) {
        start();
      } else {
        // hors écran : on aligne le fondu et on garde une image cohérente
        smoothP = targetP;
        fade(smoothP);
        renderer.render(scene, camera);
        stop();
      }
    },
    { rootMargin: '140px 0px' }
  );
  io.observe(stage);

  const onVisibility = () => {
    if (document.hidden) stop();
    else if (visible) start();
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (reduceMotion) renderer.render(scene, camera);
  });
  ro.observe(stage);

  const onScroll = () => updateScroll();
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMotionChange = () => window.location.reload();

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', resize);
  media.addEventListener?.('change', onMotionChange);

  resize();
  updateScroll();
  smoothP = targetP;
  fade(smoothP);
  renderer.render(scene, camera);
  if (!reduceMotion) start();
  else canvas.style.opacity = '1';

  return {
    ok: true,
    dispose() {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      media.removeEventListener?.('change', onMotionChange);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      shadowTex.dispose();
      renderer.dispose();
    },
  };
}
