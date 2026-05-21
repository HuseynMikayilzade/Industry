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
    <div className="bg-slate-900/40 rounded-2xl border border-slate-700/50 relative overflow-hidden h-full flex flex-col shadow-inner">
      <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-300">
        3D Rəqəmsal Əkiz
      </div>
      <div className="flex-1 min-h-0">
        <Canvas camera={{ position: [6, 5, 8], fov: 45 }}>
          <color attach="background" args={['#050812']} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          <group position={[0, -1.5, 0]}>
            <Tank />
            <Water />
            <Pipes />
          </group>
          
          <ContactShadows position={[0, -1.6, 0]} opacity={0.4} scale={10} blur={2} far={4} />
          <Environment preset="city" />
          <OrbitControls 
            enablePan={false} 
            minPolarAngle={Math.PI / 6} 
            maxPolarAngle={Math.PI / 2 - 0.1} 
            minDistance={4} 
            maxDistance={15} 
            target={[0, 0.5, 0]}
          />
        </Canvas>
      </div>
    </div>
  );
}
