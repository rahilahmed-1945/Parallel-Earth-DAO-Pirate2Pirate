'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useSimulationStore } from '@/lib/browser/simulation-store';

const BUILDING_COUNT = 800;
const TRAFFIC_COUNT = 200;

function CityGrid({ treasury, gini }: { treasury: number; gini: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const color = new THREE.Color();
  const dummy = new THREE.Object3D();

  const buildings = useMemo(() => {
    const arr = [];
    const radius = 60;
    for (let i = 0; i < BUILDING_COUNT; i++) {
      // Grid alignment
      const gridX = Math.round((Math.random() - 0.5) * radius * 2 / 2) * 2;
      const gridZ = Math.round((Math.random() - 0.5) * radius * 2 / 2) * 2;
      
      const dist = Math.sqrt(gridX * gridX + gridZ * gridZ);
      const centerFactor = Math.max(0, 1 - dist / radius);
      
      const baseHeight = 1 + Math.random() * 5;
      const treasuryScale = Math.min(5, 1 + (treasury / 50000));
      // Inequality creates hyper-tall core and flat outskirts
      const inequalityScale = centerFactor > 0.4 ? (1 + gini * 3) : Math.max(0.2, 1 - gini * 2);
      
      const height = baseHeight * treasuryScale * inequalityScale;
      
      arr.push({ x: gridX, z: gridZ, height, centerFactor });
    }
    return arr;
  }, [treasury, gini]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    
    buildings.forEach((b, i) => {
      dummy.position.set(b.x, b.height / 2, b.z);
      dummy.scale.set(1.6, b.height, 1.6);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      
      const isCore = b.centerFactor > 0.5;
      const pulse = isCore ? (Math.sin(time * 3 + i) * 0.2 + 0.8) : 1;
      
      if (isCore) {
        // Governance/Corporate Core: Bright Cyan/Gold
        color.setHSL(0.55, 0.9, 0.3 * pulse);
      } else {
        // Residential/Outskirts: Depends on Gini
        // High Gini = dark decaying outskirts
        const health = Math.max(0.05, 1 - gini * 1.5);
        color.setHSL(0.8, 0.6, 0.15 * health);
      }
      
      meshRef.current!.setColorAt(i, color);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, BUILDING_COUNT]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial metalness={0.9} roughness={0.1} toneMapped={false} />
    </instancedMesh>
  );
}

function Traffic() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const color = new THREE.Color();
  const dummy = new THREE.Object3D();

  const vehicles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < TRAFFIC_COUNT; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 100,
        z: (Math.random() - 0.5) * 100,
        y: Math.random() > 0.8 ? 5 + Math.random() * 10 : 0.5, // Some flying cars
        speed: (Math.random() * 0.5 + 0.5) * (Math.random() > 0.5 ? 1 : -1),
        axis: Math.random() > 0.5 ? 'x' : 'z',
        isRed: Math.random() > 0.5
      });
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    
    vehicles.forEach((v, i) => {
      let vx = v.x;
      let vz = v.z;
      
      if (v.axis === 'x') {
        vx = ((v.x + time * v.speed * 20 + 50) % 100) - 50;
      } else {
        vz = ((v.z + time * v.speed * 20 + 50) % 100) - 50;
      }
      
      dummy.position.set(vx, v.y, vz);
      dummy.scale.set(v.axis === 'x' ? 0.8 : 0.2, 0.2, v.axis === 'z' ? 0.8 : 0.2);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      
      if (v.isRed) {
        color.setRGB(2, 0.1, 0.1);
      } else {
        color.setRGB(0.1, 2, 2);
      }
      meshRef.current!.setColorAt(i, color);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, TRAFFIC_COUNT]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

function CinematicCamera() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  
  useFrame((state) => {
    if (!cameraRef.current) return;
    const time = state.clock.getElapsedTime();
    // Slow cinematic pan
    cameraRef.current.position.x = Math.sin(time * 0.05) * 40;
    cameraRef.current.position.z = Math.cos(time * 0.05) * 40;
    cameraRef.current.position.y = 15 + Math.sin(time * 0.1) * 5;
    cameraRef.current.lookAt(0, 5, 0);
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault fov={45} />;
}

export function ProceduralCity() {
  const snapshot = useSimulationStore(s => s.snapshot);
  
  const treasury = snapshot?.treasuryFunds || 0;
  const gini = snapshot?.gini || 0;
  const activeEvent = snapshot?.blackSwan?.active ? snapshot.blackSwan.name : null;

  return (
    <div className="absolute inset-0 bg-[#030508] overflow-hidden">
      {/* UI Overlay */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <h1 className="text-2xl font-bold font-mono text-cyan-400 cyber-text-glow tracking-widest">
          PARALLEL EARTH
        </h1>
        <p className="text-xs text-cyan-600 font-mono mt-1 uppercase">
          Live Demographic Digital Twin
        </p>
        
        {activeEvent && (
          <div className="mt-4 border-l-2 border-red-500 pl-3">
            <p className="text-red-500 text-xs font-mono animate-pulse uppercase">
              Warning: {activeEvent}
            </p>
          </div>
        )}
      </div>

      {/* R3F Canvas */}
      <Canvas dpr={[1, 2]} gl={{ powerPreference: 'high-performance' }}>
        <CinematicCamera />
        <OrbitControls enableZoom={true} enablePan={false} maxPolarAngle={Math.PI / 2 - 0.05} />
        
        <color attach="background" args={['#010204']} />
        <fog attach="fog" args={['#010204', 20, 80]} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 20, 10]} intensity={1} color={activeEvent ? "#ff4444" : "#ffffff"} />
        <pointLight position={[0, 5, 0]} intensity={5} color="#00ffff" distance={30} />
        
        <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
        
        <group position={[0, -1, 0]}>
          {/* Ground */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[200, 200]} />
            <meshStandardMaterial color="#020305" roughness={0.8} />
          </mesh>
          <gridHelper args={[200, 100, '#0a1a2a', '#050a10']} position={[0, 0.01, 0]} />
          
          <CityGrid treasury={treasury} gini={gini} />
          <Traffic />
        </group>

        <EffectComposer>
          <Bloom luminanceThreshold={0.5} mipmapBlur intensity={1.5} />
          <Noise opacity={0.03} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
      <div className="scanline-effect"></div>
    </div>
  );
}
