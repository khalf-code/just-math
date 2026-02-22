
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Grid, PerspectiveCamera, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { GameStatus, TargetData, HandPositions, DifficultyLevel } from '../types';
import { PLAYER_Z, SPAWN_Z, LANE_X_POSITIONS, LAYER_Y_POSITIONS, LEVEL_CONFIG } from '../constants';
import { generateMathProblem } from '../mathEngine';
import { getBrowserLanguage } from '../translations';
import Note from './Note';
import Saber from './Saber';

// Composant pour les lignes de vitesse arcade (Cyber Tunnel effect)
const SpeedLines = ({ speed }: { speed: number }) => {
    const linesCount = 50;
    const lines = useMemo(() => {
        const temp = [];
        for (let i = 0; i < linesCount; i++) {
            temp.push({
                x: (Math.random() - 0.5) * 20,
                y: Math.random() * 12 - 2,
                z: Math.random() * -60,
                length: Math.random() * 6 + 4,
                speedMod: Math.random() * 15 + 10
            });
        }
        return temp;
    }, []);

    const groupRef = useRef<THREE.Group>(null);

    useFrame((_, delta) => {
        if (groupRef.current) {
            groupRef.current.children.forEach((line, i) => {
                const p = lines[i];
                line.position.z += (speed + p.speedMod) * delta;
                if (line.position.z > 10) {
                    line.position.z = -60;
                }
            });
        }
    });

    return (
        <group ref={groupRef}>
            {lines.map((p, i) => (
                <mesh key={i} position={[p.x, p.y, p.z]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.015, 0.015, p.length, 4]} />
                    <meshBasicMaterial color="#6366f1" transparent opacity={0.25} />
                </mesh>
            ))}
        </group>
    );
};

interface GameSceneProps {
  gameStatus: GameStatus;
  difficulty: DifficultyLevel;
  handPositionsRef: React.MutableRefObject<any>;
  onCorrectAnswer: (isNearMiss?: boolean) => void;
  onWrongAnswer: () => void;
  setProblemDisplay: (q: string) => void;
}

const GameScene: React.FC<GameSceneProps> = ({ 
    gameStatus, 
    difficulty,
    handPositionsRef, 
    onCorrectAnswer,
    onWrongAnswer,
    setProblemDisplay
}) => {
  const [activeTargets, setActiveTargets] = useState<TargetData[]>([]);
  const lang = useMemo(() => getBrowserLanguage(), []);
  
  const lastSpawnTime = useRef(0);
  const problemActive = useRef(false);
  const targetsRef = useRef<TargetData[]>([]); 
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  
  // Shake Params
  const shakeIntensity = useRef(0);
  const shakeDecay = useRef(8); // Vitesse de retour à 0
  
  const speedBonusRef = useRef(0); 
  const correctCountRef = useRef(0); 

  const vecA = useMemo(() => new THREE.Vector3(), []);
  const { speed: baseSpeed, missZ } = LEVEL_CONFIG[difficulty];

  const spawnProblem = (time: number) => {
      const problem = generateMathProblem(difficulty, lang);
      setProblemDisplay(problem.question);
      
      const idBase = `prob-${Math.floor(time * 100)}`;
      const isCorrectLeft = Math.random() > 0.5;

      const target1: TargetData = {
          id: idBase + '-a',
          value: isCorrectLeft ? problem.correctAnswer : problem.wrongAnswer,
          isCorrect: isCorrectLeft,
          time: 0,
          lineIndex: 0,
          lineLayer: 1,
          hit: false,
          missed: false
      };

      const target2: TargetData = {
          id: idBase + '-b',
          value: isCorrectLeft ? problem.wrongAnswer : problem.correctAnswer,
          isCorrect: !isCorrectLeft,
          time: 0,
          lineIndex: 3,
          lineLayer: 1,
          hit: false,
          missed: false
      };

      const newTargets = [target1, target2];
      targetsRef.current = newTargets;
      setActiveTargets(newTargets);
      problemActive.current = true;
  };

  useFrame((state, delta) => {
    if (gameStatus !== GameStatus.PLAYING) return;

    const time = state.clock.elapsedTime;

    // Camera Shake logic améliorée
    if (shakeIntensity.current > 0.001 && cameraRef.current) {
        const shake = shakeIntensity.current;
        // Application du décalage aléatoire
        cameraRef.current.position.x += (Math.random() - 0.5) * shake;
        cameraRef.current.position.y += (Math.random() - 0.5) * shake;
        cameraRef.current.position.z += (Math.random() - 0.5) * shake;
        
        // Décroissance exponentielle basée sur shakeDecay
        shakeIntensity.current = THREE.MathUtils.lerp(shakeIntensity.current, 0, shakeDecay.current * delta);
    } else if (cameraRef.current) {
        // Reset fluide de la position caméra
        cameraRef.current.position.lerp(new THREE.Vector3(0, 1.8, 4), 10 * delta);
    }

    const currentSpeed = baseSpeed + speedBonusRef.current;
    const spawnDelay = Math.max(0.6, 2.4 - (speedBonusRef.current * 0.15));
    
    if (!problemActive.current && (time - lastSpawnTime.current > spawnDelay)) {
        spawnProblem(time);
        lastSpawnTime.current = time;
    }

    const hands = handPositionsRef.current as HandPositions;
    let problemResolved = false;
    const currentTargets = [...targetsRef.current];
    
    for (let i = 0; i < currentTargets.length; i++) {
        const t = currentTargets[i];
        if (t.hit || t.missed) continue;

        t.time += delta;
        const z = SPAWN_Z + (t.time * currentSpeed);

        if (z > missZ) {
            t.missed = true;
            if (t.isCorrect) {
                 onWrongAnswer();
                 // Miss penalty: shake lourd et lent
                 shakeIntensity.current = 0.8;
                 shakeDecay.current = 4;
                 problemResolved = true;
            }
        }

        if (z > PLAYER_Z - 1.5 && z < missZ) {
            const targetPos = vecA.set(
                 LANE_X_POSITIONS[t.lineIndex],
                 LAYER_Y_POSITIONS[t.lineLayer],
                 z
            );

            const leftDist = hands.left ? hands.left.distanceTo(targetPos) : 999;
            const rightDist = hands.right ? hands.right.distanceTo(targetPos) : 999;

            if (leftDist < 1.1 || rightDist < 1.1) {
                t.hit = true;
                t.hitTime = time;
                
                const distToMiss = missZ - z;
                const isNearMiss = distToMiss < 1.5;

                if (t.isCorrect) {
                    onCorrectAnswer(isNearMiss);
                    if (isNearMiss) {
                        // Near Miss: Shake léger et doux
                        shakeIntensity.current = 0.15;
                        shakeDecay.current = 8;
                    } else {
                        // Perfect Hit: Shake explosif et rapide
                        shakeIntensity.current = 0.55;
                        shakeDecay.current = 22; // Décroissance très rapide pour le côté "sec"
                    }
                    
                    correctCountRef.current += 1;
                    if (correctCountRef.current % 3 === 0) {
                        speedBonusRef.current += 0.4;
                    }
                } else {
                    onWrongAnswer();
                    // Erreur: Shake violent et durable
                    shakeIntensity.current = 1.2;
                    shakeDecay.current = 5;
                    speedBonusRef.current = Math.max(0, speedBonusRef.current - 0.8);
                }
                problemResolved = true;
            }
        }
    }

    if (problemResolved && problemActive.current) {
        problemActive.current = false;
        lastSpawnTime.current = time;
    }

    targetsRef.current = currentTargets;
    const visible = currentTargets.filter(t => !t.missed && (!t.hit || (time - (t.hitTime || 0) < 1.0)));
    setActiveTargets(visible);
  });

  const handLeftPos = useRef<THREE.Vector3 | null>(null);
  const handRightPos = useRef<THREE.Vector3 | null>(null);
  const handLeftVel = useRef<THREE.Vector3 | null>(null);
  const handRightVel = useRef<THREE.Vector3 | null>(null);

  useFrame(() => {
     handLeftPos.current = handPositionsRef.current.left;
     handRightPos.current = handPositionsRef.current.right;
     handLeftVel.current = handPositionsRef.current.leftVelocity;
     handRightVel.current = handPositionsRef.current.rightVelocity;
  });

  const renderSpeed = baseSpeed + speedBonusRef.current;

  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 1.8, 4]} fov={60} />
      <color attach="background" args={['#010103']} />
      <fog attach="fog" args={['#010103', 15, 50]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 10, -10]} intensity={2} color="#4f46e5" />
      
      <Environment preset="night" />

      {/* EFFET DE VITESSE TUNNEL */}
      <SpeedLines speed={renderSpeed * 6} />

      {/* GRILLE CYBERPUNK */}
      <Grid 
        position={[0, -0.6, 0]} 
        args={[30, 150]} 
        cellThickness={0.4} 
        cellColor="#1a1645" 
        sectionSize={6} 
        sectionThickness={1.8} 
        sectionColor="#6366f1" 
        fadeDistance={45} 
        infiniteGrid 
      />

      {/* ÉTOILES ET NÉBULOSITÉ */}
      <Stars radius={120} depth={60} count={2500} factor={5} saturation={0.5} fade speed={renderSpeed * 0.5} />

      <Saber type="left" positionRef={handLeftPos} velocityRef={handLeftVel} />
      <Saber type="right" positionRef={handRightPos} velocityRef={handRightVel} />
      
      {activeTargets.map(t => (
          <Note 
            key={t.id} 
            data={t} 
            zPos={SPAWN_Z + (t.time * renderSpeed)} 
          />
      ))}
    </>
  );
};

export default GameScene;
