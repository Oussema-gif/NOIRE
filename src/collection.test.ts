import { test, expect } from 'vitest'
import { scents, wrap, gesture, indexOfScent } from './scents'
import { collection, phase } from './collection'
import { geometry } from './glass'
import { statSync } from 'node:fs'

test('wraps in either direction across the seam', () => {
  expect([-4, -3, -2, -1, 0, 1, 2, 3, 4].map(wrap)).toEqual([2, 0, 1, 2, 0, 1, 2, 0, 1])
})
test('the image changes only with the incoming and outgoing names concealed', () => {
  for (const boundary of [-1.5, -0.5, 0.5, 1.5, 2.5]) {
    const a = phase(boundary - 0.01),
      b = phase(boundary + 0.01)
    expect(a.index).not.toBe(b.index)
    expect(a.present + b.present).toBe(0)
    expect(a.turn + b.turn).toBeCloseTo(0)
  }
})
test('resting poses expose canonical labels', () => {
  scents.forEach(({ id, props, notes }, i) => {
    expect(indexOfScent(id)).toBe(i)
    expect(phase(i)).toEqual({ index: i, turn: 0, present: 1 })
    expect(props).toHaveLength(4)
    expect(notes).toHaveLength(3)
  })
  expect(indexOfScent('invalid')).toBe(0)
})
test('gesture intent protects vertical travel and taps', () => {
  expect(gesture(-87, 12, 390)).toBe(1)
  expect(gesture(111, 9, 1440)).toBe(-1)
  expect(gesture(69, 72, 390)).toBe(0)
  expect(gesture(-9, 2, 390)).toBe(0)
})
test('finite triangle positions and calibrated UVs', () => {
  const points = geometry()
  expect(points.length % 21).toBe(0)
  expect(points.every(Number.isFinite)).toBe(true)
  expect(points.every((x, i) => ![3, 4].includes(i % 7) || (x >= 0 && x <= 1))).toBe(true)
})
test('bounded hero and optional film payload', () => {
  const bytes = (name: string) => statSync('public/media/' + name).size
  for (const { id } of scents) {
    const hero = ['', '-glass', '-0', '-1', '-2', '-3'].reduce(
      (n, key) => n + bytes(id + key + '.webp'),
      0,
    )
    expect(hero).toBeLessThan(650000)
  }
  for (const ext of ['mp4', 'webm']) expect(bytes('film.' + ext)).toBeLessThan(10000000)
})

test('held turns stop before the change and settle from the same pose on release', async () => {
  const dial = collection(
    0,
    () => {},
    () => Promise.resolve(),
  )
  dial.scrub(0.8)
  await Promise.resolve()
  const held = dial.advance(performance.now())
  expect(held.index).toBe(0)
  expect(held.present).toBe(0)
  expect(held.turn).toBeCloseTo(0.94)
  expect(held.animating).toBe(false)
  dial.step(1, false)
  await Promise.resolve()
  expect(dial.advance(performance.now()).turn).toBeCloseTo(held.turn)
  expect(dial.advance(performance.now() + 1500)).toMatchObject({ index: 1, active: false, present: 1 })
})

test('an obsolete decode cannot take over a reversing gesture', async () => {
  const jobs = new Map<number, () => void>()
  const dial = collection(
    0,
    () => {},
    (i) => new Promise<void>((resolve) => jobs.set(i, resolve)),
  )
  dial.scrub(0.4)
  dial.scrub(-0.24)
  jobs.get(2)!()
  await Promise.resolve()
  jobs.get(1)!()
  await Promise.resolve()
  expect(dial.advance(performance.now()).turn).toBeCloseTo(-0.48)
  dial.step(0, false)
  expect(dial.advance(performance.now() + 1600)).toMatchObject({ index: 0, turn: 0, active: false })
})
