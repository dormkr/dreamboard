// The accent system: every skill area gets one thread color from this
// curated palette of muted but distinct hues. No neon, no pure primaries —
// these should feel like spools of thread on an artisan's shelf.

export const THREAD_PALETTE = [
  '#c98f8f', // dusty rose
  '#cf9f5e', // warm ochre
  '#84a0bd', // slate blue
  '#96a67f', // sage
  '#b291a9', // plum
  '#bf7f62', // rust
  '#a8a861', // moss
  '#7fa29a', // aged teal
]

export function threadColor(index) {
  return THREAD_PALETTE[((index % THREAD_PALETTE.length) + THREAD_PALETTE.length) % THREAD_PALETTE.length]
}

// Paper tones for the daily sticky notes.
export const PAPER_TONES = ['#ecd9a8', '#e7cdb2', '#d5d9bd', '#e4d4df', '#d8c7a4']

export function paperTone(index) {
  return PAPER_TONES[((index % PAPER_TONES.length) + PAPER_TONES.length) % PAPER_TONES.length]
}

// Interpolate between two hex colors, t in [0, 1].
export function hexMix(a, b, t) {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * Math.min(1, Math.max(0, t))))
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
}

// Deterministic pseudo-random from a string seed, for stable note placement
// and slight rotation. Returns [0, 1).
export function seededFloat(seed) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}
