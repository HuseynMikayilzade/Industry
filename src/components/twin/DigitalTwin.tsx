import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { useStore } from '../../store/useStore';
import * as THREE from 'three';

function Tank() {
  return (
    <group>
      {/* Tank Glass/Plastic Shell */}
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
      {/* Tank Base */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[2.05, 2.05, 0.2, 32]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Tank Top Ring */}
      <mesh position={[0, 4, 0]}>
        <cylinderGeometry args={[2.05, 2.05, 0.2, 32]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Water() {
  const level = useStore(state => state.level); // 0 to 100
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (waterRef.current) {
      // Level is 0-100, Tank height is 4. 
      // Water height is level * 4 / 100.
      const height = Math.max(0.01, (level / 100) * 3.8); // 3.8 to not overflow the top ring
      
      // Interpolate for smooth animation
      waterRef.current.scale.y = THREE.MathUtils.lerp(waterRef.current.scale.y, height, 0.1);
      waterRef.current.position.y = waterRef.current.scale.y / 2 + 0.1; // Offset by base
    }
  });

  return (
    <mesh ref={waterRef} position={[0, 0.1, 0]}>
      <cylinderGeometry args={[1.98, 1.98, 1, 32]} />
      <meshPhysicalMaterial 
        color="#0ea5e9"
        transmission={0.8}
        opacity={0.8}
        roughness={0}
        metalness={0.1}
        transparent
      />
    </mesh>
  );
}

function Pipes() {
  const pumpPWM = useStore(state => state.pumpPWM);
  const drainRate = useStore(state => state.drainRate);
  
  // Pump pipe (top)
  // Drain pipe (bottom)
  
  return (
    <group>
      {/* Inflow Pipe */}
      <mesh position={[-2, 4.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 2, 16]} />
        <meshStandardMaterial color={pumpPWM > 0 ? "#10b981" : "#64748b"} metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[-1, 4.25, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.5, 16]} />
        <meshStandardMaterial color={pumpPWM > 0 ? "#10b981" : "#64748b"} metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Outflow Pipe */}
      <mesh position={[2.5, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 1, 16]} />
        <meshStandardMaterial color={drainRate > 0 ? "#3b82f6" : "#64748b"} metalness={0.5} roughness={0.5} />
      </mesh>
    </group>
  );
}

export function DigitalTwin() {
  return (
    <div className="bg-slate-900/40 rounded-2xl border border-slate-700/50 relative overflow-hidden h-[400px] shadow-inner">
      <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-300">
        3D Rəqəmsal Əkiz
      </div>
      <Canvas camera={{ position: [5, 4, 6], fov: 45 }}>
        <color attach="background" args={['#050812']} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <Tank />
        <Water />
        <Pipes />
        
        <ContactShadows position={[0, -0.1, 0]} opacity={0.4} scale={10} blur={2} far={4} />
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
