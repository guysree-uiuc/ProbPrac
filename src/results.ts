import { TOPIC_NAMES, type Topic } from './question.ts'

// One answered question.
export type Result = {
  topic: Topic
  correct: boolean
}

export type Score = {
  correct: number
  total: number
}

const STORAGE_KEY = 'prob-practice-results'

export function loadResults(): Result[] {
  return parseResults(localStorage.getItem(STORAGE_KEY))
}

export function saveResults(results: Result[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results))
}

// Saved text can be missing, damaged, or from an older version of the app, so
// keep only the entries we recognise instead of trusting it.
export function parseResults(text: string | null): Result[] {
  if (text === null) return []
  try {
    const data: unknown = JSON.parse(text)
    return Array.isArray(data) ? data.filter(isResult) : []
  } catch {
    return []
  }
}

function isResult(item: unknown): item is Result {
  return (
    typeof item === 'object' &&
    item !== null &&
    'topic' in item &&
    typeof item.topic === 'string' &&
    Object.hasOwn(TOPIC_NAMES, item.topic) &&
    'correct' in item &&
    typeof item.correct === 'boolean'
  )
}

export function scoreOf(results: Result[]): Score {
  return {
    correct: results.filter((result) => result.correct).length,
    total: results.length,
  }
}

export function formatAccuracy({ correct, total }: Score): string {
  // 0 out of 0 has no accuracy, and 0 / 0 would show as "NaN%".
  return total === 0 ? '–' : `${Math.round((correct / total) * 100)}%`
}
