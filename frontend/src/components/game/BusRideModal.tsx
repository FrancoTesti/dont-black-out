import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useLanguage } from '@/context/LanguageContext';
import type { BusChoice, RunView } from '@/types/api';
import { StylizedCharacter } from './scene/ToonPrimitives';

function PassingCityLights() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.z += delta * 26;
    if (groupRef.current.position.z > 16) {
      groupRef.current.position.z -= 16;
    }
  });

  const colors = ['#ffd166', '#38e8ff', '#ff006e', '#a855f7'];
  return (
    <group ref={groupRef}>
      {Array.from({ length: 12 }).map((_, i) => {
        const z = -24 + i * 3.2;
        const c = colors[i % colors.length];
        return (
          <group key={i}>
            <mesh position={[-3.2, 2.0, z]}>
              <boxGeometry args={[0.18, 0.35, 1.4]} />
              <meshBasicMaterial color={c} />
            </mesh>
            <mesh position={[3.2, 2.0, z]}>
              <boxGeometry args={[0.18, 0.35, 1.4]} />
              <meshBasicMaterial color={colors[(i + 1) % colors.length]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function BusCabin({ friends }: { friends: number }) {
  const cabinRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!cabinRef.current) return;
    const t = clock.getElapsedTime();
    cabinRef.current.position.y = Math.sin(t * 7.5) * 0.025;
    cabinRef.current.rotation.z = Math.sin(t * 2.1) * 0.015;
  });

  return (
    <group ref={cabinRef}>
      <ambientLight intensity={0.45} color="#60a5fa" />
      <pointLight position={[0, 2.2, -1]} intensity={10} distance={9} color="#93c5fd" />
      {/* Floor & ceiling */}
      <mesh position={[0, 0, -2]}>
        <boxGeometry args={[2.8, 0.15, 10]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 2.5, -2]}>
        <boxGeometry args={[2.8, 0.15, 10]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Lower side walls */}
      <mesh position={[-1.38, 0.65, -2]}>
        <boxGeometry args={[0.12, 1.2, 10]} />
        <meshStandardMaterial color="#1e3a5f" />
      </mesh>
      <mesh position={[1.38, 0.65, -2]}>
        <boxGeometry args={[0.12, 1.2, 10]} />
        <meshStandardMaterial color="#1e3a5f" />
      </mesh>
      {/* Bus seats */}
      {[-4.2, -2.8, -1.4, 0].map((z) => (
        <group key={z}>
          <mesh position={[-0.85, 0.55, z]}>
            <boxGeometry args={[0.75, 0.85, 0.55]} />
            <meshStandardMaterial color="#1d4ed8" />
          </mesh>
          <mesh position={[0.85, 0.55, z]}>
            <boxGeometry args={[0.75, 0.85, 0.55]} />
            <meshStandardMaterial color="#1d4ed8" />
          </mesh>
        </group>
      ))}
      {/* Friends riding the bus */}
      {friends >= 1 && (
        <StylizedCharacter
          position={[-0.82, 0.12, -2.2]}
          rotationY={2.4}
          shirtColor="#f8fafc"
          jacketColor="#ff3e7f"
          bobSpeed={4}
          bobAmount={0.04}
        />
      )}
      {friends >= 2 && (
        <StylizedCharacter
          position={[0.82, 0.12, -2.5]}
          rotationY={-2.4}
          shirtColor="#38e8ff"
          hairStyle="long"
          bobSpeed={4.5}
          bobAmount={0.04}
        />
      )}
    </group>
  );
}

interface BusRideModalProps {
  run: RunView;
  busy: boolean;
  onComplete: (choice: BusChoice) => void;
}

export function BusRideModal({ run, busy, onComplete }: BusRideModalProps) {
  const { locale } = useLanguage();
  const isEs = locale === 'es';
  const [step, setStep] = useState<'bus' | 'bouncer'>('bus');
  const [choice, setChoice] = useState<BusChoice>('chat');

  const handlePickBus = (c: BusChoice) => {
    setChoice(c);
    setStep('bouncer');
  };

  return (
    <div className="bus-overlay">
      <div className="bus-canvas">
        <Canvas camera={{ fov: 64, position: [0, 1.45, 1.8] }}>
          <color attach="background" args={['#050814']} />
          <BusCabin friends={run.stats.friends} />
          <PassingCityLights />
        </Canvas>
      </div>

      <div className="bus-card">
        {step === 'bus' ? (
          <>
            <span className="scene-phase-pill">
              {isEs ? '🚌 Viajando en el bondi' : '🚌 Bus ride to the club'}
            </span>
            <h2>
              {run.stats.friends > 0
                ? isEs
                  ? 'Camino al boliche con los pibes'
                  : 'Heading to the club with the squad'
                : isEs
                  ? 'Camino al boliche en el bondi'
                  : 'Riding the night bus to the club'}
            </h2>
            <p className="muted-text">
              {isEs
                ? 'Las luces de la ciudad pasan rápido por la ventana. ¿Qué hacés durante el viaje?'
                : 'City lights fly past the window. What do you do during the ride?'}
            </p>
            <div className="bus-choices">
              <button type="button" className="btn btn-primary" onClick={() => handlePickBus('chat')}>
                {isEs
                  ? '💬 Charlar y entrar en onda (+hype, chance +1 amigo)'
                  : '💬 Chat & hype up (+hype, chance +1 friend)'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => handlePickBus('drink')}>
                {isEs
                  ? '🥃 Tomar un último trago en el bondi (+alcohol, +hype)'
                  : '🥃 Take one last road drink (+alcohol, +hype)'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => handlePickBus('rest')}>
                {isEs
                  ? '🎧 Mirar por la ventana y descansar (-alcohol, +energía)'
                  : '🎧 Look out the window & rest (-alcohol, +energy)'}
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="scene-phase-pill">
              {isEs ? '🚪 Puerta del boliche' : '🚪 Club entrance'}
            </span>
            <h2>{isEs ? 'El patovica te frena en la fila' : 'The bouncer stops you at the door'}</h2>
            <p className="bouncer-quote">
              {isEs
                ? '“Buenas noches. DNI físico y entrada QR en mano, por favor.”'
                : '“Good evening. Physical ID and QR ticket in hand, please.”'}
            </p>
            <div className="bouncer-check-row">
              <span className={`check-pill ${run.hasId ? 'is-ok' : 'is-miss'}`}>
                {run.hasId ? '✅ DNI' : isEs ? '❌ Sin DNI' : '❌ Missing ID'}
              </span>
              <span className={`check-pill ${run.hasTicket ? 'is-ok' : 'is-miss'}`}>
                {run.hasTicket
                  ? isEs
                    ? '✅ Entrada QR'
                    : '✅ QR Ticket'
                  : isEs
                    ? '❌ Sin entrada'
                    : '❌ No ticket'}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => onComplete(choice)}
            >
              {run.hasId && run.hasTicket
                ? isEs
                  ? 'Mostrar DNI y entrada y pasar'
                  : 'Show ID & ticket and enter'
                : isEs
                  ? 'Revisar los bolsillos…'
                  : 'Check your pockets…'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
