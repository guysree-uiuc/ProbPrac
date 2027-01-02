import { expect, test } from 'vitest'
import { formatClock, secondsLeft, TIME_LIMIT } from './timer.ts'

const start = 1_000_000

test.each([
  [0, TIME_LIMIT],
  [400, TIME_LIMIT], // part of a second used still shows the full time
  [1_000, TIME_LIMIT - 1],
  [89_999, 1], // not out of time until the very end
  [90_000, 0],
  [500_000, 0], // never negative, such as after the laptop was asleep
])('%i ms after the start, %i seconds are left', (passed, left) => {
  expect(secondsLeft(start, start + passed)).toBe(left)
})

test.each([
  [90, '1:30'],
  [60, '1:00'],
  [59, '0:59'],
  [5, '0:05'],
  [0, '0:00'],
])('%i seconds shows as %s', (seconds, shown) => {
  expect(formatClock(seconds)).toBe(shown)
})
