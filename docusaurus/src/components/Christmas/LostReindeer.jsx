import React, { useState } from 'react';
import clsx from 'clsx';
import { useChristmas } from './season';
import styles from './christmas.module.scss';

const LINES = [
  'Have you seen a sleigh? I took a wrong turn.',
  'This is not the North Pole either…',
  'OK, I will ask Lexi for directions. Bye!',
];

/**
 * A reindeer lost on the 404 page. Each click gets a new line, and the last
 * one sends it trotting away.
 */
export default function LostReindeer() {
  const christmas = useChristmas();
  const [line, setLine] = useState(0);
  if (!christmas) return null;
  const leaving = line >= LINES.length - 1;
  return (
    <button
      type="button"
      className={clsx(styles.reindeer, leaving && styles.reindeerLeaving)}
      onClick={() => setLine((n) => Math.min(n + 1, LINES.length - 1))}
      aria-label="Talk to the lost reindeer"
    >
      <span key={line} className={styles.reindeerBubble} aria-live="polite">
        {LINES[line]}
      </span>
      <span className={styles.reindeerBody} aria-hidden="true">
        🦌
      </span>
    </button>
  );
}
