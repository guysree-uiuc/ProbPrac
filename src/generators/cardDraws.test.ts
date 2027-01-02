import { describe, expect, test } from 'vitest'
import { fraction } from '../fraction.ts'
import { buildCardDraws, CARD_DRAWS, generateCardDraws, type CardDraw } from './cardDraws.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectNoPositionPattern,
} from './testHelpers.ts'

type Card = { rank: number; suit: string } // ranks 11-13 are jack, queen, king

const fullDeck = ['hearts', 'diamonds', 'clubs', 'spades'].flatMap((suit) =>
  Array.from({ length: 13 }, (_, i): Card => ({ rank: i + 1, suit })),
)

const belongs: Record<string, (card: Card) => boolean> = {
  aces: (card) => card.rank === 1,
  'face cards (jack, queen or king)': (card) => card.rank >= 11,
  hearts: (card) => card.suit === 'hearts',
  'red cards': (card) => card.suit === 'hearts' || card.suit === 'diamonds',
}

// A small pile takes its red cards from the hearts and the rest from the spades.
function cardsFor({ size, deck }: CardDraw): Card[] {
  if (deck === 52) return fullDeck
  return [
    ...fullDeck.filter((card) => card.suit === 'hearts').slice(0, size),
    ...fullDeck.filter((card) => card.suit === 'spades').slice(0, deck - size),
  ]
}

// Goes through every possible draw and counts the ones that match. The mistakes
// here differ by too little for a simulation to tell them apart reliably.
function countEveryDraw(deck: Card[], matches: (card: Card) => boolean, draws: 2 | 3) {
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

describe.each(CARD_DRAWS)('$draws $group from $deck', (cardDraw) => {
  const question = buildCardDraws(cardDraw)

  test('answer matches a count of every possible draw', () => {
    const counted = countEveryDraw(cardsFor(cardDraw), belongs[cardDraw.group], cardDraw.draws)
    expect(question.answer).toEqual(counted)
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
