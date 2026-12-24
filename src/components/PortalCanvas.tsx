import { useEffect, useRef } from 'react';

/**
 * Real-time 3D Perspective Wireframe Vortex / Tunnel Portal
 * Concentric polygonal rings receding toward a luminous lavender-pink / warm-gold core,
 * longitudinal wireframe tunnel ribs, slow rotational drift, floating energy particles,
 * and subtle mouse parallax — zero external video dependency, crisp at any resolution.
 */
export function PortalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = false;
    let rafId = 0;

    // Gentle pointer parallax toward portal center
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const handleMove = (e: MouseEvent) => {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMove, { passive: true });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Floating sparks emitted from portal core
    const particleCount = 65;
    const particles = Array.from({ length: particleCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      z: Math.random(),
      speed: 0.08 + Math.random() * 0.14,
      radiusScale: 0.35 + Math.random() * 0.85,
      size: 0.9 + Math.random() * 2.1,
      hueMix: Math.random(),
    }));

    const ringCount = 20;
    const sides = 24;
    let startTime = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // Deep ambient backdrop matching #0b080c with rich purple glow
      const cx = width * 0.5 + pointer.x * 28;
      const cy = height * 0.56 + pointer.y * 18;
      const maxR = Math.hypot(width, height) * 0.62;

      const bgGrad = ctx.createRadialGradient(cx, cy, maxR * 0.02, cx, cy, maxR);
      bgGrad.addColorStop(0, 'rgba(255, 224, 198, 0.32)');
      bgGrad.addColorStop(0.11, 'rgba(251, 141, 255, 0.28)');
      bgGrad.addColorStop(0.28, 'rgba(168, 124, 255, 0.22)');
      bgGrad.addColorStop(0.55, 'rgba(84, 0, 255, 0.11)');
      bgGrad.addColorStop(1, 'rgba(11, 8, 12, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Secondary wide atmospheric bloom
      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(width, height) * 0.32);
      coreGlow.addColorStop(0, 'rgba(255, 240, 224, 0.42)');
      coreGlow.addColorStop(0.22, 'rgba(220, 175, 255, 0.25)');
      coreGlow.addColorStop(0.55, 'rgba(127, 64, 255, 0.12)');
      coreGlow.addColorStop(1, 'rgba(11, 8, 12, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      const flowSpeed = prefersReducedMotion ? 0 : elapsed * 0.18;
      const rot = prefersReducedMotion ? 0 : elapsed * 0.07;

      // Compute ring vertex positions in perspective
      const ringVerts: { x: number; y: number }[][] = [];
      const ringDepths: number[] = [];

      for (let i = 0; i < ringCount; i++) {
        // Depth z from 0 (far core) to 1 (near camera)
        const rawZ = (i / ringCount + flowSpeed) % 1;
        // Exponential flare gives dramatic tunnel/vortex depth
        const depth = Math.pow(rawZ, 2.35);
        const radius = 14 + depth * maxR * 0.96;
        const twist = rot + (1 - rawZ) * 0.55;

        const verts: { x: number; y: number }[] = [];
        for (let s = 0; s < sides; s++) {
          const theta = (s / sides) * Math.PI * 2 + twist;
          const x = cx + Math.cos(theta) * radius * 1.18;
          const y = cy + Math.sin(theta) * radius * 0.82;
          verts.push({ x, y });
        }
        ringVerts.push(verts);
        ringDepths.push(rawZ);
      }

      // Sort back to front so depth opacity feels natural
      const order = ringDepths
        .map((z, idx) => ({ z, idx }))
        .sort((a, b) => a.z - b.z);

      // Draw longitudinal wireframe ribs connecting successive rings
      ctx.lineWidth = 1;
      for (let k = 0; k < order.length - 1; k++) {
        const cur = order[k];
        const nxt = order[k + 1];
        const vA = ringVerts[cur.idx];
        const vB = ringVerts[nxt.idx];
        const alpha = Math.min(0.45, Math.sin(cur.z * Math.PI) * 0.42);
        if (alpha <= 0.01) continue;

        ctx.strokeStyle = `rgba(194, 164, 255, ${(alpha * 0.72).toFixed(3)})`;
        ctx.beginPath();
        for (let s = 0; s < sides; s++) {
          ctx.moveTo(vA[s].x, vA[s].y);
          ctx.lineTo(vB[s].x, vB[s].y);
        }
        ctx.stroke();
      }

      // Draw concentric polygonal vortex rings
      for (let k = 0; k < order.length; k++) {
        const { z, idx } = order[k];
        const verts = ringVerts[idx];
        const fade = Math.sin(z * Math.PI);
        const alpha = Math.max(0.03, fade * 0.62);

        // Inner rings glow warm magenta/lavender; outer rings cool electric violet
        const rCol = Math.round(238 - z * 65);
        const gCol = Math.round(182 - z * 55);
        const bCol = 255;

        ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.75 + z * 1.15;
        ctx.beginPath();
        for (let s = 0; s < sides; s++) {
          if (s === 0) ctx.moveTo(verts[s].x, verts[s].y);
          else ctx.lineTo(verts[s].x, verts[s].y);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Draw subtle glowing radial core rings right behind the pyramid apex
      for (let g = 1; g <= 3; g++) {
        const pulse = prefersReducedMotion ? 1 : 1 + Math.sin(elapsed * 1.8 + g) * 0.05;
        const rx = (34 + g * 28) * pulse;
        const ry = rx * 0.7;
        ctx.strokeStyle = `rgba(251, 198, 255, ${(0.28 / g).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Floating energy particles rushing outward from the portal
      for (const p of particles) {
        const pz = prefersReducedMotion ? p.z : (p.z + elapsed * p.speed) % 1;
        const depth = Math.pow(pz, 2.0);
        const dist = 12 + depth * maxR * 0.78 * p.radiusScale;
        const theta = p.angle + (prefersReducedMotion ? 0 : elapsed * 0.08);
        const px = cx + Math.cos(theta) * dist * 1.15;
        const py = cy + Math.sin(theta) * dist * 0.8;
        const alpha = Math.sin(pz * Math.PI) * 0.85;

        ctx.fillStyle =
          p.hueMix > 0.55
            ? `rgba(251, 185, 255, ${alpha.toFixed(3)})`
            : p.hueMix > 0.2
            ? `rgba(194, 164, 255, ${alpha.toFixed(3)})`
            : `rgba(255, 224, 188, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (0.5 + depth * 0.8), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Draw first frame immediately
    draw(performance.now());

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !prefersReducedMotion && !rafId) {
          startTime = performance.now();
          const tick = (t: number) => {
            if (!visible) {
              rafId = 0;
              return;
            }
            draw(t);
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="portal-canvas" aria-hidden="true" />;
}
