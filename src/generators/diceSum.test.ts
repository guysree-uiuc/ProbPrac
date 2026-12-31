import { describe, expect, test } from 'vitest'
import { formatFraction, toNumber } from '../fraction.ts'
import type { Question } from '../question.ts'
import { randomInt } from '../random.ts'
import { buildDiceSum, DICE_SIDES, generateDiceSum } from './diceSum.ts'

const ROLLS = 200_000

// Rolls the dice for real, without using any of the formulas in diceSum.ts.
function simulateDiceSum(sides: number, target: number): number {
  let hits = 0
  for (let i = 0; i < ROLLS; i++) {
    if (randomInt(1, sides) + randomInt(1, sides) === target) hits++
  }
  return hits / ROLLS
}

function expectDistinctOptions(question: Question) {
  const options = [
    question.answer,
    ...question.wrongOptions.map((option) => option.value),
  ].map(formatFraction)
  // A Set drops duplicates, so it only keeps the same size if there are none.
  expect(new Set(options).size, options.join(', ')).toBe(options.length)
}

// Every [sides, target] pair the generator can pick: 65 in total.
const allCases = DICE_SIDES.flatMap((sides) =>
  Array.from({ length: 2 * sides - 3 }, (_, i) => [sides, i + 3] as const),
)

describe.each(allCases)('two %i-sided dice adding up to %i', (sides, target) => {
  const question = buildDiceSum(sides, target)

  test('answer matches a simulation', () => {
    const exact = toNumber(question.answer)
    const simulated = simulateDiceSum(sides, target)
    // The typical size of the simulation's random error. Being off by more
    // than 5 of these by luck alone is about a 1 in 2 million event.
    const standardError = Math.sqrt((exact * (1 - exact)) / ROLLS)
    expect(Math.abs(simulated - exact)).toBeLessThan(5 * standardError)
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

test('randomly generated questions have distinct options', () => {
  for (let i = 0; i < 2_000; i++) {
    expectDistinctOptions(generateDiceSum())
  }
})
