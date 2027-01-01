import { formatValue } from './estimate.ts'
import { toNumber, type Fraction } from './fraction.ts'
import type { Question } from './question.ts'
import { pickOne, shuffle } from './random.ts'

export type Option = {
  value: Fraction
  mistake: string | null // null means this is the correct answer
}

// An option this many times bigger or smaller than the answer is a giveaway.
const TOO_FAR = 25

// Picks three of the question's mistakes and mixes them with the answer.
//
// If we picked at random, the answer would often land in the same place by
// size, such as "always the second smallest". So we first decide how many
// options will be smaller than the answer, then pick mistakes to fit.
export function pickOptions(question: Question): Option[] {
  const answer = toNumber(question.answer)
  const usable = usableMistakes(question)
  const smaller = shuffle(usable.filter((o) => toNumber(o.value) < answer))
  const bigger = shuffle(usable.filter((o) => toNumber(o.value) > answer))

  const possibleCounts = [0, 1, 2, 3].filter(
    (count) => count <= smaller.length && 3 - count <= bigger.length,
  )
  const smallerCount = pickOne(possibleCounts)

  return shuffle([
    { value: question.answer, mistake: null },
    ...smaller.slice(0, smallerCount),
    ...bigger.slice(0, 3 - smallerCount),
  ])
}

// Drops options that are absurd, or that would look the same on screen as the
// answer or as an earlier option.
function usableMistakes({ unit, answer, wrongOptions }: Question) {
  const shown = new Set([formatValue(toNumber(answer), unit)])
  return wrongOptions.filter((option) => {
    const value = toNumber(option.value)
    const label = formatValue(value, unit)
    const ratio = value / toNumber(answer)
    if (shown.has(label)) return false
    if (unit === 'probability' && value >= 1) return false
    if (ratio > TOO_FAR || ratio < 1 / TOO_FAR) return false
    shown.add(label)
    return true
  })
}
