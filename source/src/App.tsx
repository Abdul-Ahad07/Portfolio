import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollState, pointerState } from './state';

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

/* plain SVG fallback when WebGL is missing */
function Fallback() {
  return (
    <div className="scene fallback" aria-hidden="true">
      <svg viewBox="0 0 600 240" width="min(86vw,720px)">
        <text
          x="300"
          y="170"
          textAnchor="middle"
          fontFamily="Anton, Impact, sans-serif"
          fontSize="150"
          fill="#0e0d0b"
          stroke="#c5b47e"
          strokeWidth="2"
        >
          CREATIVE
        </text>
      </svg>
    </div>
  );
}

const PROJECTS = [
  { n: '02', name: 'ElectraMan', meta: 'Ecommerce · 2025', href: 'https://abdul-ahad07.github.io/electraman.pk/' },
  { n: '03', name: 'Mashriq by Ahmad', meta: 'Websites · 2025', href: 'https://abdul-ahad07.github.io/mashriqbyahmad/index.html' },
  { n: '04', name: 'GenomeLab', meta: 'Tools · 2025', href: 'https://abdul-ahad07.github.io/genomelab.pk/' },
];

const SKILLS = [
  { name: 'Web Development', meta: 'HTML · CSS · JavaScript · Firebase' },
  { name: 'App Development', meta: 'Android Studio · Capacitor · Node.js' },
  { name: 'AI Agents', meta: 'Gemini · Automation · AI tools' },
  { name: 'UI / UX Design', meta: 'Figma · Canva · Responsive UI' },
];

export default function App() {
  const [webgl] = useState(hasWebGL);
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
      else window.setTimeout(() => setPre(false), 500);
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

  /* pointer -> 3D lean */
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
        <a className="brand" href="#top">Abdul Ahad</a>
        <nav>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        {/* 0% — hero */}
        <section className="panel hero">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <p className="eyebrow">BAHAWALPUR, PAKISTAN</p>
            <h1>DEVELOPER</h1>
            <p className="tags">
              <span>VISUALS</span><i>•</i><span>CODE</span><i>•</i><span>EXPERIENCE</span>
            </p>
            <p className="lead">
              Developer &amp; Designer — I build websites, Android apps and AI tools, end to end.
            </p>
            <div className="row">
              <a className="btn primary" href="#work">See my work ↓</a>
            </div>
          </motion.div>
        </section>

        {/* 25% — work */}
        <section className="panel" id="work">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">01 — WORK</p>
            <h2>Work that speaks.</h2>

            <a
              className="featured"
              href="https://abdul-ahad07.github.io/"
              target="_blank"
              rel="noopener"
            >
              <span className="featured-badge">NEW</span>
              <span className="featured-kicker"><i>01</i> FLAGSHIP PROJECT</span>
              <strong>MILI AI</strong>
              <span className="featured-desc">
                My AI assistant app for Android &amp; Windows — try it live on my site.
              </span>
              <span className="featured-cta">
                Open MILI AI <b>↗</b>
              </span>
            </a>

            <ul className="list">
              {PROJECTS.map((p) => (
                <li key={p.name}>
                  <a href={p.href} target="_blank" rel="noopener">
                    <span className="num">{p.n}</span>
                    <span className="name">{p.name}</span>
                    <em>{p.meta}</em>
                    <b>↗</b>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </section>

        {/* 50% — exploded view */}
        <section className="panel" id="parts">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">02 — WHAT I DO</p>
            <h2>Three parts. One builder.</h2>
            <div className="parts">
              <div className="part">
                <span>SCREEN</span>
                <b>Websites</b>
                <p>Fast, responsive front-ends with clean structure.</p>
              </div>
              <div className="part">
                <span>KEYBOARD</span>
                <b>Android apps</b>
                <p>Built end to end — from idea to a working APK.</p>
              </div>
              <div className="part">
                <span>CHIP</span>
                <b>AI tools</b>
                <p>AI agents and automations for real business work.</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 75% — skills */}
        <section className="panel" id="skills">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">03 — SKILLS</p>
            <h2>More than code.</h2>
            <ul className="list">
              {SKILLS.map((s) => (
                <li key={s.name} className="static">
                  <span className="name">{s.name}</span>
                  <em>{s.meta}</em>
                </li>
              ))}
            </ul>
          </motion.div>
        </section>

        {/* 100% — contact */}
        <section className="panel" id="contact">
          <motion.div
            className="content"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.4 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow">04 — CONTACT</p>
            <h2>Let&apos;s create something meaningful.</h2>
            <p className="lead">
              Have a project in mind, a question, or simply want to talk about an idea? I&apos;d love to
              hear from you.
            </p>
            <div className="row">
              <a className="btn primary" href="https://wa.me/923144005234" target="_blank" rel="noopener">
                WhatsApp me ↗
              </a>
              <a className="btn" href="mailto:abdulahad6217647@gmail.com">
                Email ↗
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
