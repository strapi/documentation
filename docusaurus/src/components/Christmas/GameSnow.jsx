import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion, useChristmas } from './season';
import styles from './christmas.module.scss';

const FLAKES = 70;
// Height of the game's ground strip, where the flakes land; keep in sync with
// .ground in notFound.module.scss
const GROUND = 28;
// Deepest the snow on the ground gets, in px, and how much each landing flake
// adds: about 25 seconds of play to reach the maximum. Deeper snow would hide
// the obstacles Lexi can still trip on
export const SNOW_MAX = 16;
const PER_FLAKE = 0.045;

const COLORS = {
  light: { flake: 'rgba(140, 156, 214, 0.8)', pile: '#F4F6FD', edge: 'rgba(120, 135, 200, 0.6)' },
  dark: { flake: 'rgba(255, 255, 255, 0.85)', pile: '#EEF1FF', edge: 'rgba(255, 255, 255, 0.3)' },
};

/**
 * Snow falling over a mini game, drifting left as if the runner ran into the
 * wind. Fills its positioned parent.
 *
 * `snow` is a ref shared with the game: the game sets `running` and `speed`
 * (px/s), and reads `depth`, the snow piled on the ground, which only builds
 * up while a game runs. The pile scrolls with the ground at the game's speed.
 */
export default function GameSnow({ snow }) {
  const christmas = useChristmas();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!christmas || prefersReducedMotion()) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawn = (anywhere) => ({
      x: Math.random() * (width + 60),
      y: anywhere ? Math.random() * height : -6,
      r: 1 + Math.random() * 1.8,
      vy: 25 + Math.random() * 35,
      vx: -(20 + Math.random() * 40),
      phase: Math.random() * Math.PI * 2,
    });
    const flakes = Array.from({ length: FLAKES }, () => spawn(true));
    let scroll = 0;

    // Bumpy top of the snow, scrolling left with the ground
    const pileTop = (x, depth) =>
      height - GROUND - depth * (0.8 + 0.14 * Math.sin((x + scroll) / 19) + 0.06 * Math.sin((x + scroll) / 7));

    const drawPile = (depth, colors) => {
      if (depth < 0.3) return;
      ctx.beginPath();
      ctx.moveTo(0, height - GROUND + 3);
      for (let x = 0; x <= width; x += 4) ctx.lineTo(x, pileTop(x, depth));
      ctx.lineTo(width, height - GROUND + 3);
      ctx.closePath();
      ctx.fillStyle = colors.pile;
      ctx.shadowColor = colors.edge;
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = -1;
      ctx.fill();
      ctx.shadowColor = 'transparent';
    };

    let raf = 0;
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const state = snow?.current;
      if (state?.running) scroll += (state.speed || 0) * dt;
      const depth = state?.depth || 0;
      const colors = COLORS[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = colors.flake;
      flakes.forEach((f, i) => {
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(now / 600 + f.phase) * 12) * dt;
        if (f.y > pileTop(f.x, depth)) {
          if (state?.running) state.depth = Math.min(SNOW_MAX, state.depth + PER_FLAKE);
          flakes[i] = spawn(false);
        } else if (f.x < -6) {
          flakes[i] = spawn(false);
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      drawPile(depth, colors);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [christmas, snow]);

  if (!christmas) return null;
  return <canvas ref={canvasRef} className={styles.gameSnow} aria-hidden="true" />;
}
