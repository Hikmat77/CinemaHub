import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshReflectorMaterial, useTexture } from "@react-three/drei";
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Group,
  HalfFloatType,
  LatheGeometry,
  Material,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import gsap from "gsap";

const films = ["interstellar", "inception", "titanic", "gladiator", "coco", "la-la-land", "matrix"];
const HEADER = 72;
const NIGHT = "#070504",
  WARM = "#ffd2a0";
const STEP = 4,
  LAST = -STEP * films.length - 7,
  HALF = 3.1,
  HIGH = 3.9,
  DOOR = 1.66,
  TALL = 3.2,
  WIDE = 6.16,
  LOW = (WIDE * 568) / 1487;
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
function paint(w: number, h: number, draw: Draw, color = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new CanvasTexture(c);
  if (color) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
function relief(w: number, h: number, power: number, height: (x: number, y: number) => number) {
  const z = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) z[y * w + x] = height(x / w, y / h);
  return paint(
    w,
    h,
    (g) => {
      const d = g.createImageData(w, h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const dx = (z[y * w + ((x + 1) % w)] - z[y * w + ((x + w - 1) % w)]) * power,
            dy = (z[((y + 1) % h) * w + x] - z[((y + h - 1) % h) * w + x]) * power,
            n = 127 / Math.hypot(dx, dy, 1);
          d.data.set([128 - dx * n, 128 + dy * n, 128 + n, 255], (y * w + x) * 4);
        }
      g.putImageData(d, 0, 0);
    },
    false,
  );
}
const SLATS = 8;
function materials() {
  const wood = paint(1024, 1024, (g, w, h) => {
    for (let i = 0; i < SLATS; i++) {
      const x = (i * w) / SLATS,
        l = 15 + Math.random() * 6;
      g.fillStyle = `hsl(${20 + Math.random() * 5} 42% ${l}%)`;
      g.fillRect(x, 0, w / SLATS, h);
      for (let k = 0; k < 70; k++) {
        g.strokeStyle = `hsl(20 45% ${l + (Math.random() - 0.6) * 12}% / .35)`;
        g.lineWidth = 0.5 + Math.random() * 2;
        const a = x + Math.random() * (w / SLATS),
          b = Math.random() * 8 - 4;
        g.beginPath();
        g.moveTo(a, 0);
        g.bezierCurveTo(a + b, h * 0.3, a - b, h * 0.7, a, h);
        g.stroke();
      }
      const q = g.createLinearGradient(x, 0, x + w / SLATS, 0);
      q.addColorStop(0, "#000");
      q.addColorStop(0.2, "#000e");
      q.addColorStop(0.26, "#0000");
      q.addColorStop(0.95, "#0000");
      q.addColorStop(1, "#000c");
      g.fillStyle = q;
      g.fillRect(x, 0, w / SLATS, h);
    }
  });
  const slats = relief(512, 4, 5, (x) => {
    const p = (x * SLATS) % 1;
    return MathUtils.smoothstep(p, 0.18, 0.32) * (1 - MathUtils.smoothstep(p, 0.88, 1)) * 0.5;
  });
  const quilt = relief(512, 512, 34, (x, y) => {
    const a = Math.abs(Math.sin(Math.PI * (x + y))),
      b = Math.abs(Math.sin(Math.PI * (x - y))),
      button = Math.exp(-(a * a + b * b) * 26);
    return Math.pow(a * b, 0.42) * 0.55 + button * 0.34 + Math.random() * 0.006;
  });
  const seams = paint(256, 256, (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const a = Math.abs(Math.sin(Math.PI * (x / w + y / h))),
          b = Math.abs(Math.sin(Math.PI * (x / w - y / h))),
          v = 70 + 185 * Math.min(1, Math.pow(a * b, 0.35) * 1.25);
        d.data.set([v, v, v, 255], (y * w + x) * 4);
      }
    g.putImageData(d, 0, 0);
  });
  const pile = paint(512, 512, (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 150 + Math.random() * 105;
      d.data.set([v, v, v, 255], i);
    }
    g.putImageData(d, 0, 0);
  });
  const lit = (
    w: number,
    h: number,
    wide: number,
    high: number,
    light: (x: number, y: number) => number,
  ) =>
    paint(w, h, (g) => {
      const d = g.createImageData(w, h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const v =
            Math.min(1, light((x / w) * wide, (1 - y / h) * high)) + (Math.random() - 0.5) * 0.008;
          d.data.set([255 * v ** 0.8, 214 * v ** 0.92, 165 * v, 255], (y * w + x) * 4);
        }
      g.putImageData(d, 0, 0);
    });
  const beam = (x: number, d: number, reach: number) =>
    d <= 0
      ? 0
      : (MathUtils.smoothstep(d, 0, 0.22) *
          Math.exp(-((x / (0.13 + 0.36 * d)) ** 2)) *
          Math.exp(-d / reach)) /
        (1 + 0.35 * d);
  const bay = lit(256, 250, STEP, HIGH, (x, y) => {
    let v = 0.05 + 0.1 * Math.exp(-(HIGH - y) / 0.5);
    for (const c of [-1, 1, 3, 5]) v += 0.95 * beam(x - c, HIGH - 0.2 - y, 2.6);
    return v;
  });
  const front = lit(1024, 332, 16, 5.2, (x, y) => {
    let v = 0.05;
    for (const a of [-1, 1]) {
      const c = 8 + a * 2.65;
      v += 1.1 * beam(x - c, 2.24 - y, 1.5) + 1.1 * beam(x - c, y - 2.56, 1.5);
      v += 0.05 * Math.exp(-((x - c) ** 2 + (y - 2.4) ** 2) / 0.5);
      for (const k of [4.6, 6.6]) v += 0.6 * beam(x - 8 - a * k, 5.3 - y, 3);
    }
    return v + 0.35 * beam(x - 8, 5.5 - y, 3);
  });
  const glow = paint(256, 256, (g) => {
    const q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (let i = 0; i <= 10; i++)
      q.addColorStop(i / 10, `rgba(255,255,255,${(1 - i / 10) ** 2.2})`);
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });
  const inside = paint(256, 256, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, "#1a0d06");
    q.addColorStop(0.5, "#8a4a20");
    q.addColorStop(0.62, "#5a2412");
    q.addColorStop(1, "#2a0a08");
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
    g.filter = "blur(5px)";
    for (let i = 0; i < 16; i++) {
      g.globalAlpha = 0.25 + Math.random() * 0.5;
      g.fillStyle = ["#ffd9a0", "#ffb765", "#ff8a4a", "#9fc4ff"][i % 4];
      g.beginPath();
      g.arc(Math.random() * 256, 60 + Math.random() * 110, 7 + Math.random() * 15, 0, 7);
      g.fill();
    }
    g.filter = "none";
    g.globalAlpha = 1;
    const v = g.createRadialGradient(128, 128, 70, 128, 128, 130);
    v.addColorStop(0, "#0000");
    v.addColorStop(1, "#000c");
    g.fillStyle = v;
    g.fillRect(0, 0, 256, 256);
  });
  wood.repeat.set(1 / 0.8, 1 / 3.2);
  slats.repeat.set(1 / 0.8, 1);
  quilt.repeat.set(1 / 0.29, 1 / 0.37);
  seams.repeat.copy(quilt.repeat);
  pile.repeat.set(2.2, 2.2);
  bay.repeat.set(1 / STEP, 1 / HIGH);
  front.repeat.set(1 / 16, 1 / 5.2);
  front.offset.set(0.5, 0);
  const wall = { map: wood, normalMap: slats, roughness: 0.5, metalness: 0 };
  return {
    front: new MeshStandardMaterial({
      ...wall,
      lightMap: front,
      lightMapIntensity: 11,
    }),
    side: new MeshStandardMaterial({
      ...wall,
      lightMap: bay,
      lightMapIntensity: 11,
    }),
    dark: new MeshStandardMaterial({ color: "#0c0a09", roughness: 0.8 }),
    black: new MeshStandardMaterial({
      color: "#121113",
      roughness: 0.3,
      metalness: 0.6,
      envMapIntensity: 1.8,
    }),
    leather: new MeshPhysicalMaterial({
      color: "#560a0e",
      map: seams,
      normalMap: quilt,
      normalScale: new Vector2(0.9, 0.9),
      roughness: 0.46,
      envMapIntensity: 1.6,
      clearcoat: 0.35,
      clearcoatRoughness: 0.4,
    }),
    brass: new MeshStandardMaterial({
      color: "#c8a878",
      roughness: 0.27,
      metalness: 1,
      envMapIntensity: 2.6,
    }),
    velvet: new MeshPhysicalMaterial({
      color: "#6b0a10",
      roughness: 0.9,
      sheen: 1,
      sheenColor: new Color("#ff5a50"),
      sheenRoughness: 0.4,
    }),
    carpet: new MeshStandardMaterial({
      color: "#7a1216",
      map: pile,
      roughness: 1,
    }),
    lamp: new MeshBasicMaterial({ color: new Color(WARM).multiplyScalar(2.2) }),
    strip: new MeshBasicMaterial({
      color: new Color(WARM).multiplyScalar(1.3),
    }),
    window: new MeshPhysicalMaterial({
      color: "#000",
      emissive: "#fff",
      emissiveMap: inside,
      emissiveIntensity: 0.8,
      roughness: 0.04,
      clearcoat: 1,
      envMapIntensity: 3,
    }),
    pool: new MeshBasicMaterial({
      color: "#ffbe85",
      map: glow,
      transparent: true,
      opacity: 0.13,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  };
}
function build(lite: boolean) {
  const m = materials(),
    root = new Group(),
    leaves: Group[] = [];
  const add = (
    parent: Group,
    geo: BufferGeometry,
    mat: Material,
    x = 0,
    y = 0,
    z = 0,
    shade = true,
  ) => {
    const o = new Mesh(geo, mat);
    o.position.set(x, y, z);
    o.castShadow = shade;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const sheet = (w: number, h: number, x0: number, y0: number) => {
    const g = new PlaneGeometry(w, h),
      uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, x0 + uv.getX(i) * w, y0 + uv.getY(i) * h);
    return g;
  };
  const wing = 8 - DOOR - 0.12;
  add(root, sheet(wing, 5.2, -8, 0), m.front, -8 + wing / 2, 2.6, 0, false);
  add(root, sheet(wing, 5.2, DOOR + 0.12, 0), m.front, 8 - wing / 2, 2.6, 0, false);
  add(
    root,
    sheet(2 * DOOR + 0.24, 5.2 - TALL - 0.12, -DOOR - 0.12, TALL + 0.12),
    m.front,
    0,
    (5.2 + TALL + 0.12) / 2,
    0,
    false,
  );
  for (const a of [-1, 1]) {
    add(root, new BoxGeometry(wing, 0.16, 0.05), m.black, a * (8 - wing / 2), 0.08, 0.02);
    add(
      root,
      new BoxGeometry(0.12, TALL + 0.12, 0.42),
      m.brass,
      a * (DOOR + 0.06),
      (TALL + 0.12) / 2,
      -0.08,
    );
    add(root, new CylinderGeometry(0.075, 0.075, 0.36, 28), m.brass, a * 2.65, 2.4, 0.14);
    for (const u of [-1, 1])
      add(
        root,
        new CylinderGeometry(0.06, 0.06, 0.01, 24),
        m.lamp,
        a * 2.65,
        2.4 + u * 0.182,
        0.14,
        false,
      );
    const post = [
      [0, 0],
      [0.17, 0],
      [0.17, 0.02],
      [0.05, 0.05],
      [0.026, 0.09],
      [0.026, 0.88],
      [0.045, 0.9],
      [0.045, 0.95],
      [0.02, 0.97],
      [0.042, 1.0],
      [0.05, 1.04],
      [0.036, 1.08],
      [0, 1.095],
    ].map(([x, y]) => new Vector2(x, y));
    const lathe = new LatheGeometry(post, 32);
    for (const z of [0.9, 2.9]) add(root, lathe, m.brass, a * 2.15, 0, z);
    const rope = new CatmullRomCurve3(
      [0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map(
        (t) => new Vector3(a * 2.15, 0.92 - 0.36 * 4 * t * (1 - t), 0.9 + t * 2),
      ),
    );
    add(root, new TubeGeometry(rope, 48, 0.026, 12), m.velvet);
  }
  add(root, new BoxGeometry(2 * DOOR + 0.24, 0.12, 0.42), m.brass, 0, TALL + 0.06, -0.08);
  for (const a of [-1, 1]) {
    const leaf = new Group(),
      w = DOOR - 0.008,
      mid = -a * (w / 2);
    leaf.position.set(a * DOOR, 0, 0);
    add(leaf, new BoxGeometry(w, TALL - 0.01, 0.06), m.black, mid, TALL / 2, 0);
    for (const f of [1, -1]) {
      const face = new Group();
      face.position.set(mid, 0, 0);
      if (f < 0) face.rotation.y = Math.PI;
      leaf.add(face);
      add(face, sheet(w - 0.2, TALL - 0.56, 0, 0), m.leather, 0, TALL / 2 + 0.12, 0.034, false);
      for (const s of [-1, 1]) {
        add(
          face,
          new BoxGeometry(0.018, TALL - 0.54, 0.016),
          m.brass,
          s * (w / 2 - 0.095),
          TALL / 2 + 0.12,
          0.036,
        );
        add(
          face,
          new BoxGeometry(w - 0.17, 0.018, 0.016),
          m.brass,
          0,
          TALL / 2 + 0.12 + s * (TALL / 2 - 0.275),
          0.036,
        );
      }
      add(face, new BoxGeometry(w - 0.1, 0.24, 0.012), m.brass, 0, 0.17, 0.034);
      add(face, new CircleGeometry(0.235, 48), m.window, 0, 2.28, 0.05, false);
      add(face, new TorusGeometry(0.25, 0.032, 20, 72), m.brass, 0, 2.28, 0.05);
      const grip = f * a * -(w / 2 - 0.17);
      add(face, new CylinderGeometry(0.019, 0.019, 1.15, 24), m.brass, grip, 1.32, 0.125);
      for (const y of [0.88, 1.76])
        add(
          face,
          new CylinderGeometry(0.014, 0.022, 0.1, 18).rotateX(Math.PI / 2),
          m.brass,
          grip,
          y,
          0.08,
        );
    }
    root.add(leaf);
    leaves.push(leaf);
  }
  const long = -LAST,
    mid = -long / 2 - 0.12;
  for (const a of [-1, 1]) {
    add(root, sheet(long, HIGH, 0, 0), m.side, a * HALF, HIGH / 2, mid, false).rotation.y =
      (-a * Math.PI) / 2;
    add(root, new BoxGeometry(0.05, 0.16, long), m.black, a * (HALF - 0.02), 0.08, mid, false);
    add(
      root,
      new BoxGeometry(0.03, 0.03, long),
      m.strip,
      a * (HALF - 0.32),
      HIGH - 0.13,
      mid,
      false,
    );
    add(root, new BoxGeometry(0.3, 0.1, long), m.dark, a * (HALF - 0.15), HIGH - 0.16, mid, false);
    add(
      root,
      sheet(HALF - DOOR, HIGH, 0, 0),
      m.dark,
      a * ((HALF + DOOR) / 2 + 0.06),
      HIGH / 2,
      -0.3,
      false,
    ).rotation.y = Math.PI;
  }
  add(root, new PlaneGeometry(HALF * 2, long), m.dark, 0, HIGH, mid, false).rotation.x =
    Math.PI / 2;
  add(root, new PlaneGeometry(16, 9), m.dark, 0, 5.2, 4.5, false).rotation.x = Math.PI / 2;
  add(root, sheet(2.3, long + 9, 0, 0), m.carpet, 0, 0.012, (9 - long) / 2, false).rotation.x =
    -Math.PI / 2;
  for (const a of [-1, 1])
    add(
      root,
      new BoxGeometry(0.035, 0.006, long + 9),
      m.brass,
      a * 1.17,
      0.012,
      (9 - long) / 2,
      false,
    );
  for (let z = -1.6; z > LAST + 2; z -= STEP / 2) {
    add(root, new CylinderGeometry(0.07, 0.07, 0.01, 24), m.lamp, 0, HIGH - 0.006, z, false);
    add(
      root,
      new TorusGeometry(0.08, 0.012, 10, 32).rotateX(Math.PI / 2),
      m.brass,
      0,
      HIGH - 0.01,
      z,
      false,
    );
    add(root, new PlaneGeometry(2.6, 2.6), m.pool, 0, 0.02, z, false).rotation.x = -Math.PI / 2;
  }
  if (lite) root.traverse((o) => (o.castShadow = false));
  const dispose = () => {
    root.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    for (const x of [...Object.values(m)])
      for (const v of [...Object.values(x), x])
        if (v instanceof Texture || v instanceof Material) v.dispose();
  };
  return { root, leaves, dispose };
}
type Move = {
  x: number;
  y: number;
  z: number;
  tx: number;
  doors: number;
  sy: number;
};
type Moving = React.RefObject<Move>;
function House({ lite, move }: { lite: boolean; move: Moving }) {
  const { gl, scene } = useThree();
  const house = useMemo(() => build(lite), [lite]);
  useEffect(() => () => house.dispose(), [house]);
  useEffect(() => {
    const maker = new PMREMGenerator(gl),
      room = maker.fromScene(new RoomEnvironment(), 0.03);
    scene.environment = room.texture;
    scene.environmentIntensity = 0.22;
    return () => {
      scene.environment = null;
      room.dispose();
      maker.dispose();
    };
  }, [gl, scene]);
  useFrame(() => {
    const o = move.current.doors * 1.62;
    house.leaves[0].rotation.y = o;
    house.leaves[1].rotation.y = -o;
  });
  return <primitive object={house.root} />;
}
function Totem({ n, narrow, lite }: { n: number; narrow: boolean; lite: boolean }) {
  const slide = useRef<Group>(null!);
  const map = useTexture(`/films/${films[n]}.jpg`);
  const side = n % 2 ? 1 : -1,
    x = side * (narrow ? 1.32 : 2.02),
    turn = -side * (narrow ? 0.34 : 0.6),
    z = -STEP * (n + 1);
  useFrame(({ camera }) => {
    slide.current.position.x = narrow
      ? side * MathUtils.clamp((3.4 - (camera.position.z - z)) / 2, 0, 1) * 1.6
      : 0;
  });
  return (
    <group ref={slide}>
      <group position={[x, 0, z]} rotation-y={turn}>
        <mesh position={[0, 1.42, 0]}>
          <boxGeometry args={[1.62, 2.72, 0.12]} />
          <meshStandardMaterial color="#0b0b0c" roughness={0.25} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.03, 0.05]}>
          <boxGeometry args={[1.8, 0.06, 0.6]} />
          <meshStandardMaterial color="#121213" roughness={0.35} metalness={0.8} />
        </mesh>
        <mesh position={[0, 1.5, 0.063]}>
          <planeGeometry args={[1.52, 2.33]} />
          <meshBasicMaterial map={map} map-anisotropy={8} color={new Color().setScalar(0.96)} />
        </mesh>
        {(!lite || n % 3 === 0) && (
          <pointLight position={[0, 1.5, 0.9]} color="#ffe6d0" intensity={2.6} distance={4.5} />
        )}
      </group>
    </group>
  );
}
function Finale() {
  const map = useTexture("/films/interstellar-wide.jpg");
  return (
    <group position={[0, 0, LAST]}>
      <mesh position={[0, HIGH / 2, 0]}>
        <planeGeometry args={[HALF * 2, HIGH]} />
        <meshBasicMaterial color="#020202" />
      </mesh>
      <mesh position={[0, 1.95, 0.03]}>
        <planeGeometry args={[WIDE, LOW]} />
        <meshBasicMaterial map={map} />
      </mesh>
      <pointLight position={[0, 1.9, 1.6]} color="#ffb98a" intensity={9} distance={8} />
    </group>
  );
}
function Rig({
  track,
  move,
  still,
  narrow,
}: {
  track: React.RefObject<HTMLElement | null>;
  move: Moving;
  still: boolean;
  narrow: boolean;
}) {
  const smooth = useRef(-1);
  const aspect = useThree(({ size }) => size.width / size.height);
  const line = useMemo(() => {
    const o = move.current;
    Object.assign(o, {
      x: 0,
      y: 1.7,
      z: narrow ? 8.6 : 7,
      tx: 0,
      doors: 0,
      sy: narrow ? 0.13 : 0.06,
    });
    const tl = gsap.timeline({ paused: true });
    tl.to(o, {
      z: narrow ? 4.4 : 3.6,
      sy: 0,
      duration: 1.3,
      ease: "power1.inOut",
    });
    tl.to(o, { doors: 1, duration: 1.3, ease: "power2.inOut" }, 0.7);
    tl.to(o, { z: 0.2, duration: 1, ease: "none" }, 1.5);
    films.forEach((_, n) => {
      tl.to(o, {
        z: -STEP * (n + 1) + (narrow ? 3.5 : 2.9),
        x: (n % 2 ? -1 : 1) * (narrow ? 0.3 : 0.5),
        tx: (n % 2 ? 1 : -1) * 0.35,
        duration: 1,
        ease: "none",
      });
    });
    const view = 2 * Math.tan(MathUtils.degToRad((narrow ? 56 : 46) / 2));
    const near = 0.94 * Math.min(LOW / view, WIDE / (view * aspect));
    const x = Math.min(narrow ? 1.15 : 0.6, (WIDE - near * view * aspect) / 2 - 0.1);
    tl.to(o, { z: LAST + near, x, tx: x, y: 1.95, duration: 1.8, ease: "power1.out" });
    tl.to({}, { duration: 0.6 });
    return tl;
  }, [move, narrow, aspect]);
  useEffect(() => () => void line.kill(), [line]);
  useFrame(({ camera, pointer, size }, dt) => {
    const el = track.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const p = MathUtils.clamp((HEADER - box.top) / Math.max(1, box.height - size.height), 0, 1);
    smooth.current =
      still || smooth.current < 0 ? p : MathUtils.damp(smooth.current, p, 5, Math.min(dt, 0.1));
    line.progress(smooth.current);
    const o = move.current,
      m = still ? 0 : 1;
    camera.position.set(o.x + pointer.x * 0.12 * m, o.y + pointer.y * 0.05 * m, o.z);
    camera.lookAt(o.tx, o.y, o.z - 7);
    const cam = camera as PerspectiveCamera;
    cam.fov = narrow ? 56 : 46;
    cam.setViewOffset(size.width, size.height, 0, o.sy * size.height, size.width, size.height);
  }, -1);
  return null;
}
function Spot({ a, lite }: { a: number; lite: boolean }) {
  const aim = useMemo(() => new Group(), []);
  return (
    <>
      <primitive object={aim} position={[a * 0.7, 1.3, 0]} />
      <spotLight
        target={aim}
        position={[a * 1.5, 5, 4.3]}
        color="#ffdcb8"
        intensity={88}
        angle={0.52}
        penumbra={0.9}
        decay={2}
        distance={12}
        castShadow={!lite}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-radius={5}
      />
    </>
  );
}
function Bloom() {
  const { gl, scene, camera, size } = useThree();
  const fx = useMemo(() => {
    const c = new EffectComposer(
      gl,
      new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 }),
    );
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new Vector2(256, 256), 0.22, 0.6, 1));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera]);
  useEffect(() => {
    fx.setPixelRatio(gl.getPixelRatio());
    fx.setSize(size.width, size.height);
  }, [fx, gl, size]);
  useEffect(
    () => () => {
      fx.passes.forEach((p) => p.dispose());
      fx.dispose();
    },
    [fx],
  );
  useFrame((_, dt) => fx.render(dt), 1);
  return null;
}
export default function Entrance({
  track,
  lite,
  fallback,
}: {
  track: React.RefObject<HTMLElement | null>;
  lite: boolean;
  fallback: () => void;
}) {
  const [seen, see] = useState(true),
    [narrow, fit] = useState(innerWidth < innerHeight);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    const size = () => fit(innerWidth < innerHeight);
    const eye = new IntersectionObserver(([e]) => see(e.isIntersecting));
    eye.observe(track.current!);
    addEventListener("resize", size);
    return () => {
      eye.disconnect();
      removeEventListener("resize", size);
    };
  }, [track]);
  const move = useRef<Move>({ x: 0, y: 1.7, z: 7, tx: 0, doors: 0, sy: 0 });
  return (
    <div className="size-full" aria-hidden="true">
      <Canvas
        frameloop={!seen ? "never" : "always"}
        dpr={lite ? 1 : [1, 1.5]}
        shadows={!lite}
        camera={{ fov: 46, near: 0.05, far: 60, position: [0, 1.7, 7] }}
        gl={{ antialias: lite, toneMapping: NeutralToneMapping }}
        onCreated={({ gl }) =>
          gl.domElement.addEventListener(
            "webglcontextlost",
            () => gl.domElement.isConnected && fallback(),
          )
        }
      >
        <color attach="background" args={[NIGHT]} />
        <fog attach="fog" args={[NIGHT, 12, 40]} />
        <ambientLight color="#ffe4cc" intensity={0.16} />
        {[-1, 1].map((a) => (
          <Spot key={a} a={a} lite={lite} />
        ))}
        <Rig track={track} move={move} still={still} narrow={narrow} />
        <House lite={lite} move={move} />
        {films.map((film, n) => (
          <Totem key={film} n={n} narrow={narrow} lite={lite} />
        ))}
        <Finale />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, -12]} receiveShadow>
          <planeGeometry args={[18, 46]} />
          {lite ? (
            <meshStandardMaterial color="#17110d" roughness={0.3} metalness={0.4} />
          ) : (
            <MeshReflectorMaterial
              resolution={512}
              blur={[180, 50]}
              mixBlur={1}
              mixStrength={6}
              mirror={0.6}
              roughness={0.5}
              metalness={0.3}
              color="#2a211b"
            />
          )}
        </mesh>
        {!lite && <Bloom />}
      </Canvas>
    </div>
  );
}
