import { choose, factorial } from '../counting.ts'
import { formatFraction, fraction } from '../fraction.ts'
import type { Question, WrongOption } from '../question.ts'
import { pickOne } from '../random.ts'

export function generateCounting(): Question {
  return pickOne([
    generateCommittee,
    generateRefusal,
    generateSeating,
    generateWord,
    generateShared,
    generateHats,
  ])()
}

// "1 way" but "2 ways".
function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

// "5 × 4 × 3", going down from n for the given number of factors.
function countdown(n: number, factors: number): string {
  return Array.from({ length: factors }, (_, i) => n - i).join(' × ')
}

// ---- 1. A random committee with exactly x analysts ----

export const GROUP_SIZES = [3, 4, 5, 6] as const
export const COMMITTEE_SIZE = 3
export const ANALYSTS_WANTED = [1, 2] as const

export function generateCommittee(): Question {
  return buildCommittee(pickOne(GROUP_SIZES), pickOne(GROUP_SIZES), pickOne(ANALYSTS_WANTED))
}

export function buildCommittee(analysts: number, engineers: number, wanted: number): Question {
  const people = analysts + engineers
  const size = COMMITTEE_SIZE
  const rest = size - wanted
  const total = choose(people, size)
  // The number of committees with exactly this many analysts.
  const ways = (count: number) => choose(analysts, count) * choose(engineers, size - count)
  const answer = fraction(ways(wanted), total)
  const sameOrder = analysts ** wanted * engineers ** rest

  return {
    topic: 'counting',
    unit: 'probability',
    prompt: `A committee of ${size} is chosen at random from ${analysts} analysts and ${engineers} engineers. What is the probability that it has exactly ${plural(wanted, 'analyst')}?`,
    answer,
    explanation: `There are (${countdown(people, size)})/6 = ${total} possible committees. Choose the analysts in ${choose(analysts, wanted)} ways and the engineers in ${choose(engineers, rest)} ways, and multiply: ${choose(analysts, wanted)} × ${choose(engineers, rest)} = ${ways(wanted)}. That gives ${ways(wanted)}/${total} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(ways(wanted), total * choose(size, wanted)),
        mistake: `You found the chance of picking them in one particular order. There are ${choose(size, wanted)} orders that give the same mix.`,
      },
      {
        value: fraction(choose(size, wanted) * sameOrder, people ** size),
        mistake: `You let the same person be picked more than once. Each pick leaves one person fewer.`,
      },
      {
        value: fraction(choose(analysts, wanted) + choose(engineers, rest), total),
        mistake: `You added the two counts. Every choice of analysts can go with every choice of engineers, so multiply.`,
      },
      {
        value: fraction(choose(analysts, wanted), total),
        mistake: `You chose the analysts but forgot to choose the engineers who fill the other places.`,
      },
      {
        value: fraction(1, size + 1),
        mistake: `You treated 0, 1, 2 and 3 analysts as equally likely. Some mixes can happen in many more ways.`,
      },
      {
        value: fraction(2 * ways(wanted), total),
        mistake: `You counted each committee twice, by picking the two ${wanted === 2 ? 'analysts' : 'engineers'} in order. The same two people in the other order make the same committee.`,
      },
      {
        value: fraction(
          [1, 2, 3].filter((count) => count >= wanted).reduce((sum, count) => sum + ways(count), 0),
          total,
        ),
        mistake: `You found the chance of ${wanted} or more analysts. The question says exactly ${wanted}.`,
      },
      {
        value: fraction(
          [0, 1, 2].filter((count) => count <= wanted).reduce((sum, count) => sum + ways(count), 0),
          total,
        ),
        mistake: `You found the chance of ${wanted} or fewer analysts. The question says exactly ${wanted}.`,
      },
      {
        value: fraction(ways(rest), total),
        mistake: `You mixed up the groups, and found the chance of exactly ${plural(wanted, 'engineer')} instead.`,
      },
    ],
  }
}

// ---- 2. How many committees, if two people won't serve together? ----

export const REFUSAL_PEOPLE = [6, 7, 8, 9] as const
export const REFUSAL_SIZES = [3, 4] as const

export function generateRefusal(): Question {
  return buildRefusal(pickOne(REFUSAL_PEOPLE), pickOne(REFUSAL_SIZES))
}

export function buildRefusal(people: number, size: number): Question {
  const all = choose(people, size)
  const together = choose(people - 2, size - 2)
  const answer = all - together

  return {
    topic: 'counting',
    unit: 'number',
    prompt: `You need a committee of ${size} from ${people} people, but two of them refuse to serve together. How many different committees are possible?`,
    answer: fraction(answer, 1),
    explanation: `Count every committee, then take away the bad ones. There are (${countdown(people, size)})/${factorial(size)} = ${all} in total. If both of the two are on it, the other ${size - 2 === 1 ? 'place' : `${size - 2} places`} can be filled from the remaining ${people - 2} people in ${together} ways. So ${all} − ${together} = ${answer}.`,
    wrongOptions: [
      {
        value: fraction(all, 1),
        mistake: `You counted every committee, including the ones with both of the two people who refuse to serve together.`,
      },
      {
        value: fraction(all - 1, 1),
        mistake: `You took away just one committee. The two can be together on many, depending on who else is chosen.`,
      },
      {
        value: fraction(all - (people - 2), 1),
        mistake: `You filled only one more place on the committees to take away. There are ${size - 2} places left after the two of them.`,
      },
      {
        value: fraction(factorial(people) / factorial(people - size), 1),
        mistake: `You counted different orders of the same people as different committees, and didn't take away the bad ones.`,
      },
      {
        value: fraction(together, 1),
        mistake: `You counted the committees with both of them. Those are the ones to take away from the total.`,
      },
      {
        value: fraction(choose(people - 2, size), 1),
        mistake: `You left both of them out. Committees with just one of the two are fine.`,
      },
      {
        value: fraction(choose(people - 1, size), 1),
        mistake: `You always left out the same one of the two. Either of them can serve, as long as the other doesn't.`,
      },
      {
        value: fraction(2 * choose(people - 2, size - 1), 1),
        mistake: `You only counted committees with exactly one of the two. Committees with neither are fine too.`,
      },
    ],
  }
}

// ---- 3. Friends sitting together, in a row or round a table ----

export const SEATS = [6, 7, 8, 9] as const
export const FRIENDS = [2, 3] as const
export const LAYOUTS = ['row', 'circle'] as const
export type Layout = (typeof LAYOUTS)[number]

export function generateSeating(): Question {
  return buildSeating(pickOne(SEATS), pickOne(FRIENDS), pickOne(LAYOUTS))
}

export function buildSeating(people: number, friends: number, layout: Layout): Question {
  // How many blocks of neighbouring seats fit, out of every set of seats the
  // friends could get. Round a table, a block can start at any seat.
  const blocksIn = (shape: Layout) => (shape === 'row' ? people - friends + 1 : people)
  const blocks = blocksIn(layout)
  const sets = choose(people, friends)
  const answer = fraction(blocks, sets)
  const orders = factorial(friends)
  const word = friends === 2 ? 'two' : 'three'
  const pairTogether = layout === 'row' ? fraction(2, people) : fraction(2, people - 1)

  const wrongOptions: WrongOption[] = [
    {
      value: fraction(blocks, sets * orders),
      mistake: `You only allowed the friends one order within their block. They can swap seats and still be together.`,
    },
    {
      value: fraction(1, sets),
      mistake: `You counted only one block of ${friends} seats. The block could be in ${blocks} different places.`,
    },
    {
      value: fraction(blocksIn(layout === 'row' ? 'circle' : 'row'), sets),
      mistake:
        layout === 'row'
          ? `You treated the two ends of the row as next to each other. That only works round a table.`
          : `You treated the table as a row. Round a table there are no ends, so there are more blocks of seats.`,
    },
    {
      value: fraction(sets - blocks, sets),
      mistake: `You found the chance that they do not all sit together. Subtract it from 1.`,
    },
    {
      value: fraction(blocks * orders, sets),
      mistake: `You counted the friends' orders on the top but not on the bottom. Count order in both places or in neither.`,
    },
  ]
  if (friends === 2) {
    wrongOptions.push(
      {
        value: fraction(1, people - 1),
        mistake: `You gave the first friend only one neighbouring seat. ${layout === 'row' ? 'Everyone except the people at the ends has two' : 'Round a table, everyone has two'}.`,
      },
      {
        value: fraction(2, people - 2),
        mistake: `You took both friends' seats off the total. Only the first friend's seat is taken, so the second has ${people - 1} to choose from${layout === 'row' ? ', and the ends of the row have just one neighbour' : ''}.`,
      },
    )
  } else {
    wrongOptions.push(
      {
        value: pairTogether,
        mistake: `You found the chance that two particular friends sit together. All three need to.`,
      },
      {
        value: fraction(pairTogether.num ** 2, pairTogether.den ** 2),
        mistake: `You multiplied the chances of two pairs sitting together. Once one pair is seated, the third friend's chance changes.`,
      },
    )
  }

  return {
    topic: 'counting',
    unit: 'probability',
    prompt: `${people} people sit down at random ${layout === 'row' ? 'in a row' : 'round a circular table'}. ${friends === 2 ? 'Two' : 'Three'} of them are friends. What is the probability that the ${word} friends ${friends === 2 ? 'sit next to each other' : 'all sit together, in neighbouring seats'}?`,
    answer,
    explanation: `Look only at which seats the friends get. There are (${countdown(people, friends)})/${orders} = ${sets} equally likely sets of ${friends} seats. ${layout === 'row' ? `In a row of ${people}, ${blocks} of them are side by side` : `Round a table, a block can start at any of the ${people} seats, so ${blocks} of them are side by side`}. That gives ${blocks}/${sets} = ${formatFraction(answer)}.`,
    wrongOptions,
  }
}

// ---- 4. Arranging the letters of a word with repeats ----

export const WORDS = [
  'LEVEL',
  'KAYAK',
  'TEETH',
  'GEESE',
  'POPPY',
  'ERROR',
  'COFFEE',
  'LETTER',
  'PEPPER',
  'BANANA',
  'TATTOO',
  'CHEESE',
] as const

export function generateWord(): Question {
  return buildWord(pickOne(WORDS))
}

export function buildWord(word: string): Question {
  const letters = [...word]
  const different = [...new Set(letters)]
  // Only the letters that appear more than once, most frequent first.
  const repeats = different
    .map((letter) => ({ letter, count: letters.filter((l) => l === letter).length }))
    .filter(({ count }) => count > 1)
    .sort((a, b) => b.count - a.count)
  const all = factorial(letters.length)
  const swaps = repeats.map(({ count }) => factorial(count))
  const product = (numbers: number[]) => numbers.reduce((total, n) => total * n, 1)
  const answer = all / product(swaps)
  const first = repeats[0]
  const list = repeats.map(({ letter, count }) => `${count} ${letter}s`).join(' and ')

  const wrongOptions: WrongOption[] = [
    {
      value: fraction(all, 1),
      mistake: `You treated every letter as different. Swapping two ${first.letter}s gives the same word.`,
    },
    {
      value: fraction(all - swaps.reduce((total, n) => total + n, 0), 1),
      mistake: `You subtracted the swaps of repeated letters. Every arrangement is counted that many times, so divide.`,
    },
    {
      value: fraction(factorial(different.length), 1),
      mistake: `You arranged only the ${different.length} different letters. The repeated ones take up places too.`,
    },
    {
      value: fraction(choose(letters.length, first.count), 1),
      mistake: `You chose places for the ${first.letter}s, but didn't arrange the other letters.`,
    },
  ]
  if (first.count > 2) {
    wrongOptions.push({
      value: fraction(all / product(repeats.map(({ count }) => count)), 1),
      mistake: `You divided by ${first.count} for the ${first.count} ${first.letter}s. They can be swapped around in ${countdown(first.count, first.count)} = ${swaps[0]} ways, so divide by ${swaps[0]}.`,
    })
  }
  if (repeats.length > 1) {
    const second = repeats[1]
    wrongOptions.push(
      {
        value: fraction(all / swaps[0], 1),
        mistake: `You allowed for the repeated ${first.letter}s but not the repeated ${second.letter}s.`,
      },
      {
        value: fraction(all / swaps[1], 1),
        mistake: `You allowed for the repeated ${second.letter}s but not the repeated ${first.letter}s.`,
      },
      {
        value: fraction(answer / 2, 1),
        mistake: `You divided by an extra 2, as if the ${first.letter}s and ${second.letter}s could trade places. That gives a different arrangement, so it should count.`,
      },
    )
  }

  return {
    topic: 'counting',
    unit: 'number',
    prompt: `How many different ways can you arrange the letters of ${word}? (They don't have to make a real word.)`,
    answer: fraction(answer, 1),
    explanation: `If all ${letters.length} letters were different there would be ${countdown(letters.length, letters.length)} = ${all} orders. But there are ${list}, and swapping matching letters changes nothing, so divide by ${swaps.join(' × ')}: ${all}/${product(swaps)} = ${answer}.`,
    wrongOptions,
  }
}

// ---- 5. Shared birthdays, with fewer days ----

export const SHARED = [
  { slots: 7, event: 'were born on the same day of the week', same: 'day' },
  { slots: 10, event: 'pick the same whole number from 1 to 10', same: 'number' },
  { slots: 12, event: 'were born in the same month', same: 'month' },
] as const
export const SHARED_PEOPLE = [3, 4] as const
export type Shared = (typeof SHARED)[number]

export function generateShared(): Question {
  return buildShared(pickOne(SHARED), pickOne(SHARED_PEOPLE))
}

export function buildShared({ slots, event, same }: Shared, people: number): Question {
  // Ways for this many people to all be different.
  const allDifferent = (count: number) => factorial(slots) / factorial(slots - count)
  const total = slots ** people
  const answer = fraction(total - allDifferent(people), total)
  const pairs = choose(people, 2)
  const oneMinus = (num: number, den: number) => fraction(den - num, den)
  const factors = Array.from({ length: people - 1 }, (_, i) => `${slots - 1 - i}/${slots}`)

  const wrongOptions: WrongOption[] = [
    {
      value: fraction(allDifferent(people), total),
      mistake: `You found the chance that they are all different. Subtract it from 1.`,
    },
    {
      value: fraction(pairs, slots),
      mistake: `You added up 1/${slots} for each of the ${pairs} pairs. That counts some cases more than once, such as when three people match.`,
    },
    {
      value: oneMinus((slots - 1) ** (people - 1), slots ** (people - 1)),
      mistake: `You found the chance that someone matches one particular person. Any two people can match.`,
    },
    {
      value: fraction(people - 1, slots),
      mistake: `You only compared the last person with the ${people - 1} before them. The earlier people can match each other too.`,
    },
    {
      value: oneMinus(allDifferent(people - 1), slots ** (people - 1)),
      mistake: `You stopped one person early. That is the answer for ${people - 1} people.`,
    },
    {
      value: oneMinus(allDifferent(people + 1), slots ** (people + 1)),
      mistake: `You went one person too far. The first person can have any ${same}, so there are only ${people - 1} fractions to multiply.`,
    },
    {
      value: oneMinus(choose(slots, people), total),
      mistake: `You ignored order when counting the all-different cases, but not when counting the total. Count both the same way.`,
    },
    {
      value: fraction(1, slots ** (people - 1)),
      mistake: `You found the chance that all ${people} match. Two are enough.`,
    },
  ]
  // With 4 people this is a fraction in the millions, which looks out of place.
  if (people === 3) {
    wrongOptions.push({
      value: oneMinus((slots - 1) ** pairs, slots ** pairs),
      mistake: `You treated the ${pairs} pairs as independent. If A matches B and B matches C, then A has to match C.`,
    })
  }

  return {
    topic: 'counting',
    unit: 'probability',
    prompt: `What is the probability that at least two of ${people} people ${event}? (Assume every ${same} is equally likely.)`,
    answer,
    explanation: `Find the chance that they are all different, then subtract from 1. The first person can have any ${same}, and each person after that must avoid the ones already taken: ${factors.join(' × ')} = ${formatFraction(fraction(allDifferent(people), total))}. So the answer is ${formatFraction(answer)}.`,
    wrongOptions,
  }
}

// ---- 6. Exactly this many people get their own hat ----

export const HAT_PEOPLE = [4, 5] as const
export const OWN_HATS = [0, 1, 2] as const

export function generateHats(): Question {
  return buildHats(pickOne(HAT_PEOPLE), pickOne(OWN_HATS))
}

// The number of ways to hand back this many hats so that nobody gets their
// own: 1, 0, 1, 2, 9, 44, ... Each one comes from the two before it.
export function allWrong(hats: number): number {
  if (hats === 0) return 1
  if (hats === 1) return 0
  return (hats - 1) * (allWrong(hats - 1) + allWrong(hats - 2))
}

export function buildHats(people: number, own: number): Question {
  const total = factorial(people)
  const ways = (count: number) => choose(people, count) * allWrong(people - count)
  const answer = fraction(ways(own), total)
  const rest = people - own
  // As if each person had a 1/people chance, separately from everyone else.
  const oneOrder = (people - 1) ** rest

  const wrongOptions: WrongOption[] = [
    {
      value: fraction(choose(people, own) * oneOrder, people ** people),
      mistake: `You treated the people as independent. If one person takes the wrong hat, that changes what is left for the others.`,
    },
    {
      value: fraction(1, people),
      mistake: `You gave the chance that one particular person gets their own hat.`,
    },
    {
      value: fraction(1, total),
      mistake: `You counted only one way of handing out the hats. There are ${ways(own)} that work.`,
    },
  ]
  if (own === 0) {
    wrongOptions.push(
      {
        value: fraction(total - ways(0), total),
        mistake: `You found the chance that at least one person gets their own hat. Subtract it from 1.`,
      },
      {
        value: fraction(1, 2),
        mistake: `You started from 1, took away 1 for the single matches and added back 1/2 for the pairs, then stopped. Groups of three or more need correcting too.`,
      },
      {
        value: fraction(people - 1, people),
        mistake: `You found the chance that one particular person gets the wrong hat. Everyone has to.`,
      },
      {
        value: fraction((people - 1) * allWrong(people - 2), total),
        mistake: `You only counted the cases where the first person swaps hats with someone. Longer loops work too, such as A takes B's, B takes C's, and C takes A's.`,
      },
    )
  } else {
    const atLeast = Array.from({ length: people - own + 1 }, (_, i) => ways(own + i)).reduce(
      (sum, n) => sum + n,
      0,
    )
    wrongOptions.push(
      {
        value: fraction(allWrong(rest), total),
        mistake: `You fixed which ${own === 1 ? 'person gets' : 'two people get'} their own hat. It could be any of ${choose(people, own)} choices.`,
      },
      {
        value: fraction(atLeast, total),
        mistake: `You found the chance of ${own} or more matches. The question says exactly ${own}.`,
      },
      {
        value: fraction(ways(0), total),
        mistake: `You found the chance that nobody gets their own hat.`,
      },
    )
    if (own === 2) {
      wrongOptions.push(
        {
          value: fraction(choose(people, own) * factorial(rest), total),
          mistake: `You let the other ${rest} take their hats in any order. They all have to be wrong, or there would be more than 2 matches.`,
        },
        {
          value: fraction(own * ways(own), total * people),
          mistake: `You found the chance that one particular person is among the two. The question is about any two people.`,
        },
        {
          value: fraction(2, people),
          mistake: `You added 1/${people} for each of two people. Both have to happen, and everyone else must be wrong.`,
        },
      )
    }
  }

  const who = own === 0 ? 'nobody gets' : own === 1 ? 'exactly one person gets' : 'exactly two people get'
  const count =
    own === 0
      ? `The first person, A, takes someone else's hat: ${people - 1} choices. Call its owner B. If B takes A's hat, the other ${people - 2} must all be wrong: ${plural(allWrong(people - 2), 'way')}. If not, treat A's hat as the one B must avoid, so ${people - 1} people must all be wrong: ${plural(allWrong(people - 1), 'way')}. So ${people - 1} × (${allWrong(people - 2)} + ${allWrong(people - 1)}) = ${ways(0)} ways.`
      : `Choose who gets their own hat: ${choose(people, own)} ways. The other ${rest} must all be wrong, which can happen in ${plural(allWrong(rest), 'way')}. So ${choose(people, own)} × ${allWrong(rest)} = ${ways(own)} ways.`

  return {
    topic: 'counting',
    unit: 'probability',
    prompt: `${people} people put their hats in a pile, and each takes one back at random. What is the probability that ${who} their own hat?`,
    answer,
    explanation: `There are ${countdown(people, people)} = ${total} ways to hand out the hats. ${count} That gives ${ways(own)}/${total} = ${formatFraction(answer)}.`,
    wrongOptions,
  }
}
