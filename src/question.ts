import type { Fraction } from './fraction.ts'

export type Topic =
  | 'dice-sums'
  | 'at-least-one'
  | 'binomial'
  | 'bayes'
  | 'conditional'
  | 'card-draws'
  | 'expected-value'
  | 'ev-puzzles'
  | 'waiting-times'
  | 'counting'
  | 'random-walks'
  | 'continuous'

// The names shown on screen. Record makes TypeScript complain if a topic is
// missing here.
export const TOPIC_NAMES: Record<Topic, string> = {
  'dice-sums': 'Dice sums',
  'at-least-one': 'At least one',
  binomial: 'Binomial',
  bayes: 'Bayes',
  conditional: 'Conditional probability',
  'card-draws': 'Card draws',
  'expected-value': 'Expected value',
  'ev-puzzles': 'Expected value puzzles',
  'waiting-times': 'Waiting times',
  counting: 'Counting',
  'random-walks': 'Random walks',
  continuous: 'Continuous',
}

// What the answer measures. It decides how we read estimates and show values.
// 'number' is a plain count, such as an average number of rolls.
export type Unit = 'probability' | 'dollars' | 'number'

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
