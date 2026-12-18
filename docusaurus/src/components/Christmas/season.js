import { useEffect, useState } from 'react';

// The Christmas easter eggs show from December 18, 2026 to January 1, 2027
// included, in the reader's local time
const START = new Date(2026, 11, 18);
const END = new Date(2027, 0, 2);

// ?xmas=1 forces the season on and ?xmas=0 forces it off, for the rest of the
// browser session
const OVERRIDE_KEY = 'strapi-xmas';
// The reader's choice from the "Enable Christmas mode" checkbox
const CHOICE_KEY = 'strapi-xmas-mode';

function readOverride() {
  try {
    const param = new URLSearchParams(window.location.search).get('xmas');
    if (param === '1' || param === '0') sessionStorage.setItem(OVERRIDE_KEY, param);
    return sessionStorage.getItem(OVERRIDE_KEY);
  } catch {
    return null;
  }
}

export function isChristmasSeason(now = new Date()) {
  const override = readOverride();
  if (override) return override === '1';
  return now >= START && now < END;
}

function readChoice() {
  try {
    return localStorage.getItem(CHOICE_KEY) !== 'off';
  } catch {
    return true;
  }
}

// Every component using the hooks below follows the checkbox at once
const listeners = new Set();

export function setChristmasMode(enabled) {
  try {
    localStorage.setItem(CHOICE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Without storage, the choice lasts until the next page load
  }
  listeners.forEach((fn) => fn(enabled));
}

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Returns { season, enabled }: whether today is in the Christmas season, and
 * whether the reader left Christmas mode on. Both are false during the server
 * render and the first client render, so the static HTML never contains the
 * easter eggs and hydration stays consistent.
 */
export function useChristmasMode() {
  const [mode, setMode] = useState({ season: false, enabled: false });
  useEffect(() => {
    const season = isChristmasSeason();
    setMode({ season, enabled: season && readChoice() });
    if (!season) return undefined;
    const onChange = (enabled) => setMode({ season, enabled });
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  }, []);
  return mode;
}

// Whether the Christmas easter eggs should show
export function useChristmas() {
  return useChristmasMode().enabled;
}
