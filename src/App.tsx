import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { KeyboardBackground } from './components/KeyboardBackground';
import { CustomCursor } from './components/CustomCursor';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { SocialDock } from './components/SocialDock';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { WhatIDo } from './sections/WhatIDo';
import { Experience } from './sections/Experience';
import { Projects } from './sections/Projects';
import { TechStackHub } from './sections/TechStackHub';
import { Education } from './sections/Education';
import { ContactFooter } from './sections/ContactFooter';

const ResumeModal = lazy(() =>
  import('./components/ResumeModal').then((m) => ({ default: m.ResumeModal }))
);

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [ready, setReady] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  const handlePreloaderDone = useCallback(() => {
    setReady(true);
  }, []);

  // Smooth scrolling via Lenis (matching Red1)
  useEffect(() => {
    if (!ready) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [ready]);

  // Safe scroll-reveal animation (never leaves content stuck at opacity: 0!)
  useEffect(() => {
    if (!ready) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.reveal-up');
      items.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0.35 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              once: true,
            },
          }
        );
      });
    });

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [ready]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Preloader onComplete={handlePreloaderDone} />
      <CustomCursor />

      {/* Background Layer 1: 3D wireframe keycap matrix in obsidian-lavender palette */}
      <KeyboardBackground />

      {/* Background Layer 2: Ambient blurred purple-pink orbs */}
      <div className="landing-circle1" aria-hidden="true" />
      <div className="landing-circle2" aria-hidden="true" />
      <div className="nav-fade" aria-hidden="true" />

      {/* Fixed Navigation & Floating Dock */}
      <Navbar />
      <SocialDock onOpenResume={() => setResumeOpen(true)} />

      {/* Main Content */}
      <main id="main-content" className="main-body">
        <div className="container-main">
          <Hero onOpenResume={() => setResumeOpen(true)} />
          <About />
          <WhatIDo />
          <Experience />
          <Projects />
          <TechStackHub />
          <Education />
          <ContactFooter onOpenResume={() => setResumeOpen(true)} />
        </div>
      </main>

      {resumeOpen && (
        <Suspense fallback={null}>
          <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
