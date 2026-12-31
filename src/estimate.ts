// Turns what the user typed into a number: "1/6", "0.17" and "17%" all work.
// Returns null if the text isn't one of those.
export function parseEstimate(text: string): number | null {
  const trimmed = text.trim()

  const asFraction = trimmed.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (asFraction) {
    const den = Number(asFraction[2])
    return den === 0 ? null : Number(asFraction[1]) / den
  }

  const asNumber = trimmed.match(/^(\d+\.?\d*|\.\d+)\s*(%?)$/)
  if (asNumber) {
    const value = Number(asNumber[1])
    return asNumber[2] === '%' ? value / 100 : value
  }

  return null
}

// 0.1388... becomes "13.9%".
export function formatPercent(value: number): string {
  return `${Math.round(value * 1000) / 10}%`
}
