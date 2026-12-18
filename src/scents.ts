export const scents = [
  {
    id: 'oud',
    name: 'Midnight Oud',
    chapter: 'The Darkness',
    tilt: 10,
    specimen: 2,
    focus: [
      [22, 62],
      [30, 40],
      [45, 70],
    ],
    notes: ['Oud', 'Amber', 'Smoked cedar'],
    details: [
      'The first impression is dark wood, split open to reveal a trace of leather.',
      'A honeyed warmth gathers around the dry grain of oud.',
      'A thin ribbon of smoke lingers on the skin as the resin recedes.',
    ],
    props: [
      [32, 77, 32, 14, 48, 46],
      [90, 19, 22, 88, 14, 35],
      [29, 92, 4, 19, 22, 7],
      [86, 52, 4.5, 86, 49, 9],
    ],
  },
  {
    id: 'veil',
    name: 'Emerald Veil',
    chapter: 'The Awakening',
    tilt: -9,
    specimen: 3,
    focus: [
      [23, 40],
      [44, 62],
      [32, 77],
    ],
    notes: ['Bergamot', 'Vetiver', 'Cedar'],
    details: [
      'A small burst of bitter citrus, like the oil on your fingers after peeling a bergamot.',
      'Green at first, then cool and earthy as a root lifted from wet ground.',
      'The last trace is pale wood, dry against the dampness of vetiver.',
    ],
    props: [
      [45, 19, 16, 18, 17, 29],
      [82, 78, 25, 86, 46, 34],
      [35, 72, 6, 12, 43, 8],
      [84, 35, 3, 79, 16, 5],
    ],
  },
  {
    id: 'rouge',
    name: 'Rouge Éternel',
    chapter: 'The Desire',
    tilt: 12,
    specimen: 2,
    focus: [
      [24, 27],
      [39, 74],
      [55, 58],
    ],
    notes: ['Black rose', 'Vanilla', 'Musk'],
    details: [
      'Velvety petals unfold slowly, with a dark edge of crushed fruit.',
      'The warm, woody sweetness of a split vanilla pod softens the rose.',
      'A quiet musk stays close, like the scent left on a silk collar.',
    ],
    props: [
      [34, 80, 16, 8, 47, 25],
      [83, 30, 12, 85, 15, 18],
      [41, 18, 8, 16, 21, 16],
      [82, 75, 19, 82, 50, 26],
    ],
  },
]
export const wrap = (n: number) => ((n % scents.length) + scents.length) % scents.length
export const indexOfScent = (id: string | null) =>
  Math.max(
    0,
    scents.findIndex((s) => s.id === id),
  )
export function gesture(dx: number, dy: number, width: number) {
  if (Math.abs(dx) < Math.min(68, width * 0.12) || Math.abs(dx) < Math.abs(dy) * 1.25) return 0
  return -Math.sign(dx)
}
