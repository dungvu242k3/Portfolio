import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber';
import { RoundedMesh } from './rounded-mesh.client';
import { isChangingSection, onSectionMotion } from './section-motion';
import {
  DoubleSide, MathUtils, Shape, SRGBColorSpace, TextureLoader, Vector3,
  type Group, type Texture,
} from 'three';
import { portfolioProjects } from '../../lib/project-content';
import { projectCovers } from '../project-art';
import type { ChapterKind } from './chapter-stage';

type SceneProps = {
  kind: ChapterKind;
  selected?: number;
  angle?: number;
  compact: boolean;
  onSelect?: (index: number) => void;
  onReady: () => void;
  onUnavailable: () => void;
};

const tones = {
  projects: ['#80bcff', '#266989'],
  experience: ['#7ce3d2', '#217187'],
  skills: ['#9ac7ff', '#3a62a1'],
  about: ['#ffd5a7', '#284d74'],
  contact: ['#b9c7ff', '#315b95'],
} as const;

const projectScreens = portfolioProjects.map(project => projectCovers[project.slug].src);
const camAim = new Vector3(0, .28, 0);
const shadowVertex = `
  varying vec2 vShadow;
  void main() {
    vShadow = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const shadowFragment = `
  varying vec2 vShadow;
  void main() {
    float distanceToCenter = length((vShadow - .5) * 2.0);
    float shadow = (1.0 - smoothstep(.04, .98, distanceToCenter)) * .43;
    gl_FragColor = vec4(.018, .032, .057, shadow);
  }
`;

function GroundShadow() {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0,-1.02,0]}>
    <planeGeometry args={[7,4.6]} />
    <shaderMaterial vertexShader={shadowVertex} fragmentShader={shadowFragment} transparent depthWrite={false} toneMapped={false} />
  </mesh>;
}

function LitBox({ size, at, color, radius = .08 }: {
  size: [number, number, number];
  at?: [number, number, number];
  color: string;
  radius?: number;
}) {
  return (
    <RoundedMesh args={size} radius={radius} position={at}>
      <meshStandardMaterial color={color} metalness={.36} roughness={.3} />
    </RoundedMesh>
  );
}

function Turntable({ target, children }: { target: number; children: ReactNode }) {
  const object = useRef<Group>(null);
  useFrame(({ invalidate }, delta) => {
    const group = object.current;
    if (!group) return;
    const turn = MathUtils.euclideanModulo(target - group.rotation.y + Math.PI, Math.PI * 2) - Math.PI;
    if (Math.abs(turn) > .002) {
      group.rotation.y += turn * (1 - Math.exp(-11 * Math.min(delta, .07)));
      invalidate();
    } else group.rotation.y += turn;
  });
  return <group ref={object}>{children}</group>;
}

function pick(event: ThreeEvent<MouseEvent>, callback: ((index: number) => void) | undefined, index: number) {
  event.stopPropagation();
  if (event.delta < 8) callback?.(index);
}

function GalleryScreen({ screen, index, active, onSelect }: {
  screen: Texture;
  index: number;
  active: boolean;
  onSelect?: (index: number) => void;
}) {
  const panel = useRef<Group>(null);
  const turn = index * Math.PI / 2;
  useFrame(({ invalidate }, delta) => {
    const group = panel.current;
    if (!group) return;
    const height = active ? .65 : .21;
    const scale = active ? 1.1 : .91;
    if (Math.abs(group.position.y - height) + Math.abs(group.scale.x - scale) > .002) {
      group.position.y = MathUtils.damp(group.position.y, height, 8, delta);
      group.scale.setScalar(MathUtils.damp(group.scale.x, scale, 9, delta));
      invalidate();
    }
  });
  return (
    <group ref={panel} position={[Math.sin(turn) * 1.48, .21, Math.cos(turn) * 1.48]} rotation={[0, turn, 0]}
      onClick={event => pick(event, onSelect, index)}>
      <LitBox size={[2.25, 1.41, .12]} color={active ? '#487ea9' : '#243e58'} />
      <mesh position={[0, .02, .068]}>
        <planeGeometry args={[2.09, 1.24]} />
        <meshBasicMaterial map={screen} map-colorSpace={SRGBColorSpace} side={DoubleSide}
          color={active ? '#ffffff' : '#76929f'} toneMapped={false} />
      </mesh>
      <mesh position={[0, -.646, .075]}>
        <boxGeometry args={[active ? 1.1 : .43, .012, .004]} />
        <meshBasicMaterial color="#86dcff" />
      </mesh>
    </group>
  );
}

function Projects({ selected = 0, onSelect }: Pick<SceneProps, 'selected' | 'onSelect'>) {
  const textures = useLoader(TextureLoader, projectScreens);
  return (
    <Turntable target={-selected * Math.PI / 2}>
      {textures.map((screen, index) => (
        <GalleryScreen key={projectScreens[index]} screen={screen} index={index} active={selected === index} onSelect={onSelect} />
      ))}
    </Turntable>
  );
}

function Experience({ selected = 0, onSelect }: Pick<SceneProps, 'selected' | 'onSelect'>) {
  return (
    <Turntable target={-.64 - selected * 1.28}>
      {['#9ff1d8','#a6d4ff','#a5b2f6'].map((color, index) => {
        const theta = index * 2.12;
        const active = index === selected;
        return <group key={color} position={[Math.sin(theta) * 1.52, .42 * index - .4, Math.cos(theta) * 1.4]}
          rotation={[0, theta, -.12 + index * .13]} onClick={event => pick(event, onSelect, index)}>
          <LitBox size={[1.35, active ? .88 : .52, 1.1]} color={active ? '#2f7584' : '#273e58'} />
          <mesh position={[0, active ? .454 : .278, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[.3, .335, 40]} />
            <meshBasicMaterial color={color} side={DoubleSide} />
          </mesh>
          <mesh position={[0,0,.555]}>
            <planeGeometry args={[.92,.045]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>;
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0,-.72,0]}>
        <torusGeometry args={[1.51,.018,8,64]} />
        <meshBasicMaterial color="#59b1d1" />
      </mesh>
    </Turntable>
  );
}

function Skills({ selected = 0, angle = 0 }: Pick<SceneProps, 'selected' | 'angle'>) {
  const nodes = ['#98dcff','#b9caff','#f4b788','#9af3df','#c2aedf','#94b6ed'];
  return (
    <Turntable target={angle}>
      <mesh scale={1.26}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial color="#2e689a" transparent opacity={.21}
          roughness={.36} metalness={.5} depthWrite={false} />
      </mesh>
      <mesh scale={1.27}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial wireframe color="#a7d4fb" transparent opacity={.32} />
      </mesh>
      {[.4, -.55].map((tilt, index) => <mesh key={tilt} rotation={[Math.PI / 2 + tilt, 0, index * .7]}>
        <torusGeometry args={[1.57,.015,8,72]} />
        <meshBasicMaterial color="#9ac7ff" transparent opacity={.7} />
      </mesh>)}
      {nodes.map((color, index) => {
        const theta = index * Math.PI / 3 - .34;
        const active = selected === index;
        return <mesh key={color} position={[1.36 * Math.sin(theta), index % 2 === 0 ? .52 : -.52, 1.36 * Math.cos(theta)]}>
          <icosahedronGeometry args={[active ? .144 : .082, 1]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 1.6 : .6} />
        </mesh>;
      })}
    </Turntable>
  );
}

function About({ selected = 0, onSelect }: Pick<SceneProps, 'selected' | 'onSelect'>) {
  return (
    <Turntable target={selected ? -1.25 : .42}>
      <group onClick={event => pick(event, onSelect, selected ? 0 : 1)}>
        <LitBox size={[3.65,.17,2.6]} at={[0,-.62,0]} color="#415d73" />
        <LitBox size={[3.3,.1,2.28]} at={[0,-.49,0]} color="#1b5a7c" />
        <mesh rotation={[-Math.PI / 2,0,0]} position={[.06,-.431,.15]}>
          <planeGeometry args={[2.7,1.75]} />
          <meshStandardMaterial color="#215881" metalness={.78} roughness={.24} />
        </mesh>
        {[-1.38,-.69,0,.69,1.38].map((x,index) => <mesh key={x} position={[x,-.04 + index*.065,-.66 - index*.05]}
          rotation={[0, index * .38,.08]}>
          <dodecahedronGeometry args={[.52 + index*.07, 0]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#3b6478' : '#4c7884'} roughness={.82} />
        </mesh>)}
        <LitBox size={[1.48,.12,.7]} at={[-.3,-.28,.46]} color="#987a60" />
        {[-.74,.15].map(x => <mesh key={x} position={[x,-.055,.46]}>
          <cylinderGeometry args={[.022,.022,.39,8]} />
          <meshStandardMaterial color="#ad8a5c" />
        </mesh>)}
        <mesh position={[-.3,.22,.46]}>
          <cylinderGeometry args={[.04,.64,.17,4,1]} />
          <meshStandardMaterial color="#576177" />
        </mesh>
        <pointLight position={[-.3,.11,.46]} intensity={2.2} color="#ffbe74" distance={2.4} />
      </group>
    </Turntable>
  );
}

function Envelope({ selected = 0, onSelect }: Pick<SceneProps, 'selected' | 'onSelect'>) {
  const flap = useRef<Group>(null);
  const note = useRef<Group>(null);
  const triangle = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-1.25, 0); shape.lineTo(1.25, 0); shape.lineTo(0,-.83); shape.closePath();
    return shape;
  }, []);

  useFrame(({ invalidate }, delta) => {
    const fold = flap.current;
    const page = note.current;
    if (!fold || !page) return;
    const targetFold = selected ? -Math.PI * .89 : 0;
    const targetPage = selected ? .77 : -.23;
    if (Math.abs(fold.rotation.x - targetFold) + Math.abs(page.position.y - targetPage) > .002) {
      fold.rotation.x = MathUtils.damp(fold.rotation.x, targetFold, 7, delta);
      page.position.y = MathUtils.damp(page.position.y, targetPage, 6, delta);
      invalidate();
    }
  });

  return (
    <group rotation={[-.12,-.17,-.08]} onClick={event => pick(event, onSelect, selected ? 0 : 1)}>
      <group ref={note} position={[0,-.23,.015]}>
        <LitBox size={[1.84,.93,.055]} color="#cbe8ff" />
        {[.14,-.03,-.2].map((y,index) => <mesh key={y} position={[-.19,y,.033]}>
          <planeGeometry args={[index === 1 ? 1.04 : .78,.028]} />
          <meshBasicMaterial color="#326288" />
        </mesh>)}
      </group>
      <LitBox size={[2.56,1.26,.16]} at={[0,-.2,.16]} color="#436895" />
      <group ref={flap} position={[0,.42,.246]}>
        <mesh>
          <shapeGeometry args={[triangle]} />
          <meshStandardMaterial color="#88bde9" metalness={.3} roughness={.38} side={DoubleSide} />
        </mesh>
      </group>
      <mesh position={[0,-.28,.25]}>
        <circleGeometry args={[.16,28]} />
        <meshBasicMaterial color="#bdefff" />
      </mesh>
    </group>
  );
}

function CameraTrack({ kind, selected, compact, onReady, onUnavailable }: SceneProps) {
  const { camera, gl, invalidate } = useThree();
  const progress = useRef(.5);
  const target = useRef(.5);
  const opened = useRef(false);
  const onReadyRef = useRef(onReady);
  const onUnavailableRef = useRef(onUnavailable);
  useEffect(() => {
    onReadyRef.current = onReady;
    onUnavailableRef.current = onUnavailable;
  }, [onReady, onUnavailable]);

  useEffect(() => {
    const host = gl.domElement.closest('[data-scene-chapter]');
    if (!host) return;
    const track = () => {
      if (compact && isChangingSection()) return;
      const { top, height } = host.getBoundingClientRect();
      target.current = MathUtils.clamp((innerHeight - top) / (innerHeight + height), 0, 1);
      if (compact && !opened.current) progress.current = target.current;
      invalidate();
    };
    track();
    const unsubscribe = onSectionMotion(track);
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    const onLost = () => onUnavailableRef.current();
    gl.domElement.addEventListener('webglcontextlost', onLost);
    return () => {
      unsubscribe();
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
      gl.domElement.removeEventListener('webglcontextlost', onLost);
    };
  }, [gl, invalidate, compact]);

  useFrame((_, delta) => {
    const t = MathUtils.damp(progress.current, target.current, 10, delta);
    progress.current = t;
    if (Math.abs(t - target.current) > .001) invalidate();
    const sweep = (t - .5) * (compact ? .42 : 1.16);
    const zoom = Math.sin(t * Math.PI) * (kind === 'skills' ? .94 : 1.65);
    const radius = kind === 'skills' ? 6.4
      : kind === 'projects' ? (compact ? 8.5 : 7.4)
      : kind === 'about' || kind === 'experience' ? 7.6
      : 6.65;
    const close = kind === 'contact' && selected ? .35 : 0;
    camera.position.set(Math.sin(sweep) * 3.8, 2.45 - t * 1.57, radius - zoom - close);
    if (kind === 'skills') camera.lookAt(0, .06, 0);
    else camera.lookAt(camAim);
    if (!opened.current) {
      opened.current = true;
      onReadyRef.current();
    }
  }, -1);
  return null;
}

export default function ChapterScene({ kind, selected, angle, compact, onSelect, onReady, onUnavailable }: SceneProps) {
  const [key, fill] = tones[kind];
  return (
    <Canvas frameloop="demand" dpr={compact ? 1 : [1, 1.4]}
      camera={{ fov: kind === 'skills' ? 37 : 36, position: [3,2.4,7], near:.1, far:36 }}
      gl={{ antialias: !compact, alpha: true, powerPreference: 'low-power' }}>
      <ambientLight intensity={1.05} color="#adcae5" />
      <directionalLight position={[-2,5,3]} intensity={3.1} color={key} />
      <pointLight position={[3,2,-3]} color={fill} intensity={16} distance={12} />
      <directionalLight position={[3,3,1]} intensity={1.65} color="#ffe1c4" />
      {kind !== 'skills' && <GroundShadow />}
      {kind === 'projects' && <Projects selected={selected} onSelect={onSelect} />}
      {kind === 'experience' && <Experience selected={selected} onSelect={onSelect} />}
      {kind === 'skills' && <Skills selected={selected} angle={angle} />}
      {kind === 'about' && <About selected={selected} onSelect={onSelect} />}
      {kind === 'contact' && <Envelope selected={selected} onSelect={onSelect} />}
      <CameraTrack {...{ kind, selected, compact, onReady, onUnavailable }} />
    </Canvas>
  );
}
