export function randomManyByWeight<T>(
  items: T[],
  getWeight: (item: T) => number,
  count: number,
): T[] {
  if (count <= 0 || items.length === 0) return []

  const pool = items.map((item) => ({ item, weight: getWeight(item) }))

  const result: T[] = []
  const n = Math.min(count, pool.length)

  for (let i = 0; i < n; i++) {
    const total = pool.reduce((sum, { weight }) => sum + weight, 0)
    if (total <= 0) break

    let roll = Math.floor(Math.random() * total)
    let pickedIndex = -1

    for (const [j, entry] of pool.entries()) {
      if (roll < entry.weight) {
        pickedIndex = j
        break
      }
      roll -= entry.weight
    }

    if (pickedIndex === -1) break

    const picked = pool[pickedIndex]
    if (!picked) break // 防御，理论上不会走到

    result.push(picked.item)
    pool.splice(pickedIndex, 1)
  }

  return result
}
