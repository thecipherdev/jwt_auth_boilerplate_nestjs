export function parseExpiry(expiry: string): number {
  const unit = expiry.slice(-1)  // 'd', 'm', 'w', etc.
  const value = parseInt(expiry.slice(0, -1)) // 7, 30, etc.

  const multipliers: Record<string, number> = {
    s: 1000,
    m: 1000 * 60,
    h: 1000 * 60 * 60,
    d: 1000 * 60 * 60 * 24,
    w: 1000 * 60 * 60 * 24 * 7,
  }

  if (!multipliers[unit]) throw new Error(`Invalid expiry format: ${expiry}`)

  return value * multipliers[unit]
}
