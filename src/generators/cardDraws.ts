import { formatFraction, fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne } from '../random.ts'

const FULL_DECK = 52

// `size` is how many cards in the deck belong to the group.
export type CardDraw = { group: string; size: number; deck: number; draws: 2 | 3 }

// Three draws from a full deck take too long by hand, so those use a small pile.
export const CARD_DRAWS: CardDraw[] = [
  { group: 'aces', size: 4, deck: FULL_DECK, draws: 2 },
  { group: 'face cards (jack, queen or king)', size: 12, deck: FULL_DECK, draws: 2 },
  { group: 'hearts', size: 13, deck: FULL_DECK, draws: 2 },
  { group: 'red cards', size: 26, deck: FULL_DECK, draws: 2 },
  { group: 'red cards', size: 4, deck: 8, draws: 3 },
  { group: 'red cards', size: 5, deck: 8, draws: 3 },
  { group: 'red cards', size: 6, deck: 8, draws: 3 },
  { group: 'red cards', size: 4, deck: 10, draws: 3 },
  { group: 'red cards', size: 5, deck: 10, draws: 3 },
  { group: 'red cards', size: 6, deck: 10, draws: 3 },
  { group: 'red cards', size: 7, deck: 10, draws: 3 },
]

export function generateCardDraws(): Question {
  return buildCardDraws(pickOne(CARD_DRAWS))
}

export function buildCardDraws({ group, size, deck, draws }: CardDraw): Question {
  // Multiplies start × (start - 1) × ... for one number per card drawn.
  const countingDown = (start: number) =>
    draws === 2 ? start * (start - 1) : start * (start - 1) * (start - 2)

  const place = deck === FULL_DECK ? 'deck' : 'pile'
  const setup =
    deck === FULL_DECK
      ? `You draw ${draws} cards from a shuffled 52-card deck without putting any back.`
      : `A shuffled pile has ${size} red and ${deck - size} black cards. You draw ${draws} cards without putting any back.`
  const answer = fraction(countingDown(size), countingDown(deck))
  // How many orders the same cards can be drawn in: 2 cards have 2, 3 have 6.
  const orders = draws === 2 ? 2 : 6
  const steps = Array.from(
    { length: draws },
    (_, i) => `${size - i}/${deck - i}`,
  ).join(' × ')

  return {
    topic: 'card-draws',
    unit: 'probability',
    prompt: `${setup} What is the probability that ${draws === 2 ? 'both' : 'all 3'} are ${group}?`,
    answer,
    explanation: `The ${place} starts with ${size} ${group}. Each one you draw leaves one fewer of them and one fewer card in the ${place}: ${steps} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(size ** draws, deck ** draws),
        mistake: `You used ${size}/${deck} for every draw, as if each card went back into the ${place}. Cards aren't put back, so the chances change after each draw.`,
      },
      {
        value: fraction(size ** draws, countingDown(deck)),
        mistake: `You took each drawn card out of the ${place}, but not out of the group. After the first draw only ${size - 1} of the ${size} ${group} are left.`,
      },
      {
        value: fraction(countingDown(size), deck ** draws),
        mistake: `You took each drawn card out of the group, but not out of the ${place}. After the first draw only ${deck - 1} cards are left in the ${place}.`,
      },
      {
        value: fraction(size, deck),
        mistake: `You gave the chance for the first card only. Every one of the ${draws} cards has to match, so multiply the chances for each draw.`,
      },
      {
        value: fraction(countingDown(size) * orders, countingDown(deck)),
        mistake: `You ignored order when counting all the possible draws, but not when counting the matching ones. That makes the answer ${orders} times too big. Count both the same way.`,
      },
      {
        value: fraction(countingDown(size), countingDown(deck) * orders),
        mistake: `You ignored order when counting the matching draws, but not when counting all the possible ones. That makes the answer ${orders} times too small. Count both the same way.`,
      },
      {
        value: fraction((size - 1) ** draws, (deck - 1) ** draws),
        mistake: `You used ${size - 1}/${deck - 1} for every draw. The first card comes from the full ${place}, so its chance is ${size}/${deck}.`,
      },
    ],
  }
}
