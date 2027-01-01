import { describe, expect, test } from 'vitest'
import { fraction, type Fraction } from '../fraction.ts'
import { pickOne, randomInt, shuffle } from '../random.ts'
import {
  BALL_COUNTS,
  buildBothGivenOne,
  buildDoors,
  buildFirstGivenSecond,
  buildNextFlip,
  buildWhichCoin,
  buildWhichUrn,
  DOOR_COUNTS,
  FAIR_COINS,
  generateBothGivenOne,
  generateConditional,
  generateDoors,
  generateFirstGivenSecond,
  generateNextFlip,
  generateWhichCoin,
  generateWhichUrn,
  HEADS_SEEN,
  isUsefulClue,
  PAIR_DICE,
  TRICK_COINS,
  URN_SIZES,
} from './conditional.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectMatchesSimulation,
  expectNoPositionPattern,
} from './testHelpers.ts'

// The definition of conditional probability, done by counting: throw away the
// outcomes that don't fit the clue, then see how many of the rest match.
function countGiven<T>(
  outcomes: T[],
  clue: (outcome: T) => boolean,
  event: (outcome: T) => boolean,
): Fraction {
  const possible = outcomes.filter(clue)
  return fraction(possible.filter(event).length, possible.length)
}

// The numbers 0, 1, ..., count - 1.
const range = (count: number) => Array.from({ length: count }, (_, i) => i)

const diceCases = PAIR_DICE.flatMap((sides) =>
  range(sides / 2).map((i) => {
    const low = i + 1
    const rolls = range(sides).flatMap((a) =>
      range(sides).map((b) => [a < low, b < low]),
    )
    return {
      name: `two ${sides}-sided dice, ${low} or less`,
      question: buildBothGivenOne(sides, low),
      counted: countGiven(rolls, ([a, b]) => a || b, ([a, b]) => a && b),
    }
  }),
)

// Every coin with every sequence of flips. A double-headed coin has two sides
// as well, and both are heads.
const coinCases = FAIR_COINS.flatMap((fair) =>
  TRICK_COINS.flatMap((trick) =>
    HEADS_SEEN.flatMap((heads) => {
      const outcomes = range(fair + trick).flatMap((coin) =>
        range(2 ** (heads + 1)).map((sequence) => ({
          isTrick: coin < trick,
          flips: range(heads + 1).map(
            (i) => coin < trick || Math.floor(sequence / 2 ** i) % 2 === 1,
          ),
        })),
      )
      const sawHeads = (o: { flips: boolean[] }) => o.flips.slice(0, heads).every(Boolean)
      const bag = `${fair} fair, ${trick} double-headed, ${heads} heads`
      return [
        {
          name: `${bag}: which coin`,
          question: buildWhichCoin(fair, trick, heads),
          counted: countGiven(outcomes, sawHeads, (o) => o.isTrick),
        },
        {
          name: `${bag}: next flip`,
          question: buildNextFlip(fair, trick, heads),
          counted: countGiven(outcomes, sawHeads, (o) => o.flips[heads]),
        },
      ]
    }),
  ),
)

const urnCases = URN_SIZES.flatMap((sizeA) =>
  URN_SIZES.filter((sizeB) => sizeB !== sizeA).flatMap((sizeB) =>
    range(sizeA - 1).flatMap((i) =>
      range(sizeB - 1).flatMap((j) => {
        const [redA, redB] = [i + 1, j + 1]
        if (!isUsefulClue(redA, sizeA, redB, sizeB)) return []
        // Repeat each urn's balls so both lists have the same length. That
        // makes the two urns equally likely.
        const draws = range(sizeA * sizeB).flatMap((k) => [
          { urn: 'A', red: k % sizeA < redA },
          { urn: 'B', red: k % sizeB < redB },
        ])
        return {
          name: `urns ${redA}/${sizeA} and ${redB}/${sizeB}`,
          question: buildWhichUrn(redA, sizeA, redB, sizeB),
          counted: countGiven(draws, (d) => d.red, (d) => d.urn === 'A'),
        }
      }),
    ),
  ),
)

const ballCases = BALL_COUNTS.flatMap((red) =>
  BALL_COUNTS.map((blue) => {
    const balls = range(red + blue)
    const draws = balls.flatMap((first) =>
      balls
        .filter((second) => second !== first)
        .map((second) => ({ firstRed: first < red, secondRed: second < red })),
    )
    return {
      name: `${red} red, ${blue} blue`,
      question: buildFirstGivenSecond(red, blue),
      counted: countGiven(draws, (d) => d.secondRed, (d) => d.firstRed),
    }
  }),
)

describe.each([...diceCases, ...coinCases, ...urnCases, ...ballCases])(
  '$name',
  ({ question, counted }) => {
    test('answer matches a count of every outcome', () => {
      expect(question.answer).toEqual(counted)
    })

    test('options are all different', () => {
      expectDistinctOptions(question)
    })
  },
)

const doorCases = DOOR_COUNTS.flatMap((doors) =>
  range(doors - 3).map((i) => [doors, i + 1] as const),
)

describe.each(doorCases)('%i doors, host opens %i', (doors, opened) => {
  const question = buildDoors(doors, opened)

  test('answer matches a simulation', () => {
    expectMatchesSimulation(question, () => {
      const prize = randomInt(1, doors)
      const others = range(doors - 1).map((i) => i + 2) // you picked door 1
      const empty = shuffle(others.filter((door) => door !== prize))
      const hostOpens = empty.slice(0, opened)
      const choice = pickOne(others.filter((door) => !hostOpens.includes(door)))
      return choice === prize ? 1 : 0
    })
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateConditional)
})

// Checked separately, so a pattern in one type can't hide behind the others.
test.each([
  ['both given one', generateBothGivenOne],
  ['which coin', generateWhichCoin],
  ['next flip', generateNextFlip],
  ['which urn', generateWhichUrn],
  ['first given second', generateFirstGivenSecond],
  ['doors', generateDoors],
])('the answer has no predictable position: %s', (_, generate) => {
  expectNoPositionPattern(generate)
})
