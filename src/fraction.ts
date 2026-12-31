// Probabilities are stored as whole-number fractions, so they stay exact.
// (As decimals, 0.1 + 0.2 is not quite 0.3.)
export type Fraction = {
  num: number
  den: number
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

// Always in lowest terms, so equal values look the same: 6/36 becomes 1/6.
export function fraction(num: number, den: number): Fraction {
  const divisor = gcd(num, den)
  return { num: num / divisor, den: den / divisor }
}

export function formatFraction({ num, den }: Fraction): string {
  return den === 1 ? `${num}` : `${num}/${den}`
}

export function toNumber({ num, den }: Fraction): number {
  return num / den
}
