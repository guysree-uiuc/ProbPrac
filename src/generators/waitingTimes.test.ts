import { describe, expect, test } from 'vitest'
import type { Question } from '../question.ts'
import { randomInt } from '../random.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectMatchesSimulation,
  expectNoPositionPattern,
} from './testHelpers.ts'
import {
  buildCollection,
  buildFirstWin,
  buildPair,
  buildRepeats,
  buildStreak,
  FIRST_WIN_ON,
  generateCollection,
  generateFirstWin,
  generatePair,
  generateRepeats,
  generateStreak,
  generateWaitingTime,
  PAIR_SIDES,
  REPEAT_SIDES,
  REPEATS,
  STREAKS,
  TOY_COUNTS,
  WIN_CHANCES,
} from './waitingTimes.ts'

type Case = { name: string; question: Question; trial: () => number }

// Each trial plays the question out for real and counts the tries.
const firstWins = WIN_CHANCES.flatMap((win) =>
  FIRST_WIN_ON.map((n): Case => ({
    name: `first win on trade ${n}, chance ${win.num}/${win.den}`,
    question: buildFirstWin(win, n),
    trial: () => {
      let trade = 1
      while (Math.random() >= win.num / win.den) trade++
      return trade === n ? 1 : 0
    },
  })),
)

const repeats = REPEAT_SIDES.flatMap((sides) =>
  REPEATS.map((times): Case => ({
    name: `${sides}-sided die, a 1 ${times} times`,
    question: buildRepeats(sides, times),
    trial: () => {
      let rolls = 0
      for (let seen = 0; seen < times; rolls++) {
        if (randomInt(1, sides) === 1) seen++
      }
      return rolls
    },
  })),
)

const streaks = STREAKS.map(({ sides, length }): Case => ({
  name: `${sides} sides, ${length} in a row`,
  question: buildStreak(sides, length),
  trial: () => {
    let rolls = 0
    for (let streak = 0; streak < length; rolls++) {
      streak = randomInt(1, sides) === 1 ? streak + 1 : 0
    }
    return rolls
  },
}))

const pairs = PAIR_SIDES.map((sides): Case => ({
  name: `${sides} sides, a 1 then a 2`,
  question: buildPair(sides),
  trial: () => {
    let previous = 0
    for (let rolls = 1; ; rolls++) {
      const roll = randomInt(1, sides)
      if (previous === 1 && roll === 2) return rolls
      previous = roll
    }
  },
}))

const collections = TOY_COUNTS.flatMap((toys) =>
  Array.from({ length: toys - 1 }, (_, owned): Case => ({
    name: `${toys} toys, ${owned} owned`,
    question: buildCollection(toys, owned),
    trial: () => {
      const found = new Set(Array.from({ length: owned }, (_, i) => i + 1))
      let boxes = 0
      for (; found.size < toys; boxes++) found.add(randomInt(1, toys))
      return boxes
    },
  })),
)

describe.each([...firstWins, ...repeats, ...streaks, ...pairs, ...collections])(
  '$name',
  ({ question, trial }) => {
    test('answer matches a simulation', () => {
      expectMatchesSimulation(question, trial)
    })

    test('options are all different', () => {
      expectDistinctOptions(question)
    })
  },
)

test('two heads in a row takes 6 flips, but heads then tails takes 4', () => {
  expect(buildStreak(2, 2).answer).toEqual({ num: 6, den: 1 })
  expect(buildPair(2).answer).toEqual({ num: 4, den: 1 })
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateWaitingTime)
})

// Checked separately, so a pattern in one type can't hide behind the others.
test.each([
  ['first win', generateFirstWin],
  ['repeats', generateRepeats],
  ['streak', generateStreak],
  ['pair', generatePair],
  ['collection', generateCollection],
])('the answer has no predictable position: %s', (_, generate) => {
  expectNoPositionPattern(generate)
})
