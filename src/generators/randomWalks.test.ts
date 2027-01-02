import { describe, expect, test } from 'vitest'
import { toNumber } from '../fraction.ts'
import {
  buildPosition,
  buildRuin,
  buildRuinLength,
  buildUnfairRuin,
  endPoints,
  generatePosition,
  generateRandomWalk,
  generateRuin,
  generateRuinLength,
  generateUnfairRuin,
  GOALS,
  SMALL_GOALS,
  STEP_COUNTS,
  WIN_CHANCES,
} from './randomWalks.ts'
import {
  averageOf,
  everyRoll,
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectNoPositionPattern,
  upTo,
} from './testHelpers.ts'

// Plays the betting game for every possible run of luck at once. chances[m]
// is the chance of still playing with $m. Each round moves every chance one
// dollar up or down, until almost nobody is still playing.
function playOut(start: number, goal: number, win: number) {
  let chances: number[] = Array.from({ length: goal + 1 }, () => 0)
  chances[start] = 1
  let reached = 0
  let averageBets = 0
  for (let round = 0; round < 5_000; round++) {
    // Everyone still playing makes one more bet.
    averageBets += chances.reduce((total, chance) => total + chance, 0)
    const next = chances.map(
      (_, money) => (chances[money - 1] ?? 0) * win + (chances[money + 1] ?? 0) * (1 - win),
    )
    reached += next[goal]
    // Anyone at either end has stopped.
    next[0] = 0
    next[goal] = 0
    chances = next
  }
  return { reached, averageBets }
}

const fairCases = GOALS.flatMap((goal) =>
  upTo(goal - 3).map((i) => ({ start: i + 1, goal })),
)

describe.each(fairCases)('fair bets from $start to $goal', ({ start, goal }) => {
  const played = playOut(start, goal, 1 / 2)

  test('chance of reaching the goal', () => {
    const question = buildRuin(start, goal)
    expect(toNumber(question.answer)).toBeCloseTo(played.reached, 9)
    expectDistinctOptions(question)
  })

  test('average number of bets', () => {
    const question = buildRuinLength(start, goal)
    expect(toNumber(question.answer)).toBeCloseTo(played.averageBets, 9)
    expectDistinctOptions(question)
  })
})

const unfairCases = WIN_CHANCES.flatMap((win) =>
  SMALL_GOALS.flatMap((goal) =>
    upTo(goal - 1).map((start) => ({ win, goal, start, name: `${win.num}/${win.den}` })),
  ),
)

test.each(unfairCases)('bets that win $name, from $start to $goal', ({ win, goal, start }) => {
  const question = buildUnfairRuin(start, goal, win)
  expect(toNumber(question.answer)).toBeCloseTo(playOut(start, goal, toNumber(win)).reached, 9)
  expectDistinctOptions(question)
})

const positionCases = STEP_COUNTS.flatMap((steps) =>
  endPoints(steps).map((end) => [steps, end] as const),
)

test.each(positionCases)('%i steps ending at %i matches a list of every walk', (steps, end) => {
  const question = buildPosition(steps, end)
  // Each walk is a list of 1s (left) and 2s (right).
  const counted = averageOf(everyRoll(2, steps), (walk) => {
    const place = walk.reduce((total, step) => total + (step === 2 ? 1 : -1), 0)
    return place === end ? 1 : 0
  })
  expect(question.answer).toEqual(counted)
  expectDistinctOptions(question)
})

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateRandomWalk)
})

// Checked separately, so a pattern in one type can't hide behind the others.
test.each([
  ['fair bets', generateRuin],
  ['number of bets', generateRuinLength],
  ['unfair bets', generateUnfairRuin],
  ['position', generatePosition],
])('the answer has no predictable position: %s', (_, generate) => {
  expectNoPositionPattern(generate)
})
