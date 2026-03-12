import { GRAVITY, MAX_BOUNCES } from '../../shared/constants';

// ─── Ball type definitions ───────────────────────────────────────
export const BALL_TYPES = [
  { name: 'Rubber Ball',  e: 0.85, color: '#ef4444', emoji: '🔴', gloss: '#fca5a5' },
  { name: 'Tennis Ball',  e: 0.72, color: '#84cc16', emoji: '🎾', gloss: '#bef264' },
  { name: 'Basketball',   e: 0.60, color: '#f97316', emoji: '🏀', gloss: '#fdba74' },
  { name: 'Cricket Ball', e: 0.45, color: '#6b7280', emoji: '⚫', gloss: '#9ca3af' },
];

// ─── Core physics ───────────────────────────────────────────────

/**
 * Bounce heights: hₙ = h₀ × e^(2n)
 * Number of bounces until height < h_min:
 *   N = floor( log(h_min / h₀) / log(e²) )
 *
 * @param {number} h0    Initial drop height (m)
 * @param {number} e     Coefficient of restitution (0–1)
 * @param {number} hMin  Minimum perceptible height (default 0.01 m)
 * @returns {Array<{n, height, energyPercent}>}
 */
export function predictBounces(h0, e, hMin = 0.01) {
  if (e <= 0 || e >= 1 || h0 <= 0) return [];
  const n = Math.floor(Math.log(hMin / h0) / Math.log(e * e));
  const count = Math.min(Math.max(n, 0), MAX_BOUNCES);

  const results = [];
  for (let i = 1; i <= count; i++) {
    const height = h0 * Math.pow(e, 2 * i);
    results.push({
      n: i,
      height,
      energyPercent: (height / h0) * 100,
    });
  }
  return results;
}

/**
 * Time to fall height h under gravity: t = sqrt(2h/g)
 * @returns milliseconds
 */
export function fallTime(h) {
  return Math.sqrt((2 * h) / GRAVITY) * 1000;
}

/**
 * Potential energy per unit mass at height h: PE/m = g × h
 */
export function specificPE(h) {
  return GRAVITY * h;
}

/**
 * Build animation phase descriptors for the full bounce sequence.
 * Each phase is { type, height, duration, bounceIndex }.
 */
export function buildBouncePhases(h0, e) {
  const bounces = predictBounces(h0, e);
  const phases = [];

  // Initial drop
  phases.push({ type: 'drop', height: h0, duration: fallTime(h0), bounceIndex: -1 });

  // Each bounce: rise then fall
  bounces.forEach((b, i) => {
    const t = fallTime(b.height);
    phases.push({ type: 'rise', height: b.height, duration: t, bounceIndex: i });
    phases.push({ type: 'fall', height: b.height, duration: t, bounceIndex: i });
  });

  // Short rest at ground
  phases.push({ type: 'rest', height: 0, duration: 400, bounceIndex: bounces.length });

  return { phases, bounces };
}
