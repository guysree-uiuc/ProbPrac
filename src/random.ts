// A random whole number from min to max, including both ends.
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(0, items.length - 1)]
}
