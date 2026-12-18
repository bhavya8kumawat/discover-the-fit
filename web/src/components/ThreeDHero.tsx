import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, ContactShadows } from '@react-three/drei';
import type { Group } from 'three';

function FlowersRig() {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const { x, y } = state.pointer;
    group.current.rotation.y += (x * 0.22 - group.current.rotation.y) * 0.04;
    group.current.rotation.x += (-y * 0.12 - group.current.rotation.x) * 0.04;
  });

  return (
    <group ref={group}>
      {/* stylised petals — a flower head made of soft discs */}
      <group position={[-2.1, 0.7, -1]} scale={1.15}>
        <Float speed={1.6} rotationIntensity={0.5} floatIntensity={1.2}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0]} rotation={[0, 0, a]}>
                <sphereGeometry args={[0.42, 24, 24]} />
                <meshPhysicalMaterial color="#F3DCE2" roughness={0.35} clearcoat={0.6} />
              </mesh>
            );
          })}
          <mesh>
            <sphereGeometry args={[0.34, 24, 24]} />
            <meshPhysicalMaterial color="#D8C5A6" roughness={0.25} clearcoat={0.8} />
          </mesh>
        </Float>
      </group>

      {/* pearl cluster */}
      <group position={[2.2, -0.4, -0.4]}>
        <Float speed={2} rotationIntensity={0.3} floatIntensity={1.6}>
          {[[0, 0, 0], [0.62, 0.28, 0.2], [-0.5, -0.4, -0.15], [0.15, 0.7, -0.3]].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <sphereGeometry args={[0.26 + i * 0.045, 32, 32]} />
              <meshPhysicalMaterial
                color={i === 1 ? '#DDAEBB' : '#F6EFE7'}
                roughness={0.08}
                metalness={0.1}
                clearcoat={1}
              />
            </mesh>
          ))}
        </Float>
      </group>

      {/* flowing ribbon: torus knots read as silk loops */}
      <group position={[-1.5, -1.1, -1.6]} rotation={[0.9, 0.3, 0]}>
        <Float speed={1.2} rotationIntensity={0.6} floatIntensity={0.8}>
          <mesh>
            <torusKnotGeometry args={[0.85, 0.16, 160, 24, 2, 3]} />
            <meshPhysicalMaterial color="#DDAEBB" roughness={0.3} clearcoat={0.7} sheen={0.6} />
          </mesh>
        </Float>
      </group>

      <group position={[1.7, 1.3, -2.2]} rotation={[0.6, -0.5, 0.4]}>
        <Float speed={1.4} rotationIntensity={0.5} floatIntensity={1}>
          <mesh>
            <torusKnotGeometry args={[0.6, 0.1, 140, 20, 2, 3]} />
            <meshPhysicalMaterial color="#D8C5A6" roughness={0.3} clearcoat={0.7} sheen={0.6} />
          </mesh>
        </Float>
      </group>

      {/* soft fabric-inspired disc */}
      <group position={[0.2, -1.7, -2.6]}>
        <Float speed={1} rotationIntensity={0.4} floatIntensity={0.7}>
          <mesh rotation={[Math.PI / 2.4, 0, 0.4]}>
            <torusGeometry args={[1.1, 0.42, 32, 64]} />
            <meshPhysicalMaterial color="#EBC9D2" roughness={0.5} sheen={1} clearcoat={0.3} />
          </mesh>
        </Float>
      </group>
    </group>
  );
}

export default function ThreeDHero() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop="always"
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 4]} intensity={1.6} />
        <directionalLight position={[-5, -2, 3]} intensity={0.5} color="#F3DCE2" />
        <FlowersRig />
        <ContactShadows position={[0, -2.6, 0]} opacity={0.22} blur={2.6} far={4} />
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
