'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const frames = Array.from({ length: 192 }, (_, i) => `/frames/frame-${String(i + 1).padStart(4, '0')}.jpg`);
const ease = [0.22, 1, 0.36, 1] as const;

function CanvasSequence() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const images = useRef<ImageBitmap[]>([]);
  const [ready, setReady] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] });
  const progress = useTransform(scrollYProgress, [0, 1], [0, frames.length - 1]);

  useEffect(() => {
    let cancelled = false;
    const worker = new Worker('/frame-decoder.js');
    let decoded = 0;
    worker.onmessage = ({ data }) => {
      if (cancelled || data.failed) return;
      images.current[data.index] = data.bitmap;
      decoded += 1;
      if (decoded === 8) setReady(true);
    };
    // Start with the opening frames; then enqueue the rest in small idle batches.
    frames.slice(0, 24).forEach((src, index) => worker.postMessage({ src, index }));
    let cursor = 24;
    const enqueue = () => {
      frames.slice(cursor, cursor + 12).forEach((src, offset) => worker.postMessage({ src, index: cursor + offset }));
      cursor += 12;
      if (cursor < frames.length) window.setTimeout(enqueue, 60);
    };
    enqueue();
    return () => { cancelled = true; worker.terminate(); };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const draw = (index: number) => {
      const canvas = canvasRef.current; const image = images.current[Math.round(index)];
      if (!canvas || !image) return;
      const ctx = canvas.getContext('2d'); if (!ctx) return;
      const ratio = Math.min(window.innerWidth / image.width, window.innerHeight / image.height);
      canvas.width = window.innerWidth * devicePixelRatio; canvas.height = window.innerHeight * devicePixelRatio;
      canvas.style.width = `${window.innerWidth}px`; canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(devicePixelRatio, devicePixelRatio); ctx.fillStyle = '#060606'; ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      const w = image.width * ratio, h = image.height * ratio;
      ctx.drawImage(image, (window.innerWidth - w) / 2, (window.innerHeight - h) / 2, w, h);
    };
    const unsubscribe = progress.on('change', draw);
    draw(0); window.addEventListener('resize', () => draw(progress.get()));
    return () => { unsubscribe(); };
  }, [progress, reduceMotion, ready]);

  return <section ref={containerRef} id="the-watch" className="sequence">
    <div className="sequence-pin">
      {reduceMotion ? <img className="static-watch" src={frames[175]} alt="Astronomia Luxe movement, exploded view" /> : <canvas ref={canvasRef} aria-label="Astronomia Luxe assembly sequence" />}
      {!ready && !reduceMotion && <span className="loading">PREPARING THE MOVEMENT</span>}
      <HeroCopy progress={scrollYProgress} />
      <span className="scroll-hint">SCROLL TO EXPLORE <i /></span>
    </div>
  </section>;
}

function HeroCopy({ progress }: { progress: ReturnType<typeof useScroll>['scrollYProgress'] }) {
  const one = useTransform(progress, [0, .06, .18, .24], [0, 1, 1, 0]);
  const two = useTransform(progress, [.18, .27, .42, .49], [0, 1, 1, 0]);
  const three = useTransform(progress, [.43, .53, .7, .78], [0, 1, 1, 0]);
  const four = useTransform(progress, [.74, .83, .98], [0, 1, 1]);
  return <div className="hero-copy">
    <motion.div style={{ opacity: one }} className="copy copy-center"><p className="eyebrow">ASTRONOMIA LUXE · 2026</p><h1>Astronomia Luxe</h1><p className="tagline">Time, laid bare.</p></motion.div>
    <motion.div style={{ opacity: two }} className="copy copy-left"><p className="eyebrow">THE DIAL</p><h2>A perpetual calendar<br />with nothing to hide.</h2><p>Moonphase, calendar and the passage of days — suspended in full view.</p></motion.div>
    <motion.div style={{ opacity: three }} className="copy copy-right"><p className="eyebrow">THE MOVEMENT</p><h2><em>407</em> components.<br />Zero shortcuts.</h2><p>Twin balance wheels. Ruby jewels. Bridges, finished by hand.</p></motion.div>
    <motion.div style={{ opacity: four }} className="copy copy-left copy-final"><p className="eyebrow">THE COMPLETE WORK</p><h2>Assembled by one watchmaker,<br />start to finish.</h2><a href="#reserve" className="text-link">Reserve yours <span>→</span></a></motion.div>
  </div>;
}

function Nav() { const [scrolled, setScrolled] = useState(false); useEffect(() => { const h = () => setScrolled(scrollY > 24); addEventListener('scroll', h); h(); return () => removeEventListener('scroll', h); }, []); return <nav className={scrolled ? 'nav nav-scrolled' : 'nav'}><a href="#the-watch" className="wordmark">ASTRONOMIA <span>LUXE</span></a><div><a href="#the-watch">The Watch</a><a href="#movement">Movement</a><a href="#reserve">Reserve</a></div></nav>; }

export default function Home() { return <main><Nav /><CanvasSequence /><section id="movement" className="specs section"><p className="eyebrow">TECHNICAL PARTICULARS</p><div className="spec-heading"><h2>Measured in<br /><i>microns.</i></h2><p>A study in balance, held within a case of rose gold.</p></div><dl><div><dt>Movement</dt><dd>Calibre AL-407 · Manual winding</dd></div><div><dt>Complications</dt><dd>Perpetual calendar · Moonphase</dd></div><div><dt>Case</dt><dd>18K rose gold · 42 mm</dd></div><div><dt>Water resistance</dt><dd>30 metres</dd></div><div><dt>Power reserve</dt><dd>72 hours</dd></div></dl></section><section className="macro"><img src={frames[105]} alt="Macro view of the Astronomia Luxe mechanism" /><div><p className="eyebrow">THE VIEW WITHIN</p><p>Every surface has a reason to catch the light.</p></div></section><section className="craft section"><div><p className="eyebrow">THE ATELIER</p><h2>Made slowly,<br />so it lasts.</h2></div><div className="craft-copy"><p>In the Vallée de Joux, a single watchmaker takes the movement from the first placed jewel to its final regulation.</p><p>It is work measured not in output, but in attention: anglage drawn by hand, a mirror-polished screw, a bridge made to reveal rather than conceal.</p><a href="#reserve" className="text-link">Discover the atelier <span>→</span></a></div></section><section id="reserve" className="reserve"><p className="eyebrow">PRIVATE APPOINTMENTS</p><h2>Some moments<br />deserve <i>time.</i></h2><p>Arrange a private viewing with an Astronomia concierge.</p><form><label><span>Your name</span><input type="text" required /></label><label><span>Email address</span><input type="email" required /></label><button type="submit">Request an appointment <b>→</b></button></form></section><footer><span>© 2026 Astronomia Luxe</span><span>Made in Switzerland</span><span>Privacy</span></footer></main>; }
