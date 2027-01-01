import type { Fraction } from './fraction.ts'

export type Topic =
  | 'dice-sums'
  | 'at-least-one'
  | 'binomial'
  | 'bayes'
  | 'card-draws'
  | 'expected-value'

// The names shown on screen. Record makes TypeScript complain if a topic is
// missing here.
export const TOPIC_NAMES: Record<Topic, string> = {
  'dice-sums': 'Dice sums',
  'at-least-one': 'At least one',
  binomial: 'Binomial',
  bayes: 'Bayes',
  'card-draws': 'Card draws',
  'expected-value': 'Expected value',
}

// What the answer measures. It decides how we read estimates and show values.
export type Unit = 'probability' | 'dollars'

export type WrongOption = {
  value: Fraction
  // Explains the specific mistake that leads to this value.
  mistake: string
}

export type Question = {
  topic: Topic
  unit: Unit
  prompt: string
  answer: Fraction
  explanation: string
  // Every mistake we know of for this question. pickOptions chooses three.
  wrongOptions: WrongOption[]
}
