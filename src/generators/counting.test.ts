import { describe, expect, test } from 'vitest'
import { fraction } from '../fraction.ts'
import {
  ANALYSTS_WANTED,
  buildCommittee,
  buildHats,
  buildRefusal,
  buildSeating,
  buildShared,
  buildWord,
  COMMITTEE_SIZE,
  FRIENDS,
  generateCommittee,
  generateCounting,
  generateHats,
  generateRefusal,
  generateSeating,
  generateShared,
  generateWord,
  GROUP_SIZES,
  HAT_PEOPLE,
  LAYOUTS,
  OWN_HATS,
  REFUSAL_PEOPLE,
  REFUSAL_SIZES,
  SEATS,
  SHARED,
  SHARED_PEOPLE,
  WORDS,
} from './counting.ts'
import {
  averageOf,
  everyOrder,
  everyRoll,
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectNoPositionPattern,
  upTo,
} from './testHelpers.ts'

// Every group of this size from people 1 to n, each listed in rising order.
function everyGroup(n: number, size: number): number[][] {
  if (size === 0) return [[]]
  return upTo(n).flatMap((last) =>
    everyGroup(last - 1, size - 1).map((group) => [...group, last]),
  )
}

// The share of outcomes that fit, by listing and checking each one.
const shareOf = <T>(outcomes: T[], fits: (outcome: T) => boolean) =>
  averageOf(outcomes, (outcome) => (fits(outcome) ? 1 : 0))

// Whether these seats form one block with no gaps.
function isBlock(seats: number[], total: number, layout: string): boolean {
  // Try each seat as the start and walk along. Round a table, seat 1 follows
  // the last seat.
  return seats.some((start) =>
    seats.every((_, i) => {
      const next = start + i
      return seats.includes(layout === 'circle' ? ((next - 1) % total) + 1 : next)
    }),
  )
}

// Nothing here uses the formulas in counting.ts. Each answer is checked by
// listing every possibility.
const cases = [
  ...GROUP_SIZES.flatMap((analysts) =>
    GROUP_SIZES.flatMap((engineers) =>
      ANALYSTS_WANTED.map((wanted) => ({
        name: `${wanted} of ${analysts} analysts with ${engineers} engineers`,
        question: buildCommittee(analysts, engineers, wanted),
        counted: shareOf(
          everyGroup(analysts + engineers, COMMITTEE_SIZE),
          (group) => group.filter((person) => person <= analysts).length === wanted,
        ),
      })),
    ),
  ),
  ...REFUSAL_PEOPLE.flatMap((people) =>
    REFUSAL_SIZES.map((size) => ({
      name: `${size} from ${people}, two refuse`,
      question: buildRefusal(people, size),
      counted: fraction(
        everyGroup(people, size).filter((group) => !(group.includes(1) && group.includes(2)))
          .length,
        1,
      ),
    })),
  ),
  ...SEATS.flatMap((people) =>
    FRIENDS.flatMap((friends) =>
      LAYOUTS.map((layout) => ({
        name: `${friends} friends among ${people} in a ${layout}`,
        question: buildSeating(people, friends, layout),
        counted: shareOf(everyGroup(people, friends), (seats) => isBlock(seats, people, layout)),
      })),
    ),
  ),
  ...WORDS.map((word) => ({
    name: `letters of ${word}`,
    question: buildWord(word),
    // A Set drops repeats, leaving only arrangements that look different.
    counted: fraction(
      new Set(
        everyOrder(upTo(word.length)).map((order) => order.map((i) => word[i - 1]).join('')),
      ).size,
      1,
    ),
  })),
  ...SHARED.flatMap((shared) =>
    SHARED_PEOPLE.map((people) => ({
      name: `${people} people, same ${shared.same}`,
      question: buildShared(shared, people),
      counted: shareOf(everyRoll(shared.slots, people), (picks) => new Set(picks).size < people),
    })),
  ),
  ...HAT_PEOPLE.flatMap((people) =>
    OWN_HATS.map((own) => ({
      name: `${own} of ${people} get their own hat`,
      question: buildHats(people, own),
      counted: shareOf(
        everyOrder(upTo(people)),
        (order) => order.filter((hat, i) => hat === i + 1).length === own,
      ),
    })),
  ),
]

describe.each(cases)('$name', ({ question, counted }) => {
  test('answer matches a count of every possibility', () => {
    expect(question.answer).toEqual(counted)
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateCounting)
})

// Checked separately, so a pattern in one type can't hide behind the others.
test.each([
  ['committee', generateCommittee],
  ['two refuse', generateRefusal],
  ['seating', generateSeating],
  ['letters', generateWord],
  ['shared birthday', generateShared],
  ['hats', generateHats],
])('the answer has no predictable position: %s', (_, generate) => {
  expectNoPositionPattern(generate)
})
