// Creature renderer (dev tool): small jointed 3D models (hound, chicken, falcon, kite) posed frame by
// frame and rendered with the props' lighting into a strip, so the 2D game can play them back as real
// 3D-rendered animation (owner, Nov 29: "below-par 2D animations — make them 3D and good").
// Usage: creaturegen.html?c=hound → window.__strips = { anim: dataURL }, window.__meta, window.__done.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const q = new URLSearchParams(location.search);
const which = q.get("c") ?? "hound";
const SIZE = Number(q.get("size") ?? 256);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(SIZE, SIZE);
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.25;
scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x2a4a20, 0.8));
const sun = new THREE.DirectionalLight(0xffe6c0, 2.7);
sun.position.set(-5, 9, 6); // top-left, in front — the game's light
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
for (const k of ["left", "bottom"] as const) sun.shadow.camera[k] = -4;
for (const k of ["right", "top"] as const) sun.shadow.camera[k] = 4;
sun.shadow.radius = 4;
sun.shadow.bias = -0.0008;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xbfd8ff, 0.55);
fill.position.set(6, 3, 4);
scene.add(fill);

const std = (color: number, rough = 0.8): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
function soft(geo0: THREE.BufferGeometry, amt = 0.04, freq = 3): THREE.BufferGeometry {
  const geo = mergeVertices(geo0.deleteAttribute("normal").deleteAttribute("uv"));
  const p = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * freq + 1.3) * Math.cos(v.y * freq * 1.3 + 0.7) * Math.sin(v.z * freq * 0.9 + 2.1);
    v.multiplyScalar(1 + n * amt);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const ball = (r: number, sx = 1, sy = 1, sz = 1, seg = 20): THREE.BufferGeometry => soft(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)).scale(sx, sy, sz), 0.03);
function joint(parent: THREE.Object3D, x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
/** A limb segment hanging down (−y) from its joint, `len` long. */
function seg(parent: THREE.Object3D, len: number, r0: number, r1: number, mat: THREE.Material): THREE.Mesh {
  const g = new THREE.CylinderGeometry(r1, r0, len, 10, 1).translate(0, -len / 2, 0);
  return mesh(g, mat, parent);
}

const root = new THREE.Group();
scene.add(root);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.3 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

interface Creature {
  anims: Record<string, number>;
  pose(anim: string, u: number): void; // u in [0,1): position in the cycle
  camera(): THREE.PerspectiveCamera;
  /** Ground shadow baked in (walkers); flyers get the game's own shadow. */
  shadow: boolean;
  /** The point the game places on its x/y: the feet for walkers, the body for flyers (default origin). */
  anchor?: [number, number, number];
}

const TAU = Math.PI * 2;
const sideCam = (dist: number, lookY: number): THREE.PerspectiveCamera => {
  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
  const elev = 0.5; // ~29°, the props' 3/4 view
  cam.position.set(0, lookY + Math.sin(elev) * dist, Math.cos(elev) * dist);
  cam.lookAt(0, lookY, 0);
  return cam;
};

// ---------------------------------------------------------------- Hound (side view, faces +x)
function hound(): Creature {
  const fur = std(0xc8843f, 0.75), dark = std(0x7e4a22, 0.8), cream = std(0xf0dcb4, 0.8), black = std(0x1e1410, 0.4), red = std(0xc0302a, 0.6), gold = new THREE.MeshStandardMaterial({ color: 0xf2c443, metalness: 0.6, roughness: 0.35 });
  root.rotation.y = -0.38;
  const body = joint(root, 0, 0.78, 0);
  mesh(ball(0.55, 1.15, 0.6, 0.58), fur, body);
  mesh(ball(0.42, 1.1, 0.35, 0.55), dark, body, -0.05, 0.2, 0); // saddle
  mesh(ball(0.36, 1, 1, 1), cream, body, 0.42, -0.08, 0); // chest
  // Legs: [x, z] hip/shoulder, two segments each.
  const legs = ([[0.42, 0.17], [0.42, -0.17], [-0.42, 0.17], [-0.42, -0.17]] as const).map(([x, z]) => {
    const hip = joint(body, x, -0.12, z);
    seg(hip, 0.34, 0.1, 0.085, z > 0 ? fur : dark);
    const knee = joint(hip, 0, -0.34, 0);
    seg(knee, 0.3, 0.075, 0.06, z > 0 ? fur : dark);
    mesh(ball(0.075, 1.4, 0.7, 1.1), cream, knee, 0.03, -0.31, 0);
    return { hip, knee, front: x > 0 };
  });
  const neck = joint(body, 0.55, 0.22, 0);
  mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.32, 12).rotateZ(-0.7).translate(0.08, 0.08, 0), fur, neck);
  const head = joint(neck, 0.18, 0.2, 0);
  mesh(ball(0.26, 1.05, 0.95, 0.9), fur, head);
  mesh(ball(0.15, 1.5, 0.85, 0.9), cream, head, 0.27, -0.06, 0); // muzzle
  mesh(ball(0.06), black, head, 0.47, -0.02, 0); // nose
  for (const z of [0.12, -0.12]) mesh(ball(0.035), black, head, 0.16, 0.07, z);
  const ears = [0.17, -0.17].map((z) => { const e = joint(head, -0.04, 0.14, z); mesh(ball(0.1, 0.7, 1.6, 0.35), dark, e, 0, -0.1, 0); return e; });
  mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20).rotateY(Math.PI / 2).rotateZ(0.5), red, neck, 0.12, 0.08, 0);
  mesh(ball(0.04), gold, neck, 0.2, -0.08, 0.12);
  const tail = joint(body, -0.62, 0.12, 0);
  const tail1 = seg(tail, 0.26, 0.06, 0.05, fur);
  const tail2j = joint(tail, 0, -0.26, 0);
  seg(tail2j, 0.24, 0.05, 0.025, fur);
  void tail1;
  return {
    anims: { run: 8, idle: 8, sit: 8 },
    shadow: true,
    camera: () => sideCam(9, 0.6),
    pose(anim, u) {
      const p = u * TAU;
      body.position.set(0, 0.78, 0);
      body.rotation.set(0, 0, 0);
      head.rotation.set(0, 0, 0);
      neck.rotation.set(0, 0, 0);
      if (anim === "run") {
        // Rotary gallop: fronts and backs half a stride apart, near/far a quarter beat apart.
        body.position.y = 0.8 + Math.abs(Math.sin(p)) * 0.08;
        body.rotation.z = Math.cos(p) * 0.09;
        for (const l of legs) {
          const ph = p + (l.front ? 0 : Math.PI) + (l.hip.position.z > 0 ? 0 : 0.5);
          l.hip.rotation.z = Math.sin(ph) * (l.front ? 0.75 : 0.85) - (l.front ? 0 : 0.1);
          l.knee.rotation.z = l.front ? -Math.max(0, Math.cos(ph)) * 1.1 : Math.max(0, -Math.cos(ph)) * 1.0;
        }
        neck.rotation.z = -Math.cos(p) * 0.1 - 0.1;
        for (const [i, e] of ears.entries()) e.rotation.z = 0.9 + Math.sin(p + i) * 0.35;
        tail.rotation.z = -2.05 + Math.sin(p * 2) * 0.12; // streaming out behind
        tail2j.rotation.z = -0.25;
      } else {
        const sit = anim === "sit";
        const breathe = Math.sin(p) * 0.012;
        body.scale.set(1, 1 + breathe, 1 + breathe);
        for (const l of legs) {
          l.hip.rotation.z = 0;
          l.knee.rotation.z = 0;
        }
        if (sit) {
          // Pivot up round the hips: the back legs fold flat under, the front legs brace straight.
          body.rotation.z = 0.5;
          body.position.set(0.12, 0.62, 0);
          for (const l of legs) {
            if (l.front) l.hip.rotation.z = -0.5;
            else { l.hip.rotation.z = 1.0; l.knee.rotation.z = -2.3; }
          }
          neck.rotation.z = -0.45;
          tail.rotation.z = -1.35 + Math.sin(p * 2) * 0.45; // sweeping the ground
        } else {
          tail.rotation.z = -2.5 + Math.sin(p * 2) * 0.45; // wag
          neck.rotation.z = Math.sin(p) * 0.04;
        }
        tail2j.rotation.z = -0.3;
        head.rotation.z = Math.sin(p + 1) * 0.05;
        for (const [i, e] of ears.entries()) e.rotation.z = Math.sin(p + i) * 0.06;
      }
    },
  };
}

// ---------------------------------------------------------------- Chicken (side view, faces +x)
function chicken(): Creature {
  const white = std(0xf6f2e8, 0.85), shade = std(0xe2dccc, 0.85), red = std(0xd8382a, 0.6), yellow = std(0xf0a830, 0.6), black = std(0x141010, 0.4);
  root.rotation.y = -0.4;
  const body = joint(root, 0, 0.5, 0);
  mesh(ball(0.36, 1.15, 0.9, 0.85), white, body);
  const tail = joint(body, -0.34, 0.12, 0);
  for (const [i, a] of [0.5, 0.85, 1.2].entries()) mesh(new THREE.ConeGeometry(0.1, 0.36, 8).rotateZ(a).translate(-0.08, 0.14, (i - 1) * 0.06), i === 1 ? white : shade, tail);
  const wings = [0.27, -0.27].map((z) => { const w = joint(body, 0.0, 0.2, z); mesh(ball(0.24, 1.15, 0.62, 0.28), shade, w, -0.06, -0.15, 0); return w; });
  const neck = joint(body, 0.3, 0.2, 0);
  mesh(ball(0.14, 0.9, 1.3, 0.9), white, neck, 0.02, 0.12, 0);
  const head = joint(neck, 0.05, 0.3, 0);
  mesh(ball(0.15), white, head);
  for (const [i, x] of [-0.06, 0.02, 0.1].entries()) mesh(ball(0.05 + (i === 1 ? 0.015 : 0)), red, head, x, 0.15, 0); // comb
  mesh(ball(0.04, 0.8, 1.4, 0.8), red, head, 0.12, -0.12, 0); // wattle
  mesh(new THREE.ConeGeometry(0.045, 0.13, 8).rotateZ(-Math.PI / 2), yellow, head, 0.2, -0.01, 0);
  for (const z of [0.1, -0.1]) mesh(ball(0.025), black, head, 0.09, 0.04, z);
  const legs = [0.09, -0.09].map((z) => {
    const hip = joint(body, 0.02, -0.26, z);
    seg(hip, 0.24, 0.025, 0.02, yellow);
    mesh(new THREE.BoxGeometry(0.14, 0.02, 0.07).translate(0.04, 0, 0), yellow, hip, 0, -0.24, 0);
    return hip;
  });
  return {
    anims: { peck: 8, walk: 8, flap: 6 },
    shadow: true,
    camera: () => sideCam(6.4, 0.58),
    pose(anim, u) {
      const p = u * TAU;
      body.position.set(0, 0.5, 0);
      body.rotation.set(0, 0, 0);
      neck.rotation.set(0, 0, 0);
      head.rotation.set(0, 0, 0);
      for (const w of wings) w.rotation.set(0, 0, 0);
      for (const l of legs) l.rotation.z = 0;
      if (anim === "peck") {
        // Two quick pecks at the ground, then a look round.
        const peck = u < 0.5 ? Math.max(0, Math.sin(u * 4 * TAU / 2)) : 0;
        body.rotation.z = -peck * 0.5;
        neck.rotation.z = -peck * 1.3;
        head.rotation.z = -peck * 0.3 + (u >= 0.5 ? Math.sin((u - 0.5) * 2 * TAU) * 0.25 : 0);
      } else if (anim === "walk") {
        for (const [i, l] of legs.entries()) l.rotation.z = Math.sin(p + i * Math.PI) * 0.55;
        body.position.y = 0.5 + Math.abs(Math.cos(p)) * 0.03;
        // The head-bob: the head holds still while the body walks under it, then darts forward.
        neck.rotation.z = Math.sin(p * 2) * 0.22 - 0.05;
        body.rotation.z = Math.sin(p) * 0.05;
      } else {
        // Flustered flap: wings beat high, body up, legs scrabbling.
        const b = Math.sin(p);
        // (A lift about x swings the near wing out toward the camera and up over the back.)
        for (const [i, w] of wings.entries()) w.rotation.x = (i ? 1 : -1) * (1.3 + b * 0.9);
        body.rotation.z = 0.25;
        body.position.y = 0.58 + Math.abs(b) * 0.05;
        for (const [i, l] of legs.entries()) l.rotation.z = Math.sin(p * 2 + i * Math.PI) * 0.8;
        neck.rotation.z = 0.2;
      }
    },
  };
}

// ---------------------------------------------------------------- Falcon (top-down, faces +x)
function falcon(): Creature {
  const slate = std(0x56708e, 0.7), slateD = std(0x34445a, 0.7), cream = std(0xf2e6cc, 0.8), yellow = std(0xf2c443, 0.5);
  ground.visible = false;
  const body = joint(root, 0, 1, 0);
  mesh(ball(0.3, 1.5, 0.55, 0.6), slate, body);
  mesh(ball(0.2, 1.3, 0.4, 0.5), cream, body, 0.08, -0.08, 0);
  const head = joint(body, 0.46, 0.06, 0);
  mesh(ball(0.17, 1.05, 0.9, 0.95), slateD, head);
  mesh(new THREE.ConeGeometry(0.055, 0.15, 8).rotateZ(-Math.PI / 2), yellow, head, 0.2, -0.02, 0);
  const tail = joint(body, -0.42, 0, 0);
  mesh(new THREE.CylinderGeometry(0.2, 0.06, 0.42, 12, 1).scale(1, 1, 0.25).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(-0.2, 0, 0), slateD, tail);
  // Wings: shaped slabs seen from above — a broad inner arm and a pointed, swept-back hand (darker
  // primaries), hinged at the shoulder and the wrist so a stroke foreshortens them like a real wing.
  const slab = (pts: [number, number][], s: number, mat: THREE.Material, parent: THREE.Object3D): void => {
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z * s)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 6 });
    g.rotateX(Math.PI / 2); // shape (x, y) → lies flat in (x, z)
    mesh(g, mat, parent);
  };
  const wing = (s: number) => {
    const sh = joint(body, 0.08, 0.05, s * 0.14);
    slab([[0.16, 0], [0.14, 0.3], [0.06, 0.58], [-0.24, 0.58], [-0.3, 0.3], [-0.22, 0]], s, slate, sh);
    const wr = joint(sh, 0, 0, s * 0.56);
    slab([[0.08, 0], [-0.02, 0.32], [-0.26, 0.66], [-0.34, 0.62], [-0.32, 0.3], [-0.26, 0]], s, slateD, wr);
    return { sh, wr };
  };
  const wl = wing(1), wr = wing(-1);
  return {
    anims: { flap: 8, glide: 4, dive: 4 },
    shadow: false,
    anchor: [0, 1, 0],
    camera: () => {
      const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
      cam.position.set(0, 9, 0.01);
      cam.up.set(0, 0, -1);
      cam.lookAt(0, 1, 0);
      return cam;
    },
    pose(anim, u) {
      const p = u * TAU;
      for (const [s, w] of [[1, wl], [-1, wr]] as const) {
        if (anim === "flap") {
          // Downstroke fast, upstroke slower; the hand trails the arm.
          const b = Math.sin(p);
          w.sh.rotation.set(s * b * 0.85, 0, 0);
          w.wr.rotation.set(s * Math.sin(p - 0.7) * 0.5, 0, 0);
        } else if (anim === "glide") {
          w.sh.rotation.set(s * (0.08 + Math.sin(p) * 0.04), 0, 0);
          w.wr.rotation.set(-s * 0.05, 0, 0);
        } else {
          // Stoop: wings swept right back along the body.
          w.sh.rotation.set(s * 0.15, s * 1.05, 0);
          w.wr.rotation.set(0, s * 0.5, 0);
        }
      }
      head.rotation.set(0, Math.sin(p) * 0.05, 0);
      tail.rotation.set(0, Math.sin(p + 1) * 0.08, 0);
    },
  };
}

// ---------------------------------------------------------------- Kite (faces the camera)
function kite(): Creature {
  ground.visible = false;
  const sailA = new THREE.MeshStandardMaterial({ color: 0xc8763a, roughness: 0.85, side: THREE.DoubleSide });
  const sailB = new THREE.MeshStandardMaterial({ color: 0xe8a85a, roughness: 0.85, side: THREE.DoubleSide });
  const wood = std(0x5a3a20, 0.8), patch = new THREE.MeshStandardMaterial({ color: 0x7a2a1a, roughness: 0.9, side: THREE.DoubleSide });
  const W = 0.62, H = 0.95, B = 0.4;
  const k = joint(root, 0, 1.4, 0);
  // Sail: four triangles of cloth, subdivided so they can billow per frame.
  const tri = (a: number[], b: number[], c: number[]): THREE.BufferGeometry => {
    const n = 6, pos: number[] = [];
    const P = (i: number, j: number): number[] => { const u = i / n, v = j / n; return [0, 1, 2].map((d) => a[d]! + (b[d]! - a[d]!) * u + (c[d]! - a[d]!) * v); };
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
      pos.push(...P(i, j), ...P(i + 1, j), ...P(i, j + 1));
      if (i + j < n - 1) pos.push(...P(i + 1, j), ...P(i + 1, j + 1), ...P(i, j + 1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  };
  const T = [0, H, 0], R = [W, 0, 0], L = [-W, 0, 0], Bo = [0, -B, 0], C = [0, 0, 0];
  const panels = [mesh(tri(C, T, L), sailA, k), mesh(tri(C, R, T), sailB, k), mesh(tri(C, L, Bo), sailB, k), mesh(tri(C, Bo, R), sailA, k)];
  const base = panels.map((m) => (m.geometry.attributes.position as THREE.BufferAttribute).array.slice());
  mesh(new THREE.PlaneGeometry(0.13, 0.11), patch, k, 0.22, 0.2, 0.012);
  mesh(new THREE.CylinderGeometry(0.018, 0.018, H + B, 6).translate(0, (H - B) / 2, 0), wood, k, 0, 0, 0.02);
  mesh(new THREE.CylinderGeometry(0.018, 0.018, W * 2, 6).rotateZ(Math.PI / 2), wood, k, 0, 0, 0.025);
  // Tail: a cord of short links off the top, with three bows.
  const links: THREE.Group[] = [];
  let parent: THREE.Object3D = joint(k, 0, H, 0);
  for (let i = 0; i < 9; i++) {
    const g = joint(parent, 0, i ? 0.13 : 0, 0);
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 4).translate(0, 0.065, 0), wood, g);
    if (i % 3 === 2) mesh(new THREE.BoxGeometry(0.12, 0.05, 0.01).rotateZ(0.4), i % 2 ? std(0xe8c040) : std(0xc83a2a), g, 0, 0.1, 0);
    links.push(g);
    parent = g;
  }
  return {
    anims: { fly: 8 },
    shadow: false,
    anchor: [0, 1.4, 0],
    camera: () => sideCam(6.2, 1.85),
    pose(_anim, u) {
      const p = u * TAU;
      k.rotation.set(-0.35, 0, Math.sin(p) * 0.06);
      // Cloth billows: push each sail vertex along z by a travelling wave, more toward the tips.
      for (const [i, m] of panels.entries()) {
        const a = m.geometry.attributes.position as THREE.BufferAttribute, b0 = base[i]!;
        for (let v = 0; v < a.count; v++) {
          const x = b0[v * 3]!, y = b0[v * 3 + 1]!;
          a.setZ(v, Math.sin(p + x * 4 + y * 3) * 0.04 * (Math.abs(x) / W + Math.abs(y) / H));
        }
        a.needsUpdate = true;
        m.geometry.computeVertexNormals();
      }
      for (const [i, g] of links.entries()) g.rotation.z = Math.sin(p - i * 0.7) * 0.22;
    },
  };
}

// ---------------------------------------------------------------- Artist-made models (CC0, art/models)
/** A rigged, keyframe-animated glTF: scaled to `height` scene units, turned to face +x (then `yaw`
 *  toward the camera), and each of our animations sampled from one of the model's own clips. */
async function rigged(file: string, height: number, yaw: number, clips: Record<string, { clip: string; frames: number; from?: number; to?: number }>, cam: () => THREE.PerspectiveCamera): Promise<Creature> {
  const gltf = await new GLTFLoader().loadAsync(`/art/models/${file}`);
  const model = gltf.scene;
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    m.receiveShadow = true;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) if ((mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) { (mat as THREE.MeshStandardMaterial).roughness = Math.max(0.55, (mat as THREE.MeshStandardMaterial).roughness); (mat as THREE.MeshStandardMaterial).metalness = 0; }
  });
  // Measure in the rest pose: the long horizontal axis is the body; face it along +x.
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const k = height / size.y;
  model.scale.setScalar(k);
  const holder = new THREE.Group();
  holder.add(model);
  // Quaternius animals look down +z: a quarter turn puts the nose on +x.
  holder.rotation.y = (size.z >= size.x ? Math.PI / 2 : 0) + yaw;
  const b2 = new THREE.Box3().setFromObject(holder);
  model.position.y -= b2.min.y / 1; // feet on the ground
  root.add(holder);
  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map(gltf.animations.map((c) => [c.name, mixer.clipAction(c)] as const));
  const anims: Record<string, number> = {};
  for (const [a, c] of Object.entries(clips)) anims[a] = c.frames;
  return {
    anims,
    shadow: true,
    camera: cam,
    pose(anim, u) {
      const c = clips[anim]!;
      const act = actions.get(c.clip)!;
      for (const x of actions.values()) x.stop();
      act.reset();
      act.play();
      const dur = act.getClip().duration;
      const t0 = (c.from ?? 0) * dur, t1 = (c.to ?? 1) * dur;
      mixer.setTime(t0 + (t1 - t0) * u);
    },
  };
}

const MAKERS: Record<string, () => Creature | Promise<Creature>> = {
  // The hound is the Quaternius Shiba Inu (artist-rigged, real gallop); "houndProc" keeps the hand-built one.
  hound: () => rigged("ShibaInu.gltf", 1.15, -0.38, { run: { clip: "Gallop", frames: 12 }, idle: { clip: "Idle", frames: 12 }, sit: { clip: "Idle_2_HeadLow", frames: 12 } }, () => sideCam(6.2, 0.55)),
  houndProc: hound,
  chicken,
  falcon,
  kite,

};
const C = await MAKERS[which]!();
const cam = C.camera();
ground.visible = C.shadow;
const strips: Record<string, string> = {};
for (const [anim, n] of Object.entries(C.anims)) {
  const strip = document.createElement("canvas");
  strip.width = SIZE * n;
  strip.height = SIZE;
  const g = strip.getContext("2d")!;
  for (let i = 0; i < n; i++) {
    C.pose(anim, i / n);
    renderer.render(scene, cam);
    g.drawImage(renderer.domElement, i * SIZE, 0);
  }
  strips[anim] = strip.toDataURL("image/png");
}
const [ax, ay, az] = C.anchor ?? [0, 0, 0];
const foot = new THREE.Vector3(ax, ay, az).project(cam);
const u0 = new THREE.Vector3(ax - 0.5, ay, az).project(cam), u1 = new THREE.Vector3(ax + 0.5, ay, az).project(cam);
const w = window as unknown as Record<string, unknown>;
w.__strips = strips;
// Foot: where the creature's ground origin lands; unit: pixels per scene unit along x at the ground.
// (Flyers: the origin is straight below the body, so the game places the sprite over its ground spot.)
w.__meta = { size: SIZE, foot: { x: ((foot.x + 1) / 2) * SIZE, y: ((1 - foot.y) / 2) * SIZE }, unit: ((u1.x - u0.x) / 2) * SIZE, anims: C.anims };
w.__done = true;
