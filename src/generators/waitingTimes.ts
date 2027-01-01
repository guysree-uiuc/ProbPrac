import { formatFraction, fraction, type Fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne, randomInt } from '../random.ts'

export function generateWaitingTime(): Question {
  return pickOne([
    generateFirstWin,
    generateRepeats,
    generateStreak,
    generatePair,
    generateCollection,
  ])()
}

// ---- 1. The chance that the first win is on trade n ----

export const WIN_CHANCES = [
  { num: 1, den: 3 },
  { num: 1, den: 4 },
  { num: 2, den: 5 },
  { num: 1, den: 5 },
] as const
export const FIRST_WIN_ON = [2, 3, 4] as const

export function generateFirstWin(): Question {
  return buildFirstWin(pickOne(WIN_CHANCES), pickOne(FIRST_WIN_ON))
}

export function buildFirstWin(win: Fraction, n: number): Question {
  const w = win.num
  const lose = win.den - w
  const total = win.den ** n
  const answer = fraction(lose ** (n - 1) * w, total)
  const p = formatFraction(win)
  const q = `${lose}/${win.den}`
  const steps = [...Array(n - 1).fill(q), p].join(' × ')

  return {
    topic: 'waiting-times',
    unit: 'probability',
    prompt: `Each trade you make wins with probability ${p}, independently of the others. What is the probability that your first win is on trade ${n}?`,
    answer,
    explanation: `The first ${n === 2 ? 'trade must lose' : `${n - 1} trades must all lose`}, and then trade ${n} must win: ${steps} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: win,
        mistake: `You gave the chance that trade ${n} wins. For it to be the first win, every trade before it must lose too.`,
      },
      {
        value: fraction(n * lose ** (n - 1) * w, total),
        mistake: `You found the chance of exactly one win in ${n} trades, in any position. Here the win has to be the last one, so don't multiply by ${n}.`,
      },
      {
        value: fraction(total - lose ** n, total),
        mistake: `You found the chance of at least one win in the first ${n} trades. That includes getting the first win earlier than trade ${n}.`,
      },
      {
        value: fraction(lose ** n * w, total * win.den),
        mistake: `You counted ${n} losses before the win, which puts the first win on trade ${n + 1}. Only ${n - 1} can come before trade ${n}.`,
      },
      {
        value: fraction(lose ** (n - 1), win.den ** (n - 1)),
        mistake: `You found the chance that the trades before trade ${n} all lose. Trade ${n} must also win, so multiply by ${p}.`,
      },
      {
        value: fraction(w ** (n - 1) * lose, total),
        mistake: `You swapped the chances of winning and losing. That gives the chance that the first loss is on trade ${n}.`,
      },
      {
        value: fraction(w ** n, total),
        mistake: `You found the chance that all ${n} trades win. The trades before the first win must be losses.`,
      },
      {
        value: fraction(lose ** n, total),
        mistake: `You found the chance that all ${n} trades lose. Trade ${n} has to be a win.`,
      },
    ],
  }
}

// ---- 2. Expected rolls until a number has come up several times ----

export const REPEAT_SIDES = [4, 6, 8, 10] as const
export const REPEATS = [2, 3] as const

export function generateRepeats(): Question {
  return buildRepeats(pickOne(REPEAT_SIDES), pickOne(REPEATS))
}

export function buildRepeats(sides: number, times: number): Question {
  const count = times === 2 ? 'twice' : 'three times'

  return {
    topic: 'waiting-times',
    unit: 'number',
    prompt: `You roll a fair ${sides}-sided die until you have rolled a 1 ${count} in total, not necessarily in a row. On average, how many rolls does it take?`,
    answer: fraction(times * sides, 1),
    explanation: `Each 1 takes ${sides} rolls on average, because its chance is 1/${sides}. After one appears, the wait for the next starts again. So the total is ${times} × ${sides} = ${times * sides}.`,
    wrongOptions: [
      {
        value: fraction(sides, 1),
        mistake: `You found the wait for the first 1 only. You need ${times} of them, and each takes ${sides} rolls on average.`,
      },
      {
        value: fraction(sides ** times, 1),
        mistake: `You multiplied the waits together. One wait comes after the other, so add them.`,
      },
      {
        value: fraction(streakLength(sides, times), 1),
        mistake: `You found the wait for ${times} in a row. Here they can be spread out, which is much quicker.`,
      },
      {
        value: fraction(times * (sides - 1), 1),
        mistake: `You counted only the rolls that aren't a 1. The ${sides}-roll average includes the successful roll.`,
      },
      {
        value: fraction(times * (sides + 1), 1),
        mistake: `You added an extra roll for each 1. The ${sides}-roll average already includes the successful roll.`,
      },
      {
        value: fraction(times * (sides + 1), 2),
        mistake: `You assumed a 1 must appear within ${sides} rolls, equally likely at each. It can take longer than that, which pulls the average up to ${sides}.`,
      },
      {
        value: fraction((times + 1) * sides, 1),
        mistake: `You counted one wait too many. Getting a 1 ${count} takes ${times} waits of ${sides} rolls.`,
      },
    ],
  }
}

// ---- 3. Expected tries until the same result several times in a row ----

// A coin is treated as a 2-sided die.
export const STREAKS = [
  { sides: 2, length: 2 },
  { sides: 2, length: 3 },
  { sides: 2, length: 4 },
  { sides: 4, length: 2 },
  { sides: 6, length: 2 },
  { sides: 8, length: 2 },
] as const

export function generateStreak(): Question {
  const { sides, length } = pickOne(STREAKS)
  return buildStreak(sides, length)
}

// Each step up needs one more try, which works 1 time in `sides`. Otherwise
// you start over. So each wait is sides × (previous wait + 1).
function streakLength(sides: number, length: number): number {
  return length === 0 ? 0 : sides * (streakLength(sides, length - 1) + 1)
}

function describeTries(sides: number) {
  return sides === 2
    ? { action: 'flip a fair coin', tries: 'flips', first: 'heads', second: 'tails' }
    : { action: `roll a fair ${sides}-sided die`, tries: 'rolls', first: 'a 1', second: 'a 2' }
}

export function buildStreak(sides: number, length: number): Question {
  const { action, tries, first } = describeTries(sides)
  const answer = streakLength(sides, length)
  const any = sides ** length
  const word = ['two', 'three', 'four'][length - 2]
  const goal = `${word} ${sides === 2 ? 'heads' : '1s'} in a row`
  const shorter = streakLength(sides, length - 1)
  const working = Array.from({ length: length - 1 }, (_, i) => {
    const before = streakLength(sides, i + 1)
    return `${i + 2} in a row takes ${sides} × (${before} + 1) = ${sides * (before + 1)}`
  }).join(', then ')

  return {
    topic: 'waiting-times',
    unit: 'number',
    prompt: `You ${action} until you get ${goal}. On average, how many ${tries} does it take?`,
    answer: fraction(answer, 1),
    explanation: `Getting ${first} once takes ${sides} ${tries} on average. To make a streak one longer, you need one more success, which happens 1 time in ${sides}; otherwise you start over. So ${working}.`,
    wrongOptions: [
      {
        value: fraction(any, 1),
        mistake: `You used 1 divided by the chance of ${goal}, which is 1/${any}. Streaks overlap and come in clusters, so the first one takes longer than that.`,
      },
      {
        value: fraction(length * sides, 1),
        mistake: `You added ${length} separate waits of ${sides}. That would be right if they didn't have to be in a row. Here a miss sends you back to the start.`,
      },
      {
        value: fraction(length * any, 1),
        mistake: `You split the ${tries} into separate groups of ${length}. A streak can start at any point, so it comes sooner than that.`,
      },
      {
        value: fraction(streakLength(sides, length + 1), 1),
        mistake: `You went one step too far. That is the wait for ${length + 1} in a row.`,
      },
      {
        value: fraction(shorter, 1),
        mistake: `You stopped one step early. That is the wait for ${length === 2 ? `${first} just once` : `${length - 1} in a row`}.`,
      },
      {
        value: fraction(any + length - 1, 1),
        mistake: `You waited for ${any} possible starting points, as if each were independent. Neighbouring streaks overlap, so they aren't.`,
      },
      {
        value: fraction(any + length * sides, 1),
        mistake: `You added a separate wait for every step on top of ${any}. Build it up one step at a time instead: ${sides} × (previous wait + 1).`,
      },
    ],
  }
}

// ---- 4. Expected tries until one result is followed by a different one ----

export const PAIR_SIDES = [2, 4, 6, 8] as const

export function generatePair(): Question {
  return buildPair(pickOne(PAIR_SIDES))
}

export function buildPair(sides: number): Question {
  const { action, tries, first, second } = describeTries(sides)
  const square = sides * sides

  return {
    topic: 'waiting-times',
    unit: 'number',
    prompt: `You ${action} until you get ${first} immediately followed by ${second}. On average, how many ${tries} does it take?`,
    answer: fraction(square, 1),
    explanation: `The chance of ${first} then ${second} at any given point is 1/${sides} × 1/${sides} = 1/${square}. This pattern can't overlap with itself, so the average wait is exactly ${square}. Getting ${first} twice in a row can overlap, which is why that takes longer: ${square + sides}.`,
    wrongOptions: [
      {
        value: fraction(square + sides, 1),
        mistake: `You found the wait for ${first} twice in a row. Here, if you get ${first} again instead of ${second}, you are still one step away, so it is quicker.`,
      },
      {
        value: fraction(2 * sides, 1),
        mistake: `You added the wait for ${first} to the wait for ${second}. ${second[0].toUpperCase()}${second.slice(1)} has to come immediately after, not just at some later point.`,
      },
      {
        value: fraction(2 * square, 1),
        mistake: `You split the ${tries} into separate pairs. The pattern can start at any point, so it comes sooner than that.`,
      },
      {
        value: fraction(square + 1, 1),
        mistake: `You added one for the second half of the pattern. The average wait of ${square} already counts both ${tries}.`,
      },
      {
        value: fraction(sides, 1),
        mistake: `You found the wait for ${first} only. It still has to be followed by ${second}.`,
      },
      {
        value: fraction(square, 2),
        mistake: `You halved the wait, as if ${second} then ${first} counted as well. Only one order works.`,
      },
      {
        value: fraction(sides * (sides - 1), 1),
        mistake: `You assumed the second result couldn't match the first. Every try has all ${sides} results available.`,
      },
    ],
  }
}

// ---- 5. Expected boxes until you have collected every toy ----

export const TOY_COUNTS = [3, 4, 5, 6] as const

export function generateCollection(): Question {
  const toys = pickOne(TOY_COUNTS)
  // Always at least two toys missing. With one, it is just a wait of `toys`.
  return buildCollection(toys, randomInt(0, toys - 2))
}

// toys × (1/1 + 1/2 + ... + 1/missing), as an exact fraction.
function collectingTime(toys: number, missing: number): Fraction {
  let common = 1
  for (let i = 2; i <= missing; i++) common *= i
  let sum = 0
  for (let i = 1; i <= missing; i++) sum += common / i
  return fraction(toys * sum, common)
}

export function buildCollection(toys: number, owned: number): Question {
  const missing = toys - owned
  const answer = collectingTime(toys, missing)
  const waits = Array.from({ length: missing }, (_, i) => `${toys}/${missing - i}`)

  return {
    topic: 'waiting-times',
    unit: 'number',
    prompt: `Each box contains one of ${toys} different toys, all equally likely. ${owned === 0 ? 'You have none of them yet.' : `You already have ${owned} of the ${toys}.`} On average, how many ${owned === 0 ? '' : 'more '}boxes must you open to have all ${toys}?`,
    answer,
    explanation: `With ${missing} toys missing, a box has a new one with chance ${missing}/${toys}, so that takes ${toys}/${missing} boxes on average. Each new toy makes the next one harder to find. Add up the waits: ${waits.join(' + ')} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(missing, 1),
        mistake: `You assumed every box has a toy you need. You will get repeats, so it takes longer.`,
      },
      {
        value: fraction(missing * toys, 1),
        mistake: `You waited ${toys} boxes for each of the ${missing} toys. It is quicker at first, because any of the missing toys will do.`,
      },
      {
        value: fraction(toys, 1),
        mistake: `You only found the wait for the very last toy. Add the waits for the ones before it.`,
      },
      {
        value: collectingTime(toys, toys),
        mistake: `You started from nothing. You already have ${owned} of the toys, so leave out the waits for those.`,
      },
      {
        value: collectingTime(missing, missing),
        mistake: `You only counted the toys you are missing. Boxes can also contain the ${owned} you already have, which slows you down.`,
      },
      {
        value: collectingTime(toys, missing - 1),
        mistake: `You left out the first wait, ${toys}/${missing}. You need to find ${missing} toys, so there are ${missing} waits to add.`,
      },
      {
        // The same sum without its last term, toys/1.
        value: fraction(answer.num - toys * answer.den, answer.den),
        mistake: `You left out the last toy. It is the slowest to find, taking ${toys} boxes on average.`,
      },
      {
        value: fraction(toys * (toys + 1), 2),
        mistake: `You added 1 + 2 + ... + ${toys}. The waits are ${toys} divided by the number of toys still missing, not whole numbers counting up.`,
      },
    ],
  }
}
