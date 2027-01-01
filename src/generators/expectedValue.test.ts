import { describe, test } from 'vitest'
import { randomInt } from '../random.ts'
import {
  buildExpectedValue,
  EV_SIDES,
  generateExpectedValue,
  PRIZES,
} from './expectedValue.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectMatchesSimulation,
  expectNoPositionPattern,
} from './testHelpers.ts'

const allCases = EV_SIDES.flatMap((sides) =>
  Array.from({ length: sides / 2 - 1 }, (_, i) => i + 1).flatMap((cutoff) =>
    PRIZES.flatMap((low) =>
      PRIZES.filter((high) => high !== low).map(
        (high) => [sides, cutoff, low, high] as const,
      ),
    ),
  ),
)

describe.each(allCases)(
  '%i-sided die, %i or less wins $%i, otherwise $%i',
  (sides, cutoff, lowPrize, highPrize) => {
    const question = buildExpectedValue(sides, cutoff, lowPrize, highPrize)

    test('answer matches a simulation', () => {
      expectMatchesSimulation(question, () =>
        randomInt(1, sides) <= cutoff ? lowPrize : highPrize,
      )
    })

    test('options are all different', () => {
      expectDistinctOptions(question)
    })
  },
)

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateExpectedValue)
})

test('the answer has no predictable position', () => {
  expectNoPositionPattern(generateExpectedValue)
})
