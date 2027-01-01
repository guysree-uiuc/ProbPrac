import { formatFraction, fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne, randomInt } from '../random.ts'

export function generateConditional(): Question {
  return pickOne([
    generateBothGivenOne,
    generateWhichCoin,
    generateNextFlip,
    generateWhichUrn,
    generateFirstGivenSecond,
    generateDoors,
  ])()
}

// "1 coin" but "2 coins".
function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

// ---- 1. Two dice: given at least one is low, are both? ----

export const PAIR_DICE = [4, 6, 8, 10] as const

export function generateBothGivenOne(): Question {
  const sides = pickOne(PAIR_DICE)
  return buildBothGivenOne(sides, randomInt(1, sides / 2))
}

export function buildBothGivenOne(sides: number, low: number): Question {
  const all = sides * sides
  const both = low * low
  const neither = (sides - low) ** 2
  const atLeastOne = all - neither
  const answer = fraction(both, atLeastOne)
  const show = low === 1 ? 'a 1' : `${low} or less`

  return {
    topic: 'conditional',
    unit: 'probability',
    prompt: `You roll two fair ${sides}-sided dice. You are told that at least one of them shows ${show}. What is the probability that both do?`,
    answer,
    explanation: `Of the ${all} rolls, ${sides - low} × ${sides - low} = ${neither} have no die showing ${show}, so the clue leaves ${all} − ${neither} = ${atLeastOne}. Both dice show it in ${low} × ${low} = ${both} of those, which gives ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(low, sides),
        mistake: `You treated the clue as being about one particular die, leaving the other free. It could be either die, which leaves more rolls possible.`,
      },
      {
        value: fraction(both, all),
        mistake: `You ignored the clue and divided by all ${all} rolls. Only ${atLeastOne} of them are still possible.`,
      },
      {
        value: fraction(atLeastOne, all),
        mistake: `You found the chance that at least one die shows ${show}. That is what you were told, not what was asked.`,
      },
      {
        value: fraction(low, 2 * sides),
        mistake: `You counted the rolls where both dice show ${show} twice when working out what the clue leaves. Count them once.`,
      },
      {
        value: fraction(1, 3),
        mistake: `You treated "first only", "second only" and "both" as equally likely. They cover different numbers of rolls.`,
      },
      {
        value: fraction(both, atLeastOne - both),
        mistake: `You compared "both" with "exactly one". Rolls where both show it also fit the clue, so include them in the total.`,
      },
      {
        value: fraction(atLeastOne - both, atLeastOne),
        mistake: `You found the chance that only one die shows ${show}. The question asks for both.`,
      },
      {
        value: fraction(both * atLeastOne, all * all),
        mistake: `You multiplied by the chance of the clue, ${atLeastOne}/${all}. Divide by it instead: a clue rules rolls out, which makes the remaining ones more likely.`,
      },
    ],
  }
}

// ---- 2 and 3. A bag of fair and double-headed coins ----

export const FAIR_COINS = [2, 3, 4, 5, 6] as const
export const TRICK_COINS = [1, 2] as const
export const HEADS_SEEN = [2, 3, 4] as const

function describeBag(fair: number, trick: number, heads: number) {
  return `A bag holds ${plural(fair, 'fair coin')} and ${plural(trick, 'double-headed coin')}. You pick one at random, flip it ${heads === 2 ? 'twice' : `${heads} times`}, and get heads every time.`
}

export function generateWhichCoin(): Question {
  return buildWhichCoin(pickOne(FAIR_COINS), pickOne(TRICK_COINS), pickOne(HEADS_SEEN))
}

export function buildWhichCoin(fair: number, trick: number, heads: number): Question {
  // For every 1 time a fair coin gives all heads, a double-headed coin gives
  // all heads `power` times.
  const power = 2 ** heads
  const coins = fair + trick
  const answer = fraction(trick * power, trick * power + fair)

  return {
    topic: 'conditional',
    unit: 'probability',
    prompt: `${describeBag(fair, trick, heads)} What is the probability that you picked a double-headed coin?`,
    answer,
    explanation: `A fair coin gives ${heads} heads 1 time in ${power}, but a double-headed coin always does, so it counts ${power} times as much. Compare ${trick} × ${power} = ${trick * power} for double-headed with ${fair} × 1 = ${fair} for fair: ${trick * power}/(${trick * power} + ${fair}) = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(trick, coins),
        mistake: `You gave the chance before any flips. Every heads makes a double-headed coin more likely.`,
      },
      {
        value: fraction(fair, trick * power + fair),
        mistake: `You found the chance that the coin is fair. The question asks for double-headed.`,
      },
      {
        value: fraction(power, power + 1),
        mistake: `You assumed there were as many fair coins as double-headed ones. The bag has ${fair} fair and ${trick} double-headed.`,
      },
      {
        value: fraction(2 * trick, 2 * trick + fair),
        mistake: `You only used one of the ${heads} flips. Each heads doubles the weight of the double-headed coins.`,
      },
      {
        value: fraction(trick * power + fair, coins * power),
        mistake: `You found the chance of getting ${heads} heads. That already happened, so ask how much of it comes from double-headed coins.`,
      },
      {
        value: fraction(2 * trick * power, 2 * trick * power + fair),
        mistake: `You counted one flip too many. There were ${heads} heads, so the weight doubles ${heads} times.`,
      },
      {
        value: fraction(heads * trick, heads * trick + fair),
        mistake: `You multiplied the weight by ${heads} for ${heads} heads. Each heads doubles it, so it grows to ${power}.`,
      },
      {
        value: fraction(power - 1, power),
        mistake: `You found the chance that a fair coin would not give ${heads} heads. That is a clue, but you also need how many coins of each kind there are.`,
      },
    ],
  }
}

export function generateNextFlip(): Question {
  return buildNextFlip(pickOne(FAIR_COINS), pickOne(TRICK_COINS), pickOne(HEADS_SEEN))
}

// The chance that the next flip is heads too.
export function buildNextFlip(fair: number, trick: number, heads: number): Question {
  const power = 2 ** heads
  const coins = fair + trick
  // The chance of another heads, if double-headed coins count `weight` times.
  const nextHeads = (trickCoins: number, weight: number, fairCoins: number) =>
    fraction(2 * trickCoins * weight + fairCoins, 2 * (trickCoins * weight + fairCoins))
  const answer = nextHeads(trick, power, fair)
  const trickNow = trick * power
  const total = trickNow + fair

  return {
    topic: 'conditional',
    unit: 'probability',
    prompt: `${describeBag(fair, trick, heads)} What is the probability that the next flip of the same coin is heads too?`,
    answer,
    explanation: `After ${heads} heads, a double-headed coin counts ${power} times as much as a fair one. So it is double-headed with chance ${trickNow}/${total} and fair with chance ${fair}/${total}. The next flip is heads with chance ${trickNow}/${total} × 1 + ${fair}/${total} × 1/2 = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(1, 2),
        mistake: `You assumed the coin is fair. It might be double-headed, and ${heads} heads make that more likely.`,
      },
      {
        value: fraction(trickNow, total),
        mistake: `You found the chance that the coin is double-headed. A fair coin can give heads too, so add its share.`,
      },
      {
        value: nextHeads(trick, 1, fair),
        mistake: `You ignored the flips you already saw. They make a double-headed coin more likely than it was at the start.`,
      },
      {
        value: fraction(2 * trickNow + fair, 2 * power * coins),
        mistake: `You found the chance of ${heads + 1} heads from the start. The first ${heads} already happened, so divide by their chance.`,
      },
      {
        value: nextHeads(trick, 2 * power, fair),
        mistake: `You updated for ${heads + 1} heads. You have only seen ${heads} so far; the next flip is the one being asked about.`,
      },
      {
        value: nextHeads(1, power, 1),
        mistake: `You assumed there were as many fair coins as double-headed ones. The bag has ${fair} fair and ${trick} double-headed.`,
      },
      {
        value: nextHeads(trick, 2, fair),
        mistake: `You only updated for one of the ${heads} heads. Each one doubles the weight of the double-headed coins.`,
      },
      {
        value: fraction(2 * power - 1, 2 * power),
        mistake: `You found the chance that a fair coin would not give ${heads + 1} heads in a row. That doesn't tell you what this coin does next.`,
      },
    ],
  }
}

// ---- 4. Two urns: which one did the red ball come from? ----

// No size is a multiple of another, which keeps the wrong options different.
export const URN_SIZES = [3, 4, 5, 7] as const

export function generateWhichUrn(): Question {
  const sizeA = pickOne(URN_SIZES)
  const redA = randomInt(1, sizeA - 1)
  // Different sizes, or "just compare the red balls" would be right.
  const sizeB = pickOne(URN_SIZES.filter((size) => size !== sizeA))
  const redB = randomInt(1, sizeB - 1)
  // If red is equally likely from both, the ball tells you nothing. Try again.
  return isUsefulClue(redA, sizeA, redB, sizeB)
    ? buildWhichUrn(redA, sizeA, redB, sizeB)
    : generateWhichUrn()
}

// Compares redA/sizeA with redB/sizeB without dividing, so there's no rounding.
export function isUsefulClue(redA: number, sizeA: number, redB: number, sizeB: number) {
  return redA * sizeB !== redB * sizeA
}

export function buildWhichUrn(
  redA: number,
  sizeA: number,
  redB: number,
  sizeB: number,
): Question {
  // Red chances over a shared denominator: weightA/shared and weightB/shared.
  const shared = sizeA * sizeB
  const weightA = redA * sizeB
  const weightB = redB * sizeA
  const answer = fraction(weightA, weightA + weightB)
  const blueA = shared - weightA
  const blueB = shared - weightB

  return {
    topic: 'conditional',
    unit: 'probability',
    prompt: `Urn A holds ${redA} red and ${sizeA - redA} blue. Urn B holds ${redB} red and ${sizeB - redB} blue. You pick an urn at random and draw one ball from it, and it is red. What is the probability that it came from urn A?`,
    answer,
    explanation: `Red has chance ${redA}/${sizeA} = ${weightA}/${shared} from urn A and ${redB}/${sizeB} = ${weightB}/${shared} from urn B. The urns were equally likely, so compare those directly: ${weightA}/(${weightA} + ${weightB}) = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(redA, redA + redB),
        mistake: `You counted red balls across both urns, as if you drew from one big pile. The urns have different sizes, so a ball in the smaller one is more likely to be drawn.`,
      },
      {
        value: fraction(1, 2),
        mistake: `You gave the chance before seeing the ball. Red is more likely from one urn than the other, so it tells you something.`,
      },
      {
        value: fraction(redA, sizeA),
        mistake: `You found the chance of red if you picked urn A. The question is the reverse: the chance of urn A given red.`,
      },
      {
        value: fraction(redA, 2 * sizeA),
        mistake: `You found the chance of picking urn A and drawing red. You know it was red, so divide by the total chance of red.`,
      },
      {
        value: fraction(weightB, weightA + weightB),
        mistake: `You found the chance that it came from urn B.`,
      },
      {
        value: fraction(weightA + weightB, 2 * shared),
        mistake: `You found the overall chance of drawing red. The question is how much of that comes from urn A.`,
      },
      {
        value: fraction(blueA, blueA + blueB),
        mistake: `You used the blue balls. That is the chance of urn A if the ball had been blue.`,
      },
      {
        value: fraction(sizeA, sizeA + sizeB),
        mistake: `You compared the sizes of the urns. What matters is how likely each urn is to give a red ball.`,
      },
    ],
  }
}

// ---- 5. Working backwards: the second ball is a clue about the first ----

export const BALL_COUNTS = [2, 3, 4, 5, 6] as const

export function generateFirstGivenSecond(): Question {
  return buildFirstGivenSecond(pickOne(BALL_COUNTS), pickOne(BALL_COUNTS))
}

export function buildFirstGivenSecond(red: number, blue: number): Question {
  const balls = red + blue
  const answer = fraction(red - 1, balls - 1)
  const bothRed = red * (red - 1)
  const draws = balls * (balls - 1)
  const neither = blue * (blue - 1)

  return {
    topic: 'conditional',
    unit: 'probability',
    prompt: `A bag holds ${red} red and ${blue} blue balls. You draw two without putting any back, and only look at the second. It is red. What is the probability that the first was red too?`,
    answer,
    explanation: `The second ball is one of the reds, so the first was one of the other ${balls - 1} balls, all equally likely. ${red - 1} of those ${red === 2 ? 'is' : 'are'} red, which gives ${red - 1}/${balls - 1}${formatFraction(answer) === `${red - 1}/${balls - 1}` ? '' : ` = ${formatFraction(answer)}`}. The order you drew them in doesn't matter.`,
    wrongOptions: [
      {
        value: fraction(red, balls),
        mistake: `You assumed the second ball can't tell you about the first because it came later. It can: that red ball can't also have been the first one.`,
      },
      {
        value: fraction(red, balls - 1),
        mistake: `You took the second ball out of the total, but not out of the reds. Only ${red - 1} other ${red === 2 ? 'red is' : 'reds are'} left.`,
      },
      {
        value: fraction(red - 1, balls),
        mistake: `You took the second ball out of the reds, but not out of the total. The first was one of the other ${balls - 1} balls.`,
      },
      {
        value: fraction(bothRed, draws),
        mistake: `You found the chance that both are red before seeing anything. You know the second is red, so divide by the chance of that.`,
      },
      {
        value: fraction(bothRed, draws - neither),
        mistake: `You used "at least one is red" as the clue. You know more than that: the second one is red.`,
      },
      {
        value: fraction(blue, balls - 1),
        mistake: `You found the chance that the first was blue.`,
      },
      {
        value: fraction(1, 2),
        mistake: `You treated red and blue as equally likely. Count how many of each are left.`,
      },
    ],
  }
}

// ---- 6. Doors: should you switch? ----

export const DOOR_COUNTS = [4, 5, 6, 7] as const

export function generateDoors(): Question {
  const doors = pickOne(DOOR_COUNTS)
  // Always leave at least two doors to switch to. With only one, no realistic
  // mistake is too high, so the biggest option would always be right.
  return buildDoors(doors, randomInt(1, doors - 3))
}

export function buildDoors(doors: number, opened: number): Question {
  const left = doors - 1 - opened // doors you could switch to
  const answer = fraction(doors - 1, doors * left)

  return {
    topic: 'conditional',
    unit: 'probability',
    prompt: `A prize is behind one of ${doors} doors. You pick a door. The host, who knows where the prize is, opens ${plural(opened, 'other door')} with no prize. You switch to one of the other ${left} closed doors at random. What is the probability that you win?`,
    answer,
    explanation: `Your first door has the prize 1 time in ${doors}, and the host can always open ${opened === 1 ? 'an empty door' : 'empty doors'}, so that doesn't change. The other ${doors - 1}/${doors} is shared by the ${left} doors left: ${doors - 1}/${doors} ÷ ${left} = ${formatFraction(answer)}.`,
    wrongOptions: [
      {
        value: fraction(1, doors),
        mistake: `You found the chance of winning if you stay with your first door.`,
      },
      {
        value: fraction(1, doors - opened),
        mistake: `You treated all ${doors - opened} closed doors as equally likely. The host avoids the prize on purpose, which favours the doors you didn't pick.`,
      },
      {
        value: fraction(doors - 1, doors),
        mistake: `You found the chance that your first door is wrong. There are still ${left} doors to switch to, and only one has the prize.`,
      },
      {
        value: fraction(1, left),
        mistake: `You assumed the prize can't be behind your first door. It is there 1 time in ${doors}.`,
      },
      {
        value: fraction(1, doors - 1),
        mistake: `You shared the chance between the ${doors - 1} doors you didn't pick, including the opened ${opened === 1 ? 'one' : 'ones'}. Those are known to be empty.`,
      },
      {
        value: fraction(opened, doors),
        mistake: `You found the chance that the prize was behind ${opened === 1 ? 'the opened door' : 'one of the opened doors'} before the host opened ${opened === 1 ? 'it' : 'them'}. The host never reveals the prize.`,
      },
      {
        value: fraction(opened + 1, doors),
        mistake: `You added the opened ${opened === 1 ? "door's chance" : "doors' chances"} to the one you switched to. That chance is shared by all ${left} doors left, not just yours.`,
      },
    ],
  }
}
