// Snow in a snow globe: flakes swirl when shaken, slow down as if in water,
// then sink and rest on the floor until the next shake.

const DRAG = 0.985;
const GRAVITY = 0.012;
const MAX_SINK = 0.15;

// Flakes either spread over the whole area, or resting on the floor
export function createFlakes(count, width, floor, spread = false, scale = 1) {
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: spread ? Math.random() * floor : floor - Math.random() * 4 * scale,
    vx: 0,
    vy: 0,
    r: (0.8 + Math.random() * 1.8) * scale,
    resting: !spread,
  }));
}

// Swirls every flake around (cx, cy), plus a random burst
export function kickFlakes(flakes, cx, cy, strength) {
  flakes.forEach((f) => {
    const dx = f.x - cx;
    const dy = f.y - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const swirl = strength * (0.4 + Math.random() * 0.6);
    f.vx += (-dy / dist) * swirl + (Math.random() - 0.5) * strength;
    f.vy += (dx / dist) * swirl - Math.random() * strength * 0.9;
    f.resting = false;
  });
}

/**
 * Moves every flake one frame inside a box of the given width, or inside a
 * circle when `circle` is set ({ cx, cy, r }), and lets them rest on `floor`.
 * Returns the share of flakes at rest, from 0 to 1.
 */
export function stepFlakes(flakes, width, floor, circle = null) {
  let resting = 0;
  flakes.forEach((f) => {
    if (f.resting) {
      resting += 1;
      return;
    }
    f.vx = f.vx * DRAG + (Math.random() - 0.5) * 0.06;
    f.vy = Math.min(MAX_SINK, f.vy * DRAG + GRAVITY);
    f.x += f.vx;
    f.y += f.vy;

    if (circle) {
      const dx = f.x - circle.cx;
      const dy = f.y - circle.cy;
      const dist = Math.hypot(dx, dy);
      const limit = circle.r - f.r;
      if (dist > limit) {
        // Slide along the glass, losing most of the speed
        f.x = circle.cx + (dx / dist) * limit;
        f.y = circle.cy + (dy / dist) * limit;
        f.vx *= -0.3;
        f.vy *= -0.3;
      }
    } else {
      if (f.x < f.r || f.x > width - f.r) {
        f.x = Math.min(width - f.r, Math.max(f.r, f.x));
        f.vx *= -0.4;
      }
      if (f.y < f.r) {
        f.y = f.r;
        f.vy = Math.abs(f.vy) * 0.4;
      }
    }

    if (f.y >= floor - f.r && Math.abs(f.vx) < 1.2) {
      f.y = floor - f.r - Math.random() * f.r * 2;
      f.vx = 0;
      f.vy = 0;
      f.resting = true;
    } else if (f.y > floor - f.r) {
      f.y = floor - f.r;
      f.vy = -Math.abs(f.vy) * 0.3;
    }
  });
  return flakes.length ? resting / flakes.length : 1;
}
