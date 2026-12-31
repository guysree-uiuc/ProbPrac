import { formatFraction, fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne, randomInt } from '../random.ts'

export const DICE_SIDES = [4, 6, 8, 10, 12] as const

// Picks random parameters, then hands them to buildDiceSum.
export function generateDiceSum(): Question {
  const sides = pickOne(DICE_SIDES)
  // Skip the lowest and highest sums. Only one roll makes each of them, so
  // "forgot the order matters" would give the right answer, not a wrong one.
  const target = randomInt(3, 2 * sides - 1)
  return buildDiceSum(sides, target)
}

// No randomness here: the same inputs always give the same question.
export function buildDiceSum(sides: number, target: number): Question {
  const outcomes = sides * sides
  // The middle sum (sides + 1) can be made in `sides` ways. Each step away
  // from the middle, in either direction, loses one way.
  const ways = sides - Math.abs(target - (sides + 1))
  const answer = fraction(ways, outcomes)

  // What you count if you treat (1, 2) and (2, 1) as the same roll.
  const unorderedWays = Math.ceil(ways / 2)
  const unorderedOutcomes = (sides * (sides + 1)) / 2
  const possibleSums = 2 * sides - 1

  // One roll that makes the target, to use as an example.
  const low = Math.max(1, target - sides)
  const high = target - low

  return {
    topic: 'dice-sums',
    unit: 'probability',
    prompt: `You roll two fair ${sides}-sided dice. What is the probability that they add up to exactly ${target}?`,
    answer,
    explanation: `There are ${sides} × ${sides} = ${outcomes} equally likely rolls, and ${ways} of them add up to ${target}. That gives ${ways}/${outcomes}${answer.den === outcomes ? '' : ` = ${formatFraction(answer)}`}.`,
    wrongOptions: [
      {
        value: fraction(1, possibleSums),
        mistake: `You treated all ${possibleSums} possible sums as equally likely. Sums near the middle can be made in more ways, so they come up more often.`,
      },
      {
        value: fraction(unorderedWays, outcomes),
        mistake: `You had the right total of ${outcomes} rolls, but counted (${low}, ${high}) and (${high}, ${low}) as one roll. They are two different rolls, one for each order of the dice.`,
      },
      {
        value: fraction(unorderedWays, unorderedOutcomes),
        mistake: `You ignored order everywhere, giving ${unorderedOutcomes} pairs, but those pairs are not equally likely. Two different numbers can come up in two orders, so they are twice as likely as a specific double.`,
      },
    ],
  }
}
