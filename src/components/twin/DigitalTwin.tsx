import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { useStore } from '../../store/useStore';
import * as THREE from 'three';

function Tank() {
  return (
    <group>
      <mesh position={[0, 2, 0]}>
        <cylinderGeometry args={[2, 2, 4, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#a8c5ff"
          transmission={0.9}
          opacity={1}
          metalness={0}
          roughness={0.1}
          ior={1.5}
          thickness={0.1}
          side={THREE.DoubleSide}
          transparent
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[2.05, 2.05, 0.2, 32]} />
        <meshStandardMaterial color="#0f2040" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 4, 0]}>
        <cylinderGeometry args={[2.05, 2.05, 0.2, 32]} />
        <meshStandardMaterial color="#0f2040" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

function Water() {
  const level = useStore(state => state.level);
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (waterRef.current) {
      const height = Math.max(0.01, (level / 100) * 3.8);
      waterRef.current.scale.y = THREE.MathUtils.lerp(waterRef.current.scale.y, height, 0.1);
      waterRef.current.position.y = waterRef.current.scale.y / 2 + 0.1;
    }
  });

  return (
    <mesh ref={waterRef} position={[0, 0.1, 0]}>
      <cylinderGeometry args={[1.98, 1.98, 1, 32]} />
      <meshPhysicalMaterial
        color="#00ccff"
        transmission={0.7}
        opacity={0.85}
        roughness={0}
        metalness={0.1}
        transparent
        emissive="#004466"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

function Pipes() {
  const pumpPWM = useStore(state => state.pumpPWM);
  const drainRate = useStore(state => state.drainRate);

  return (
    <group>
      <mesh position={[-2, 4.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 2, 16]} />
        <meshStandardMaterial color={pumpPWM > 0 ? "#00ffcc" : "#1e3a5f"} metalness={0.6} roughness={0.3} emissive={pumpPWM > 0 ? "#00ffcc" : "#000"} emissiveIntensity={pumpPWM > 0 ? 0.3 : 0} />
      </mesh>
      <mesh position={[-1, 4.25, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.5, 16]} />
        <meshStandardMaterial color={pumpPWM > 0 ? "#00ffcc" : "#1e3a5f"} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[2.5, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 1, 16]} />
        <meshStandardMaterial color={drainRate > 0 ? "#0088ff" : "#1e3a5f"} metalness={0.6} roughness={0.3} emissive={drainRate > 0 ? "#0044ff" : "#000"} emissiveIntensity={drainRate > 0 ? 0.2 : 0} />
      </mesh>
    </group>
  );
}

export function DigitalTwin() {
  return (
    <div className="glass-card rounded-2xl relative overflow-hidden h-[400px]">
      <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg border border-[rgba(0,255,255,0.3)] bg-[rgba(0,255,255,0.08)] text-xs font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.4)' }}>
        3D Rəqəmsal Əkiz
      </div>
      <Canvas camera={{ position: [5, 4, 6], fov: 45 }}>
        <color attach="background" args={['#040810']} />
        <ambientLight intensity={0.3} color="#002244" />
        <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
        <pointLight position={[-5, 5, -5]} intensity={0.8} color="#00ffff" />
        <pointLight position={[5, -2, 5]} intensity={0.4} color="#0044ff" />

        <Tank />
        <Water />
        <Pipes />

        <ContactShadows position={[0, -0.1, 0]} opacity={0.3} scale={10} blur={2} far={4} color="#000033" />
        <Environment preset="city" />
        <OrbitControls
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
          minDistance={4}
          maxDistance={10}
        />
      </Canvas>
    </div>
  );
}
