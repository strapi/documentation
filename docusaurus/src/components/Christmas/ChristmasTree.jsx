import React from 'react';
import styles from './christmas.module.scss';

// Baubles: [x, y, radius, color]; each one twinkles with its own delay
const BAUBLES = [
  [17, 21, 2.2, '#E0313B'],
  [24, 27, 2, '#7B79FF'],
  [27, 33, 2.4, '#F5C542'],
  [12, 35, 2.4, '#7B79FF'],
  [20, 40, 2.2, '#E0313B'],
  [31, 46, 2.4, '#E0313B'],
  [9, 47, 2.4, '#F5C542'],
  [21, 50, 2.2, '#7B79FF'],
];
// Fairy lights along the garlands
const LIGHTS = [
  [14, 25], [21, 24], [9, 39], [16, 38], [25, 37], [30, 40], [6, 51], [14, 52], [27, 52], [34, 51],
];

/**
 * A small Christmas tree standing in for a full stop at the end of a heading.
 * Screen readers still get the full stop.
 */
export default function ChristmasTree() {
  return (
    <span className={styles.tree}>
      <svg viewBox="-2 -2 46 68" aria-hidden="true" focusable="false">
        {/* Glow behind the star */}
        <circle className={styles.treeGlow} cx="20" cy="5" r="7" fill="#F5C542" opacity="0.25" />
        {/* Tiers, from the top down, with a darker right half for volume */}
        <path d="M20 8 31 24H26l9 13H29l9 15H2l9-15H5l9-13H9Z" fill="#1F8A4C" />
        <path d="M20 8 31 24H26l9 13H29l9 15H20Z" fill="#17703D" />
        <g stroke="#2FA862" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.8">
          <path d="M16 15l-3 5M12 29l-3 5M8 43l-3 5" />
        </g>
        {/* Snow on the edge of each tier */}
        <path
          d="M9 24c3 2 6 2 9 0 3 2 6 2 9 0 2 1 3 1 4 0M5 37c4 2 8 2 11 0 3 2 7 2 10 0 3 2 6 2 9 0M2 52c4 2 8 2 12 0 4 2 8 2 12 0 4 2 8 2 12 0"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M18 10c1 1 3 1 4 0" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Gold garlands */}
        <path
          d="M12 22c5 4 12 4 16-1M8 34c8 6 19 6 25 0M5 47c10 6 23 6 30 0"
          stroke="#F5C542"
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
          opacity="0.9"
        />
        {LIGHTS.map(([x, y], i) => (
          <circle
            key={`l${x}${y}`}
            className={styles.treeLight}
            style={{ animationDelay: `${(i % 4) * 0.25}s` }}
            cx={x}
            cy={y}
            r="0.9"
            fill="#FFF4C2"
          />
        ))}
        {BAUBLES.map(([x, y, r, color], i) => (
          <g key={`b${x}${y}`} className={styles.treeBauble} style={{ animationDelay: `${i * 0.3}s` }}>
            <circle cx={x} cy={y} r={r} fill={color} />
            <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#FFFFFF" opacity="0.7" />
          </g>
        ))}
        {/* Trunk */}
        <rect x="16.5" y="52" width="7" height="8" rx="1.5" fill="#8B5A2B" />
        <path d="M18.5 53v6" stroke="#6E4520" strokeWidth="1" strokeLinecap="round" />
        {/* Presents at the foot of the tree */}
        <rect x="3" y="55" width="11" height="9" rx="1.2" fill="#E0313B" />
        <path d="M8.5 55v9M3 59h11" stroke="#F5C542" strokeWidth="1.6" />
        <path d="M8.5 55c-2-3-5-2-3 0M8.5 55c2-3 5-2 3 0" stroke="#F5C542" strokeWidth="1.2" fill="none" />
        <rect x="26" y="57" width="12" height="7" rx="1.2" fill="#7B79FF" />
        <path d="M32 57v7M26 60.5h12" stroke="#FFFFFF" strokeWidth="1.4" />
        <path d="M32 57c-2-2.5-4.5-1.5-2.5 0M32 57c2-2.5 4.5-1.5 2.5 0" stroke="#FFFFFF" strokeWidth="1.1" fill="none" />
        {/* Star */}
        <path
          className={styles.treeStar}
          d="m20 0 2.2 4.6 5 .6-3.7 3.4 1 5L20 11.1l-4.5 2.5 1-5-3.7-3.4 5-.6Z"
          fill="#F5C542"
          stroke="#E0A91C"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className={styles.srOnly}>.</span>
    </span>
  );
}
