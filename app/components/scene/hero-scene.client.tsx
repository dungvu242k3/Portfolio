import { useEffect, useLayoutEffect, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei/core/RoundedBox.js';
import {
  Color, Object3D, PCFShadowMap, SRGBColorSpace, TextureLoader,
  type Group, type InstancedMesh, type OrthographicCamera,
} from 'three';

const SCREEN_IMAGE = '/images/twilight-lake-mobile-screen.webp';
const colors = {
  navy: '#16212e',
  graphite: '#36485a',
  blue: '#6e9ec0',
  mat: '#192637',
  desk: '#364c5e',
  edge: '#202d3a',
  white: '#dce8f1',
  leaves: '#379976',
};

type Point = [number, number, number];
type BoxProps = { size: Point; at?: Point; color: string; radius?: number; metalness?: number };

function Box({ size, at, color, radius = 0.045, metalness = 0 }: BoxProps) {
  return (
    <RoundedBox args={size} position={at} radius={radius} smoothness={2} castShadow receiveShadow>
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.65} />
    </RoundedBox>
  );
}

function Keyboard() {
  const keys = useRef<InstancedMesh>(null);
  const rows = 5;
  const columns = 12;

  useLayoutEffect(() => {
    const mesh = keys.current;
    if (!mesh) return;
    const key = new Object3D();
    const color = new Color();
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        key.position.set((column - 5.5) * 0.123, 0.135, (row - 2) * 0.106);
        key.updateMatrix();
        mesh.setMatrixAt(row * columns + column, key.matrix);
        mesh.setColorAt(row * columns + column, color.set(
          column === 0 || column === 11 ? '#b8d3e2' : (row + column) % 4 ? '#7899b7' : '#e0eaf1',
        ));
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[-0.34, 0.155, 0.47]} rotation={[0, -0.07, 0]}>
      <Box size={[1.63, 0.105, 0.61]} at={[0, 0.037, 0]} color={colors.navy} />
      <instancedMesh ref={keys} args={[undefined, undefined, rows * columns]}>
        <boxGeometry args={[0.101, 0.043, 0.084]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

function Monitor() {
  const texture = useLoader(TextureLoader, SCREEN_IMAGE);

  return (
    <group position={[-0.33, 0, -0.68]} rotation={[0, 0.10, 0]}>
      <Box size={[1.12, 0.09, 0.64]} at={[0, 0.19, 0]} color={colors.graphite} metalness={0.15} />
      <Box size={[0.22, 0.72, 0.23]} at={[0, 0.57, -0.04]} color={colors.graphite} metalness={0.2} />
      <group position={[0, 1.65, -0.01]} rotation={[-0.09, 0, 0]}>
        <Box size={[3.16, 2.04, 0.11]} color={colors.navy} radius={0.085} />
        <mesh position={[0, 0.035, 0.063]}>
          <planeGeometry args={[3, 1.875]} />
          <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} map-anisotropy={4} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.955, 0.064]}>
          <circleGeometry args={[0.023, 12]} />
          <meshBasicMaterial color="#90b6ff" />
        </mesh>
      </group>
    </group>
  );
}

function Lamp() {
  return (
    <group position={[1.86, 0.16, -0.77]}>
      <pointLight color="#ff9350" position={[-.28,.9,.16]} intensity={3.7} distance={2.6} />
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.36, 0.12, 32]} />
        <meshStandardMaterial color={colors.navy} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.034, 0.042, 1.10, 12]} />
        <meshStandardMaterial color={colors.graphite} roughness={0.48} metalness={0.18} />
      </mesh>
      <group position={[-0.16, 1.19, 0.05]} rotation={[0.14, 0, -0.38]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.19, 0.33, 0.30, 36]} />
          <meshStandardMaterial color="#bd773e" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.153, 0]}>
          <cylinderGeometry args={[0.275, 0.275, 0.012, 28]} />
          <meshStandardMaterial color="#ffebcd" emissive="#ffe9ae" emissiveIntensity={0.64} />
        </mesh>
      </group>
    </group>
  );
}

function Plant() {
  return (
    <group position={[-2.08, 0.18, -0.21]} scale={1.3}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.15, 0.36, 24]} />
        <meshStandardMaterial color="#dde8d9" roughness={0.85} />
      </mesh>
      {[-0.72, -0.33, 0.16, 0.52, 0.87].map((angle, index) => (
        <mesh
          key={angle}
          position={[angle * 0.18, 0.40 + (index % 3) * 0.068, (index % 2 ? -1 : 1) * 0.077]}
          rotation={[0.32 * (index % 2 ? -1 : 1), 0, -angle]}
          scale={[0.078, 0.188 + (index % 2) * 0.045, 0.04]}
        >
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color={index % 2 ? colors.leaves : '#8bc8a4'} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function DeskModel({ playing }: { playing: boolean }) {
  const group = useRef<Group>(null);
  const elapsed = useRef(0);

  const aim = useRef({ x: 0, y: 0, depth: 0 });
  useEffect(() => {
    if (!playing) return;
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      aim.current.x = event.clientX / innerWidth * 2 - 1;
      aim.current.y = event.clientY / innerHeight * 2 - 1;
    };
    const scroll = () => { aim.current.depth = Math.min(1, scrollY / (innerHeight * .58)); };
    scroll();
    window.addEventListener('pointermove', pointer);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', pointer);
      window.removeEventListener('scroll', scroll);
    };
  }, [playing]);

  useFrame(({ invalidate }, delta) => {
    const desk = group.current;
    if (!playing || !desk) return;
    const dt = Math.min(delta, .05);
    elapsed.current += dt;
    const { x, y, depth } = aim.current;
    const smooth = 1 - Math.exp(-6 * dt);
    const yaw = -.13 + Math.sin(elapsed.current * .7) * .09 + x * .31 + depth * .52;
    desk.rotation.y += (yaw - desk.rotation.y) * smooth;
    desk.rotation.x += (y * .09 - desk.rotation.x) * smooth;
    desk.position.y = Math.sin(elapsed.current * 1.1) * .052;
    desk.scale.setScalar(desk.scale.x + (1 + depth * .05 - desk.scale.x) * smooth);
    invalidate();
  });

  return (
    <group ref={group} rotation={[0, -0.19, 0]}>
      <Box size={[4.95, 0.115, 3.03]} at={[0, -0.085, 0]} color={colors.edge} radius={0.05} />
      <Box size={[4.97, 0.12, 3.06]} at={[0, 0.08, 0]} color={colors.desk} radius={0.055} />
      <Box size={[2.72, 0.028, 1.31]} at={[-0.28, 0.145, 0.55]} color={colors.mat} radius={0.025} />
      <RoundedBox args={[4.91, .075, 3.01]} radius={.035} smoothness={2} position={[0, -.006, 0]}>
        <meshBasicMaterial color="#8cb5d4" />
      </RoundedBox>
      <Monitor />
      <Keyboard />
      <RoundedBox args={[0.29, 0.10, 0.40]} radius={0.052} smoothness={3} position={[0.88, 0.22, 0.52]} rotation={[0, 0.08, 0]} castShadow>
        <meshStandardMaterial color={colors.white} roughness={0.52} />
      </RoundedBox>
      <group position={[1.75, 0.17, 0.63]} rotation={[0, -0.18, 0]}>
        <Box size={[0.80, 0.085, 0.62]} color={colors.graphite} radius={0.02} />
        <Box size={[0.74, 0.054, 0.58]} at={[0.015, 0.042, 0]} color="#f8f2e7" radius={0.016} />
        <Box size={[0.80, 0.027, 0.62]} at={[0, 0.078, 0]} color={colors.blue} radius={0.014} />
      </group>
      <Plant />
      <Lamp />
    </group>
  );
}

function frameDesk(camera: OrthographicCamera, width: number, height: number) {
  camera.zoom = Math.min(width / 6.36, height / 4.38);
  camera.position.set(4.55, 4.6, 8.5);
  camera.lookAt(0, 1.06, 0);
  camera.updateProjectionMatrix();
}

function CameraAndLifecycle({ playing, onReady, onUnavailable }: {
  playing: boolean;
  onReady: () => void;
  onUnavailable: () => void;
}) {
  const { camera, gl, size, invalidate } = useThree();
  const reported = useRef(false);
  useLayoutEffect(() => {
    frameDesk(camera as OrthographicCamera, size.width, size.height);
    invalidate();
  }, [camera, invalidate, size.height, size.width]);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', onUnavailable);
    return () => canvas.removeEventListener('webglcontextlost', onUnavailable);
  }, [gl, onUnavailable]);

  useEffect(() => {
    if (playing) invalidate();
  }, [playing, invalidate]);

  useFrame(() => {
    if (!reported.current) {
      reported.current = true;
      onReady();
    }
  });
  return null;
}

export default function HeroScene({ playing, compact, onReady, onUnavailable }: {
  playing: boolean;
  compact: boolean;
  onReady: () => void;
  onUnavailable: () => void;
}) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={compact ? [1, 1.15] : [1, 1.35]}
      shadows={compact ? false : { type: PCFShadowMap }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <ambientLight intensity={1.04} color="#c8dded" />
      <pointLight color="#6cafff" position={[-1, 1, .55]} intensity={4} distance={3.8} />
      <directionalLight position={[-3, 2, -2]} intensity={4.2} color="#9cc0ee" />
      <directionalLight
        position={[-3.4, 6.6, 4]}
        intensity={1.85} color="#d7e9fd"
        castShadow={!compact}
        shadow-mapSize={[512, 512]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-normalBias={0.035}
      />
      <directionalLight position={[4, 2.8, -3]} intensity={3.6} color="#ffc68f" />
      <DeskModel playing={playing} />
      <CameraAndLifecycle playing={playing} onReady={onReady} onUnavailable={onUnavailable} />
    </Canvas>
  );
}
