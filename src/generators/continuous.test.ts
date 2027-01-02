import { describe, test } from 'vitest'
import { formatFraction, toNumber } from '../fraction.ts'
import {
  buildLongest,
  buildMeeting,
  buildOneBreak,
  buildRanked,
  buildShortest,
  buildSum,
  generateContinuous,
  generateLongest,
  generateMeeting,
  generateOneBreak,
  generateRanked,
  generateShortest,
  generateSum,
  HOW_MANY,
  LONGEST,
  RANKS,
  SHORTEST,
  SUM_LIMITS,
  TIMES_LONGER,
  WAITS,
} from './continuous.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectMatchesSimulation,
  expectNoPositionPattern,
} from './testHelpers.ts'

// Random points can't be listed one by one, so these tests simulate instead.

// Breaks a stick at two random points and returns the three lengths.
function breakTwice(length: number): number[] {
  const a = Math.random() * length
  const b = Math.random() * length
  return [Math.min(a, b), Math.abs(a - b), length - Math.max(a, b)]
}

const hit = (happened: boolean) => (happened ? 1 : 0)

const cases = [
  ...WAITS.map((minutes) => ({
    name: `waiting ${minutes} minutes`,
    question: buildMeeting(minutes),
    trial: () => hit(Math.abs(Math.random() * 60 - Math.random() * 60) <= minutes),
  })),
  ...TIMES_LONGER.map((times) => ({
    name: `one piece ${times} times as long`,
    question: buildOneBreak(times),
    trial: () => {
      const piece = Math.random()
      return hit(Math.max(piece, 1 - piece) >= times * Math.min(piece, 1 - piece))
    },
  })),
  ...SHORTEST.map(({ length, least }) => ({
    name: `${length} cm stick, every piece at least ${least} cm`,
    question: buildShortest(length, least),
    trial: () => hit(Math.min(...breakTwice(length)) >= least),
  })),
  ...LONGEST.map(({ length, most }) => ({
    name: `${length} cm stick, no piece over ${most} cm`,
    question: buildLongest(length, most),
    trial: () => hit(Math.max(...breakTwice(length)) <= most),
  })),
  ...SUM_LIMITS.map((limit) => ({
    name: `sum below ${formatFraction(limit)}`,
    question: buildSum(limit),
    trial: () => hit(Math.random() + Math.random() < toNumber(limit)),
  })),
  ...HOW_MANY.flatMap((count) =>
    RANKS.map((rank) => ({
      name: `${rank} of ${count}`,
      question: buildRanked(count, rank),
      trial: () => {
        const sorted = Array.from({ length: count }, Math.random).sort((a, b) => a - b)
        return sorted[rank === 'smallest' ? 0 : rank === 'largest' ? count - 1 : count - 2]
      },
    })),
  ),
]

describe.each(cases)('$name', ({ question, trial }) => {
  test('answer matches a simulation', () => {
    expectMatchesSimulation(question, trial)
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

// Checks the triangle question against the meaning of a triangle, not "no
// piece longer than half": every two sides together must beat the third.
test('the triangle question matches real triangles', () => {
  expectMatchesSimulation(buildLongest(60, 30), () => {
    const [a, b, c] = breakTwice(60)
    return hit(a + b > c && a + c > b && b + c > a)
  })
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateContinuous)
})

// Checked separately, so a pattern in one type can't hide behind the others.
test.each([
  ['meeting', generateMeeting],
  ['one break', generateOneBreak],
  ['shortest piece', generateShortest],
  ['longest piece', generateLongest],
  ['sum', generateSum],
  ['largest or smallest', generateRanked],
])('the answer has no predictable position: %s', (_, generate) => {
  expectNoPositionPattern(generate)
})
