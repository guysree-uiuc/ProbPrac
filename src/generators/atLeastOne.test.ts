import { describe, expect, test } from 'vitest'
import { randomInt } from '../random.ts'
import {
  AT_LEAST_ONE_SIDES,
  buildAtLeastOne,
  generateAtLeastOne,
  ROLL_COUNTS,
} from './atLeastOne.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectMatchesSimulation,
} from './testHelpers.ts'

const allCases = AT_LEAST_ONE_SIDES.flatMap((sides) =>
  ROLL_COUNTS.map((rolls) => [sides, rolls] as const),
)

// Change describe.skip to describe once you have written the generator.
describe.skip('at least one', () => {
  test.each(allCases)('%i-sided die, %i rolls: matches a simulation', (sides, rolls) => {
    expectMatchesSimulation(buildAtLeastOne(sides, rolls), () => {
      for (let i = 0; i < rolls; i++) {
        if (randomInt(1, sides) === sides) return 1
      }
      return 0
    })
  })

  test.each(allCases)('%i-sided die, %i rolls: options are all different', (sides, rolls) => {
    expectDistinctOptions(buildAtLeastOne(sides, rolls))
  })

  test('uses the right topic and unit', () => {
    const question = buildAtLeastOne(6, 2)
    expect(question.topic).toBe('at-least-one')
    expect(question.unit).toBe('probability')
  })

  test('randomly generated questions have distinct options', () => {
    expectGeneratorIsSafe(generateAtLeastOne)
  })
})
