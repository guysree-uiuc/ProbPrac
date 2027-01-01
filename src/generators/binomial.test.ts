import { describe, expect, test } from 'vitest'
import { fraction, type Fraction } from '../fraction.ts'
import {
  buildExactly,
  buildLessThan,
  generateBinomial,
  generateExactly,
  generateLessThan,
  SETUPS,
} from './binomial.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectNoPositionPattern,
} from './testHelpers.ts'

// Treats each trade as a die with win.den sides, where the first win.num sides
// win. Goes through every possible set of rolls and counts the matches, without
// using any binomial formula.
function countEveryResult(
  n: number,
  win: Fraction,
  matches: (wins: number) => boolean,
): Fraction {
  let hits = 0
  let total = 0
  function roll(tradesLeft: number, wins: number) {
    if (tradesLeft === 0) {
      total++
      if (matches(wins)) hits++
      return
    }
    for (let side = 0; side < win.den; side++) {
      roll(tradesLeft - 1, side < win.num ? wins + 1 : wins)
    }
  }
  roll(n, 0)
  return fraction(hits, total)
}

const allCases = SETUPS.flatMap(({ win, trials }) =>
  trials.flatMap((n) =>
    Array.from({ length: n - 1 }, (_, i) => ({
      n,
      win,
      x: i + 1,
      p: `${win.num}/${win.den}`,
    })),
  ),
)

describe.each(allCases)('$n trades, win chance $p: P(X = $x)', ({ n, win, x }) => {
  const question = buildExactly(n, win, x)

  test('answer matches a count of every result', () => {
    expect(question.answer).toEqual(countEveryResult(n, win, (wins) => wins === x))
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

describe.each(allCases.filter(({ x }) => x >= 2))(
  '$n trades, win chance $p: P(X < $x)',
  ({ n, win, x }) => {
    const question = buildLessThan(n, win, x)

    test('answer matches a count of every result', () => {
      expect(question.answer).toEqual(countEveryResult(n, win, (wins) => wins < x))
    })

    test('options are all different', () => {
      expectDistinctOptions(question)
    })
  },
)

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateBinomial)
})

// Checked separately, so a pattern in one type can't hide behind the other.
test('the answer has no predictable position in P(X = x) questions', () => {
  expectNoPositionPattern(generateExactly)
})

test('the answer has no predictable position in P(X < x) questions', () => {
  expectNoPositionPattern(generateLessThan)
})
