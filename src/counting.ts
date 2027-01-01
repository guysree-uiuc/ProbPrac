// The number of orders for n different things: n × (n − 1) × ... × 1.
export function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1)
}

// The number of ways to choose k things out of n when order doesn't matter.
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  return factorial(n) / (factorial(k) * factorial(n - k))
}
