import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { DoubleSide, MathUtils, type Group } from 'three';

type SceneProps = { compact: boolean; onReady: () => void; onUnavailable: () => void };

// The wings meet at a creased keel. Its depth stays visible as the plane banks.
const nose = [1.62, .89, 0];
const farWing = [-1.57, .32, -.78];
const farFold = [-.63, -.21, -.09];
const keel = [-.58, -1.02, 0];
const nearFold = [-.23, -.48, .15];
const nearWing = [.43, -1.06, 1.05];
const faces = [
  [farWing, farFold, '#fff4d5'],
  [farFold, keel, '#ce8b45'],
  [keel, nearFold, '#f3b864'],
  [nearFold, nearWing, '#ffe0a3'],
] as const;

function PaperPlane({ onReady, onUnavailable }: Omit<SceneProps, 'compact'>) {
  const model = useRef<Group>(null);
  const { gl } = useThree();
  const progress = useRef(0);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', onUnavailable);
    return () => canvas.removeEventListener('webglcontextlost', onUnavailable);
  }, [gl, onUnavailable]);

  useFrame(({ invalidate }, delta) => {
    if (!model.current) return;
    if (!progress.current) onReady();
    progress.current = Math.min(1, progress.current + Math.min(delta, .05) / 1.35);
    const t = progress.current;
    model.current.rotation.x = MathUtils.lerp(.54, -.06, t) + .18 * Math.sin(t * Math.PI * 2);
    model.current.rotation.y = -.32 * (1 - t);
    model.current.rotation.z = -.15 * Math.sin(Math.PI * t);
    if (t < 1) invalidate();
  });
  return (
    <group ref={model}>
      {faces.map(([a, b, color]) => (
        <mesh key={color}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position"
              args={[new Float32Array([...nose, ...a, ...b]), 3]} />
          </bufferGeometry>
          <meshBasicMaterial side={DoubleSide} color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function ChapterScene({ compact, ...callbacks }: SceneProps) {
  return (
    <Canvas frameloop="demand" dpr={compact ? 1 : [1, 1.5]}
      camera={{ fov: 36, position: [0, 0, 5], near: .1, far: 15 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
      <PaperPlane {...callbacks} />
    </Canvas>
  );
}
