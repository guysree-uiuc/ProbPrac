import { expect, test } from 'vitest'
import { formatAccuracy, parseResults, scoreOf, type Result } from './results.ts'

const results: Result[] = [
  { topic: 'bayes', correct: true },
  { topic: 'bayes', correct: false },
  { topic: 'dice-sums', correct: true },
]

test('results survive being turned into text and back', () => {
  expect(parseResults(JSON.stringify(results))).toEqual(results)
})

test.each([null, '', 'not json', '{}', 'null', '5'])(
  'starts fresh when the saved text is %j',
  (text) => {
    expect(parseResults(text)).toEqual([])
  },
)

test('skips damaged entries and keeps good ones', () => {
  const saved = [
    null,
    { topic: 'bayes' },
    { topic: 'not-a-topic', correct: true },
    { topic: 'toString', correct: true },
    { topic: 'bayes', correct: 'yes' },
    { topic: 'bayes', correct: true },
  ]
  expect(parseResults(JSON.stringify(saved))).toEqual([
    { topic: 'bayes', correct: true },
  ])
})

test('counts correct answers and the total', () => {
  expect(scoreOf(results)).toEqual({ correct: 2, total: 3 })
  expect(scoreOf([])).toEqual({ correct: 0, total: 0 })
})

test('formats accuracy', () => {
  expect(formatAccuracy({ correct: 2, total: 3 })).toBe('67%')
  expect(formatAccuracy({ correct: 0, total: 2 })).toBe('0%')
  expect(formatAccuracy({ correct: 0, total: 0 })).toBe('–')
})
