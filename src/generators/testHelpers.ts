import { expect } from 'vitest'
import { formatFraction, toNumber } from '../fraction.ts'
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
  const options = [
    question.answer,
    ...question.wrongOptions.map((option) => option.value),
  ].map(formatFraction)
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
