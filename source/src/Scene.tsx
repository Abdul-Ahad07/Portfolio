import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState, pointerState } from './state';

const GOLD = '#c5b47e';
const INK = '#0e0d0b';

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function lerpKeys(keys: [number, number][], p: number) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, v0] = keys[i];
    const [p1, v1] = keys[i + 1];
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0);
      return v0 + (v1 - v0) * t;
    }
  }
  return keys[keys.length - 1][1];
}

/* 5x7 bitmaps for the letters of CREATIVE */
const GLYPHS: Record<string, string[]> = {
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
};

const WORD = 'CREATIVE';

/* 0% hero three-quarter → 25% side → 50% front → 75% back → 100% front */
const ROT_Y: [number, number][] = [
  [0, -0.36],
  [0.2, 0.36],
  [0.45, 0.03],
  [0.74, Math.PI * 0.88],
  [1, 0.1],
];

function makeShadowTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(128, 64, 4, 128, 64, 124);
  g.addColorStop(0, 'rgba(40,32,16,0.24)');
  g.addColorStop(0.55, 'rgba(40,32,16,0.09)');
  g.addColorStop(1, 'rgba(40,32,16,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(cv);
}

function Letters() {
  const group = useRef<THREE.Group>(null);
  const letterRefs = useRef<(THREE.Group | null)[]>([]);
  const { size } = useThree();
  const shadowTex = useMemo(makeShadowTexture, []);

  const reduce = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const cell = 0.18;

  const letters = useMemo(() => {
    const gap = 0.26;
    const letterW = 5 * cell;
    const total = WORD.length * letterW + (WORD.length - 1) * gap;
    const out: { x: number; voxels: [number, number][] }[] = [];
    let x = -total / 2 + letterW / 2;

    for (const ch of WORD) {
      const rows = GLYPHS[ch];
      const voxels: [number, number][] = [];
      rows.forEach((row, r) => {
        for (let c = 0; c < 5; c++) {
          if (row[c] === '1') voxels.push([c - 2, 3 - r]);
        }
      });
      out.push({ x, voxels });
      x += letterW + gap;
    }
    return out;
  }, []);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    const p = reduce ? 0 : scrollState.p;
    const t = state.clock.elapsedTime;
    const mobile = size.width < 768;

    /* desktop: centred on the hero, then slides right so the text stays clear */
    const slide = reduce ? 1 : smooth(0.05, 0.2, p);
    g.position.x = mobile ? 0 : slide * 1.85;
    g.position.y = (mobile ? 1.5 : 1.22 - slide * 0.1) + (reduce ? 0 : Math.sin(t * 0.8) * 0.05);
    g.scale.setScalar(mobile ? 0.33 : 0.64);

    g.rotation.y = (reduce ? -0.3 : lerpKeys(ROT_Y, p)) + pointerState.x * 0.14;
    g.rotation.x = reduce ? 0.04 : -0.03 + pointerState.y * 0.07;

    /* exploded view at 50%: letters drift apart and lift up, clear of the text */
    const e0 = reduce ? 0 : smooth(0.36, 0.5, p) * (1 - smooth(0.68, 0.8, p));
    const e = e0 * (mobile ? 0.6 : 1);
    if (!mobile) g.position.y += e * 0.3;

    letterRefs.current.forEach((L, i) => {
      if (!L) return;
      const base = letters[i].x;
      const dir = i % 2 === 0 ? 1 : -1;
      L.position.x = base * (1 + e * 0.2);
      L.position.y = e * (dir * 0.13);
      L.position.z = e * (dir * 0.32);
      L.rotation.y = e * dir * 0.22;
    });
  });

  return (
    <group ref={group}>
      {/* soft ground shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]}>
        <planeGeometry args={[11, 3.2]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {letters.map((L, i) => (
        <group
          key={i}
          ref={(el) => {
            letterRefs.current[i] = el;
          }}
          position={[L.x, 0, 0]}
        >
          {L.voxels.map(([vx, vy], k) => (
            <mesh key={k} position={[vx * cell, vy * cell, 0]}>
              <boxGeometry args={[cell * 0.95, cell * 0.95, 0.46]} />
              <meshStandardMaterial color={INK} roughness={0.55} metalness={0.25} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export default function Scene() {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="scene">
      <Canvas
        dpr={mobile ? 1 : [1, 1.5]}
        camera={{ position: [0, 0.4, 10], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[4, 6, 6]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[-5, 3, -4]} intensity={2.0} color={GOLD} />
        <pointLight position={[0, -2, 4]} intensity={18} color={GOLD} />
        <Letters />
      </Canvas>
    </div>
  );
}
