import { MapControls, OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import gsap from "gsap";
import {
  memo,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type Ref,
} from "react";
import {
  CanvasTexture,
  MathUtils,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Seat } from "../api";
import Chairs, { DEPTH, PITCH, RISE, type Chair } from "./Chairs";

const line = (count: number, step: number) =>
  Array.from({ length: count }, (_, index) => (index - (count - 1) / 2) * step);

function paint(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
  color = true,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  if (color) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const wood = () =>
  paint(512, 128, (g) => {
    for (let i = 0; i < 512; i++) {
      const n = 80 + Math.random() * 22 + 9 * Math.cos(i * 0.2);
      g.fillStyle = `rgb(${n},${n * 0.75},${n * 0.61})`;
      g.fillRect(i, 0, 1, 128);
    }
    for (let x = 0; x < 512; x += 16) {
      g.fillStyle = "#241710";
      g.fillRect(x, 0, 4, 128);
      g.fillStyle = "#ac8062";
      g.fillRect(x + 4, 0, 1, 128);
    }
  });

const glow = () =>
  paint(
    256,
    512,
    (g) => {
      for (let j = 0; j < 256; j++) {
        const w = 6 + j * 0.42;
        const wash = g.createLinearGradient(128 - w, 0, 128 + w, 0);
        for (let k = 0; k <= 10; k++)
          wash.addColorStop(
            k / 10,
            `rgba(255,204,155,${Math.max(0, Math.sin((k * Math.PI) / 10)) ** 0.6 * (1 - j / 256) ** 1.7})`,
          );
        g.fillStyle = wash;
        g.fillRect(0, 256 + j, 256, 1);
        g.fillRect(0, 255 - j, 256, 1);
      }
    },
    false,
  );

const pool = () =>
  paint(
    128,
    128,
    (g) => {
      const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      fade.addColorStop(0, "#ffdec9aa");
      fade.addColorStop(0.5, "#ffdfc944");
      fade.addColorStop(1, "#ffdfc900");
      g.fillStyle = fade;
      g.fillRect(0, 0, 128, 128);
    },
    false,
  );

const carpet = (perRow: number, width: number) =>
  paint(2048, 256, (g) => {
    const image = g.createImageData(2048, 256);
    for (let k = 0; k < image.data.length; k += 4) {
      const a = 85 + Math.random() * 94;
      image.data.set([a, a * 0.91, a * 0.85, 255], k);
    }
    g.putImageData(image, 0, 0);
    const unit = 2048 / width;
    for (const x of line(perRow, PITCH * unit)) {
      g.save();
      g.translate(1024 + x, 135);
      g.scale(unit / 120, 1.18);
      const fade = g.createRadialGradient(0, 0, 8, 0, 0, 106);
      fade.addColorStop(0, "#120909");
      fade.addColorStop(0.56, "#180c0ad9");
      fade.addColorStop(1, "#160c0800");
      g.fillStyle = fade;
      g.fillRect(-110, -110, 220, 220);
      g.restore();
    }
  });

const symbols = { News: "×", Sold: "×", Held: "◷", Broken: "!", Chosen: "✓" };

function Marks({ chairs, rows, perRow }: { chairs: Chair[]; rows: number; perRow: number }) {
  const map = useMemo(() => {
    const cell = Math.min(128, Math.floor(4096 / Math.max(rows, perRow)));
    return paint(cell * perRow, cell * rows, (g) => {
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (const { row, number, type, look } of chairs) {
        const dark = look === "News" || look === "Held" || look === "Sold" || look === "Broken";
        g.fillStyle = dark || (look === "Free" && type === "Standard") ? "white" : "#171422";
        g.font = `bold ${cell * (look === "Free" ? 0.3 : 0.42)}px "Noto Sans Variable", sans-serif`;
        g.fillText(
          look === "Free" ? String(number) : symbols[look],
          (perRow - number + 0.5) * cell,
          (row - 0.5) * cell,
        );
      }
    });
  }, [chairs, rows, perRow]);
  const plates = useMemo(
    () =>
      mergeGeometries(
        Array.from({ length: rows }, (_, row) => {
          const plate = new PlaneGeometry(perRow * PITCH, 0.82);
          const uv = plate.attributes.uv;
          for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) + rows - 1 - row) / rows);
          return plate.rotateX(-1).translate(0, row * RISE + 0.73, 0.37 - row * DEPTH);
        }),
      ),
    [rows, perRow],
  );
  useLayoutEffect(() => () => map.dispose(), [map]);
  useLayoutEffect(() => () => plates.dispose(), [plates]);
  return (
    <mesh geometry={plates}>
      <meshBasicMaterial transparent map={map} depthWrite={false} />
    </mesh>
  );
}

function sizes(rows: number, perRow: number) {
  const width = perRow * PITCH + 3.8;
  const ceiling = Math.max(8.6, rows * RISE + 4.92);
  const screen = Math.min(width * 0.33, ceiling - 2);
  return { width, ceiling, screen, middle: 0.85 + screen / 2 };
}

function Screen({
  rows,
  perRow,
  title,
  picture,
}: {
  rows: number;
  perRow: number;
  title: string;
  picture?: string;
}) {
  const { width, ceiling, screen, middle } = sizes(rows, perRow);
  const [art, setArt] = useState<HTMLImageElement>();
  useEffect(() => {
    if (!picture) return;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => setArt(image);
    image.src = picture;
    return () => {
      image.onload = null;
    };
  }, [picture]);
  const map = useMemo(
    () =>
      paint(1920, 800, (g) => {
        g.fillStyle = art ? "black" : "#2b2b35";
        g.fillRect(0, 0, 1920, 800);
        if (art) {
          const { naturalWidth, naturalHeight } = art;
          const fit = naturalWidth > naturalHeight ? Math.max : Math.min;
          const scale = fit(1920 / naturalWidth, 800 / naturalHeight);
          const across = naturalWidth * scale;
          const down = naturalHeight * scale;
          return g.drawImage(art, (1920 - across) / 2, (800 - down) / 2, across, down);
        }
        g.fillStyle = "white";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = '600 84px "Noto Sans Variable", sans-serif';
        g.fillText(title, 960, 400, 1700);
      }),
    [art, title],
  );
  useLayoutEffect(() => () => map.dispose(), [map]);
  return (
    <>
      <group rotation={[0, Math.PI, 0]}>
        <mesh position={[0, ceiling / 2, -9.3]}>
          <planeGeometry args={[width, ceiling + 3.4]} />
          <meshStandardMaterial color="#211617" />
        </mesh>
        <mesh position={[0, middle, -9.14]}>
          <planeGeometry args={[screen * 2.4 + 0.32, screen + 0.32]} />
          <meshStandardMaterial color="#0e0a09" />
        </mesh>
        <mesh position={[0, middle, -9]}>
          <planeGeometry args={[screen * 2.4, screen]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, 0.06, 8.14]}>
        <boxGeometry args={[width - 0.2, 0.23, 2.17]} />
        <meshStandardMaterial color="#201919" />
      </mesh>
      <mesh position={[0, 0.11, 7.04]}>
        <boxGeometry args={[width - 1.4, 0.024, 0.022]} />
        <meshBasicMaterial color="#be9065" />
      </mesh>
    </>
  );
}

function Room({ rows, perRow }: { rows: number; perRow: number }) {
  const { width, ceiling } = sizes(rows, perRow);
  const half = width / 2;
  const back = 0.2 - rows * DEPTH;
  const top = rows * RISE;
  const length = 10 - back;
  const middle = (10 + back) / 2;
  const slope = Math.atan(RISE / DEPTH);
  const maps = useMemo(
    () => ({ wood: wood(), glow: glow(), pool: pool(), carpet: carpet(perRow, width) }),
    [perRow, width],
  );
  useLayoutEffect(() => () => Object.values(maps).forEach((map) => map.dispose()), [maps]);
  const along = (from: number, step: number) =>
    Array.from({ length: Math.ceil((from - back) / step) }, (_, index) => from - index * step);

  return (
    <>
      <color attach="background" args={["#0b0809"]} />
      <mesh position={[0, ceiling, middle]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color="#251b1e" />
      </mesh>
      <mesh position={[0, ceiling / 2, back]}>
        <boxGeometry args={[width, ceiling + 3.4, 0.2]} />
        <meshStandardMaterial color="#463337" />
      </mesh>
      <mesh position={[0, top - 0.28, back + 0.26]}>
        <boxGeometry args={[width, 2.4, 0.14]} />
        <meshStandardMaterial color="#6c4c3b" />
      </mesh>
      {line(Math.round(width / 4.25), 4).map((x) => (
        <mesh key={x} position={[x, top + 2.5, back + 0.13]}>
          <planeGeometry args={[4.8, 5]} />
          <meshBasicMaterial map={maps.pool} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ))}
      <mesh position={[0, -0.21, 5.4]}>
        <boxGeometry args={[width, 0.33, 9.2]} />
        <meshStandardMaterial color="#21191a" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <group position={[side * (half - 0.05), 0, 0]} rotation={[0, (-side * Math.PI) / 2, 0]}>
            <mesh position={[side * middle, ceiling / 2, 0]}>
              <boxGeometry args={[length, ceiling + 3.4, 0.1]} />
              <meshStandardMaterial color="#554340" roughness={0.96} />
            </mesh>
            {along(8, 4).map((z) => (
              <mesh
                key={z}
                position={[side * z, 0.9 - (z * RISE) / DEPTH, 0.105]}
                rotation={[0, 0, -side * slope]}
              >
                <boxGeometry args={[4.17, 2.65, 0.05]} />
                <meshStandardMaterial map={maps.wood} />
              </mesh>
            ))}
            {along(9, 2).map((z) => (
              <mesh key={z} position={[side * z, ceiling / 2, 0.07]}>
                <boxGeometry args={[0.055, ceiling + 3.4, 0.09]} />
                <meshStandardMaterial color="#221511" />
              </mesh>
            ))}
            {along(7, 4).map((z) => (
              <group key={z} position={[side * z, 4.2 - z * 0.23, 0.18]}>
                <mesh>
                  <boxGeometry args={[0.32, 0.68, 0.25]} />
                  <meshStandardMaterial color="#1a1414" />
                </mesh>
                <mesh>
                  <planeGeometry args={[3.8, 7.6]} />
                  <meshBasicMaterial
                    map={maps.glow}
                    transparent
                    opacity={0.79}
                    depthWrite={false}
                  />
                </mesh>
                {[-0.33, 0.33].map((y) => (
                  <mesh key={y} position={[0, y, 0.12]}>
                    <boxGeometry args={[0.28, 0.05, 0.08]} />
                    <meshBasicMaterial color="#ffdfa1" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
          <mesh
            position={[
              side * (half - 0.27),
              ((rows - 1) * RISE) / 2 + 1.04,
              (-(rows - 1) * DEPTH) / 2,
            ]}
            rotation={[slope, 0, 0]}
          >
            <boxGeometry args={[0.075, 0.075, ((rows - 1) * DEPTH) / Math.cos(slope) + 2]} />
            <meshStandardMaterial color="#bd9376" metalness={0.4} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: rows }, (_, row) => (
        <group key={row} position={[0, row * RISE, -row * DEPTH]}>
          <mesh position={[0, -0.26, 0]}>
            <boxGeometry args={[width, 0.52, DEPTH]} />
            <meshStandardMaterial color="#271e1c" />
          </mesh>
          <mesh receiveShadow position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[width, DEPTH]} />
            <meshStandardMaterial map={maps.carpet} roughness={0.93} color="#91817b" />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * (half - 0.95), 0, 0]}>
              <mesh position={[0, 0.005, 0.77]}>
                <boxGeometry args={[1.52, 0.02, 0.05]} />
                <meshBasicMaterial color="#ffe7bc" />
              </mesh>
              <mesh position={[0, -0.11, 1.22]}>
                <boxGeometry args={[1.65, 0.22, 0.81]} />
                <meshStandardMaterial color="#4f4441" />
              </mesh>
              <mesh position={[0, 0.002, 1.61]}>
                <boxGeometry args={[1.63, 0.025, 0.032]} />
                <meshBasicMaterial color="#e8b887" />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  );
}

function Lights({ rows, perRow, lite }: { rows: number; perRow: number; lite: boolean }) {
  const reach = Math.max(perRow * PITCH, rows * DEPTH) / 2 + 7;
  return (
    <>
      <hemisphereLight args={["#fff3e7", "#62443c", 0.72]} />
      <directionalLight
        castShadow={!lite}
        position={[-6, 14, 3]}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-far={40 + reach}
        shadow-normalBias={0.008}
        shadow-bias={-0.00022}
        shadow-radius={5}
        color="#fff4ed"
        intensity={2.38}
      />
      <directionalLight position={[1, 7, -8]} color="#ffdccb" intensity={1.21} />
      {[-0.235, 0.235].map((x) => (
        <pointLight
          key={x}
          position={[x * (perRow * PITCH + 3.8), 4, 7.5]}
          intensity={51}
          color="#fff2dd"
        />
      ))}
    </>
  );
}

export type HallView = { zoom: (scale: number) => void; reset: () => void };

const View = memo(function View({
  rows,
  perRow,
  ref,
}: {
  rows: number;
  perRow: number;
  ref: Ref<HallView>;
}) {
  const controls = useRef<ComponentRef<typeof MapControls>>(null);
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);

  const home = useMemo(() => {
    const phone = width < 1024;
    const short = height <= 500;
    const top = short ? 88 : phone ? 136 : width < 1160 ? 156 : 108;
    const bottom = short ? 84 : phone ? 180 : 108;
    const tilt = width < height ? 0.95 : 0.8;
    const focal = height / 2 / Math.tan(MathUtils.degToRad(25));
    const forward = new Vector3(0, -Math.sin(tilt), -Math.cos(tilt));
    const up = new Vector3(0, Math.cos(tilt), -Math.sin(tilt));
    const target = new Vector3(0, ((rows - 1) * RISE) / 2 + 0.5, (-(rows - 1) * DEPTH) / 2);
    const side = (perRow * PITCH) / 2 + 0.2;
    const corners = [0, rows - 1].flatMap((row) => [
      new Vector3(side, row * RISE, 0.6 - row * DEPTH),
      new Vector3(side, row * RISE + 1.5, -0.6 - row * DEPTH),
    ]);
    let distance = 4;
    let lift = 0;
    for (; distance < 300; distance *= 1.02) {
      const position = target.clone().addScaledVector(forward, -distance);
      const points = corners.map((corner) => {
        const ray = corner.clone().sub(position);
        const scale = focal / Math.max(ray.dot(forward), 0.1);
        return { x: ray.x * scale, y: ray.dot(up) * scale };
      });
      const ys = points.map(({ y }) => y);
      const high = Math.max(...ys);
      const low = Math.min(...ys);
      lift = (bottom - top) / 2 - (high + low) / 2;
      if (
        high - low <= Math.max(height - top - bottom, 120) &&
        points.every(({ x }) => x <= width / 2 - 12)
      )
        break;
    }
    return { target, distance, lift, position: target.clone().addScaledVector(forward, -distance) };
  }, [rows, perRow, width, height]);

  function move(position: Vector3, target: Vector3) {
    const orbit = controls.current!;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.4;
    const { x, y, z } = target;
    gsap.to(orbit.target, { x, y, z, duration, overwrite: true });
    gsap.to(camera.position, {
      x: position.x,
      y: position.y,
      z: position.z,
      duration,
      overwrite: true,
      onUpdate: invalidate,
    });
  }

  function settle(scale = 1) {
    const { target } = controls.current!;
    const arm = camera.position.clone().sub(target);
    arm.setLength(MathUtils.clamp(arm.length() * scale, 4, home.distance));
    const free = 1 - arm.length() / home.distance;
    if (free < 0.02) return move(home.position, home.target);
    const side = (free * perRow * PITCH) / 2;
    const deep = (free * (rows - 1) * DEPTH) / 2;
    const spot = new Vector3(
      MathUtils.clamp(target.x, -side, side),
      home.target.y,
      MathUtils.clamp(target.z, home.target.z - deep, home.target.z + deep),
    );
    move(spot.clone().add(arm), spot);
  }

  useLayoutEffect(() => {
    const orbit = controls.current!;
    gsap.killTweensOf([orbit.target, camera.position]);
    camera.position.copy(home.position);
    orbit.target.copy(home.target);
    camera.fov = 50;
    gl.toneMappingExposure = 1;
    camera.setViewOffset(width, height, 0, home.lift, width, height);
    orbit.update();
    invalidate();
  }, [home, camera, gl, width, height, invalidate]);

  useImperativeHandle(ref, () => ({
    zoom: settle,
    reset: () => move(home.position, home.target),
  }));

  return (
    <MapControls
      ref={controls}
      minDistance={4}
      maxDistance={home.distance}
      minPolarAngle={0.4}
      maxPolarAngle={1.15}
      minAzimuthAngle={-0.7}
      maxAzimuthAngle={0.7}
      zoomToCursor
      enableDamping={false}
      onStart={() => gsap.killTweensOf([controls.current!.target, camera.position])}
      onEnd={() => settle()}
      onChange={() => {
        const { target } = controls.current!;
        const side = (perRow * PITCH) / 2;
        const fixed = new Vector3(
          MathUtils.clamp(target.x, -side, side),
          home.target.y,
          MathUtils.clamp(target.z, -(rows - 1) * DEPTH, 0.5),
        );
        camera.position.add(fixed).sub(target);
        target.copy(fixed);
      }}
    />
  );
});

const Eye = memo(function Eye({
  rows,
  perRow,
  row,
  number,
}: {
  rows: number;
  perRow: number;
  row: number;
  number: number;
}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);
  const [seated, setSeated] = useState(false);

  const { eye, ahead, yaw, pitch, fov } = useMemo(() => {
    const { screen, middle } = sizes(rows, perRow);
    const eye = new Vector3(
      ((perRow + 1) / 2 - number) * PITCH,
      (row - 1) * RISE + 1.51,
      0.03 - (row - 1) * DEPTH,
    );
    const away = 9 - eye.z;
    const line = new Vector3(0, middle - 0.25, 9).sub(eye);
    const fit = 2 * MathUtils.radToDeg(Math.atan((screen * 1.35 * height) / (away * width)));
    return {
      eye,
      ahead: eye.clone().add(line.clone().setLength(0.1)),
      yaw: Math.PI + Math.atan2(line.x, line.z),
      pitch: Math.atan2(line.y, Math.hypot(line.x, line.z)),
      fov: MathUtils.clamp(Math.max(fit, 56 + eye.z * 2.4), 44, 116),
    };
  }, [rows, perRow, row, number, width, height]);

  useLayoutEffect(() => {
    camera.rotation.reorder("YXZ");
    const from = {
      position: camera.position.clone(),
      yaw:
        yaw + MathUtils.euclideanModulo(camera.rotation.y - yaw + Math.PI, 2 * Math.PI) - Math.PI,
      pitch: camera.rotation.x,
      fov: camera.fov,
      lift: camera.view?.offsetY ?? 0,
      light: gl.toneMappingExposure,
    };
    const flight = { done: 0 };
    const tween = gsap.to(flight, {
      done: 1,
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1.6,
      ease: "power2.inOut",
      onUpdate() {
        const { done } = flight;
        camera.position.lerpVectors(from.position, eye, done);
        camera.rotation.set(
          MathUtils.lerp(from.pitch, pitch, done),
          MathUtils.lerp(from.yaw, yaw, done),
          0,
        );
        camera.fov = MathUtils.lerp(from.fov, fov, done);
        gl.toneMappingExposure = MathUtils.lerp(from.light, 0.2, done);
        camera.setViewOffset(width, height, 0, from.lift * (1 - done), width, height);
        invalidate();
      },
      onComplete: () => setSeated(true),
    });
    return () => {
      tween.kill();
      setSeated(false);
    };
  }, [camera, gl, eye, yaw, pitch, fov, width, height, invalidate]);

  if (!seated) return null;
  return (
    <OrbitControls
      target={ahead}
      enablePan={false}
      enableZoom={false}
      rotateSpeed={-0.5}
      minPolarAngle={0.5}
      maxPolarAngle={2.4}
    />
  );
});

type Props = {
  title: string;
  picture?: string;
  seat?: Seat;
  chairs: Chair[];
  rows: number;
  perRow: number;
  focus?: number;
  lite: boolean;
  view: Ref<HallView>;
  select: (chair: Chair) => void;
  hover: (chair?: Chair) => void;
  fallback: () => void;
};

export default function Hall({
  title,
  picture,
  seat,
  chairs,
  rows,
  perRow,
  focus,
  lite,
  view,
  select,
  hover,
  fallback,
}: Props) {
  return (
    <Canvas
      frameloop="demand"
      shadows={lite ? false : "percentage"}
      camera={{ position: [0, 16, 8], fov: 50, near: 0.1, far: 400 }}
      dpr={lite ? [1, 1.5] : [1, 1.75]}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
        gl.domElement.addEventListener(
          "webglcontextlost",
          () => gl.domElement.isConnected && fallback(),
        );
      }}
    >
      <Lights rows={rows} perRow={perRow} lite={lite} />
      <Room rows={rows} perRow={perRow} />
      <Chairs chairs={chairs} perRow={perRow} focus={focus} select={select} hover={hover} />
      <Screen rows={rows} perRow={perRow} title={title} picture={picture} />
      <group visible={!seat}>
        <Marks chairs={chairs} rows={rows} perRow={perRow} />
      </group>
      {seat ? (
        <Eye rows={rows} perRow={perRow} row={seat.row} number={seat.number} />
      ) : (
        <View ref={view} rows={rows} perRow={perRow} />
      )}
    </Canvas>
  );
}
