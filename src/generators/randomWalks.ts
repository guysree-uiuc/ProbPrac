import { choose } from '../counting.ts'
import { formatFraction, fraction, type Fraction } from '../fraction.ts'
import type { Question } from '../question.ts'
import { pickOne, randomInt } from '../random.ts'

export function generateRandomWalk(): Question {
  return pickOne([generateRuin, generateRuinLength, generateUnfairRuin, generatePosition])()
}

// ---- 1. Fair bets: reach the goal before going broke? ----

export const GOALS = [5, 6, 7, 8, 9, 10] as const

export function generateRuin(): Question {
  const goal = pickOne(GOALS)
  return buildRuin(randomInt(2, goal - 2), goal)
}

export function buildRuin(start: number, goal: number): Question {
  const gain = goal - start
  const answer = fraction(start, goal)

  return {
    topic: 'random-walks',
    unit: 'probability',
    prompt: `You have $${start} and bet $1 at a time on fair coin flips. You stop when you reach $${goal} or run out of money. What is the probability that you reach $${goal}?`,
    answer,
    explanation: `Every bet is fair, so on average you finish with the $${start} you started with. You finish with either $${goal} or nothing, so $${goal} × P = $${start}, which gives P = ${start}/${goal}${formatFraction(answer) === `${start}/${goal}` ? '' : ` = ${formatFraction(answer)}`}.`,
    wrongOptions: [
      {
        value: fraction(gain, goal),
        mistake: `You found the chance of going broke first. The closer end is the more likely one.`,
      },
      {
        value: fraction(1, 2),
        mistake: `You used the chance of winning one bet. The two ends are different distances away, so they aren't equally likely.`,
      },
      {
        value: fraction(start, gain),
        mistake: `You divided by the $${gain} you want to gain. Divide by the whole distance from $0 to $${goal}.`,
      },
      {
        value: fraction(1, 2 ** gain),
        mistake: `You found the chance of winning ${gain} bets in a row. You can lose some along the way and still get there.`,
      },
      {
        value: fraction(1, gain),
        mistake: `You only looked at the $${gain} you need to gain. How much you can afford to lose matters too.`,
      },
      {
        value: fraction(start, goal + start),
        mistake: `You treated $${goal} as the amount to win on top of your $${start}. It is the total you stop at.`,
      },
      {
        value: fraction(start + 1, goal + 1),
        mistake: `You counted the amounts from $0 to $${goal}. Count the steps between them: ${goal} steps, not ${goal + 1}.`,
      },
      {
        value: fraction(start, goal - 1),
        mistake: `You divided by the ${goal - 1} amounts strictly between $0 and $${goal}. It takes ${goal} steps to get from one end to the other.`,
      },
      {
        value: fraction(2 ** start - 1, 2 ** start),
        mistake: `You found the chance of not losing your first ${start} bets in a row. You can go broke later too.`,
      },
    ],
  }
}

// ---- 2. Fair bets: how long until you stop? ----

export function generateRuinLength(): Question {
  const goal = pickOne(GOALS)
  return buildRuinLength(randomInt(2, goal - 2), goal)
}

export function buildRuinLength(start: number, goal: number): Question {
  const gain = goal - start
  const answer = start * gain

  return {
    topic: 'random-walks',
    unit: 'number',
    prompt: `You have $${start} and bet $1 at a time on fair coin flips. You stop when you reach $${goal} or run out of money. On average, how many bets do you make?`,
    answer: fraction(answer, 1),
    explanation: `For fair $1 bets, the average is the distance to one end times the distance to the other. You are ${start} from $0 and ${gain} from $${goal}, so it is ${start} × ${gain} = ${answer}. To see that it fits, one bet moves you to ${start - 1} × ${gain + 1} = ${(start - 1) * (gain + 1)} or ${start + 1} × ${gain - 1} = ${(start + 1) * (gain - 1)}. Those average ${answer - 1}, exactly one bet fewer.`,
    wrongOptions: [
      {
        value: fraction(gain, 1),
        mistake: `You counted the fewest bets that reach $${goal}. Wins and losses mostly cancel, so it usually takes far longer.`,
      },
      {
        value: fraction(Math.min(start, gain), 1),
        mistake: `You counted the fewest bets that reach the closer end. Wins and losses mostly cancel, so it usually takes longer.`,
      },
      {
        value: fraction(goal, 1),
        mistake: `You added the distances to the two ends. Multiply them.`,
      },
      {
        value: fraction(start * goal, 1),
        mistake: `You multiplied by ${goal}. Use the distance left to go, which is ${goal} − ${start} = ${gain}.`,
      },
      {
        value: fraction(goal * goal, 1),
        mistake: `You squared the whole distance from $0 to $${goal}. You start in between, so use your distance to each end.`,
      },
      {
        value: fraction(goal * goal, 4),
        mistake: `You used the answer for starting exactly halfway. That is the longest the game can last on average.`,
      },
      {
        value: fraction(gain * gain, 1),
        mistake: `You used the distance to $${goal} twice, as if $0 were just as far away. It is ${start} away.`,
      },
      {
        value: fraction(start * start, 1),
        mistake: `You used the distance to $0 twice, as if $${goal} were just as far away. It is ${gain} away.`,
      },
    ],
  }
}

// ---- 3. Unfair bets ----

export const WIN_CHANCES = [fraction(2, 3), fraction(1, 3), fraction(3, 4), fraction(1, 4)]
export const SMALL_GOALS = [3, 4, 5] as const

export function generateUnfairRuin(): Question {
  const goal = pickOne(SMALL_GOALS)
  return buildUnfairRuin(randomInt(1, goal - 1), goal, pickOne(WIN_CHANCES))
}

export function buildUnfairRuin(start: number, goal: number, win: Fraction): Question {
  const loseNum = win.den - win.num
  const favourable = win.num > loseNum
  const ratio = Math.max(win.num, loseNum)
  // How much the chance of success improves with each extra dollar, as whole
  // numbers in proportion, such as 4, 2, 1 when bets usually win.
  const gains = Array.from({ length: goal }, (_, i) => ratio ** (favourable ? goal - 1 - i : i))
  const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0)
  const total = sum(gains)
  const reached = sum(gains.slice(0, start))
  const answer = fraction(reached, total)
  const wins = goal - start

  return {
    topic: 'random-walks',
    unit: 'probability',
    prompt: `You have $${start} and bet $1 at a time. Each bet wins with probability ${formatFraction(win)}. You stop when you reach $${goal} or run out of money. What is the probability that you reach $${goal}?`,
    answer,
    explanation: `Each extra dollar improves your chances, but not equally. A bet is ${ratio} times as likely to ${favourable ? 'win as to lose' : 'lose as to win'}, so each dollar is worth ${favourable ? `1/${ratio} as much as` : `${ratio} times as much as`} the one before. From $0 to $${goal}, the steps are in the ratio ${gains.join(' : ')}, adding up to ${total}. You already have the first ${start === 1 ? 'one' : start}, which ${start === 1 ? 'is' : 'add up to'} ${reached}. That gives ${reached}/${total}${answer.den === total ? '' : ` = ${formatFraction(answer)}`}.`,
    wrongOptions: [
      {
        value: fraction(start, goal),
        mistake: `You used the rule for fair bets, ${start}/${goal}. These bets ${favourable ? 'favour you' : 'are against you'}.`,
      },
      {
        value: win,
        mistake: `You used the chance of winning one bet. Reaching $${goal} can take several.`,
      },
      {
        value: fraction(win.num ** wins, win.den ** wins),
        mistake: `You only allowed for ${wins === 1 ? 'winning the first bet' : `winning ${wins} bets in a row`}. You can lose some and still get there.`,
      },
      {
        value: fraction(total - reached, total),
        mistake: `You found the chance of going broke first. Subtract it from 1.`,
      },
      {
        value: fraction(sum(gains.slice(goal - start)), total),
        mistake: `You put the steps in the wrong order, as if each bet won with probability ${loseNum}/${win.den}.`,
      },
      {
        value: fraction(1, 2),
        mistake: `You treated both ends as equally likely. The chance of each bet and the distances both matter.`,
      },
      {
        value: fraction(win.den ** start - loseNum ** start, win.den ** start),
        mistake: `You found the chance of not losing your first ${start === 1 ? 'bet' : `${start} bets in a row`}. You can go broke later too.`,
      },
      {
        value: favourable
          ? fraction(ratio ** start - 1, ratio ** start)
          : fraction(1, ratio ** wins),
        mistake: favourable
          ? `You found the chance of never going broke if you played forever. Here you stop at $${goal}, which makes success a little more likely.`
          : `You found the chance of ever gaining $${wins} if you could go into debt. Here you have to stop at $0.`,
      },
    ],
  }
}

// ---- 4. Where are you after n steps? ----

export const STEP_COUNTS = [4, 5, 6] as const

// You can only be an even distance away after an even number of steps.
export function endPoints(steps: number): number[] {
  return [0, 1, 2, 3, 4].filter((end) => end % 2 === steps % 2 && end < steps)
}

export function generatePosition(): Question {
  const steps = pickOne(STEP_COUNTS)
  return buildPosition(steps, pickOne(endPoints(steps)))
}

export function buildPosition(steps: number, end: number): Question {
  const right = (steps + end) / 2
  const left = steps - right
  const total = 2 ** steps
  const ways = choose(steps, right)
  const answer = fraction(ways, total)
  let atLeast = 0
  for (let count = right; count <= steps; count++) atLeast += choose(steps, count)
  const where = end === 0 ? 'back at 0' : `at ${end}`

  return {
    topic: 'random-walks',
    unit: 'probability',
    prompt: `You start at 0 on a number line. Each step, you move 1 left or 1 right with equal chance. What is the probability that you are ${where} after ${steps} steps?`,
    answer,
    explanation: `To finish ${where}, you need ${right} steps right and ${left} left. There are ${ways} orders for those, out of 2 to the power of ${steps} = ${total} equally likely walks. That gives ${ways}/${total}${answer.den === total ? '' : ` = ${formatFraction(answer)}`}.`,
    wrongOptions: [
      {
        value: fraction(1, total),
        mistake: `You counted only one order of steps. There are ${ways} that end ${where}.`,
      },
      {
        value: fraction(1, steps + 1),
        mistake: `You treated the ${steps + 1} possible finishing places as equally likely. Places near the middle can be reached in more ways.`,
      },
      {
        value: fraction(1, 2 * steps + 1),
        mistake: `You treated every place from −${steps} to ${steps} as equally likely. Half of them can't be reached, and the rest aren't equal.`,
      },
      {
        value: fraction(atLeast, total),
        mistake: `You found the chance of finishing at ${end} or further right. The question asks for exactly ${end}.`,
      },
      {
        value: fraction(2 * ways, total),
        mistake:
          end === 0
            ? `You divided by ${total / 2}, the number of walks with ${steps - 1} steps. There are ${steps} steps, so ${total} walks.`
            : `You included finishing at −${end}. The question asks only for ${end}.`,
      },
      {
        value: fraction(choose(steps, end), total),
        mistake: `You counted walks with ${end} steps right. To finish ${where} you need ${right} right and ${left} left.`,
      },
      {
        value: fraction(choose(steps, right + 1), total),
        mistake: `You counted walks with ${right + 1} steps right, which finish at ${end + 2}.`,
      },
      {
        value: fraction(total - ways, total),
        mistake: `You found the chance of finishing somewhere else. Subtract it from 1.`,
      },
      {
        value: fraction(1, 2),
        mistake: `You gave the chance for a single step. What matters is how many of the ${total} walks end ${where}.`,
      },
    ],
  }
}
