import React, { useEffect, useState } from 'react';
import AgentBot from '../AgentBot/AgentBot';
import { prefersReducedMotion } from './season';
import styles from './christmas.module.scss';

const SECRET = 'hohoho';
const RIDE = 5000;
// Room above the convoy for Lexi's speech bubble, and height of the convoy,
// so the whole ride stays on screen
const BUBBLE_ROOM = 34;
const CONVOY_HEIGHT = 50;

// Every ride starts from a random side, at a random height of the window
const drawRide = (n) => ({
  n,
  leftToRight: Math.random() < 0.5,
  top: BUBBLE_ROOM + Math.random() * Math.max(0, window.innerHeight - CONVOY_HEIGHT - BUBBLE_ROOM),
});

const isTyping = (el) =>
  el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

/**
 * Typing "hohoho" anywhere on the page (outside a text field) sends Lexi,
 * wearing its Santa hat, across the screen in a reindeer-drawn sleigh. Each
 * ride goes left or right at random, at a random height.
 */
export default function Sleigh() {
  const [ride, setRide] = useState(null);

  useEffect(() => {
    let typed = '';
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(document.activeElement)) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-SECRET.length);
      if (typed === SECRET) {
        typed = '';
        setRide((current) => drawRide((current?.n || 0) + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!ride) return undefined;
    const timer = window.setTimeout(() => setRide(null), RIDE);
    return () => window.clearTimeout(timer);
  }, [ride]);

  if (!ride) return null;
  const calm = prefersReducedMotion();
  let className = calm ? styles.sleighCalm : styles.sleigh;
  if (!calm) className += ` ${ride.leftToRight ? styles.sleighLtr : styles.sleighRtl}`;
  return (
    <div key={ride.n} className={className} style={{ top: ride.top }} aria-hidden="true">
      <div className={styles.sleighConvoy}>
        <span className={styles.sleighTeam}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={styles.sleighDeer} style={{ animationDelay: `${i * 0.12}s` }}>
              🦌
            </span>
          ))}
          {/* Harness: a leather trace from the front of the sleigh along the
              reindeer's chests, red reins up to the lead reindeer, and a
              collar with a bell on each reindeer */}
          <svg className={styles.sleighHarness} viewBox="0 0 114 30" aria-hidden="true" focusable="false">
            <path d="M113 12C98 19 76 19 64 18L8 18" stroke="#7A4A1F" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M113 10C90 3 40 4 7 9" stroke="#C0392B" strokeWidth="0.9" fill="none" strokeLinecap="round" />
            {[8, 36, 64].map((x) => (
              <g key={x}>
                <path d={`M${x} 12v8`} stroke="#C0392B" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx={x} cy="21.5" r="1.8" fill="#F5C542" stroke="#C99A1E" strokeWidth="0.5" />
              </g>
            ))}
          </svg>
        </span>
        <span className={styles.sleighRider}>
          <span className={styles.sleighLexi}>
            <AgentBot state="happy" size={19} shadow={false} props={false} decorative />
          </span>
          <span className={styles.sleighBubble}>Ho ho ho!</span>
          {/* Santa's sleigh facing left, the way it travels; Lexi sits behind its front panel */}
          <svg className={styles.sleighSled} viewBox="0 0 64 40" aria-hidden="true" focusable="false">
            <g stroke="#E8B23A" strokeWidth="2.6" strokeLinecap="round" fill="none">
              <path d="M8 35h44c4 0 6-2 6-5" />
              <path d="M8 35c-5 0-6-7-1-8" />
              <path d="M18 29v6M44 29v6" />
            </g>
            <path d="M6 12c0-6 7-7 9-2l5 11h27l3-16c1-4 7-4 7 1l-3 23H16c-6 0-10-4-10-10Z" fill="#E0313B" />
            <path d="M47 21l3-16c1-4 7-4 7 1l-3 23h-5Z" fill="#B8202B" />
            <path d="M9 13c1-3 4-3 5 0l5 11h30" stroke="#F5C542" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <circle cx="11" cy="12" r="2" fill="#F5C542" />
          </svg>
        </span>
        {/* Thin swirls of wind curling behind the sleigh, with a few sparkles */}
        <svg className={styles.sleighTrail} viewBox="0 0 120 40" aria-hidden="true" focusable="false">
          <g stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" fill="none">
            <path
              className={styles.sleighSwirl}
              pathLength="100"
              d="M0 15C14 11 26 7 40 11s22 8 32 2c8-5 16-3 16 3 0 5-7 6-9 2-2-3 2-5 4-3"
            />
            <path
              className={styles.sleighSwirl}
              pathLength="100"
              style={{ animationDelay: '0.25s' }}
              d="M0 24c18 2 34 6 52 2s30-6 44-1c8 3 10 10 3 11-5 1-7-4-3-6 2-1 4 1 3 3"
            />
            <path
              className={styles.sleighSwirl}
              pathLength="100"
              style={{ animationDelay: '0.5s' }}
              d="M2 31c12 3 22 5 32 2 6-2 10 1 8 4-2 2-5 0-4-2"
            />
          </g>
          <g className={styles.sleighSparkles} fill="#F5C542">
            <path d="m58 4 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" />
            <path d="m108 20 .6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z" />
          </g>
        </svg>
      </div>
    </div>
  );
}
