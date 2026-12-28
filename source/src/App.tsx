import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollState, pointerState } from './state';
import { PROJECTS } from './projects';

gsap.registerPlugin(ScrollTrigger);

const Scene = lazy(() => import('./Scene'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function Fallback() {
  return (
    <div className="scene fallback" aria-hidden="true">
      <svg viewBox="0 0 400 300" width="min(80vw,560px)">
        <circle cx="200" cy="150" r="70" fill="none" stroke="#C6FF3D" strokeWidth="3" />
        <circle cx="200" cy="150" r="34" fill="#C6FF3D" opacity=".35" />
        <rect x="70" y="60" width="120" height="76" rx="8" fill="#10160a" stroke="#C6FF3D" />
        <rect x="220" y="170" width="120" height="76" rx="8" fill="#10160a" stroke="#C6FF3D" />
      </svg>
    </div>
  );
}

const SKILLS = [
  { name: 'Web Development', meta: 'HTML · CSS · JavaScript · Firebase' },
  { name: 'App Development', meta: 'Android Studio · Capacitor · Node.js' },
  { name: 'AI Agents', meta: 'Gemini · Automation · AI tools' },
  { name: 'UI / UX Design', meta: 'Figma · Canva · Responsive UI' },
];

export default function App() {
  const [webgl] = useState(hasWebGL);

  /* visit counter (pure JS, localStorage) — shared key across all my sites */
  const [visits, setVisits] = useState(0);
  useEffect(() => {
    try {
      const key = 'office_visits';
      const n = parseInt(localStorage.getItem(key) || '0', 10) + 1;
      localStorage.setItem(key, String(n));
      setVisits(n);
    } catch {
      /* storage blocked — ignore */
    }
  }, []);

  const [reduce] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const barRef = useRef<HTMLElement>(null);

  /* preloader */
  const [pre, setPre] = useState(true);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (reduce) {
      setPct(100);
      setPre(false);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const DUR = 1500;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / DUR);
      setPct(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(() => setPre(false), 450);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  /* scroll story: ScrollTrigger scrub -> scrollState.p */
  useEffect(() => {
    if (reduce) {
      scrollState.p = 0;
      return;
    }
    const st = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      onUpdate: (self) => {
        scrollState.p = self.progress;
      },
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    const id = window.setTimeout(refresh, 400);
    return () => {
      st.kill();
      window.removeEventListener('load', refresh);
      window.clearTimeout(id);
    };
  }, [reduce]);

  /* pointer -> camera lean */
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      pointerState.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerState.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce]);

  /* scroll progress bar */
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {pre && (
        <div className="preloader" aria-hidden="true">
          <span className="pre-count">{pct}%</span>
          {pct === 100 && <span className="pre-hello">Hello</span>}
        </div>
      )}

      <div className="progress" aria-hidden="true">
        <i ref={barRef} />
      </div>

      {webgl ? (
        <Suspense fallback={<Fallback />}>
          <Scene />
        </Suspense>
      ) : (
        <Fallback />
      )}

      <header className="nav">
        <a className="brand" href="#top">
          ABDUL<span>.</span>AHAD
        </a>
        <nav>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        {visits > 0 && (
          <span className={'visit-badge' + (visits >= 2 ? ' back' : '')} title="Your visits on this device">
            {visits >= 2 ? 'WELCOME BACK · VISIT ' + String(visits).padStart(2, '0') : 'VISIT 01'}
          </span>
        )}
      </header>

      <main id="top">
        {/* 0% — hero */}
        <section className="panel hero">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <p className="eyebrow">CREATIVE DEVELOPER — BAHAWALPUR, PK</p>
            <h1>
              ABDUL
              <br />
              AHAD
            </h1>
            <p className="lead">
              I build websites, Android apps and AI tools — from the first idea to launch.
            </p>
            <a className="scroll-cue" href="#work">
              Scroll to explore <b>↓</b>
            </a>
          </motion.div>
        </section>

        {/* 4 work stops — the ring turns one card to the front at each */}
        {PROJECTS.map((p, i) => (
          <section className="panel work-panel" id={i === 0 ? 'work' : undefined} key={p.id}>
            <motion.div
              className="content"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ amount: 0.4 }}
              transition={{ duration: 0.7 }}
            >
              <p className="eyebrow">
                {p.n} — {p.meta}
              </p>
              <h2>{p.name}</h2>
              <p className="lead">{p.desc}</p>
              <div className="row">
                <a className="btn primary" href={p.href} target="_blank" rel="noopener">
                  Open {p.name} <span>↗</span>
                </a>
              </div>
              <p className="counter">
                {p.n} / 04
              </p>
            </motion.div>
          </section>
        ))}

        {/* skills */}
        <section className="panel" id="skills">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">05 — SKILLS</p>
            <h2>More than code.</h2>
            <ul className="list">
              {SKILLS.map((s) => (
                <li key={s.name}>
                  <span className="name">{s.name}</span>
                  <em>{s.meta}</em>
                </li>
              ))}
            </ul>
          </motion.div>
        </section>

        {/* contact */}
        <section className="panel" id="contact">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">06 — CONTACT</p>
            <h2>Let&apos;s create something meaningful.</h2>
            <p className="lead">
              Have a project in mind, a question, or just want to talk about an idea? I&apos;d love to
              hear from you.
            </p>
            <div className="row">
              <a className="btn primary" href="https://wa.me/923144005234" target="_blank" rel="noopener">
                WhatsApp me <span>↗</span>
              </a>
              <a className="btn" href="mailto:abdulahad6217647@gmail.com">
                Email <span>↗</span>
              </a>
            </div>
          </motion.div>
        </section>

        <footer className="footer">
          <span>© 2026 Abdul Ahad</span>
          <span className="links">
            <a href="mailto:abdulahad6217647@gmail.com">Email</a>
            <a href="https://wa.me/923144005234" target="_blank" rel="noopener">WhatsApp</a>
          </span>
        </footer>
      </main>
    </>
  );
}
