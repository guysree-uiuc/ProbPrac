import type { Question } from '../question.ts'

export const AT_LEAST_ONE_SIDES = [4, 6, 8, 10] as const
export const ROLL_COUNTS = [2, 3] as const

// YOUR TURN. The question: you roll a fair die several times. What is the
// probability of rolling the highest number at least once?
//
// 1. Fill in buildAtLeastOne. Use diceSum.ts as a model.
//    Exact answer: 1 minus the chance of never rolling it.
//    Suggested mistakes for the three wrong options:
//      - adding the chances: 1/6 + 1/6 for two rolls of a 6-sided die
//      - stopping at the chance of never rolling it
//      - finding the chance that every roll is the highest number
// 2. Fill in generateAtLeastOne with pickOne and the two lists above.
// 3. In atLeastOne.test.ts, change describe.skip to describe.
// 4. When the tests pass, add generateAtLeastOne to the list in index.ts.

export function generateAtLeastOne(): Question {
  throw new Error('Not written yet')
}

export function buildAtLeastOne(sides: number, rolls: number): Question {
  throw new Error(`Not written yet (sides: ${sides}, rolls: ${rolls})`)
}
