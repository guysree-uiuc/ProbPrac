// Seconds allowed per question in timed mode.
export const TIME_LIMIT = 90

// Works from when the question started instead of counting ticks. Browsers slow
// down timers in background tabs, so counted ticks would fall behind.
// Both times are in milliseconds, as Date.now() gives them.
export function secondsLeft(startedAt: number, now: number): number {
  const used = (now - startedAt) / 1000
  return Math.max(0, Math.ceil(TIME_LIMIT - used))
}

// 90 becomes "1:30" and 5 becomes "0:05".
export function formatClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
