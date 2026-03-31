'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';

interface Star {
  x: number; y: number;
  size: number; opacity: number; speed: number;
  twinkleSpeed: number; twinkleOffset: number;
}

interface Meteor {
  x: number; y: number;
  length: number; speed: number;
  opacity: number; active: boolean; angle: number;
}

export default function SpaceBackground() {
  const { resolvedTheme } = useTheme();

  // Light mode — return nothing, CSS handles the background
  if (resolvedTheme === 'light') return null;

  return <DarkCanvas />;
}

function DarkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars: Star[] = Array.from({ length: 200 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.05 + 0.01,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    const meteors: Meteor[] = Array.from({ length: 5 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.5,
      length: Math.random() * 80 + 40,
      speed: Math.random() * 8 + 4,
      opacity: 0,
      active: false,
      angle: Math.PI / 4 + (Math.random() * 0.3 - 0.15),
    }));

    let time = 0;
    let lastMeteorTime = 0;

    const spawnMeteor = () => {
      const m = meteors.find(m => !m.active);
      if (!m) return;
      m.x = Math.random() * canvas.width * 0.7;
      m.y = Math.random() * canvas.height * 0.3;
      m.opacity = 1;
      m.active = true;
      m.length = Math.random() * 100 + 60;
      m.speed  = Math.random() * 10 + 6;
    };

    const draw = (ts: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background
      const bg = ctx.createRadialGradient(
        canvas.width * 0.3, canvas.height * 0.3, 0,
        canvas.width * 0.5, canvas.height * 0.5, canvas.width
      );
      bg.addColorStop(0, '#0d0d2b');
      bg.addColorStop(0.4, '#07071a');
      bg.addColorStop(1, '#04040d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Blue nebula
      const neb1 = ctx.createRadialGradient(
        canvas.width * 0.2, canvas.height * 0.3, 0,
        canvas.width * 0.2, canvas.height * 0.3, canvas.width * 0.4
      );
      neb1.addColorStop(0, 'rgba(59,130,246,0.06)');
      neb1.addColorStop(1, 'transparent');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Purple nebula
      const neb2 = ctx.createRadialGradient(
        canvas.width * 0.8, canvas.height * 0.6, 0,
        canvas.width * 0.8, canvas.height * 0.6, canvas.width * 0.5
      );
      neb2.addColorStop(0, 'rgba(139,92,246,0.05)');
      neb2.addColorStop(1, 'transparent');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      stars.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        const op = star.opacity * (0.6 + 0.4 * twinkle);
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${op})`;
        ctx.fill();
        if (star.size > 1.5) {
          const glow = ctx.createRadialGradient(
            star.x, star.y, 0, star.x, star.y, star.size * 3
          );
          glow.addColorStop(0, `rgba(180,200,255,${op * 0.3})`);
          glow.addColorStop(1, 'transparent');
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }
        star.y += star.speed;
        if (star.y > canvas.height) {
          star.y = 0;
          star.x = Math.random() * canvas.width;
        }
      });

      // Meteors
      if (ts - lastMeteorTime > 3000 + Math.random() * 4000) {
        spawnMeteor();
        lastMeteorTime = ts;
      }
      meteors.forEach((meteor) => {
        if (!meteor.active) return;
        const dx = Math.cos(meteor.angle) * meteor.length;
        const dy = Math.sin(meteor.angle) * meteor.length;
        const grad = ctx.createLinearGradient(
          meteor.x, meteor.y, meteor.x - dx, meteor.y - dy
        );
        grad.addColorStop(0,   `rgba(200,220,255,${meteor.opacity})`);
        grad.addColorStop(0.3, `rgba(147,197,253,${meteor.opacity * 0.6})`);
        grad.addColorStop(1,   'transparent');
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(meteor.x - dx, meteor.y - dy);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        meteor.x += Math.cos(meteor.angle) * meteor.speed;
        meteor.y += Math.sin(meteor.angle) * meteor.speed;
        meteor.opacity -= 0.015;
        if (meteor.opacity <= 0 || meteor.x > canvas.width || meteor.y > canvas.height) {
          meteor.active  = false;
          meteor.opacity = 0;
        }
      });

      time++;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}