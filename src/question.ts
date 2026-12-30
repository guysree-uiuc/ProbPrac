import type { Fraction } from './fraction.ts'

// Add to this list as we add generators, e.g. 'dice-sums' | 'bayes'.
export type Topic = 'dice-sums'

export type WrongOption = {
  value: Fraction
  // Explains the specific mistake that leads to this value.
  mistake: string
}

export type Question = {
  topic: Topic
  prompt: string
  answer: Fraction
  explanation: string
  wrongOptions: WrongOption[]
}
