export function randomByWeightAscending<T>(
  items: T[],
  getWeight: (item: T) => number,
): T | undefined {
  if (items.length === 0) return undefined
  if (items.length === 1) return items[0] // 只有一个，直接返回

  const raw = items.map((item) => Math.max(0, getWeight(item)))
  const total = raw.reduce((sum, w) => sum + w, 0)
  if (total <= 0) return undefined

  const weights = raw.map((w) => total - w)
  const reversedTotal = weights.reduce((sum, w) => sum + w, 0)
  if (reversedTotal <= 0) return undefined

  let roll = Math.floor(Math.random() * reversedTotal)
  for (let i = 0; i < items.length; i++) {
    const w = weights[i]!
    if (roll < w) return items[i]
    roll -= w
  }

  return items.at(-1)
}
