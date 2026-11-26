export function randomManyByWeight<T>(
  items: T[],
  getWeight: (item: T) => number,
  count: number,
  getId: (item: T) => string,
): T[] {
  if (count <= 0 || items.length === 0) return []

  const pool = items.map((item) => ({
    item,
    weight: getWeight(item),
    id: getId(item),
  }))
  let total = pool.reduce((sum, { weight }) => sum + weight, 0)

  const result: T[] = []
  const n = Math.min(count, pool.length)

  for (let i = 0; i < n; i++) {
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
    if (!picked) break

    result.push(picked.item)

    // 剔除池子里所有同 id 的元素（包括抽中的这个）
    for (let j = pool.length - 1; j >= 0; j--) {
      if (pool[j]!.id === picked.id) {
        total -= pool[j]!.weight
        pool.splice(j, 1)
      }
    }
  }

  return result
}
