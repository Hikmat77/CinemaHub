import {
  BufferGeometry,
  EquirectangularReflectionMapping,
  SRGBColorSpace,
  Shape,
  Vector3,
  CatmullRomCurve3,
  TubeGeometry,
  Float32BufferAttribute,
  TorusGeometry,
  CylinderGeometry,
  RepeatWrapping,
  MeshStandardMaterial,
  InstancedMesh,
  Matrix4,
  Color,
  CanvasTexture,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { Seat } from "../api";

export type Chair = Seat & { look: Seat["state"] | "Chosen" | "News" };
export const PITCH = 1.1;
export const RISE = 0.46;
export const DEPTH = 1.65;
const palette = {
  Chosen: "#ffb03d",
  News: "#ff2410",
  Held: "#38323a",
  Sold: "#38323a",
  Broken: "#2e2726",
};

function pad(width: number, height: number, vip: boolean, seat = false) {
  const g = new BufferGeometry(),
    xyz: number[] = [],
    uv: number[] = [],
    rgb: number[] = [],
    indices: number[] = [];
  const xs = 32,
    ys = seat ? 22 : 40;
  for (let j = 0; j <= ys; j++)
    for (let i = 0; i <= xs; i++) {
      const u = (i / xs) * 2 - 1,
        v = j / ys,
        edge = Math.abs(u),
        t = v * 2 - 1;
      const fall = (x: number) => Math.exp(-x * x);
      const crown = Math.sqrt(Math.max(0, 1 - u ** 8)) * Math.sqrt(Math.max(0, 1 - t ** 8));
      const sag = 0.064 * (u * u - 0.4);
      const foldA = fall((v - 0.317 - sag) / 0.037),
        foldB = fall((v - 0.68 - sag * 0.76) / 0.034);
      const joint = seat ? 0 : foldA + foldB;
      const gathered =
        (Math.sin(13 * u + 11 * v + 4 * Math.sin(4 * u)) + 0.54 * Math.sin(37 * u - 8 * v)) *
        (seat ? fall((v - 0.11) / 0.122) : fall((v - 0.34) / 0.082) + fall((v - 0.68) / 0.09));
      const sideFold = Math.sin(41 * v + u * 8) * fall((edge - 0.83) / 0.115);
      const welt = fall((edge - 0.89) / 0.025);
      const side = fall((edge - 0.77) / 0.17);
      const wings = side * (seat ? 0.043 : 0.049);
      const hollow = fall(u * 1.85) * fall(t * 1.8);
      const lift = seat
        ? 0.112 - 0.063 * hollow
        : 0.082 +
          0.049 * fall((v - 0.85) / 0.17) +
          0.036 * fall((v - 0.18) / 0.17) +
          0.027 * fall((v - 0.51) / 0.12);
      const depth =
        0.022 +
        (seat ? 0 : 0.043 * edge ** 3) +
        crown *
          (lift +
            wings -
            0.062 * joint +
            (seat ? 0.01 : 0.005) * gathered +
            0.006 * sideFold -
            0.013 * welt);
      const half = width * 0.5 * (1 - 0.071 * Math.abs(t) ** 10 - (seat ? 0 : 0.055 * (1 - v)));
      xyz.push(u * half, (v - 0.5) * height - 0.013 * edge ** 3 * t, depth);
      uv.push(i / xs, v);
      const ao =
        (0.47 + 0.53 * crown) *
        (1 - 0.52 * joint - 0.23 * welt) *
        (seat ? 0.41 + 0.59 * (1 - v * v) : 0.71 + 0.29 * v);
      rgb.push(ao, ao, ao);
      if (i < xs && j < ys) {
        const a = j * (xs + 1) + i,
          b = a + xs + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  const rim: number[] = [];
  for (let i = 0; i < xs; i++) rim.push(i);
  for (let j = 0; j < ys; j++) rim.push(j * (xs + 1) + xs);
  for (let i = xs; i > 0; i--) rim.push(ys * (xs + 1) + i);
  for (let j = ys; j > 0; j--) rim.push(j * (xs + 1));
  let prev = rim;
  for (const step of [0.35, 0.72, 1]) {
    const ring = rim.map((i) => {
      const dx = xyz[i * 3],
        dy = xyz[i * 3 + 1],
        dz = xyz[i * 3 + 2];
      const bulge = 1 + Math.sin(step * Math.PI) * 0.017 - step * step * 0.059;
      const id = xyz.length / 3;
      xyz.push(dx * bulge, dy * bulge, dz * (1 - step) - step * 0.064);
      uv.push(uv[i * 2], uv[i * 2 + 1] + step * 0.085);
      const tone = 0.59 - step * 0.31;
      rgb.push(tone, tone, tone);
      return id;
    });
    for (let j = 0; j < rim.length; j++) {
      const k = (j + 1) % rim.length;
      indices.push(prev[j], ring[j], prev[k], prev[k], ring[j], ring[k]);
    }
    prev = ring;
  }
  g.setAttribute("position", new Float32BufferAttribute(xyz, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new Float32BufferAttribute(rgb, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function piping(w: number, h: number, r: number) {
  const path = new Shape();
  path.moveTo(-w / 2 + r, -h / 2);
  path.lineTo(w / 2 - r, -h / 2);
  path.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false);
  path.lineTo(w / 2, h / 2 - r);
  path.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false);
  path.lineTo(-w / 2 + r, h / 2);
  path.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(-w / 2, -h / 2 + r);
  path.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5, false);
  const pts = path.getPoints(4);
  return new TubeGeometry(
    new CatmullRomCurve3(
      pts.slice(0, -1).map((p) => new Vector3(p.x, p.y, 0)),
      true,
    ),
    56,
    0.0055,
    5,
    true,
  );
}
function model(vip: boolean, left = false) {
  const skins: BufferGeometry[] = [],
    base: BufferGeometry[] = [],
    trim: BufferGeometry[] = [];
  function add(
    list: BufferGeometry[],
    geo: BufferGeometry,
    x: number,
    y: number,
    z: number,
    tilt = 0,
    color = "#ffffff",
  ) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.hasAttribute("color")) {
      const c = new Color(color),
        rgb = [];
      for (let i = 0; i < g.attributes.position.count; i++) rgb.push(c.r, c.g, c.b);
      g.setAttribute("color", new Float32BufferAttribute(rgb, 3));
    }
    list.push(g.rotateX(tilt).translate(x, y, z));
  }
  const box = (w: number, h: number, d: number, r = 0.028) =>
    new RoundedBoxGeometry(w, h, d, r > 0.068 ? 2 : 1, r);
  const width = vip ? 0.864 : 0.835,
    back = vip ? 1.01 : 0.924;
  const tilt = vip ? -0.277 : -0.235;
  const y0 = 0.475 + back * 0.5;
  add(base, box(0.75, 0.372, 0.92, 0.05), 0, 0.2, 0.03, 0, "#1d1313");
  add(skins, box(width, back + 0.04, 0.18, 0.086), 0, y0, -0.355, tilt, "#b9a1a0");
  add(skins, pad(width, back, vip), 0, y0, -0.275, tilt);
  add(skins, piping(width - 0.026, back + 0.01, 0.084), 0, y0, -0.348, tilt, "#ffd9c8");
  add(skins, piping(width - 0.096, back - 0.074, 0.079), 0, y0 - 0.014, -0.444, tilt, "#cbaca3");
  add(skins, box(0.792, 0.181, 0.847, 0.086), 0, 0.39, 0.146, 0.018, "#d5c4c1");
  add(skins, pad(0.789, 0.842, vip, true), 0, 0.464, 0.153, -Math.PI / 2 + 0.018);
  add(skins, piping(0.785, 0.822, 0.081), 0, 0.424, 0.15, -Math.PI / 2 + 0.018, "#ffd6c1");
  add(skins, box(0.76, 0.283, 0.143, 0.066), 0, 0.218, 0.497, 0.045, "#c3aaa5");
  if (vip) {
    add(skins, box(0.69, 0.205, 0.135, 0.065), 0, 1.38, -0.27, -0.225);
    add(trim, box(0.19, 0.014, 0.02), 0, 1.48, -0.46, 0, "#d1b282");
  }
  for (const side of [-1, 1]) {
    const a = side * 0.465;
    add(base, box(0.166, 0.635, 1.035, 0.041), a, 0.336, 0.06, 0, "#251b1a");
    add(base, box(0.166, 0.068, 1.04, 0.025), a, 0.664, 0.062, 0, "#382421");
    if (side > 0) {
      add(skins, box(0.305, 0.122, 0.677, 0.052), 0.55, 0.748, -0.08, -0.04, "#ead5cc");
      add(skins, piping(0.295, 0.656, 0.054), 0.55, 0.744, -0.08, -Math.PI / 2 - 0.04, "#ffd3bf");
    }
    add(trim, new TorusGeometry(0.059, 0.008, 5, 20), a, 0.7, 0.408, Math.PI / 2, "#ecd4b3");
    add(base, new CylinderGeometry(0.055, 0.055, 0.006, 20), a, 0.698, 0.408, 0, "#090707");
    add(trim, box(0.006, 0.008, 0.759), side * 0.38, 0.65, 0.06, 0, "#b38b64");
  }
  if (left) {
    add(skins, box(0.158, 0.122, 0.677, 0.049), -0.47, 0.748, -0.08, -0.04, "#ead5cc");
  }
  return [skins, base, trim].map((set) => mergeGeometries(set));
}
function studio() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#180d0e";
  g.fillRect(0, 0, 512, 256);
  g.shadowColor = "#ffb881";
  g.shadowBlur = 14;
  g.fillStyle = "#fff3dd";
  g.fillRect(335, 88, 98, 38);
  for (const x of [6, 64, 174, 276, 458]) g.fillRect(x, 41, 46, 11);
  for (const x of [34, 191, 233, 293, 466]) g.fillRect(x, 88, 6, 32);
  const t = new CanvasTexture(canvas);
  t.mapping = EquirectangularReflectionMapping;
  t.colorSpace = SRGBColorSpace;
  return t;
}
function grain() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!,
    im = ctx.createImageData(256, 256);
  for (let k = 0; k < im.data.length; k += 4) {
    const v = 160 + Math.random() * 90;
    im.data.set([v, v, v, 255], k);
  }
  ctx.putImageData(im, 0, 0);
  const t = new CanvasTexture(c);
  t.repeat.set(2, 2);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
type Hands = { select: (chair: Chair) => void; hover: (chair?: Chair) => void };

function Batch({
  chairs,
  perRow,
  geo,
  mat,
  skin,
  select,
  hover,
}: Hands & {
  chairs: Chair[];
  perRow: number;
  geo: BufferGeometry;
  mat: MeshStandardMaterial;
  skin: boolean;
}) {
  const ref = useRef<InstancedMesh>(null!);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    const mesh = ref.current;
    chairs.forEach(({ row, number, type, look }, n) => {
      mesh.setMatrixAt(
        n,
        new Matrix4().setPosition(
          ((perRow + 1) / 2 - number) * PITCH,
          (row - 1) * RISE,
          (1 - row) * DEPTH,
        ),
      );
      const color = look === "Free" ? (type === "Vip" ? "#b9b9c4" : "#7d2433") : palette[look];
      mesh.setColorAt(
        n,
        new Color(skin ? color : "#ffffff").multiplyScalar(
          skin ? 0.94 + 0.07 * Math.sin((row * perRow + number) * 13.84) : 1,
        ),
      );
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    invalidate();
  }, [chairs, perRow, skin, invalidate]);
  return (
    <instancedMesh
      ref={ref}
      receiveShadow
      castShadow={skin}
      args={[geo, mat, chairs.length]}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (event.pointerType !== "touch") hover(chairs[event.instanceId!]);
      }}
      onPointerOut={() => hover()}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta < 6) select(chairs[event.instanceId!]);
      }}
    />
  );
}

export default function Chairs({
  chairs,
  perRow,
  focus,
  select,
  hover,
}: Hands & { chairs: Chair[]; perRow: number; focus?: number }) {
  const data = useMemo(() => {
    const texture = grain(),
      reflection = studio();
    const mats = [
      new MeshStandardMaterial({
        vertexColors: true,
        envMap: reflection,
        envMapIntensity: 0.94,
        roughness: 0.49,
        roughnessMap: texture,
        bumpMap: texture,
        bumpScale: 0.008,
      }),
      new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }),
      new MeshStandardMaterial({
        vertexColors: true,
        envMap: reflection,
        envMapIntensity: 2.1,
        metalness: 0.74,
        roughness: 0.27,
      }),
    ];
    const row = { value: -1 },
      strength = { value: 0 };
    mats[0].onBeforeCompile = (shader) => {
      shader.uniforms.row = row;
      shader.uniforms.strength = strength;
      shader.vertexShader =
        "varying vec3 roomPoint;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n roomPoint=(instanceMatrix*vec4(position,1.)).xyz;",
        );
      shader.fragmentShader =
        "varying vec3 roomPoint; uniform float row,strength;\n" + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
vec3 R = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
float overhead = smoothstep(.57,.95,R.y);
float edgeLight = smoothstep(.83,.995,abs(R.x)) * smoothstep(-.2,.5,R.y);
float fresnel = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.), 3.);
outgoingLight+=vec3(1.,.82,.7)*(.029+fresnel*.18)*(overhead+edgeLight)*clamp(length(reflectedLight.directDiffuse)*7.+.16,0.,1.);
float pool = .5+.5*cos(roomPoint.x*1.47+.55*sin(roomPoint.z*2.));
float rowLight = 1.-smoothstep(.46,.83,abs(roomPoint.z+1.65*row));
float contact = smoothstep(.05,.85,roomPoint.y-.46*floor(-roomPoint.z/1.65+.5));
outgoingLight *= 1.12*(.72+.37*pool)*(.51+.49*contact);
outgoingLight += rowLight * strength * vec3(1.,.70,.5) * (.015+.1*vColor.r);
#include <opaque_fragment>
`,
      );
    };
    const models = [false, true].flatMap((vip) =>
      [false, true].map((last) => ({ vip, last, geos: model(vip, last) })),
    );
    return { mats, models, texture, reflection, row, strength };
  }, []);
  const groups = useMemo(
    () =>
      data.models.map(({ vip, last, geos }) => ({
        geos,
        chairs: chairs.filter(
          ({ type, number }) => (type === "Vip") === vip && (number === perRow) === last,
        ),
      })),
    [data, chairs, perRow],
  );
  useFrame(({ invalidate }, dt) => {
    if (focus) data.row.value = focus - 1;
    const left = (focus ? 1 : 0) - data.strength.value;
    data.strength.value += left * (1 - Math.exp(-dt * 7));
    if (Math.abs(left) > 0.01) invalidate();
  });
  useLayoutEffect(
    () => () => {
      data.texture.dispose();
      data.reflection.dispose();
      data.models.forEach((g) => g.geos.forEach((x) => x.dispose()));
      data.mats.forEach((m) => m.dispose());
    },
    [data],
  );
  return groups.map(
    (group, j) =>
      group.chairs.length > 0 &&
      group.geos.map((geo, k) => (
        <Batch
          key={j * 3 + k}
          chairs={group.chairs}
          perRow={perRow}
          geo={geo}
          mat={data.mats[k]}
          skin={!k}
          select={select}
          hover={hover}
        />
      )),
  );
}
