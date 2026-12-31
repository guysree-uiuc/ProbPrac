// A random whole number from min to max, including both ends.
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(0, items.length - 1)]
}

// Returns a shuffled copy and leaves the original array alone.
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  // Walk back from the end, swapping each item with a random one at or before it.
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i)
    const temp = result[i]
    result[i] = result[j]
    result[j] = temp
  }
  return result
}
