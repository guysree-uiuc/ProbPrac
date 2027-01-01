import type { Unit } from './question.ts'

// Turns what the user typed into a number. "1/6" and "0.17" always work,
// "17%" works for probabilities, and "$3.50" works for dollars.
// Returns null if the text isn't one of those.
export function parseEstimate(text: string, unit: Unit): number | null {
  let trimmed = text.trim()
  if (unit === 'dollars') trimmed = trimmed.replace(/^\$\s*/, '')

  const asFraction = trimmed.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (asFraction) {
    const den = Number(asFraction[2])
    return den === 0 ? null : Number(asFraction[1]) / den
  }

  const asNumber = trimmed.match(/^(\d+\.?\d*|\.\d+)\s*(%?)$/)
  if (asNumber) {
    const value = Number(asNumber[1])
    if (asNumber[2] === '') return value
    return unit === 'probability' ? value / 100 : null
  }

  return null
}

// Probabilities look like "13.9%", dollars like "$3.50", and numbers like "8.33".
export function formatValue(value: number, unit: Unit): string {
  if (unit === 'dollars') return `$${value.toFixed(2)}`
  if (unit === 'number') return `${Number(value.toFixed(2))}`
  const percent = value * 100
  // Below 1%, keep two meaningful digits so 0.018% doesn't become 0%.
  return `${Number(percent < 1 ? percent.toPrecision(2) : percent.toFixed(1))}%`
}
