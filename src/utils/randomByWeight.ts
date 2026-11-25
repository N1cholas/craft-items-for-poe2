/**
 * 按整数权重随机获取一个元素（单次）
 * @param items 待选元素数组
 * @param getWeight 权重取值函数（正整数）
 * @returns 随机选中的元素；数组为空或总权重 <= 0 时返回 undefined
 */
export function randomByWeight<T>(items: T[], getWeight: (item: T) => number): T | undefined {
  if (items.length === 0) return undefined

  const total = items.reduce((sum, item) => sum + getWeight(item), 0)
  if (total <= 0) return undefined

  // 0 ~ total-1 的整数，避免浮点误差
  let roll = Math.floor(Math.random() * total)

  for (const item of items) {
    const weight = getWeight(item)
    if (roll < weight) return item
    roll -= weight
  }

  // 理论上不会走到这里（roll < total），兜底返回最后一个
  return items.at(-1)
}
