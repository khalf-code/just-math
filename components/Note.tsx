
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useMemo, useRef } from 'react';
import { Text, Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TargetData, COLORS } from '../types';
import { LANE_X_POSITIONS, LAYER_Y_POSITIONS } from '../constants';

interface NoteProps {
  data: TargetData;
  zPos: number;
}

const DigitalImpact: React.FC<{ color: string }> = ({ color }) => {
    // Création des éclats (shards)
    const shards = useMemo(() => {
        const temp = [];
        for (let i = 0; i < 20; i++) {
            const dir = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            ).normalize();
            
            temp.push({ 
                dir, 
                speed: Math.random() * 12 + 5,
                scale: Math.random() * 0.4 + 0.1,
                rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0)
            });
        }
        return temp;
    }, []);

    const groupRef = useRef<THREE.Group>(null);
    const shockwaveRef = useRef<THREE.Mesh>(null);
    const lightRef = useRef<THREE.PointLight>(null);

    useFrame((state, delta) => {
        // Animation des éclats
        if (groupRef.current) {
            groupRef.current.children.forEach((child, i) => {
                if (i === 0 && shockwaveRef.current) return; // Skip shockwave
                
                const p = shards[shockwaveRef.current ? i - 1 : i];
                if (!p) return;
                child.position.addScaledVector(p.dir, p.speed * delta);
                child.scale.multiplyScalar(0.9); // Disparition progressive
                child.rotation.x += delta * 5;
            });
        }

        // Animation de l'onde de choc
        if (shockwaveRef.current) {
            shockwaveRef.current.scale.addScalar(delta * 15);
            if (shockwaveRef.current.material instanceof THREE.MeshBasicMaterial) {
                shockwaveRef.current.material.opacity = Math.max(0, shockwaveRef.current.material.opacity - delta * 4);
            }
        }

        // Flash lumineux
        if (lightRef.current) {
            lightRef.current.intensity = Math.max(0, lightRef.current.intensity - delta * 60);
        }
    });

    return (
        <group ref={groupRef}>
            {/* Onde de choc (Shockwave ring) */}
            <mesh ref={shockwaveRef} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.1, 0.15, 32]} />
                <meshBasicMaterial color={color} transparent opacity={0.8} side={THREE.DoubleSide} />
            </mesh>

            {/* Éclats numériques (Digital Shards) */}
            {shards.map((p, i) => (
                <mesh key={i} scale={[0.02, p.scale, 0.02]} rotation={p.rotation}>
                    <cylinderGeometry args={[1, 1, 1, 6]} />
                    <meshBasicMaterial color={color} />
                </mesh>
            ))}

            <pointLight ref={lightRef} distance={12} decay={2} intensity={40} color={color} />
        </group>
    );
}

const Note: React.FC<NoteProps> = ({ data, zPos }) => {
  const position: [number, number, number] = useMemo(() => {
     return [
         LANE_X_POSITIONS[data.lineIndex],
         LAYER_Y_POSITIONS[data.lineLayer],
         zPos
     ];
  }, [data.lineIndex, data.lineLayer, zPos]);

  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const mainColor = data.lineIndex <= 1 ? "#00f2ff" : "#ff00ea";
  const glowColor = data.lineIndex <= 1 ? "#70eaff" : "#ff70f3";

  useFrame((state) => {
      const t = state.clock.elapsedTime;
      
      // Animation Gyroscopique
      if (ring1Ref.current) ring1Ref.current.rotation.z = t * 2.8;
      if (ring2Ref.current) ring2Ref.current.rotation.x = t * 3.5;
      if (ring3Ref.current) ring3Ref.current.rotation.y = t * 2.0;

      // Aura pulsante
      if (lightRef.current) {
          lightRef.current.intensity = 1.5 + Math.sin(t * 15) * 1.0;
      }
  });

  if (data.missed) return null;

  if (data.hit) {
      return (
          <group position={position}>
              <DigitalImpact color={data.isCorrect ? COLORS.correct : COLORS.wrong} />
          </group>
      );
  }

  return (
    <Float speed={4} rotationIntensity={0.2} floatIntensity={0.3}>
      <group position={position}>
        
        {/* L'AURA */}
        <pointLight ref={lightRef} color={mainColor} distance={5} decay={2} />

        {/* L'ARMATURE (Gyroscopes Fins en Néon) */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[0.7, 0.012, 12, 64]} />
          <meshBasicMaterial color={glowColor} />
        </mesh>
        <mesh ref={ring2Ref}>
          <torusGeometry args={[0.78, 0.008, 12, 64]} />
          <meshBasicMaterial color={glowColor} transparent opacity={0.4} />
        </mesh>
        <mesh ref={ring3Ref}>
          <torusGeometry args={[0.62, 0.008, 12, 64]} />
          <meshBasicMaterial color="white" transparent opacity={0.2} />
        </mesh>

        {/* L'AFFICHAGE */}
        <group position={[0, 0, 0.5]}>
            <Text
              fontSize={1.0}
              color="white"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.07}
              outlineColor={mainColor}
              depthOffset={-1}
            >
              {data.value.toString()}
            </Text>
        </group>
      </group>
    </Float>
  );
};

export default React.memo(Note, (prev, next) => {
    if (next.data.hit) return false; 
    return prev.zPos === next.zPos && prev.data.hit === next.data.hit && prev.data.missed === next.data.missed;
});
