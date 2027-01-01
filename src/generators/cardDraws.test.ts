import { describe, expect, test } from 'vitest'
import { fraction } from '../fraction.ts'
import {
  buildCardDraws,
  CARD_GROUPS,
  DRAWS,
  generateCardDraws,
  type CardGroup,
} from './cardDraws.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectNoPositionPattern,
} from './testHelpers.ts'

type Card = { rank: number; suit: string } // ranks 11-13 are jack, queen, king

const deck = ['hearts', 'diamonds', 'clubs', 'spades'].flatMap((suit) =>
  Array.from({ length: 13 }, (_, i): Card => ({ rank: i + 1, suit })),
)

const belongs: Record<CardGroup['name'], (card: Card) => boolean> = {
  aces: (card) => card.rank === 1,
  'face cards (jack, queen or king)': (card) => card.rank >= 11,
  hearts: (card) => card.suit === 'hearts',
  'red cards': (card) => card.suit === 'hearts' || card.suit === 'diamonds',
}

// Goes through every possible draw and counts the ones that match. The mistakes
// here differ by too little for a simulation to tell them apart reliably, and
// there are few enough draws (132,600 for 3 cards) to simply check them all.
function countEveryDraw(matches: (card: Card) => boolean, draws: 2 | 3) {
  let hits = 0
  let total = 0
  for (const a of deck) {
    for (const b of deck) {
      if (a === b) continue
      if (draws === 2) {
        total++
        if (matches(a) && matches(b)) hits++
        continue
      }
      for (const c of deck) {
        if (c === a || c === b) continue
        total++
        if (matches(a) && matches(b) && matches(c)) hits++
      }
    }
  }
  return fraction(hits, total)
}

const allCases = CARD_GROUPS.flatMap((group) =>
  DRAWS.map((draws) => ({ group, draws, name: group.name })),
)

describe.each(allCases)('$draws $name', ({ group, draws }) => {
  const question = buildCardDraws(group, draws)

  test('answer matches a count of every possible draw', () => {
    expect(question.answer).toEqual(countEveryDraw(belongs[group.name], draws))
  })

  test('options are all different', () => {
    expectDistinctOptions(question)
  })
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateCardDraws)
})

test('the answer has no predictable position', () => {
  expectNoPositionPattern(generateCardDraws)
})
