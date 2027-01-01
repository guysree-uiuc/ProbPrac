import { expect, test } from 'vitest'
import { fraction } from './fraction.ts'
import { pickOptions } from './options.ts'
import type { Question } from './question.ts'

const question: Question = {
  topic: 'dice-sums',
  unit: 'probability',
  prompt: '',
  answer: fraction(1, 2),
  explanation: '',
  wrongOptions: [
    { value: fraction(1, 4), mistake: 'too low' },
    { value: fraction(3, 4), mistake: 'too high' },
    { value: fraction(4, 5), mistake: 'even higher' },
    { value: fraction(1, 2), mistake: 'same as the answer' },
    { value: fraction(2, 8), mistake: 'same as another option' },
    { value: fraction(1, 1000), mistake: 'absurdly small' },
    { value: fraction(3, 2), mistake: 'not a possible probability' },
  ],
}

test('only uses sensible mistakes that look different', () => {
  // Only three mistakes here are usable, so the result is always the same.
  const mistakes = pickOptions(question).map((option) => option.mistake)
  expect(mistakes).toHaveLength(4)
  expect(new Set(mistakes)).toEqual(
    new Set([null, 'too low', 'too high', 'even higher']),
  )
})
