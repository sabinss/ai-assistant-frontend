export function formatCompactCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) {
    const k = n / 1_000
    return `$${Number.isInteger(k) ? k : k.toFixed(1).replace(/\.0$/, "")}K`
  }
  return `$${n}`
}

export function formatCurrency(n: number): string {
  return `$${n.toLocaleString("en-US")}`
}

export function scoreTone(
  value: number,
  inverted = false
): "good" | "bad" | "warn" {
  const good = inverted ? value < 35 : value >= 70
  const bad = inverted ? value >= 65 : value < 45
  if (good) return "good"
  if (bad) return "bad"
  return "warn"
}

export const SCORE_TONE_CLASS: Record<"good" | "bad" | "warn", string> = {
  good: "text-emerald-700",
  bad: "text-rose-700",
  warn: "text-amber-700",
}
