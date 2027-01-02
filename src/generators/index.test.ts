import { expect, test } from 'vitest'
import { generateQuestion } from './index.ts'

// A rough guard for timed mode. An answer like 99/3517 means a lot of slow
// arithmetic, so the bottom of every fraction has to stay small.
test('answers stay simple enough to work out by hand', () => {
  for (let i = 0; i < 20_000; i++) {
    const { answer, prompt } = generateQuestion()
    expect(answer.den, prompt).toBeLessThanOrEqual(1000)
  }
})
