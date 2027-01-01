import { formatFraction, fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne } from '../random.ts'

export const CARD_GROUPS = [
  { name: 'aces', size: 4 },
  { name: 'face cards (jack, queen or king)', size: 12 },
  { name: 'hearts', size: 13 },
  { name: 'red cards', size: 26 },
] as const
export const DRAWS = [2, 3] as const

const DECK = 52

export type CardGroup = (typeof CARD_GROUPS)[number]

export function generateCardDraws(): Question {
  return buildCardDraws(pickOne(CARD_GROUPS), pickOne(DRAWS))
}

export function buildCardDraws(group: CardGroup, draws: 2 | 3): Question {
  // Multiplies start × (start - 1) × ... for one number per card drawn.
  const countingDown = (start: number) =>
    draws === 2 ? start * (start - 1) : start * (start - 1) * (start - 2)

  const answer = fraction(countingDown(group.size), countingDown(DECK))
  // How many orders the same cards can be drawn in: 2 cards have 2, 3 have 6.
  const orders = draws === 2 ? 2 : 6
  const steps = Array.from(
    { length: draws },
    (_, i) => `${group.size - i}/${DECK - i}`,
  ).join(' × ')

  return {
    topic: 'card-draws',
    unit: 'probability',
    prompt: `You draw ${draws} cards from a shuffled 52-card deck without putting any back. What is the probability that ${draws === 2 ? 'both' : 'all 3'} are ${group.name}?`,
    answer,
    explanation: `The deck starts with ${group.size} ${group.name}. Each one you draw leaves one fewer of them and one fewer card in the deck: ${steps} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(group.size ** draws, DECK ** draws),
        mistake: `You used ${group.size}/${DECK} for every draw, as if each card went back into the deck. Cards aren't put back, so the chances change after each draw.`,
      },
      {
        value: fraction(group.size ** draws, countingDown(DECK)),
        mistake: `You took each drawn card out of the deck, but not out of the group. After the first draw only ${group.size - 1} of the ${group.size} ${group.name} are left.`,
      },
      {
        value: fraction(countingDown(group.size), DECK ** draws),
        mistake: `You took each drawn card out of the group, but not out of the deck. After the first draw only ${DECK - 1} cards are left in the deck.`,
      },
      {
        value: fraction(group.size, DECK),
        mistake: `You gave the chance for the first card only. Every one of the ${draws} cards has to match, so multiply the chances for each draw.`,
      },
      {
        value: fraction(countingDown(group.size) * orders, countingDown(DECK)),
        mistake: `You ignored order when counting all the possible draws, but not when counting the matching ones. That makes the answer ${orders} times too big. Count both the same way.`,
      },
      {
        value: fraction(countingDown(group.size), countingDown(DECK) * orders),
        mistake: `You ignored order when counting the matching draws, but not when counting all the possible ones. That makes the answer ${orders} times too small. Count both the same way.`,
      },
      {
        value: fraction((group.size - 1) ** draws, (DECK - 1) ** draws),
        mistake: `You used ${group.size - 1}/${DECK - 1} for every draw. The first card comes from the full deck, so its chance is ${group.size}/${DECK}.`,
      },
    ],
  }
}
