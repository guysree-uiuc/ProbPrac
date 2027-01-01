import { expect, test } from 'vitest'
import { formatValue, parseEstimate } from './estimate.ts'

test.each([
  ['1/4', 0.25],
  [' 1 / 4 ', 0.25],
  ['0.25', 0.25],
  ['.25', 0.25],
  ['25%', 0.25],
  ['12.5 %', 0.125],
  ['0', 0],
])('reads probability "%s" as %d', (text, expected) => {
  expect(parseEstimate(text, 'probability')).toBeCloseTo(expected)
})

test.each([
  ['$3.50', 3.5],
  ['3.5', 3.5],
  ['7/2', 3.5],
])('reads dollars "%s" as %d', (text, expected) => {
  expect(parseEstimate(text, 'dollars')).toBeCloseTo(expected)
})

test.each(['', 'abc', '1/0', '-0.5', '1/2/3', '%', '$1'])(
  'rejects probability "%s"',
  (text) => {
    expect(parseEstimate(text, 'probability')).toBeNull()
  },
)

test('only accepts % for probabilities and $ for dollars', () => {
  expect(parseEstimate('50%', 'dollars')).toBeNull()
  expect(parseEstimate('50%', 'number')).toBeNull()
  expect(parseEstimate('$5', 'number')).toBeNull()
  expect(parseEstimate('12', 'number')).toBe(12)
})

test('formats probabilities, dollars and numbers', () => {
  expect(formatValue(5 / 36, 'probability')).toBe('13.9%')
  expect(formatValue(0.25, 'probability')).toBe('25%')
  expect(formatValue(1 / 5525, 'probability')).toBe('0.018%')
  expect(formatValue(0, 'probability')).toBe('0%')
  expect(formatValue(3.5, 'dollars')).toBe('$3.50')
  expect(formatValue(25 / 3, 'number')).toBe('8.33')
  expect(formatValue(6, 'number')).toBe('6')
})
