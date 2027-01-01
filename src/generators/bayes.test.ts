import { describe, test } from 'vitest'
import {
  buildBayes,
  DETECTION_RATES,
  FALSE_ALARM_RATES,
  generateBayes,
  ONE_IN,
} from './bayes.ts'
import {
  expectDistinctOptions,
  expectGeneratorIsSafe,
  expectMatchesSimulation,
  expectNoPositionPattern,
} from './testHelpers.ts'

const allCases = ONE_IN.flatMap((oneIn) =>
  DETECTION_RATES.flatMap((detection) =>
    FALSE_ALARM_RATES.map((falseAlarm) => [oneIn, detection, falseAlarm] as const),
  ),
)

describe.each(allCases)(
  '1 in %i, detects %i%%, false alarms %i%%',
  (oneIn, detectionRate, falseAlarmRate) => {
    const question = buildBayes(oneIn, detectionRate, falseAlarmRate)

    test('answer matches a simulation', () => {
      expectMatchesSimulation(question, () => {
        const hasCondition = Math.random() < 1 / oneIn
        const rate = hasCondition ? detectionRate : falseAlarmRate
        const testsPositive = Math.random() < rate / 100
        if (!testsPositive) return null // we were told the test is positive
        return hasCondition ? 1 : 0
      })
    })

    test('options are all different', () => {
      expectDistinctOptions(question)
    })
  },
)

test('randomly generated questions have distinct options', () => {
  expectGeneratorIsSafe(generateBayes)
})

test('the answer has no predictable position', () => {
  expectNoPositionPattern(generateBayes)
})
