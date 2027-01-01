import { formatFraction, fraction, type Fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne, randomInt } from '../random.ts'

// The chance of a win, and the numbers of trades to use with it. These stay
// small so that every answer is out of 256 or less and can be done by hand.
export const SETUPS = [
  { win: { num: 1, den: 2 }, trials: [4, 5, 6] },
  { win: { num: 1, den: 3 }, trials: [3, 4, 5] },
  { win: { num: 2, den: 3 }, trials: [3, 4, 5] },
  { win: { num: 1, den: 4 }, trials: [3, 4] },
] as const

export function generateBinomial(): Question {
  return pickOne([generateExactly, generateLessThan])()
}

export function generateExactly(): Question {
  const { win, trials } = pickOne(SETUPS)
  const n = pickOne(trials)
  return buildExactly(n, win, randomInt(1, n - 1))
}

export function generateLessThan(): Question {
  const { win, trials } = pickOne(SETUPS)
  const n = pickOne(trials)
  return buildLessThan(n, win, randomInt(2, n - 1))
}

// "n choose k": how many ways to pick which k of the n trades win.
function choose(n: number, k: number): number {
  let result = 1
  for (let i = 1; i <= k; i++) result = (result * (n - i + 1)) / i
  return result
}

// The numbers both question types need. Every probability is some number of
// "ways" out of `total`. With a 1/3 chance, picture a 3-sided die per trade
// with one winning side: 5 trades have 3 to the power of 5 = 243 results.
function setUp(n: number, win: Fraction) {
  const loseNum = win.den - win.num
  // Ways for one particular order, such as win, win, lose, lose, lose.
  const oneOrder = (k: number) => win.num ** k * loseNum ** (n - k)
  const ways = (k: number) => choose(n, k) * oneOrder(k)
  // Adds ways(k) for every k from `from` to `to`, including both ends.
  const waysBetween = (from: number, to: number) => {
    let sum = 0
    for (let k = from; k <= to; k++) sum += ways(k)
    return sum
  }
  return {
    total: win.den ** n,
    oneOrder,
    ways,
    waysBetween,
    p: formatFraction(win),
    q: `${loseNum}/${win.den}`,
    intro: `You make ${n} independent trades. Each one wins with probability ${formatFraction(win)}, and X is the number of wins.`,
  }
}

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶'

// In the prompts, \u00a0 is a space that won't break onto a new line.
export function buildExactly(n: number, win: Fraction, x: number): Question {
  const { total, oneOrder, ways, waysBetween, p, q, intro } = setUp(n, win)
  const orders = choose(n, x)
  const answer = fraction(ways(x), total)
  // How many times too big the answer gets if the order of the wins counts.
  const winOrders = [1, 1, 2, 6, 24, 120][x]

  return {
    topic: 'binomial',
    unit: 'probability',
    prompt: `${intro} What is P(X\u00a0=\u00a0${x})?`,
    answer,
    explanation: `There are C(${n}, ${x}) = ${orders} ways to choose which trades win, and each has probability (${p})${SUPERSCRIPTS[x]} × (${q})${SUPERSCRIPTS[n - x]} = ${oneOrder(x)}/${total}. So the answer is ${orders} × ${oneOrder(x)}/${total} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(oneOrder(x), total),
        mistake: `You found the chance of one particular order of wins and losses. There are C(${n}, ${x}) = ${orders} possible orders, so multiply by ${orders}.`,
      },
      {
        value: fraction(orders * win.num ** x, win.den ** x),
        mistake: `You left out the losses. If exactly ${x} of the trades win, the other ${n - x} must lose, so multiply by (${q})${SUPERSCRIPTS[n - x]} too.`,
      },
      {
        value: fraction(win.num ** x, win.den ** x),
        mistake: `You only found (${p})${SUPERSCRIPTS[x]}, the chance that ${x} particular trades win. You also need the losses, and the ${orders} ways to choose which trades win.`,
      },
      {
        value: fraction(ways(n - x), total),
        mistake: `You swapped the chances of winning and losing. That gives the chance of exactly ${x} losses, not ${x} wins.`,
      },
      {
        value: fraction(1, n + 1),
        mistake: `You treated all ${n + 1} possible values of X, from 0 to ${n}, as equally likely. Some can happen in many more ways than others.`,
      },
      {
        value: fraction(waysBetween(0, x), total),
        mistake: `You found P(X ≤ ${x}). The question asks for exactly ${x}, so leave out the smaller values.`,
      },
      {
        value: fraction(waysBetween(x, n), total),
        mistake: `You found P(X ≥ ${x}). The question asks for exactly ${x}, so leave out the larger values.`,
      },
      {
        value: fraction(ways(x) * winOrders, total),
        mistake: `You counted the same set of winning trades ${winOrders} times by giving the wins an order. Use C(${n}, ${x}) = ${orders}, which ignores order.`,
      },
    ],
  }
}

export function buildLessThan(n: number, win: Fraction, x: number): Question {
  const { total, oneOrder, ways, waysBetween, intro } = setUp(n, win)
  const answer = fraction(waysBetween(0, x - 1), total)

  const below = Array.from({ length: x }, (_, k) => k)
  const rest = Array.from({ length: n - x + 1 }, (_, i) => x + i)
  const names = (values: number[], sign: string) =>
    values.map((k) => `P(X = ${k})`).join(sign)
  const numbers = (values: number[], sign: string) =>
    values.map((k) => `${ways(k)}/${total}`).join(sign)
  // Add up whichever side has fewer values, as you would by hand.
  const working =
    below.length <= rest.length
      ? `"Less than ${x}" means ${below.slice(0, -1).join(', ')} or ${x - 1}. ${names(below, ' + ')} = ${numbers(below, ' + ')}`
      : `It's quicker to subtract the values that are ${x} or more. 1 − ${names(rest, ' − ')} = 1 − ${numbers(rest, ' − ')}`

  return {
    topic: 'binomial',
    unit: 'probability',
    prompt: `${intro} What is P(X\u00a0<\u00a0${x})?`,
    answer,
    explanation: `${working} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(waysBetween(0, x), total),
        mistake: `You found P(X ≤ ${x}). "Less than ${x}" doesn't include ${x} itself, so stop at ${x - 1}.`,
      },
      {
        value: fraction(waysBetween(x, n), total),
        mistake: `You found P(X ≥ ${x}), which is the opposite. Subtract it from 1.`,
      },
      {
        value: fraction(waysBetween(1, x - 1), total),
        mistake: `You left out X = 0. Having no wins at all is also less than ${x}.`,
      },
      {
        value: fraction(ways(x - 1), total),
        mistake: `You only found P(X = ${x - 1}). Smaller values are less than ${x} too, so add those as well.`,
      },
      {
        value: fraction(ways(x), total),
        mistake: `You found P(X = ${x}). The question asks for all the values below ${x}, not ${x} itself.`,
      },
      {
        value: fraction(
          below.reduce((sum, k) => sum + oneOrder(k), 0),
          total,
        ),
        mistake: `You counted only one order for each number of wins. Multiply each one by the number of ways to choose which trades win.`,
      },
      {
        value: fraction(x, n + 1),
        mistake: `You treated all ${n + 1} possible values of X, from 0 to ${n}, as equally likely. Some can happen in many more ways than others.`,
      },
      {
        value: fraction(waysBetween(n - x + 1, n), total),
        mistake: `You swapped the chances of winning and losing. That gives the chance of fewer than ${x} losses, not wins.`,
      },
      {
        value: fraction(total - ways(x), total),
        mistake: `You only subtracted P(X = ${x}) from 1. Values above ${x} aren't less than ${x} either, so subtract those too.`,
      },
      {
        value: fraction(total - ways(n), total),
        mistake: `You only subtracted P(X = ${n}) from 1. Every value from ${x} to ${n} has to be left out, not just the largest.`,
      },
    ],
  }
}
