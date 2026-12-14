import { extend, type ThreeElements } from '@react-three/fiber';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const RoundedGeometry = extend(RoundedBoxGeometry);

type Props = Omit<ThreeElements['mesh'], 'args'> & {
  args: [number, number, number];
  radius: number;
};

// Generate the bevel and normals together, without an extrusion and a
// second pass over every triangle when a scene mounts.
export function RoundedMesh({ args, radius, children, ...props }: Props) {
  return (
    <mesh {...props}>
      <RoundedGeometry args={[...args, 2, radius]} />
      {children}
    </mesh>
  );
}
