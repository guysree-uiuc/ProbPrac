import { expect, test } from 'vitest'
import { formatPercent, parseEstimate } from './estimate.ts'

test.each([
  ['1/4', 0.25],
  [' 1 / 4 ', 0.25],
  ['0.25', 0.25],
  ['.25', 0.25],
  ['25%', 0.25],
  ['12.5 %', 0.125],
  ['0', 0],
])('reads "%s" as %d', (text, expected) => {
  expect(parseEstimate(text)).toBeCloseTo(expected)
})

test.each(['', 'abc', '1/0', '-0.5', '1/2/3', '%'])('rejects "%s"', (text) => {
  expect(parseEstimate(text)).toBeNull()
})

test('formats percentages to one decimal place', () => {
  expect(formatPercent(5 / 36)).toBe('13.9%')
  expect(formatPercent(0.25)).toBe('25%')
})
