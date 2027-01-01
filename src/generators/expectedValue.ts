import { formatFraction, fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne, randomInt } from '../random.ts'

export const EV_SIDES = [6, 8, 10, 12] as const
export const PRIZES = [2, 5, 10, 20] as const

export function generateExpectedValue(): Question {
  const sides = pickOne(EV_SIDES)
  // Always less than half the die. At exactly half, both prizes are equally
  // likely and "just average them" would be the right answer.
  const cutoff = randomInt(1, sides / 2 - 1)
  const lowPrize = pickOne(PRIZES)
  const highPrize = pickOne(PRIZES.filter((prize) => prize !== lowPrize))
  return buildExpectedValue(sides, cutoff, lowPrize, highPrize)
}

// Rolling `cutoff` or less pays lowPrize. Rolling higher pays highPrize.
// The names refer to the roll: lowPrize can be the bigger prize.
export function buildExpectedValue(
  sides: number,
  cutoff: number,
  lowPrize: number,
  highPrize: number,
): Question {
  const others = sides - cutoff
  const answer = fraction(cutoff * lowPrize + others * highPrize, sides)
  const lowRoll = cutoff === 1 ? 'a 1' : `${cutoff} or less`

  return {
    topic: 'expected-value',
    unit: 'dollars',
    prompt: `You roll a fair ${sides}-sided die. If you roll ${lowRoll}, you win $${lowPrize}. Otherwise you win $${highPrize}. What are your expected winnings per game, in dollars?`,
    answer,
    explanation: `Weight each prize by its probability: ${cutoff}/${sides} × $${lowPrize} + ${others}/${sides} × $${highPrize} = ${formatFraction(answer)} dollars.`,
    wrongOptions: [
      {
        value: fraction(lowPrize + highPrize, 2),
        mistake: `You took the plain average of the two prizes. That only works if they are equally likely, but here the chances are ${cutoff}/${sides} and ${others}/${sides}.`,
      },
      {
        value: fraction(cutoff * lowPrize, sides),
        mistake: `You only counted the $${lowPrize} prize. The other ${others} of the ${sides} rolls pay $${highPrize}, so they add to the expected value too.`,
      },
      {
        value: fraction(others * lowPrize + cutoff * highPrize, sides),
        mistake: `You swapped the probabilities. The $${lowPrize} prize has probability ${cutoff}/${sides}, and the $${highPrize} prize has ${others}/${sides}.`,
      },
      {
        value: fraction(others * highPrize, sides),
        mistake: `You only counted the $${highPrize} prize. ${cutoff === 1 ? 'One' : `The other ${cutoff}`} of the ${sides} rolls ${cutoff === 1 ? 'pays' : 'pay'} $${lowPrize}, so ${cutoff === 1 ? 'it adds' : 'they add'} to the expected value too.`,
      },
      {
        value: fraction(highPrize, 1),
        mistake: `You gave the most likely prize. Expected value is the average over many games, so the $${lowPrize} prize counts too.`,
      },
      {
        value: fraction(lowPrize + highPrize, 1),
        mistake: `You added the prizes without using their probabilities. You only win one of them each game, so weight each prize by its chance.`,
      },
    ],
  }
}
