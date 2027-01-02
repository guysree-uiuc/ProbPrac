import { formatFraction, fraction, toNumber, type Fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne } from '../random.ts'

export function generateEvPuzzle(): Question {
  return pickOne([
    generateReroll,
    generateExtreme,
    generateDifference,
    generateDistinct,
    generateColourChanges,
    generateMatches,
  ])()
}

// Adds up f(from) + f(from + 1) + ... + f(to).
function sum(from: number, to: number, f: (i: number) => number): number {
  let total = 0
  for (let i = from; i <= to; i++) total += f(i)
  return total
}

// ---- 1. A die you may re-roll ----

// A 4-sided die has too few results for the wrong strategies to differ.
export const REROLL_SIDES = [6, 8, 10, 12] as const
export const ROLLS_ALLOWED = [2, 3] as const

export function generateReroll(): Question {
  return buildReroll(pickOne(REROLL_SIDES), pickOne(ROLLS_ALLOWED))
}

// The average result if you keep any roll of `keepFrom` or more, and otherwise
// move on to something worth `next` on average.
function keepOrMoveOn(sides: number, keepFrom: number, next: Fraction): Fraction {
  const kept = sum(keepFrom, sides, (i) => i)
  return fraction(kept * next.den + (keepFrom - 1) * next.num, sides * next.den)
}

// The best average with this many rolls: keep a roll only if it beats what the
// remaining rolls are worth.
function bestPlay(sides: number, rolls: number): { value: Fraction; keepFrom: number } {
  if (rolls === 1) return { value: fraction(sides + 1, 2), keepFrom: 1 }
  const next = bestPlay(sides, rolls - 1).value
  const keepFrom = Math.floor(toNumber(next)) + 1
  return { value: keepOrMoveOn(sides, keepFrom, next), keepFrom }
}

export function buildReroll(sides: number, rolls: number): Question {
  const { value: answer, keepFrom } = bestPlay(sides, rolls)
  const next = bestPlay(sides, rolls - 1).value
  const oneRoll = formatFraction(fraction(sides + 1, 2))
  const rule =
    rolls === 2
      ? 'If you like, you may re-roll once, but then you must take the second result.'
      : 'If you like, you may re-roll up to twice, but only your latest result counts.'

  return {
    topic: 'ev-puzzles',
    unit: 'dollars',
    prompt: `You roll a fair ${sides}-sided die and are paid the result in dollars. ${rule} With the best strategy, how much is this game worth on average?`,
    answer,
    explanation: `Work backwards. A last roll is worth ${oneRoll} on average. ${rolls === 3 ? `With two rolls left, the game is worth ${formatFraction(next)}. ` : ''}So on your first roll, keep ${keepFrom} or more and re-roll anything lower. That gives (${Array.from({ length: sides - keepFrom + 1 }, (_, i) => keepFrom + i).join(' + ')} + ${keepFrom - 1} × ${formatFraction(next)})/${sides} = ${formatFraction(answer)} dollars.`,
    wrongOptions: [
      {
        value: next,
        mistake:
          rolls === 2
            ? `You found the average of a single roll. Being allowed to re-roll a low result makes the game worth more.`
            : `You found the value with only one re-roll. You may re-roll twice.`,
      },
      {
        value: bestPlay(sides, rolls + 1).value,
        mistake: `You allowed one re-roll too many. You get ${rolls} rolls in total.`,
      },
      {
        value: fraction(
          sum(1, sides, (i) => i * (i ** rolls - (i - 1) ** rolls)),
          sides ** rolls,
        ),
        mistake: `You found the average of the highest of ${rolls} rolls. You can't go back to an earlier roll once you re-roll.`,
      },
      {
        value: fraction(keepFrom + sides, 2),
        mistake: `You averaged only the results you would keep. You don't always roll one of those, and a re-roll can come out low.`,
      },
      {
        value: keepOrMoveOn(sides, keepFrom + 1, next),
        mistake: `You re-rolled too often. A result of ${keepFrom} is already better than the ${formatFraction(next)} you can expect from re-rolling, so keep it.`,
      },
      {
        value: keepOrMoveOn(sides, keepFrom - 1, next),
        mistake: `You didn't re-roll often enough. A result of ${keepFrom - 1} is worse than the ${formatFraction(next)} you can expect from re-rolling.`,
      },
      {
        value: keepOrMoveOn(sides, sides, next),
        mistake: `You held out for the top result, ${sides}. Any result above ${formatFraction(next)} is better than what you can expect from re-rolling, so keep those too.`,
      },
      {
        value: fraction(sides, 1),
        mistake: `You gave the most the game can pay. You can run out of re-rolls before getting it.`,
      },
    ],
  }
}

// ---- 2. The larger or smaller of two dice ----

export const DIE_SIDES = [4, 5, 6, 8] as const
export const EXTREMES = ['larger', 'smaller'] as const
export type Extreme = (typeof EXTREMES)[number]

export function generateExtreme(): Question {
  return buildExtreme(pickOne(DIE_SIDES), pickOne(EXTREMES))
}

export function buildExtreme(sides: number, extreme: Extreme): Question {
  const all = sides * sides
  const isLarger = extreme === 'larger'
  // The larger die is i in 2i - 1 rolls. The smaller one mirrors that.
  const largerTotal = sum(1, sides, (i) => i * (2 * i - 1))
  const larger = fraction(largerTotal, all)
  const smaller = fraction((sides + 1) * all - largerTotal, all)
  const answer = isLarger ? larger : smaller

  return {
    topic: 'ev-puzzles',
    unit: 'number',
    prompt: `You roll two fair ${sides}-sided dice. What is the expected value of the ${extreme} result? (If they match, use that number.)`,
    answer,
    explanation: `${isLarger ? `The larger result is k in 2k − 1 of the ${all} rolls: 1 roll gives 1, 3 give 2, 5 give 3, and so on.` : `The smaller result is 1 in ${2 * sides - 1} of the ${all} rolls, 2 in ${2 * sides - 3}, and so on, down to ${sides} in just 1.`} Multiply each result by its number of rolls, add them up, and divide by ${all}: ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(sides + 1, 2),
        mistake: `You found the average of one die. Taking the ${extreme} of two pulls the average ${isLarger ? 'up' : 'down'}.`,
      },
      {
        value: isLarger ? smaller : larger,
        mistake: `You found the average of the ${isLarger ? 'smaller' : 'larger'} result instead.`,
      },
      {
        value: isLarger ? fraction(2 * sides + 1, 3) : fraction(sides + 2, 3),
        mistake: `You treated rolls like (1, 2) and (2, 1) as one roll. Different numbers can come up in two orders, so they count twice as much as doubles.`,
      },
      {
        value: isLarger ? fraction(3 * sides + 2, 4) : fraction(sides + 2, 4),
        mistake: `You averaged only the ${isLarger ? 'top' : 'bottom'} half of the numbers. The ${extreme} result can fall in the other half too.`,
      },
      {
        value: fraction(isLarger ? sides : 1, 1),
        mistake: `You gave the most likely result. The expected value is the average over all of them.`,
      },
      {
        value: isLarger ? fraction(2 * sides, 3) : fraction(sides, 3),
        mistake: `You used the shortcut for picking any point between 0 and ${sides}. Dice only land on whole numbers from 1, which changes the average.`,
      },
      {
        value: isLarger ? fraction(2 * (sides + 1), 3) : fraction(sides + 1, 3),
        mistake: `You used the shortcut for two different numbers, such as two tickets drawn without replacement. Dice can match.`,
      },
    ],
  }
}

// ---- 3. The difference between two dice ----

export const DIFFERENCE_SIDES = [4, 5, 6, 8] as const

export function generateDifference(): Question {
  return buildDifference(pickOne(DIFFERENCE_SIDES))
}

export function buildDifference(sides: number): Question {
  const all = sides * sides
  // A difference of d can be made in 2 × (sides - d) rolls.
  const total = sum(1, sides - 1, (d) => d * 2 * (sides - d))
  const answer = fraction(total, all)

  return {
    topic: 'ev-puzzles',
    unit: 'number',
    prompt: `You roll two fair ${sides}-sided dice. On average, how far apart are the two results? (Matching dice are 0 apart.)`,
    answer,
    explanation: `A difference of 1 comes up in ${2 * (sides - 1)} of the ${all} rolls, 2 in ${2 * (sides - 2)}, and so on, down to ${sides - 1} in 2. Multiply each difference by its number of rolls and add them up to get ${total}. Then ${total}/${all}${answer.den === all ? '' : ` = ${formatFraction(answer)}`}.`,
    wrongOptions: [
      {
        value: fraction(sides - 1, 2),
        mistake: `You treated every difference from 0 to ${sides - 1} as equally likely. Small differences can be made in more ways.`,
      },
      {
        value: fraction(sides + 1, 3),
        mistake: `You left out the rolls where the dice match. Those have a difference of 0 and bring the average down.`,
      },
      {
        value: fraction(sides, 3),
        mistake: `You used the shortcut for picking any two points between 0 and ${sides}. Dice only land on whole numbers, which changes the average slightly.`,
      },
      {
        value: fraction(sides - 1, 3),
        mistake: `You treated rolls like (1, 2) and (2, 1) as one roll. Different numbers can come up in two orders, so they count twice as much as doubles.`,
      },
      {
        value: fraction(1, 1),
        mistake: `You gave the most likely difference. The expected value is the average over all of them.`,
      },
      {
        value: fraction(total, 2 * all),
        mistake: `You counted each pair of numbers in one order, but divided by all ${all} rolls, which include both orders.`,
      },
    ],
  }
}

// ---- 4. How many different numbers come up? ----

export const DISTINCT_SIDES = [3, 4, 5, 6] as const
export const DISTINCT_ROLLS = [3, 4] as const

export function generateDistinct(): Question {
  const sides = pickOne(DISTINCT_SIDES)
  // 5 to the power of 4 and 6 to the power of 4 are too slow to do by hand.
  return buildDistinct(sides, sides > 4 ? 3 : pickOne(DISTINCT_ROLLS))
}

export function buildDistinct(sides: number, rolls: number): Question {
  const outcomes = sides ** rolls
  const missing = (sides - 1) ** rolls // ways for one given number never to come up
  const answer = fraction(sides * (outcomes - missing), outcomes)
  const pairs = (rolls * (rolls - 1)) / 2

  return {
    topic: 'ev-puzzles',
    unit: 'number',
    prompt: `You roll a fair ${sides}-sided die ${rolls} times. On average, how many different numbers come up?`,
    answer,
    explanation: `Look at one number at a time. Any given number comes up at least once with chance 1 − (${sides - 1}/${sides})${rolls === 3 ? '³' : '⁴'} = ${outcomes - missing}/${outcomes}. There are ${sides} numbers, so add that up ${sides} times: ${sides} × ${outcomes - missing}/${outcomes} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(rolls, 1),
        mistake: `You assumed every roll gives a new number. Repeats are common, so the average is lower.`,
      },
      {
        value: fraction(sides * missing, outcomes),
        mistake: `You found the average number of sides that never come up. Subtract that from ${sides}.`,
      },
      {
        value: fraction(rolls * sides - pairs, sides),
        mistake: `You subtracted 1 for every matching pair. When three rolls match there are 3 pairs but only 2 repeats, so that takes off too much.`,
      },
      {
        value: fraction(rolls * (sides - 1), sides),
        mistake: `You gave every roll a ${sides - 1}/${sides} chance of being new. The first is always new, and later ones have more earlier rolls to match.`,
      },
      {
        value: fraction(sides + (rolls - 1) * (sides - 1), sides),
        mistake: `You only compared each roll with the one before it. It can also match an earlier one.`,
      },
      {
        value: fraction(sides * (sides ** (rolls - 1) - (sides - 1) ** (rolls - 1)), sides ** (rolls - 1)),
        mistake: `You stopped one roll early. That is the average for ${rolls - 1} rolls.`,
      },
      {
        value: fraction(Math.min(sides, rolls) + 1, 2),
        mistake: `You treated every count from 1 to ${Math.min(sides, rolls)} as equally likely. Seeing only one number is much rarer than the others.`,
      },
      {
        value: fraction(sides, 1),
        mistake: `You assumed every number comes up. With ${rolls} rolls of a ${sides}-sided die, some usually don't.`,
      },
    ],
  }
}

// ---- 5. How often does the colour change along a row? ----

export const COLOUR_COUNTS = [2, 3, 4, 5, 6] as const

export function generateColourChanges(): Question {
  return buildColourChanges(pickOne(COLOUR_COUNTS), pickOne(COLOUR_COUNTS))
}

export function buildColourChanges(red: number, black: number): Question {
  const cards = red + black
  const answer = fraction(2 * red * black, cards)

  return {
    topic: 'ev-puzzles',
    unit: 'number',
    prompt: `You shuffle ${red} red and ${black} black cards and lay them in a row. On average, how many pairs of neighbouring cards have different colours?`,
    answer,
    explanation: `Look at one pair of neighbours at a time. They differ with chance 2 × ${red}/${cards} × ${black}/${cards - 1}, for red then black or black then red. There are ${cards - 1} pairs, so add that up ${cards - 1} times. The ${cards - 1}s cancel, leaving 2 × ${red} × ${black}/${cards} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(red * black, cards),
        mistake: `You only counted red followed by black. Black followed by red is a change too.`,
      },
      {
        value: fraction(2 * red * black * (cards - 1), cards * cards),
        mistake: `You treated the cards as if each were put back. The second card comes from the ${cards - 1} that are left.`,
      },
      {
        value: fraction(cards - 1, 2),
        mistake: `You gave each pair a 1/2 chance of differing. Once one card is taken, the other colour is more likely next, or the colours may be uneven.`,
      },
      {
        value: fraction(2 * red * black, cards - 1),
        mistake: `You counted ${cards} pairs of neighbours. A row of ${cards} cards has only ${cards - 1}.`,
      },
      {
        value: fraction(2 * red * black + cards, cards),
        mistake: `You counted the blocks of colour. There is always one more block than there are changes.`,
      },
      {
        value: fraction((cards - 1) * cards - 2 * red * black, cards),
        mistake: `You counted the pairs with the same colour. The question asks for different colours.`,
      },
      {
        value: fraction(red === black ? cards - 1 : 2 * Math.min(red, black), 1),
        mistake: `You gave the most changes possible. Most shuffles have fewer.`,
      },
    ],
  }
}

// ---- 6. Matches ----

export const MATCH_PEOPLE = [4, 5, 6] as const
export const MATCH_PRIZES = [2, 3, 5, 10] as const

export function generateMatches(): Question {
  return buildMatches(pickOne(MATCH_PEOPLE), pickOne(MATCH_PRIZES))
}

export function buildMatches(people: number, prize: number): Question {
  let arrangements = 1
  for (let i = 2; i <= people; i++) arrangements *= i
  // Arrangements with no match: each step is i × (previous) ± 1.
  let noMatch = 1
  for (let i = 1; i <= people; i++) noMatch = i * noMatch + (i % 2 === 0 ? 1 : -1)

  return {
    topic: 'ev-puzzles',
    unit: 'dollars',
    prompt: `${people} people put their hats in a pile, and each takes one back at random. You are paid $${prize} for every person who gets their own hat. How much do you win on average?`,
    answer: fraction(prize, 1),
    explanation: `Look at one person at a time. Each gets their own hat with chance 1/${people}, whatever the others do, so each is worth ${prize}/${people} dollars. Add that up for ${people} people: ${people} × ${prize}/${people} = ${prize} dollars. The number of people always cancels.`,
    wrongOptions: [
      {
        value: fraction(prize, people),
        mistake: `You found the average for one person. Add it up for all ${people}.`,
      },
      {
        value: fraction(prize * (arrangements - noMatch), arrangements),
        mistake: `You found the chance that anyone gets their own hat, and multiplied by $${prize}. You are paid for every match, so several matches pay more.`,
      },
      {
        value: fraction(prize * (people - 1), people),
        mistake: `You left out the last person because their hat is decided by the others. It is still theirs with chance 1/${people}, so count them.`,
      },
      {
        value: fraction(prize * sum(1, people, (i) => arrangements / i), arrangements),
        mistake: `You used 1/${people}, 1/${people - 1}, 1/${people - 2} and so on, as if hats already taken never belonged to anyone still waiting. Everyone's chance is 1/${people}.`,
      },
      {
        value: fraction(prize * people, people - 1),
        mistake: `You gave each person a 1/${people - 1} chance. There are ${people} hats they could end up with, including their own.`,
      },
      {
        value: fraction(prize * people, 2),
        mistake: `You assumed half the people get their own hat. Each has only a 1/${people} chance.`,
      },
    ],
  }
}
