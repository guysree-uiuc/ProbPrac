import { formatFraction, fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne } from '../random.ts'

// Round numbers, so the false alarms are quick to count by hand.
export const ONE_IN = [5, 10, 20, 25] as const
export const DETECTION_RATES = [80, 90] as const
export const FALSE_ALARM_RATES = [5, 10, 20] as const

export function generateBayes(): Question {
  return buildBayes(
    pickOne(ONE_IN),
    pickOne(DETECTION_RATES),
    pickOne(FALSE_ALARM_RATES),
  )
}

// 1 in `oneIn` people have the condition. The two rates are percentages.
export function buildBayes(
  oneIn: number,
  detectionRate: number,
  falseAlarmRate: number,
): Question {
  // Imagine 100 people with the condition, and the healthy people to match.
  // Counting people keeps every number whole.
  const healthy = 100 * (oneIn - 1)
  const people = 100 + healthy
  const truePositives = detectionRate
  const falsePositives = falseAlarmRate * (oneIn - 1)
  const positives = truePositives + falsePositives
  const answer = fraction(truePositives, positives)

  return {
    topic: 'bayes',
    unit: 'probability',
    prompt: `1 in ${oneIn} people have a condition. A test is positive for ${detectionRate}% of people who have it, and also for ${falseAlarmRate}% of people who don't. A randomly chosen person tests positive. What is the probability that they have the condition?`,
    answer,
    explanation: `Picture ${people} people. 100 have the condition, and ${truePositives} of them test positive. The other ${healthy} don't, but ${falsePositives} of them test positive anyway. So ${truePositives} of the ${positives} positive tests are real, which is ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(detectionRate, 100),
        mistake: `You gave the chance of testing positive if you have the condition. The question asks the reverse: the chance of having the condition if you test positive.`,
      },
      {
        value: fraction(detectionRate, detectionRate + falseAlarmRate),
        mistake: `You compared the two test rates as if having the condition and not having it were equally common. Only 1 in ${oneIn} people have it, so false alarms come from a much bigger group.`,
      },
      {
        value: fraction(truePositives, people),
        mistake: `You found the chance that a person has the condition and tests positive, out of everyone. We already know the test was positive, so divide by the ${positives} positive tests, not all ${people} people.`,
      },
      {
        value: fraction(1, oneIn),
        mistake: `You gave the chance before the test. A positive result is evidence, so it should raise the probability above 1 in ${oneIn}.`,
      },
      {
        value: fraction(positives, people),
        mistake: `You found the chance that a random person tests positive. The question is how many of those ${positives} positive tests belong to people with the condition.`,
      },
      {
        value: fraction(falsePositives, positives),
        mistake: `You found the chance that a positive test is a false alarm. The question asks for the opposite: that the person really has the condition.`,
      },
      {
        value: fraction(100 - falseAlarmRate, 100),
        mistake: `You subtracted the false alarm rate from 100%. That gives the chance that a healthy person tests negative, which is a different question.`,
      },
    ],
  }
}
