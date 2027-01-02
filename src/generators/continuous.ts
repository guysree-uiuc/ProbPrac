import { formatFraction, fraction, type Fraction } from '../fraction.ts'
import type { Question, WrongOption } from '../question.ts'
import { pickOne } from '../random.ts'

export function generateContinuous(): Question {
  return pickOne([
    generateMeeting,
    generateOneBreak,
    generateShortest,
    generateLongest,
    generateSum,
    generateRanked,
  ])()
}

// 1 minus a fraction.
function oneMinus({ num, den }: Fraction): Fraction {
  return fraction(den - num, den)
}

function power({ num, den }: Fraction, exponent: number): Fraction {
  return fraction(num ** exponent, den ** exponent)
}

function times(value: Fraction, by: Fraction): Fraction {
  return fraction(value.num * by.num, value.den * by.den)
}

const HALF = fraction(1, 2)

// ---- 1. Two people trying to meet ----

export const WAITS = [6, 10, 12, 15, 20, 24] as const

export function generateMeeting(): Question {
  return buildMeeting(pickOne(WAITS))
}

export function buildMeeting(minutes: number): Question {
  const wait = fraction(minutes, 60)
  const rest = oneMinus(wait)
  const miss = power(rest, 2)
  const answer = oneMinus(miss)

  return {
    topic: 'continuous',
    unit: 'probability',
    prompt: `You and a friend each arrive at a café at a random time between 12:00 and 1:00. Whoever arrives first waits ${minutes} minutes, then leaves. What is the probability that you meet?`,
    answer,
    explanation: `Draw a square with your arrival time along one side and your friend's along the other. You miss each other when the times are more than ${minutes} minutes apart, which is a triangle in each of two corners. Each triangle has sides ${formatFraction(rest)} of the hour, so together they make a square of area ${formatFraction(rest)} × ${formatFraction(rest)} = ${formatFraction(miss)}. So you meet with chance 1 − ${formatFraction(miss)} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: miss,
        mistake: `You found the chance that you miss each other. Subtract it from 1.`,
      },
      {
        value: wait,
        mistake: `You only counted the ${minutes} minutes after one person arrives. The other could also have arrived first.`,
      },
      {
        value: times(wait, fraction(2, 1)),
        mistake: `You counted ${minutes} minutes before and after for every arrival time. Near 12:00 or 1:00, part of that falls outside the hour.`,
      },
      {
        value: times(answer, HALF),
        mistake: `You only counted meetings where you arrive first. Your friend can arrive first too.`,
      },
      {
        value: oneMinus(times(miss, HALF)),
        mistake: `You took away only one of the two corner triangles. You can miss each other by being too early or too late.`,
      },
      {
        value: power(wait, 2),
        mistake: `You found the chance that both arrive in the same fixed ${minutes} minutes. They only need to be close to each other.`,
      },
      {
        value: rest,
        mistake: `You took 1 − ${formatFraction(wait)}. The chance of missing each other is that number squared, and then you need to subtract it from 1.`,
      },
    ],
  }
}

// ---- 2. One break: is one piece much longer? ----

export const TIMES_LONGER = [3, 4, 5, 6, 7] as const

export function generateOneBreak(): Question {
  return buildOneBreak(pickOne(TIMES_LONGER))
}

export function buildOneBreak(times: number): Question {
  const parts = times + 1
  const answer = fraction(2, parts)

  return {
    topic: 'continuous',
    unit: 'probability',
    prompt: `You break a stick at one random point. What is the probability that the longer piece is at least ${times} times as long as the shorter one?`,
    answer,
    explanation: `At exactly ${times} times as long, the pieces are 1/${parts} and ${times}/${parts} of the stick. So the break has to be within 1/${parts} of an end. There are two ends, which gives 2 × 1/${parts} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(1, parts),
        mistake: `You only allowed a break near one end. Either end works.`,
      },
      {
        value: fraction(1, times),
        mistake: `You only allowed one end, and measured the short piece against the long one. It is 1/${parts} of the whole stick, not 1/${times}.`,
      },
      {
        value: fraction(2, times),
        mistake: `You made the short piece 1/${times} of the whole stick. It is 1/${times} of the long piece, which is 1/${parts} of the stick.`,
      },
      {
        value: fraction(times - 1, parts),
        mistake: `You found the chance that the pieces are closer in length than that. Subtract it from 1.`,
      },
      {
        value: fraction(times, parts),
        mistake: `You gave the length of the longer piece. The question asks how likely such a break is.`,
      },
      {
        value: fraction(1, parts * parts),
        mistake: `You multiplied the chances for the two ends. The break only has to be near one of them, so add.`,
      },
      {
        value: fraction(1, 2 * parts),
        mistake: `You halved 1/${parts} for the two ends. Having two ends makes it twice as likely, not half.`,
      },
    ],
  }
}

// ---- 3. Two breaks: is every piece long enough? ----

export const SHORTEST = [
  { length: 40, least: 10 },
  { length: 50, least: 10 },
  { length: 60, least: 10 },
  { length: 80, least: 10 },
  { length: 90, least: 10 },
  { length: 100, least: 10 },
] as const

export function generateShortest(): Question {
  const { length, least } = pickOne(SHORTEST)
  return buildShortest(length, least)
}

export function buildShortest(length: number, least: number): Question {
  const spare = fraction(length - 3 * least, length)
  const answer = power(spare, 2)

  return {
    topic: 'continuous',
    unit: 'probability',
    prompt: `You break a ${length} cm stick at two random points. What is the probability that all three pieces are at least ${least} cm long?`,
    answer,
    explanation: `Set aside ${least} cm for each of the three pieces. That leaves ${length} − ${3 * least} = ${length - 3 * least} cm to share out freely, which is ${formatFraction(spare)} of the stick. Both breaks have to fit in that smaller length, so the chance is ${formatFraction(spare)} × ${formatFraction(spare)} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: spare,
        mistake: `You used the spare length once. There are two breaks, so square it.`,
      },
      {
        value: power(spare, 3),
        mistake: `You used the spare length once for each of the three pieces. Only the two breaks are random, so square it.`,
      },
      {
        value: times(answer, HALF),
        mistake: `You only counted cases where the first break is to the left of the second. They can be made in either order.`,
      },
      {
        value: oneMinus(answer),
        mistake: `You found the chance that some piece is too short. Subtract it from 1.`,
      },
      {
        value: power(fraction(length - least, length), 2),
        mistake: `You only made sure that one piece is long enough. All three have to be.`,
      },
      {
        value: power(fraction(length - 2 * least, length), 2),
        mistake: `You only made sure that two of the pieces are long enough. All three have to be.`,
      },
      {
        value: power(fraction(length - least, length), 3),
        mistake: `You used (1 − ${least}/${length}) once for each piece. The two breaks give two free lengths, and the pieces depend on each other.`,
      },
      {
        value: power(fraction(least, length), 2),
        mistake: `You squared the ${least} cm you need to keep. Square the spare length left after setting aside three of them.`,
      },
    ],
  }
}

// ---- 4. Two breaks: is any piece too long? ----

// A share of 1/2 is the classic triangle question: three pieces make a
// triangle when none is longer than the other two together.
export const LONGEST = [
  { length: 60, most: 30 },
  { length: 50, most: 30 },
  { length: 60, most: 40 },
  { length: 70, most: 40 },
  { length: 80, most: 60 },
] as const

export function generateLongest(): Question {
  const { length, most } = pickOne(LONGEST)
  return buildLongest(length, most)
}

export function buildLongest(length: number, most: number): Question {
  const triangle = 2 * most === length
  const beyond = fraction(length - most, length)
  // The chance that one particular piece is too long.
  const onePiece = power(beyond, 2)
  const tooLong = times(onePiece, fraction(3, 1))
  const answer = oneMinus(tooLong)
  const limit = triangle ? 'half the stick' : `${most} cm`

  const wrongOptions: WrongOption[] = [
    {
      value: tooLong,
      mistake: `You found the chance that one piece is too long. Subtract it from 1.`,
    },
    {
      value: oneMinus(onePiece),
      mistake: `You only checked one particular piece. Any of the three could be too long.`,
    },
    {
      value: oneMinus(times(onePiece, fraction(2, 1))),
      mistake: `You only checked the two end pieces. The middle one can be too long too.`,
    },
    {
      value: oneMinus(times(tooLong, HALF)),
      mistake: `You halved the chance of a piece being too long, because the breaks can be made in either order. That chance already covers both orders.`,
    },
    {
      value: times(answer, HALF),
      mistake: `You only counted cases where the first break is to the left of the second. They can be made in either order.`,
    },
    {
      value: power(fraction(most, length), 3),
      mistake: `You gave each piece a separate chance of ${formatFraction(fraction(most, length))} and multiplied. The pieces add up to the whole stick, so they depend on each other.`,
    },
    {
      value: power(fraction(most, length), 2),
      mistake: `You found the chance that both breaks land in the first ${most} cm. That isn't the same as every piece being short enough.`,
    },
    {
      value: fraction(1, 3),
      mistake: `You treated the three pieces as equally likely outcomes. Work out how likely it is that a piece is longer than ${limit}.`,
    },
    {
      value: onePiece,
      mistake: `You found the chance that one particular piece is too long. Count all three, then subtract from 1.`,
    },
  ]

  return {
    topic: 'continuous',
    unit: 'probability',
    prompt: triangle
      ? `You break a stick at two random points. What is the probability that the three pieces can form a triangle?`
      : `You break a ${length} cm stick at two random points. What is the probability that no piece is longer than ${most} cm?`,
    answer,
    explanation: `${triangle ? 'The pieces form a triangle when none is longer than half the stick. ' : ''}The left piece is longer than ${limit} when both breaks land in the last ${formatFraction(beyond)} of the stick, which has chance ${formatFraction(beyond)} × ${formatFraction(beyond)} = ${formatFraction(onePiece)}. The same goes for each piece, and two can't both be that long. So the chance that one is too long is 3 × ${formatFraction(onePiece)} = ${formatFraction(tooLong)}, and the answer is ${formatFraction(answer)}.`,
    wrongOptions,
  }
}

// ---- 5. The sum of two random numbers ----

export const SUM_LIMITS = [
  fraction(1, 2),
  fraction(2, 3),
  fraction(3, 4),
  fraction(4, 5),
  fraction(6, 5),
  fraction(5, 4),
  fraction(4, 3),
  fraction(3, 2),
]

export function generateSum(): Question {
  return buildSum(pickOne(SUM_LIMITS))
}

export function buildSum(limit: Fraction): Question {
  const small = limit.num < limit.den
  // The triangle to measure: the bottom corner for a small limit, or the top
  // corner (to take away) for a limit above 1.
  const side = small ? limit : fraction(2 * limit.den - limit.num, limit.den)
  const square = power(side, 2)
  const triangle = times(square, HALF)
  const answer = small ? triangle : oneMinus(triangle)
  const other = small ? oneMinus(limit) : fraction(limit.num - limit.den, limit.den)
  const otherTriangle = times(power(other, 2), HALF)
  const shown = formatFraction(limit)

  return {
    topic: 'continuous',
    unit: 'probability',
    prompt: `You pick two random numbers between 0 and 1. What is the probability that they add up to less than ${shown}?`,
    answer,
    explanation: `Draw a 1 by 1 square with one number along each side. ${small ? `The sum is below ${shown} in a corner triangle with two sides of ${shown}. Its area is half of ${shown} × ${shown}, which is ${formatFraction(answer)}.` : `The sum is above ${shown} in the top corner, a triangle with two sides of 2 − ${shown} = ${formatFraction(side)}. Its area is half of ${formatFraction(side)} × ${formatFraction(side)}, which is ${formatFraction(triangle)}. So the answer is 1 − ${formatFraction(triangle)} = ${formatFraction(answer)}.`}`,
    wrongOptions: [
      {
        value: times(limit, HALF),
        mistake: `You treated every sum from 0 to 2 as equally likely. Sums near 1 can happen in more ways.`,
      },
      {
        value: oneMinus(answer),
        mistake: `You found the chance that the sum is more than ${shown}. Subtract it from 1.`,
      },
      {
        value: small ? square : oneMinus(square),
        mistake: `You used the whole ${formatFraction(side)} by ${formatFraction(side)} square. Only half of it, a triangle, is on the right side of the line.`,
      },
      {
        value: power(times(limit, HALF), 2),
        mistake: `You found the chance that both numbers are below half of ${shown}. One can be bigger if the other is small enough.`,
      },
      {
        value: small ? otherTriangle : oneMinus(otherTriangle),
        mistake: `You measured the triangle with sides of ${formatFraction(other)}. The line crosses the square's edges ${formatFraction(side)} away from the corner.`,
      },
      {
        value: small ? limit : other,
        mistake: small
          ? `You gave the chance that one number is below ${shown}. The other number adds to it.`
          : `You used only the part of ${shown} above 1. Measure the area of the square where the sum is small enough.`,
      },
      {
        value: HALF,
        mistake: `That is the chance that the sum is below 1. The limit here is ${shown}.`,
      },
      {
        value: small ? times(triangle, HALF) : oneMinus(times(triangle, HALF)),
        mistake: `You halved the triangle twice. Half of ${formatFraction(side)} × ${formatFraction(side)} is already its area.`,
      },
    ],
  }
}

// ---- 6. The largest or smallest of several random numbers ----

export const HOW_MANY = [3, 4, 5, 6] as const
export const RANKS = ['smallest', 'second largest', 'largest'] as const
export type Rank = (typeof RANKS)[number]

export function generateRanked(): Question {
  return buildRanked(pickOne(HOW_MANY), pickOne(RANKS))
}

export function buildRanked(count: number, rank: Rank): Question {
  // Its place in order, counting up from the smallest.
  const place = rank === 'smallest' ? 1 : rank === 'largest' ? count : count - 1
  const gaps = count + 1
  const answer = fraction(place, gaps)

  const wrongOptions: WrongOption[] = [
    {
      value: fraction(place, count),
      mistake: `You split the line into ${count} gaps. ${count} numbers leave ${gaps} gaps, because there is one at each end.`,
    },
    {
      value: fraction(place - 1, count - 1),
      mistake: `You put the smallest number at 0 and the largest at 1. On average there is a gap at each end too.`,
    },
    {
      value: fraction(2 * place - 1, 2 * count),
      mistake: `You put one number in the middle of each of ${count} equal parts. Random numbers don't spread out that neatly.`,
    },
    {
      value: fraction(place + 1, gaps + 1),
      mistake: `You counted one gap too many, both below the number and in total.`,
    },
    {
      value: fraction(place, gaps + 1),
      mistake: `You split the line into ${gaps + 1} gaps. ${count} numbers leave ${gaps}.`,
    },
    {
      value: HALF,
      mistake: `You gave the average of a single random number. Being the ${rank} of ${count} changes it.`,
    },
    {
      value: fraction(gaps - place, gaps),
      mistake: `You counted the gaps from 1 down instead of from 0 up.`,
    },
  ]
  if (rank !== 'second largest') {
    const halved = fraction(1, 2 ** count)
    wrongOptions.push({
      value: rank === 'smallest' ? halved : oneMinus(halved),
      mistake: `You halved the distance to the end once for each number. Each extra number helps less than that.`,
    })
  }

  return {
    topic: 'continuous',
    unit: 'number',
    prompt: `You pick ${count} random numbers between 0 and 1. On average, what is the ${rank} one?`,
    answer,
    explanation: `The ${count} numbers split the line from 0 to 1 into ${gaps} gaps, and on average every gap is the same size, 1/${gaps}. The ${rank} number has ${place} ${place === 1 ? 'gap' : 'gaps'} below it, so its average is ${place}/${gaps}${answer.den === gaps ? '' : ` = ${formatFraction(answer)}`}.`,
    // Nobody would believe an average of exactly 1, so leave that out.
    wrongOptions: wrongOptions.filter(({ value }) => value.num < value.den),
  }
}
