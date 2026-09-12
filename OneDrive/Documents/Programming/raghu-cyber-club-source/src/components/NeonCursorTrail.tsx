'use client';

import { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
  time: number;
  speed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  decay: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  decay: number;
}

export function NeonCursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Disable on touch devices or if reduced motion is requested
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Enable custom cursor CSS on body
    document.body.classList.add('custom-cursor-active');

    let animId: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Mouse state
    let mouseX = -100;
    let mouseY = -100;
    let lastX = -100;
    let lastY = -100;
    let isMouseInWindow = false;
    let isHoveringInteractive = false;
    let hoverScale = 0; // Lerps to 1 when hovering interactive elements

    // Collection of trail points, particles, and click ripples
    const history: Point[] = [];
    const particles: Particle[] = [];
    const ripples: Ripple[] = [];

    // Max trail age in ms
    const TRAIL_LIFESPAN = 380;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      isMouseInWindow = true;

      const dx = x - (lastX < 0 ? x : lastX);
      const dy = y - (lastY < 0 ? y : lastY);
      const speed = Math.hypot(dx, dy);

      mouseX = x;
      mouseY = y;
      lastX = x;
      lastY = y;

      const now = performance.now();
      history.push({ x, y, time: now, speed });

      // Spawn micro-particles on faster movement
      if (speed > 6) {
        const count = Math.min(Math.floor(speed / 8), 2);
        for (let i = 0; i < count; i++) {
          const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.2;
          const particleSpeed = (Math.random() * 1.2 + 0.3) * (speed * 0.1);
          particles.push({
            x: x + (Math.random() - 0.5) * 4,
            y: y + (Math.random() - 0.5) * 4,
            vx: -Math.cos(angle) * particleSpeed + (Math.random() - 0.5) * 0.8,
            vy: -Math.sin(angle) * particleSpeed + (Math.random() - 0.5) * 0.8,
            size: Math.random() * 1.5 + 1.0,
            alpha: 0.9,
            maxAlpha: 0.9,
            decay: Math.random() * 0.04 + 0.035,
          });
        }
      }

      // Check if mouse target is interactive
      const target = e.target as HTMLElement | null;
      if (target) {
        isHoveringInteractive = !!target.closest(
          'button, a, input, textarea, select, [role="button"], [role="tab"], .tool-card, .domain-node, .event-card, .person-card, .quick-dirs button'
        );
      }
    };

    const onPointerLeave = () => {
      isMouseInWindow = false;
    };

    const onPointerEnter = (e: PointerEvent) => {
      isMouseInWindow = true;
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const onPointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 4,
        maxRadius: 28,
        alpha: 0.95,
        decay: 0.045,
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('pointerenter', onPointerEnter);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    // Animation Loop
    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // Lerp hover scale
      const targetHoverScale = isHoveringInteractive ? 1 : 0;
      hoverScale += (targetHoverScale - hoverScale) * 0.18;

      // Filter trail points based on lifespan
      while (history.length > 0 && now - history[0].time > TRAIL_LIFESPAN) {
        history.shift();
      }

      // Draw Neon Trail
      if (history.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < history.length; i++) {
          const p1 = history[i - 1];
          const p2 = history[i];

          const ageFactor = (now - p2.time) / TRAIL_LIFESPAN; // 0 (new) to 1 (old)
          const progress = 1 - Math.max(0, Math.min(1, ageFactor)); // 1 (head) to 0 (tail)

          if (progress <= 0) continue;

          // Speed influence
          const speedBoost = Math.min(p2.speed * 0.03, 1.5);
          const widthVal = (progress * 3.8 + 0.4) * (1 + speedBoost * 0.2);
          const alphaVal = Math.pow(progress, 1.4) * 0.85;

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);

          ctx.strokeStyle = `rgba(57, 255, 136, ${alphaVal.toFixed(3)})`;
          ctx.lineWidth = widthVal;
          ctx.shadowColor = '#00ff66';
          ctx.shadowBlur = (6 + speedBoost * 8) * progress;

          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw Micro Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.fillStyle = `rgba(57, 255, 136, ${p.alpha.toFixed(3)})`;
        ctx.shadowColor = '#00ff66';
        ctx.shadowBlur = 6 * p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Click Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.16 + 0.5;
        r.alpha -= r.decay;

        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.strokeStyle = `rgba(0, 255, 102, ${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#00ff66';
        ctx.shadowBlur = 10 * r.alpha;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw Cursor Head & Interactive Outer Ring
      if (isMouseInWindow && mouseX >= 0 && mouseY >= 0) {
        ctx.save();

        // Outer Interactive Glow Ring
        if (hoverScale > 0.01) {
          const ringRadius = 5 + hoverScale * 11; // Expands to ~16px
          const ringAlpha = hoverScale * 0.85;

          ctx.strokeStyle = `rgba(57, 255, 136, ${ringAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.shadowColor = '#00ff66';
          ctx.shadowBlur = 12 * hoverScale;
          ctx.beginPath();
          ctx.arc(mouseX, mouseY, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Core Neon Green Cursor Dot
        const dotRadius = 3.5 + hoverScale * 1.5;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00ff66';
        ctx.shadowBlur = 14 + hoverScale * 6;

        ctx.beginPath();
        ctx.arc(mouseX, mouseY, dotRadius, 0, Math.PI * 2);
        ctx.fill();

        // Neon Green Outer Aura on Cursor Dot
        ctx.fillStyle = `rgba(57, 255, 136, ${0.9 + hoverScale * 0.1})`;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, dotRadius * 0.7, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('pointerenter', onPointerEnter);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 99999,
      }}
    />
  );
}
