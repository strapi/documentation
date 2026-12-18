import React, { useEffect, useState } from 'react';
import FooterSnow from './FooterSnow';
import Sleigh from './Sleigh';
import { prefersReducedMotion, useChristmas } from './season';

/**
 * Site-wide Christmas easter eggs, mounted from Root. It also flags <html>
 * with data-xmas, which the global styles use for the static footer snow.
 */
export default function ChristmasEffects() {
  const christmas = useChristmas();
  const [calm, setCalm] = useState(true);

  useEffect(() => {
    if (!christmas) return undefined;
    setCalm(prefersReducedMotion());
    document.documentElement.setAttribute('data-xmas', '');
    return () => document.documentElement.removeAttribute('data-xmas');
  }, [christmas]);

  if (!christmas) return null;
  return (
    <>
      {!calm && <FooterSnow />}
      <Sleigh />
    </>
  );
}
