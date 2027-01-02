import type { Question } from '../question.ts'
import { pickOne } from '../random.ts'
import { generateAtLeastOne } from './atLeastOne.ts'
import { generateBayes } from './bayes.ts'
import { generateBinomial } from './binomial.ts'
import { generateCardDraws } from './cardDraws.ts'
import { generateConditional } from './conditional.ts'
import { generateContinuous } from './continuous.ts'
import { generateCounting } from './counting.ts'
import { generateDiceSum } from './diceSum.ts'
import { generateEvPuzzle } from './evPuzzles.ts'
import { generateExpectedValue } from './expectedValue.ts'
import { generateRandomWalk } from './randomWalks.ts'
import { generateWaitingTime } from './waitingTimes.ts'

const generators = [
  generateDiceSum,
  generateAtLeastOne,
  generateBinomial,
  generateBayes,
  generateConditional,
  generateCardDraws,
  generateExpectedValue,
  generateEvPuzzle,
  generateWaitingTime,
  generateCounting,
  generateRandomWalk,
  generateContinuous,
]

// Picks a topic at random, then asks its generator for a question.
export function generateQuestion(): Question {
  const generate = pickOne(generators)
  return generate()
}
