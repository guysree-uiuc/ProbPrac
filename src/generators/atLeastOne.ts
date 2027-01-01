import { formatFraction, fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne } from '../random.ts'

export const AT_LEAST_ONE_SIDES = [4, 6, 8, 10] as const
// Always fewer rolls than sides. Otherwise the "added the chances" option,
// rolls/sides, would reach 100% or more and be an obvious giveaway.
export const ROLL_COUNTS = [2, 3] as const

export function generateAtLeastOne(): Question {
  const sides = pickOne(AT_LEAST_ONE_SIDES)
  const rolls = pickOne(ROLL_COUNTS)

  return buildAtLeastOne(sides, rolls)
}

export function buildAtLeastOne(sides: number, rolls: number): Question {
  const outcomes = sides ** rolls
  // To never roll the highest number, every roll must be one of the others.
  const neverWays = (sides - 1) ** rolls
  const atLeastOneWays = outcomes - neverWays
  const answer = fraction(atLeastOneWays, outcomes)

  // Writes out a power, e.g. "6 × 6".
  const multiplied = (n: number) => Array(rolls).fill(n).join(' × ')

  return {
    topic: 'at-least-one',
    unit: 'probability',
    prompt: `You roll a fair ${sides}-sided die ${rolls} times. What is the probability of rolling the highest number at least once?`,
    answer,
    explanation: `The opposite of "at least once" is "never". There are ${multiplied(sides)} = ${outcomes} equally likely results, and ${multiplied(sides - 1)} = ${neverWays} of them never show the highest number. The other ${outcomes} − ${neverWays} = ${atLeastOneWays} show it at least once, which gives ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(rolls, sides),
        mistake: `You added 1/${sides} for each of the ${rolls} rolls. That double-counts results where more than one roll is the highest number.`,
      },
      {
        value: fraction(neverWays, outcomes),
        mistake: `You found the chance of never rolling the highest number. That is the right first step, but you still need to subtract it from 1.`,
      },
      {
        value: fraction(1, outcomes),
        mistake: `You found the chance that every roll is the highest number. "At least once" also includes results where only some of the rolls are.`,
      },
      {
        value: fraction(rolls * (sides - 1) ** (rolls - 1), outcomes),
        mistake: `You found the chance of rolling the highest number exactly once. "At least once" also includes rolling it more than once.`,
      },
      {
        value: fraction(1, sides),
        mistake: `You gave the chance for a single roll. With ${rolls} rolls you have more chances to get the highest number.`,
      },
      {
        value: fraction(outcomes - 1, outcomes),
        mistake: `You subtracted the chance that every roll is the highest number. The opposite of "at least once" is "never", so subtract the chance of never rolling it.`,
      },
    ],
  }
}
