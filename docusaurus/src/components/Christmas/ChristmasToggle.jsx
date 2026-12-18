import React from 'react';
import { setChristmasMode, useChristmasMode } from './season';
import styles from './christmas.module.scss';

/**
 * Discreet "Enable Christmas mode" checkbox, in the navbar on every page, that
 * turns every Christmas easter egg on or off site-wide. Only shown during the
 * season.
 */
export default function ChristmasToggle() {
  const { season, enabled } = useChristmasMode();
  if (!season) return null;
  return (
    <label className={styles.toggleNavbar}>
      <input type="checkbox" checked={enabled} onChange={(e) => setChristmasMode(e.target.checked)} />
      <span>Enable Christmas mode</span>
    </label>
  );
}
