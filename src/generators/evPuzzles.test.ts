import { describe, expect, test } from 'vitest'
import { fraction, toNumber, type Fraction } from '../fraction.ts'
import {
  buildColourChanges,
  buildDifference,
  buildDistinct,
  buildExtreme,
  buildMatches,
  buildReroll,
  COLOUR_COUNTS,
  DIE_SIDES,
  DIFFERENCE_SIDES,
  DISTINCT_ROLLS,
  DISTINCT_SIDES,
  EXTREMES,
  generateColourChanges,
  generateDifference,
  generateDistinct,
  generateEvPuzzle,
  generateExtreme,
  generateMatches,
  generateReroll,
  MATCH_PEOPLE,
  MATCH_PRIZES,
  REROLL_SIDES,
  ROLLS_ALLOWED,
} from './evPuzzles.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectNoPositionPattern,
} from './testHelpers.ts'

// The numbers 1, 2, ..., count.
const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1)

// Every possible result of rolling a die this many times.
function everyRoll(sides: number, rolls: number): number[][] {
  if (rolls === 0) return [[]]
  return everyRoll(sides, rolls - 1).flatMap((before) =>
    upTo(sides).map((roll) => [...before, roll]),
  )
}

function everyOrder(items: number[]): number[][] {
  if (items.length === 0) return [[]]
  return items.flatMap((first) =>
    everyOrder(items.filter((item) => item !== first)).map((rest) => [first, ...rest]),
  )
}

// The definition of expected value when every outcome is equally likely.
function averageOf<T>(outcomes: T[], value: (outcome: T) => number): Fraction {
  return fraction(
    outcomes.reduce((total, outcome) => total + value(outcome), 0),
    outcomes.length,
  )
}

// How many neighbours in the list differ.
const changes = (row: boolean[]) => row.slice(1).filter((card, i) => card !== row[i]).length

const cases = [
  ...DIE_SIDES.flatMap((sides) =>
    EXTREMES.map((extreme) => ({
      name: `${extreme} of two ${sides}-sided dice`,
      question: buildExtreme(sides, extreme),
      counted: averageOf(everyRoll(sides, 2), (roll) =>
        extreme === 'larger' ? Math.max(...roll) : Math.min(...roll),
      ),
    })),
  ),
  ...DIFFERENCE_SIDES.map((sides) => ({
    name: `difference of two ${sides}-sided dice`,
    question: buildDifference(sides),
    counted: averageOf(everyRoll(sides, 2), ([a, b]) => Math.abs(a - b)),
  })),
  ...DISTINCT_SIDES.flatMap((sides) =>
    DISTINCT_ROLLS.map((rolls) => ({
      name: `different numbers in ${rolls} rolls of a ${sides}-sided die`,
      question: buildDistinct(sides, rolls),
      counted: averageOf(everyRoll(sides, rolls), (roll) => new Set(roll).size),
    })),
  ),
  ...COLOUR_COUNTS.flatMap((red) =>
    COLOUR_COUNTS.map((black) => {
      const cards = red + black
      // Every way to colour the row, keeping those with the right number of reds.
      const rows = Array.from({ length: 2 ** cards }, (_, n) =>
        Array.from({ length: cards }, (_, i) => Math.floor(n / 2 ** i) % 2 === 1),
      ).filter((row) => row.filter(Boolean).length === red)
      return {
        name: `${red} red and ${black} black cards`,
        question: buildColourChanges(red, black),
        counted: averageOf(rows, changes),
      }
    }),
  ),
  ...MATCH_PEOPLE.flatMap((people) =>
    MATCH_PRIZES.map((prize) => ({
      name: `${people} hats, $${prize} each`,
      question: buildMatches(people, prize),
      counted: averageOf(
        everyOrder(upTo(people)),
        (order) => prize * order.filter((hat, i) => hat === i + 1).length,
      ),
    })),
  ),
]

describe.each(cases)('$name', ({ question, counted }) => {
  test('answer matches the average over every outcome', () => {
    expect(question.answer).toEqual(counted)
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

const rerollCases = REROLL_SIDES.flatMap((sides) =>
  ROLLS_ALLOWED.map((rolls) => [sides, rolls] as const),
)

describe.each(rerollCases)('%i-sided die, %i rolls allowed', (sides, rolls) => {
  const question = buildReroll(sides, rolls)

  // Doesn't work out the best strategy. It tries every one: a strategy is the
  // lowest result you would keep on each roll before the last.
  test('answer is the best of every possible strategy', () => {
    const outcomes = everyRoll(sides, rolls)
    const averages = everyRoll(sides, rolls - 1).map((keepFrom) =>
      toNumber(
        averageOf(
          outcomes,
          (roll) => roll.find((r, i) => i === rolls - 1 || r >= keepFrom[i]) ?? 0,
        ),
      ),
    )
    expect(toNumber(question.answer)).toBeCloseTo(Math.max(...averages), 10)
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

test('a 6-sided die with one re-roll is worth $4.25', () => {
  expect(buildReroll(6, 2).answer).toEqual({ num: 17, den: 4 })
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateEvPuzzle)
})

// Checked separately, so a pattern in one type can't hide behind the others.
test.each([
  ['re-roll', generateReroll],
  ['larger or smaller', generateExtreme],
  ['difference', generateDifference],
  ['different numbers', generateDistinct],
  ['colour changes', generateColourChanges],
  ['matches', generateMatches],
])('the answer has no predictable position: %s', (_, generate) => {
  expectNoPositionPattern(generate)
})
