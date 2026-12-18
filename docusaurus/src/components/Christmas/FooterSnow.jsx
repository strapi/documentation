import React, { useEffect, useRef } from 'react';
import { useLocation } from '@docusaurus/router';
import styles from './christmas.module.scss';

// Width of one column of the snow pile, in CSS pixels
const BIN = 6;
const MAX_PILE = 22;
const MAX_FLAKES = 140;

const COLORS = {
  light: { flake: 'rgba(140, 156, 214, 0.85)', pile: '#FFFFFF', edge: 'rgba(140, 156, 214, 0.55)' },
  dark: { flake: 'rgba(255, 255, 255, 0.9)', pile: '#EEF1FF', edge: 'rgba(255, 255, 255, 0.35)' },
};

/**
 * Snow that starts falling once the footer scrolls into view, and piles up on
 * the top edge of the footer. The pile starts over on every page.
 */
export default function FooterSnow() {
  const canvasRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let pile = new Float32Array(0);
    const flakes = [];
    let footer = null;
    let footerVisible = false;
    let raf = 0;
    let t = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pile = new Float32Array(Math.ceil(width / BIN) + 2);
    };

    const addSnow = (bin, amount) => {
      [[0, 1], [-1, 0.6], [1, 0.6], [-2, 0.25], [2, 0.25]].forEach(([offset, share]) => {
        const i = bin + offset;
        if (i >= 0 && i < pile.length) pile[i] = Math.min(MAX_PILE, pile[i] + amount * share);
      });
    };

    const spawn = () => {
      flakes.push({
        x: Math.random() * width,
        y: -8,
        r: 1.2 + Math.random() * 2,
        vy: 0.6 + Math.random() * 1.1,
        sway: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      });
    };

    const drawPile = (groundY, colors) => {
      if (groundY > height + MAX_PILE || groundY < -MAX_PILE) return;
      ctx.beginPath();
      ctx.moveTo(0, groundY + 2);
      ctx.lineTo(0, groundY - pile[0]);
      for (let i = 1; i < pile.length; i += 1) {
        const x = i * BIN;
        const prevX = (i - 1) * BIN;
        ctx.quadraticCurveTo(prevX, groundY - pile[i - 1], (prevX + x) / 2, groundY - (pile[i - 1] + pile[i]) / 2);
      }
      ctx.lineTo(width, groundY + 2);
      ctx.closePath();
      ctx.fillStyle = colors.pile;
      ctx.shadowColor = colors.edge;
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = -1;
      ctx.fill();
      ctx.shadowColor = 'transparent';
    };

    const frame = () => {
      t += 1;
      ctx.clearRect(0, 0, width, height);
      if (!footer?.isConnected) footer = document.querySelector('footer.footer');
      const groundY = footer ? footer.getBoundingClientRect().top : Infinity;
      const colors = COLORS[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];

      if (footerVisible && flakes.length < MAX_FLAKES && Math.random() < 0.6) spawn();

      ctx.fillStyle = colors.flake;
      for (let i = flakes.length - 1; i >= 0; i -= 1) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += Math.sin(t * 0.02 + f.phase) * f.sway;
        const bin = Math.round(f.x / BIN);
        const surface = groundY - (pile[bin] || 0);
        if (f.y + f.r >= surface && f.y - f.r < groundY) {
          addSnow(bin, f.r * 0.35);
          flakes.splice(i, 1);
        } else if (f.y > height + 10 || f.x < -10 || f.x > width + 10) {
          flakes.splice(i, 1);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      drawPile(groundY, colors);

      // Keep animating while snow falls or the pile is on screen
      if (footerVisible || flakes.length) raf = requestAnimationFrame(frame);
      else raf = 0;
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    resize();
    const observer = new IntersectionObserver(([entry]) => {
      footerVisible = entry.isIntersecting;
      if (footerVisible) start();
    });
    const watchFooter = () => {
      footer = document.querySelector('footer.footer');
      if (footer) observer.observe(footer);
      return !!footer;
    };
    // The footer can render after this component on the first load
    let retry = 0;
    if (!watchFooter()) retry = window.setInterval(() => watchFooter() && window.clearInterval(retry), 500);

    const onResize = () => {
      resize();
      start();
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(retry);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [pathname]);

  return <canvas ref={canvasRef} className={styles.footerSnow} aria-hidden="true" />;
}
