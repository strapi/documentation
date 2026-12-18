import React, { useEffect, useRef, useState } from 'react';
import AgentBot from '../AgentBot/AgentBot';
import { createFlakes, kickFlakes, stepFlakes } from './globePhysics';
import { prefersReducedMotion } from './season';
import styles from './christmas.module.scss';

// Size of the glass sphere, in CSS pixels; keep in sync with .globeSphere
const SIZE = 150;
const CIRCLE = { cx: SIZE / 2, cy: SIZE / 2, r: SIZE / 2 - 2 };
// The snow rests on the mound Lexi stands on
const FLOOR = SIZE * 0.8;
const MAX_OFFSET = 28;
// Gap under the globe while it floats; keep in sync with .globe
const BOTTOM_GAP = 16;
// How far the base sinks into the snow piled on the footer
const SINK = 3;

/**
 * A snow globe with Lexi inside, in the bottom-right corner of the homepage.
 * It shows when the footer comes into view, and stands on top of it. Dragging
 * it shakes the snow, which then sinks back slowly; a click gives it a small
 * shake.
 */
export default function HomeSnowGlobe() {
  const anchorRef = useRef(null);
  const [shown, setShown] = useState(false);
  const shakerRef = useRef(null);
  const canvasRef = useRef(null);
  const api = useRef({});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const halfChord = Math.sqrt(CIRCLE.r ** 2 - (FLOOR - CIRCLE.cy) ** 2) - 4;
    const flakes = createFlakes(110, SIZE, FLOOR, false, 0.8);
    flakes.forEach((f) => {
      f.x = CIRCLE.cx + (Math.random() * 2 - 1) * halfChord;
    });

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = '#FFFFFF';
      // A faint outline keeps white flakes visible against the pale glass
      ctx.shadowColor = 'rgba(73, 69, 255, 0.55)';
      ctx.shadowBlur = 2;
      flakes.forEach((f) => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    const frame = () => {
      const resting = stepFlakes(flakes, SIZE, FLOOR, CIRCLE);
      draw();
      raf = resting < 1 ? requestAnimationFrame(frame) : 0;
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    draw();

    const calm = prefersReducedMotion();
    api.current = {
      // The water lags behind the glass, so the snow moves against the drag
      drag(dx, dy) {
        if (calm) return;
        flakes.forEach((f) => {
          f.vx += -dx * (0.25 + Math.random() * 0.35) + (Math.random() - 0.5) * 2;
          f.vy += -dy * (0.25 + Math.random() * 0.35) - Math.random() * 1.5;
          f.resting = false;
        });
        run();
      },
      tap() {
        if (calm) return;
        kickFlakes(flakes, CIRCLE.cx, FLOOR, 3.5);
        run();
      },
    };
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const shaker = shakerRef.current;
    let start = null;
    let last = null;
    let moved = 0;
    const place = (x, y, animate) => {
      shaker.style.transition = animate ? 'transform 0.5s cubic-bezier(.3,1.6,.5,1)' : 'none';
      shaker.style.transform = `translate(${x}px, ${y}px) rotate(${x * 0.5}deg)`;
    };
    const clamp = (v) => Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, v));
    const onDown = (e) => {
      shaker.setPointerCapture(e.pointerId);
      start = { x: e.clientX, y: e.clientY };
      last = { x: 0, y: 0 };
      moved = 0;
    };
    const onMove = (e) => {
      if (!start) return;
      const x = clamp(e.clientX - start.x);
      const y = clamp(e.clientY - start.y);
      const dx = x - last.x;
      const dy = y - last.y;
      moved += Math.abs(dx) + Math.abs(dy);
      last = { x, y };
      place(x, y, false);
      if (dx || dy) api.current.drag?.(dx, dy);
    };
    const onUp = () => {
      if (!start) return;
      start = null;
      place(0, 0, true);
      if (moved < 4) api.current.tap?.();
      // The spring back shakes the snow one last time
      else api.current.drag?.(-last.x * 0.3, -last.y * 0.3);
    };
    shaker.addEventListener('pointerdown', onDown);
    shaker.addEventListener('pointermove', onMove);
    shaker.addEventListener('pointerup', onUp);
    shaker.addEventListener('pointercancel', onUp);
    return () => {
      shaker.removeEventListener('pointerdown', onDown);
      shaker.removeEventListener('pointermove', onMove);
      shaker.removeEventListener('pointerup', onUp);
      shaker.removeEventListener('pointercancel', onUp);
    };
  }, []);

  useEffect(() => {
    const anchor = anchorRef.current;
    let raf = 0;
    let footer = null;
    const update = () => {
      raf = 0;
      if (!footer?.isConnected) footer = document.querySelector('footer.footer');
      // The globe only shows once the footer it stands on is on screen
      setShown(!!footer && footer.getBoundingClientRect().top < window.innerHeight);
      // Once the footer shows, the globe stands on it, slightly sunk in the snow
      const lift = footer
        ? Math.max(0, window.innerHeight - BOTTOM_GAP - footer.getBoundingClientRect().top - SINK)
        : 0;
      anchor.style.transform = `translateY(${-lift}px)`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div ref={anchorRef} className={styles.globe} aria-hidden="true">
      <div className={shown ? styles.globeReveal : `${styles.globeReveal} ${styles.globeHidden}`}>
        <div ref={shakerRef} className={styles.globeShaker} title="Shake me!">
          <div className={styles.globeSphere}>
            <div className={styles.globeMound} />
            <div className={styles.globeLexi}>
              <AgentBot state="idle" size={56} shadow={false} props={false} decorative />
            </div>
            <canvas ref={canvasRef} className={styles.globeSnow} />
            <div className={styles.globeShine} />
          </div>
          <div className={styles.globeBase} />
        </div>
      </div>
    </div>
  );
}
