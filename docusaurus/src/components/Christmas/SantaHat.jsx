import React, { useState } from 'react';
import clsx from 'clsx';
import styles from './christmas.module.scss';

// Bumps of the fur band, along its top and bottom edges
const FUR_TOP = [12, 20, 28, 36, 44, 52, 60, 68, 76, 84];
const FUR_BOTTOM = [14, 23, 32, 41, 50, 59, 68, 77, 86];
// Pompom: a big ball of fluff, then smaller tufts around it
const TUFTS = [[84, 36, 4.5], [100, 37, 4.5], [86, 50, 4.5], [99, 49, 4.5], [92, 31, 4], [92, 54, 4]];

/**
 * Santa hat drawn in a 104×90 box, with the tip drooping to the right
 * (`mirrored` puts it on the left). Shared by the homepage hero and Lexi, so
 * the colors are inline: Lexi also renders inside the Kapa shadow DOM, where
 * CSS modules do not reach.
 */
export function SantaHatShape({ pompomProps = {}, mirrored = false }) {
  return (
    <g transform={mirrored ? 'matrix(-1 0 0 1 104 0)' : undefined}>
      {/* Body, its shaded fold, and a sheen along the left side */}
      <path
        d="M14 64C18 38 34 16 60 12c18-3 31 6 36 22l-8 6c-5-8-12-11-17-7 6 9 11 19 15 31Z"
        fill="#E0313B"
      />
      <path d="M60 12c18-3 31 6 36 22l-8 6c-5-8-12-11-17-7-4-9-7-15-11-21Z" fill="#B8202B" />
      <path d="M58 60c-2-12-1-24 4-34" stroke="#C0222D" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d="M70 33c5 1 9 4 11 8" stroke="#8F1520" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M22 58c6-20 18-36 34-42" stroke="#F45C64" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M27 40c3-6 7-11 12-15" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.45" />
      {/* A few snowflakes resting on the hat */}
      <g fill="#FFFFFF" opacity="0.9">
        <circle cx="44" cy="34" r="1.6" />
        <circle cx="36" cy="48" r="1.2" />
        <circle cx="52" cy="46" r="1.4" />
        <circle cx="66" cy="22" r="1.2" />
      </g>
      {/* Fur band */}
      <g fill="#FFFFFF">
        <rect x="6" y="56" width="88" height="20" rx="10" />
        {FUR_TOP.map((x) => (
          <circle key={`t${x}`} cx={x} cy="57.5" r="4.5" />
        ))}
        {FUR_BOTTOM.map((x) => (
          <circle key={`b${x}`} cx={x} cy="75" r="4" />
        ))}
      </g>
      <path d="M10 70c20 4 60 4 80 0v3c-20 5-60 5-80 0Z" fill="#E3E8F6" />
      <g stroke="#D5DCEF" strokeWidth="1.4" strokeLinecap="round" fill="none">
        <path d="M18 63c2 1 3 3 2 5" />
        <path d="M34 61c2 1 3 3 2 5" />
        <path d="M50 62c2 1 3 3 2 5" />
        <path d="M66 61c2 1 3 3 2 5" />
        <path d="M82 63c2 1 3 3 2 5" />
      </g>
      {/* Pompom */}
      <g {...pompomProps}>
        <g fill="#FFFFFF">
          <circle cx="92" cy="42" r="10" />
          {TUFTS.map(([x, y, r]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
        <path d="M86 49c4 3 10 3 13-1" stroke="#D5DCEF" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="89" cy="38" r="2.5" fill="#F4F6FD" />
      </g>
    </g>
  );
}

/**
 * The hat that sits on a letter, its tip drooping to the left. The pompom
 * swings on hover, and a click makes the hat jump.
 */
export default function SantaHat({ className }) {
  const [jumps, setJumps] = useState(0);
  return (
    <svg
      key={jumps}
      className={clsx(styles.santaHat, jumps > 0 && styles.santaHatJump, className)}
      viewBox="-4 6 112 82"
      aria-hidden="true"
      focusable="false"
      onClick={() => setJumps((n) => n + 1)}
    >
      <SantaHatShape mirrored pompomProps={{ className: styles.santaHatPompom }} />
    </svg>
  );
}
