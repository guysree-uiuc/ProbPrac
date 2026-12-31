import { expect, test } from 'vitest'
import { shuffle } from './random.ts'

test('shuffle keeps every item and leaves the original alone', () => {
  const original = [1, 2, 3, 4]
  expect(shuffle(original).sort()).toEqual([1, 2, 3, 4])
  expect(original).toEqual([1, 2, 3, 4])
})

test('shuffle puts the first item in each position about equally often', () => {
  const runs = 40_000
  const counts = [0, 0, 0, 0]
  for (let i = 0; i < runs; i++) counts[shuffle([1, 2, 3, 4]).indexOf(1)]++
  const standardError = Math.sqrt((0.25 * 0.75) / runs)
  for (const count of counts) {
    expect(Math.abs(count / runs - 0.25)).toBeLessThan(5 * standardError)
  }
})
