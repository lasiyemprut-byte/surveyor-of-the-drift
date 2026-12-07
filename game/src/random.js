// Seeded random helpers for Surveyor of the Drift.
// The starfield and asteroid belt are generated from a fixed seed so every
// playthrough charts the same region — the drift is a real place, not noise.

// mulberry32: a small deterministic PRNG.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rand, min, max) {
  return min + rand() * (max - min);
}

export function pick(rand, items) {
  return items[Math.floor(rand() * items.length)];
}
