import { expect } from 'vitest'
import { formatValue } from '../estimate.ts'
import { fraction, toNumber, type Fraction } from '../fraction.ts'
import { pickOptions } from '../options.ts'
import type { Question } from '../question.ts'

const TRIALS = 200_000

// Runs `trial` many times and checks that the average result matches the
// exact answer. For a probability, a trial returns 1 for a hit and 0 for a
// miss. It returns null if the trial doesn't count, for "given that..."
// questions.
export function expectMatchesSimulation(
  question: Question,
  trial: () => number | null,
) {
  let count = 0
  let sum = 0
  let sumOfSquares = 0
  for (let i = 0; i < TRIALS; i++) {
    const result = trial()
    if (result === null) continue
    count++
    sum += result
    sumOfSquares += result * result
  }
  const average = sum / count
  const variance = sumOfSquares / count - average * average
  // The typical size of the simulation's random error. Being off by more
  // than 5 of these by luck alone is about a 1 in 2 million event.
  const standardError = Math.sqrt(variance / count)
  expect(Math.abs(average - toNumber(question.answer))).toBeLessThan(
    5 * standardError,
  )
}

export function expectDistinctOptions(question: Question) {
  const picked = pickOptions(question)
  expect(picked.filter((option) => option.mistake === null)).toHaveLength(1)
  // Compare what appears on screen, so two options can't both read "98%".
  const options = picked.map((option) =>
    formatValue(toNumber(option.value), question.unit),
  )
  expect(options).toHaveLength(4)
  // A Set drops duplicates, so it only keeps the same size if there are none.
  expect(new Set(options).size, options.join(', ')).toBe(options.length)
}

// Checks many random questions, in case the generator picks bad parameters.
export function expectGeneratorIsSafe(generate: () => Question) {
  for (let i = 0; i < 2_000; i++) {
    expectDistinctOptions(generate())
  }
}

// Checks that you can't guess the answer from its size. Position 0 means the
// answer is the smallest of the four options, and 3 means it is the largest.
export function expectNoPositionPattern(generate: () => Question) {
  const questions = 40_000
  const counts = [0, 0, 0, 0]
  for (let i = 0; i < questions; i++) {
    const question = generate()
    const answer = toNumber(question.answer)
    const smaller = pickOptions(question).filter(
      (option) => toNumber(option.value) < answer,
    )
    counts[smaller.length]++
  }
  // Blind guessing is right 25% of the time. Allow a little more than that,
  // because some questions don't have enough mistakes on both sides.
  const shares = counts.map((count) => count / questions)
  expect(Math.max(...shares), shares.join(', ')).toBeLessThan(0.35)
}

// ---- Listing every outcome, for exact checks ----

// The numbers 1, 2, ..., count.
export const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1)

// Every possible result of rolling a die this many times.
export function everyRoll(sides: number, rolls: number): number[][] {
  if (rolls === 0) return [[]]
  return everyRoll(sides, rolls - 1).flatMap((before) =>
    upTo(sides).map((roll) => [...before, roll]),
  )
}

// Every order of these items, which must all be different.
export function everyOrder(items: number[]): number[][] {
  if (items.length === 0) return [[]]
  return items.flatMap((first) =>
    everyOrder(items.filter((item) => item !== first)).map((rest) => [first, ...rest]),
  )
}

// The definition of expected value when every outcome is equally likely.
export function averageOf<T>(outcomes: T[], value: (outcome: T) => number): Fraction {
  return fraction(
    outcomes.reduce((total, outcome) => total + value(outcome), 0),
    outcomes.length,
  )
}
