import { describe, expect, test } from 'vitest'
import { randomInt } from '../random.ts'
import { buildDiceSum, DICE_SIDES, generateDiceSum } from './diceSum.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectMatchesSimulation,
  expectNoPositionPattern,
} from './testHelpers.ts'

// Every [sides, target] pair the generator can pick: 65 in total.
const allCases = DICE_SIDES.flatMap((sides) =>
  Array.from({ length: 2 * sides - 3 }, (_, i) => [sides, i + 3] as const),
)

describe.each(allCases)('two %i-sided dice adding up to %i', (sides, target) => {
  const question = buildDiceSum(sides, target)

  test('answer matches a simulation', () => {
    expectMatchesSimulation(question, () =>
      randomInt(1, sides) + randomInt(1, sides) === target ? 1 : 0,
    )
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateDiceSum)
})

test('the answer has no predictable position', () => {
  expectNoPositionPattern(generateDiceSum)
})

test('two 6-sided dice add up to 8 with probability 5/36', () => {
  expect(buildDiceSum(6, 8).answer).toEqual({ num: 5, den: 36 })
})
