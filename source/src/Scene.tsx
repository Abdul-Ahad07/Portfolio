import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState, pointerState } from './state';
import { PROJECTS } from './projects';

const ACCENT = '#C6FF3D';
const RING_R = 3.7;
const CARD_W = 3.0;
const CARD_H = 1.875;

const hover = { i: -1 };

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/* ---------- MILI AI card drawn on a canvas ---------- */
function makeMiliTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 640;
  const c = cv.getContext('2d')!;

  const g = c.createLinearGradient(0, 0, 1024, 640);
  g.addColorStop(0, '#0a1204');
  g.addColorStop(0.55, '#132005');
  g.addColorStop(1, '#07090a');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 640);

  /* glow orb */
  const rg = c.createRadialGradient(820, 300, 10, 820, 300, 260);
  rg.addColorStop(0, 'rgba(198,255,61,0.55)');
  rg.addColorStop(0.45, 'rgba(198,255,61,0.14)');
  rg.addColorStop(1, 'rgba(198,255,61,0)');
  c.fillStyle = rg;
  c.fillRect(0, 0, 1024, 640);

  c.strokeStyle = 'rgba(198,255,61,0.55)';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(820, 300, 120, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.arc(820, 300, 172, 0.4, 2.6);
  c.stroke();

  c.fillStyle = '#C6FF3D';
  c.font = '600 28px Inter, Arial, sans-serif';
  c.fillText('FLAGSHIP PROJECT', 64, 96);

  c.fillStyle = '#F2F4EF';
  c.font = '400 150px Anton, Impact, sans-serif';
  c.fillText('MILI AI', 56, 300);

  c.fillStyle = '#9DAA8C';
  c.font = '500 34px Inter, Arial, sans-serif';
  c.fillText('AI assistant for Android & Windows', 64, 372);
  c.fillText('Voice · Agents · Tools', 64, 420);

  c.fillStyle = '#C6FF3D';
  c.font = '600 30px Inter, Arial, sans-serif';
  c.fillText('abdul-ahad07.github.io  ↗', 64, 560);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function useImageTexture(url?: string) {
  return useMemo(() => {
    if (!url) return null;
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [url]);
}

function Card({ i, tex, href }: { i: number; tex: THREE.Texture; href: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const angle = (i / PROJECTS.length) * Math.PI * 2;

  useFrame(() => {
    if (!mesh.current) return;
    const target = hover.i === i ? 1.12 : 1;
    const s = mesh.current.scale.x + (target - mesh.current.scale.x) * 0.15;
    mesh.current.scale.setScalar(s);
  });

  return (
    <group
      position={[Math.sin(angle) * RING_R, 0, Math.cos(angle) * RING_R]}
      rotation={[0, angle, 0]}
    >
      <mesh
        ref={mesh}
        onClick={(e) => {
          e.stopPropagation();
          window.open(href, '_blank', 'noopener');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hover.i = i;
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          hover.i = -1;
          document.body.style.cursor = '';
        }}
      >
        <planeGeometry args={[CARD_W, CARD_H]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>

      {/* accent frame */}
      <mesh position={[0, 0, -0.03]}>
        <planeGeometry args={[CARD_W + 0.12, CARD_H + 0.12]} />
        <meshBasicMaterial color={ACCENT} />
      </mesh>
    </group>
  );
}

function Ring() {
  const ring = useRef<THREE.Group>(null);
  const { size } = useThree();

  const textures = useMemo(() => {
    const mili = makeMiliTexture();
    return PROJECTS.map((p, i) => (i === 0 ? mili : null));
  }, []);

  const loaded = PROJECTS.map((p, i) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const t = useImageTexture(p.img);
    return t || textures[i];
  });

  const reduce = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useFrame((state) => {
    const g = ring.current;
    if (!g) return;

    const p = reduce ? 0.1667 : scrollState.p;
    const mobile = size.width < 768;

    /* scroll -> which card faces the camera */
    const t = Math.min(1.3333, Math.max(0, (p - 1 / 6) / 0.5));
    let angle = t * (3 * Math.PI) / 2;
    angle -= (1 - smooth(0.02, 0.17, p)) * 0.28;

    g.rotation.y = -angle + pointerState.x * 0.06;
    g.position.x = mobile ? 0 : 2.15;
    g.position.y = mobile ? 1.15 : -0.05;
    g.scale.setScalar(mobile ? 0.48 : 0.92);

    /* gentle float */
    g.position.y += reduce ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.06;
  });

  return (
    <group ref={ring}>
      {PROJECTS.map((p, i) => (
        <Card key={p.id} i={i} tex={loaded[i]} href={p.href} />
      ))}
    </group>
  );
}

/* ---------- glowing core in the middle of the ring ---------- */
function Core() {
  const g = useRef<THREE.Group>(null);
  const wire = useRef<THREE.Mesh>(null);
  const { size } = useThree();

  const glow = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const c = cv.getContext('2d')!;
    const rg = c.createRadialGradient(128, 128, 4, 128, 128, 126);
    rg.addColorStop(0, 'rgba(198,255,61,0.55)');
    rg.addColorStop(0.4, 'rgba(198,255,61,0.16)');
    rg.addColorStop(1, 'rgba(198,255,61,0)');
    c.fillStyle = rg;
    c.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(cv);
  }, []);

  const reduce = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = reduce ? 0 : scrollState.p;
    const mobile = size.width < 768;

    if (wire.current) {
      wire.current.rotation.y = t * 0.25;
      wire.current.rotation.x = t * 0.12;
    }
    if (g.current) {
      g.current.position.x = mobile ? 0 : 2.15;
      g.current.position.y = mobile ? 1.15 : -0.05;
      g.current.scale.setScalar((mobile ? 0.48 : 0.92) * (0.55 + (1 - smooth(0.05, 0.22, p)) * 0.45));
    }
  });

  return (
    <group ref={g}>
      <sprite scale={[5.2, 5.2, 1]}>
        <spriteMaterial map={glow} transparent depthWrite={false} opacity={0.85} />
      </sprite>

      <mesh ref={wire}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshBasicMaterial color={ACCENT} wireframe transparent opacity={0.55} />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshStandardMaterial
          color="#0c1404"
          emissive={ACCENT}
          emissiveIntensity={1.3}
          roughness={0.25}
          metalness={0.5}
        />
      </mesh>
    </group>
  );
}

/* ---------- particles ---------- */
function Dust() {
  const ref = useRef<THREE.Points>(null);

  const geo = useMemo(() => {
    const n = 380;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 13;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.012;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        color={ACCENT}
        size={0.028}
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ---------- camera leans with the mouse ---------- */
function Rig() {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.x += (pointerState.x * 0.7 - camera.position.x) * 0.05;
    camera.position.y += (1.0 + pointerState.y * 0.3 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene() {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="scene">
      <Canvas
        dpr={mobile ? 1 : [1, 1.5]}
        camera={{ position: [0, 1.0, 9.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 5, 6]} intensity={1.6} color="#ffffff" />
        <pointLight position={[0, 0, 2]} intensity={22} color={ACCENT} />

        <Dust />
        <Core />
        <Ring />
        <Rig />
      </Canvas>
    </div>
  );
}
