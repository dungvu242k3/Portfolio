import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber';
import { RoundedMesh } from './rounded-mesh.client';
import { isChangingSection, onSectionMotion } from './section-motion';
import {
  Color, Object3D, PCFShadowMap, SRGBColorSpace, TextureLoader,
  type Group, type InstancedMesh, type MeshLambertMaterial, type MeshStandardMaterial,
  type OrthographicCamera, type PointLight, type ShaderMaterial,
} from 'three';

const SCREEN_IMAGE = '/images/twilight-lake-mobile-screen.webp';
const PROJECT_IMAGE = '/images/projects/crm-headset-illustrated.compact.webp';
const screens = [SCREEN_IMAGE, PROJECT_IMAGE];
useLoader.preload(TextureLoader, screens);
const screenVertex = `
  varying vec2 vDeskUv;
  void main() {
    vDeskUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const screenFragment = `
  uniform sampler2D uProject;
  uniform float uReveal;
  varying vec2 vDeskUv;
  void main() {
    float line = uReveal * 1.22 - vDeskUv.x * .82 - vDeskUv.y * .16;
    float alpha = smoothstep(0.0, .10, line);
    float light = (1.0 - smoothstep(.014, .12, abs(line - .043))) * alpha;
    vec3 image = texture2D(uProject, vDeskUv).rgb;
    gl_FragColor = vec4(image + light * vec3(.27,.58,.89), alpha);
  }
`;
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
const CompactDesk = createContext(false);

function Finish({ color, roughness, metalness = 0 }: { color?: string; roughness: number; metalness?: number }) {
  const compact = useContext(CompactDesk);
  return compact ? <meshLambertMaterial color={color} /> :
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />;
}

function Box({ size, at, color, radius = 0.045, metalness = 0 }: BoxProps) {
  return (
    <RoundedMesh args={size} position={at} radius={radius} castShadow receiveShadow>
      <Finish color={color} metalness={metalness} roughness={0.65} />
    </RoundedMesh>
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
        <Finish roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

function useHotspot(activate: () => void) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => () => { canvas.style.removeProperty('cursor'); }, [canvas]);
  return {
    onPointerOver: () => canvas.style.setProperty('cursor', 'pointer'),
    onPointerOut: () => canvas.style.removeProperty('cursor'),
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      if (event.delta < 8) activate();
    },
  };
}

function Monitor({ reveal, onSelect }: { reveal: React.RefObject<number>; onSelect: () => void }) {
  const [texture, project] = useLoader(TextureLoader, screens);
  const preview = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uProject: { value: project }, uReveal: { value: 0 } }), [project]);
  const hotspot = useHotspot(onSelect);
  useFrame(() => {
    if (preview.current) preview.current.uniforms.uReveal.value = Math.max(0, Math.min(1, (reveal.current - .18) / .66));
  });

  return (
    <group position={[-0.33, 0, -0.68]} rotation={[0, 0.10, 0]}>
      <Box size={[1.12, 0.09, 0.64]} at={[0, 0.19, 0]} color={colors.graphite} metalness={0.15} />
      <Box size={[0.22, 0.72, 0.23]} at={[0, 0.57, -0.04]} color={colors.graphite} metalness={0.2} />
      <group position={[0, 1.65, -0.01]} rotation={[-0.09, 0, 0]} {...hotspot}>
        <Box size={[3.16, 2.04, 0.11]} color={colors.navy} radius={0.085} />
        <mesh position={[0, 0.035, 0.063]}>
          <planeGeometry args={[3, 1.875]} />
          <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} map-anisotropy={4} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.035, 0.065]}>
          <planeGeometry args={[3, 1.875]} />
          <shaderMaterial ref={preview} vertexShader={screenVertex} fragmentShader={screenFragment}
            uniforms={uniforms} transparent depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.955, 0.064]}>
          <circleGeometry args={[0.023, 12]} />
          <meshBasicMaterial color="#90b6ff" />
        </mesh>
      </group>
    </group>
  );
}

function Lamp({ lampOn, onSelect }: { lampOn: boolean; onSelect: () => void }) {
  const light = useRef<PointLight>(null);
  const compact = useContext(CompactDesk);
  const bulb = useRef<MeshStandardMaterial | MeshLambertMaterial | null>(null);
  const invalidate = useThree(state => state.invalidate);
  const hotspot = useHotspot(onSelect);
  useEffect(() => { invalidate(); }, [lampOn, invalidate]);
  useFrame((_, delta) => {
    const point = light.current;
    if (!point) return;
    const target = lampOn ? 6.4 : 0;
    if (Math.abs(point.intensity - target) < .015) {
      point.intensity = target;
    } else {
      point.intensity += (target - point.intensity) * (1 - Math.exp(-12 * Math.min(delta, .05)));
      invalidate();
    }
    if (bulb.current) bulb.current.emissiveIntensity = point.intensity / 6.4 * 1.9;
  });
  return (
    <group position={[1.86, 0.16, -0.77]} {...hotspot}>
      <pointLight ref={light} color="#ff9350" position={[-.28,.9,.16]} intensity={6.4} distance={3.2} />
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.36, 0.12, 32]} />
        <Finish color={colors.navy} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.034, 0.042, 1.10, 12]} />
        <Finish color={colors.graphite} roughness={0.48} metalness={0.18} />
      </mesh>
      <group position={[-0.16, 1.19, 0.05]} rotation={[0.14, 0, -0.38]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.19, 0.33, 0.30, 36]} />
          <Finish color="#bd773e" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.153, 0]}>
          <cylinderGeometry args={[0.275, 0.275, 0.012, 28]} />
          {compact
            ? <meshLambertMaterial ref={node => { bulb.current = node; }} color="#ccad86" emissive="#ffe1ac" emissiveIntensity={1.9} />
            : <meshStandardMaterial ref={node => { bulb.current = node; }} color="#ccad86" emissive="#ffe1ac" emissiveIntensity={1.9} />}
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
        <Finish color="#dde8d9" roughness={0.85} />
      </mesh>
      {[-0.72, -0.33, 0.16, 0.52, 0.87].map((angle, index) => (
        <mesh
          key={angle}
          position={[angle * 0.18, 0.40 + (index % 3) * 0.068, (index % 2 ? -1 : 1) * 0.077]}
          rotation={[0.32 * (index % 2 ? -1 : 1), 0, -angle]}
          scale={[0.078, 0.188 + (index % 2) * 0.045, 0.04]}
        >
          <sphereGeometry args={[1, 10, 8]} />
          <Finish color={index % 2 ? colors.leaves : '#8bc8a4'} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function DeskModel({ playing, compact, lampOn, onMonitor, onLamp }: Pick<SceneProps, 'playing' | 'compact' | 'lampOn' | 'onMonitor' | 'onLamp'>) {
  const group = useRef<Group>(null);
  const elapsed = useRef(0);
  const progress = useRef(0);
  const { gl, invalidate } = useThree();
  const canvas = gl.domElement;
  const lastInput = useRef(0);
  const idleFrame = useRef<number | undefined>(undefined);

  const aim = useRef({ x: 0, y: 0, depth: 0 });
  useEffect(() => {
    if (!playing) return;
    lastInput.current = performance.now();
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      lastInput.current = performance.now();
      invalidate();
      aim.current.x = event.clientX / innerWidth * 2 - 1;
      aim.current.y = event.clientY / innerHeight * 2 - 1;
    };
    const hero = canvas.closest('.hero');
    const track = () => {
      if (!hero || (compact && isChangingSection())) return;
      const { top, height } = hero.getBoundingClientRect();
      aim.current.depth = Math.min(1, Math.max(0, (-top / height - .12) / .7));
      invalidate();
    };
    track();
    const unsubscribe = onSectionMotion(track);
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    window.addEventListener('pointermove', pointer);
    return () => {
      window.clearTimeout(idleFrame.current);
      window.removeEventListener('pointermove', pointer);
      unsubscribe();
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, [playing, canvas, compact, invalidate]);

  useFrame(({ camera, size }, delta) => {
    const desk = group.current;
    if (!playing || !desk || (compact && isChangingSection())) return;
    const dt = Math.min(delta, .05);
    const idle = performance.now() - lastInput.current;
    elapsed.current += Math.min(delta, .12);
    const { x, y, depth } = aim.current;
    const smooth = 1 - Math.exp(-6 * dt);
    progress.current += (depth - progress.current) * (1 - Math.exp(-14 * dt));
    const travel = progress.current * (compact ? .45 : 1);
    const yaw = -.13 + (Math.sin(elapsed.current * .7) * .08 + x * .24) * (1 - travel);
    desk.rotation.y += (yaw - desk.rotation.y) * smooth;
    desk.rotation.x += (y * .08 * (1 - travel) - desk.rotation.x) * smooth;
    desk.position.y = Math.sin(elapsed.current * 1.1) * .047 * (1 - travel);
    frameDesk(camera as OrthographicCamera, size.width, size.height, travel);
    window.clearTimeout(idleFrame.current);
    if (Math.abs(depth - progress.current) > .001 || (!compact && idle < 550)) invalidate();
    else if (idle < 5000) {
      idleFrame.current = window.setTimeout(() => invalidate(), compact ? 32 : 30);
    }
  });

  return (
    <group ref={group} rotation={[0, -0.19, 0]}>
      <Box size={[4.95, 0.115, 3.03]} at={[0, -0.085, 0]} color={colors.edge} radius={0.05} />
      <Box size={[4.97, 0.12, 3.06]} at={[0, 0.08, 0]} color={colors.desk} radius={0.055} />
      <Box size={[2.72, 0.028, 1.31]} at={[-0.28, 0.145, 0.55]} color={colors.mat} radius={0.025} />
      <RoundedMesh args={[4.91, .075, 3.01]} radius={.035} position={[0, -.006, 0]}>
        <meshBasicMaterial color="#8cb5d4" />
      </RoundedMesh>
      <Monitor reveal={progress} onSelect={onMonitor} />
      <Keyboard />
      <RoundedMesh args={[0.29, 0.10, 0.40]} radius={0.052} position={[0.88, 0.22, 0.52]} rotation={[0, 0.08, 0]} castShadow>
        <Finish color={colors.white} roughness={0.52} />
      </RoundedMesh>
      <group position={[1.75, 0.17, 0.63]} rotation={[0, -0.18, 0]}>
        <Box size={[0.80, 0.085, 0.62]} color={colors.graphite} radius={0.02} />
        <Box size={[0.74, 0.054, 0.58]} at={[0.015, 0.042, 0]} color="#f8f2e7" radius={0.016} />
        <Box size={[0.80, 0.027, 0.62]} at={[0, 0.078, 0]} color={colors.blue} radius={0.014} />
      </group>
      <Plant />
      <Lamp lampOn={lampOn} onSelect={onLamp} />
    </group>
  );
}

function frameDesk(camera: OrthographicCamera, width: number, height: number, travel = 0) {
  const closeup = travel * travel;
  camera.zoom = Math.min(width / 6.36, height / 4.38) * (1 + travel * .54 + closeup * .97);
  camera.position.set(4.55 - travel * 4.2, 4.6 - travel * 2.6, 8.5 - travel * 1.4);
  camera.lookAt(-.33 * travel, 1.06 + .61 * travel, -.59 * travel);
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

type SceneProps = {
  playing: boolean;
  compact: boolean;
  lampOn: boolean;
  onLamp: () => void;
  onMonitor: () => void;
  onReady: () => void;
  onUnavailable: () => void;
};

export default function HeroScene({ playing, compact, lampOn, onLamp, onMonitor, onReady, onUnavailable }: SceneProps) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={compact ? 1 : [1, 1.35]}
      shadows={compact ? false : { type: PCFShadowMap }}
      gl={{ alpha: true, antialias: !compact, powerPreference: 'low-power' }}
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
      <CompactDesk.Provider value={compact}>
        <DeskModel playing={playing} compact={compact} lampOn={lampOn} onMonitor={onMonitor} onLamp={onLamp} />
      </CompactDesk.Provider>
      <CameraAndLifecycle playing={playing} onReady={onReady} onUnavailable={onUnavailable} />
    </Canvas>
  );
}
