import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useDataStore } from '@/stores/data.ts'
import type { Affix, DataFile } from '@/data'

export type ItemType = 'bow' | 'daggers' | 'quarterstaves' | 'wand'
export type ItemRarity = 'normal' | 'magic' | 'rare'

export type Item = {
  type: ItemType
  level: number
  rarity: ItemRarity
  affixesMap: Map<string, AffixStatus>
  step: number
  maxPrefix: number
  maxSuffix: number
  maxLocked: number
  maxCrafted: number
  maxDesecrated: number
}

const createInitItem = (type: ItemType = 'bow'): Item => ({
  type,
  level: 82,
  rarity: 'rare',
  affixesMap: new Map<string, AffixStatus>(),
  step: 0,
  maxPrefix: 3,
  maxSuffix: 3,
  maxLocked: 1,
  maxDesecrated: 1,
  maxCrafted: 1,
})

export type AffixStatus = {
  level: number
  isPrefix: boolean
  locked: boolean
  desecrated: boolean
  crafted: boolean
}

export const itemTypeLabelMap: Record<ItemType, string> = {
  bow: '弓',
  daggers: '匕首',
  quarterstaves: '细仗',
  wand: '法杖',
}

export const itemRarityLabelMap: Record<ItemRarity, string> = {
  normal: '普通',
  magic: '魔法',
  rare: '稀有',
}

const itemTypeOptions = Object.entries(itemTypeLabelMap).map(([value, label]) => ({
  value,
  label,
}))

const itemRarityOptions = Object.entries(itemRarityLabelMap).map(([value, label]) => ({
  value,
  label,
}))

// 只放数据逻辑，不放视图逻辑
const useItemStore = defineStore('item', () => {
  const dataStore = useDataStore()

  const item = ref<Item>(createInitItem())

  watch(
    () => item.value.type,
    () => {
      item.value = createInitItem(item.value.type)
    },
  )

  watch(
    () => item.value.level,
    (newLevel) => {
      for (const [id, status] of item.value.affixesMap.entries()) {
        if (status.level > newLevel) {
          item.value.affixesMap.delete(id)
        }
      }
    },
  )

  // 物品词缀池
  const itemAffixesPools = computed(() => {
    const pools =
      dataStore.dataPool[item.value.type] ??
      ({
        normal: [],
        desecrated: [],
        essence: [],
      } as DataFile)

    const normal = pools.normal.filter((normal) => normal.level <= item.value.level)
    const desecrated = pools.desecrated.filter((desecrated) => desecrated.level <= item.value.level)
    const essence = pools.essence.filter((essence) => essence.level <= item.value.level)

    return { normal, desecrated, essence, all: [...normal, ...desecrated, ...essence] }
  })

  // 按 affixesMap 统计各类词缀数量
  const affixCounts = computed(() => {
    let prefix = 0
    let suffix = 0
    let locked = 0
    let desecrated = 0
    let crafted = 0

    for (const status of item.value.affixesMap.values()) {
      if (status.isPrefix) prefix++
      else suffix++

      if (status.locked) locked++
      if (status.desecrated) desecrated++
      if (status.crafted) crafted++
    }

    return { prefix, suffix, locked, desecrated, crafted }
  })

  // 各类别是否还有剩余名额（用于驱动 UI）
  const countsChecked = computed(() => {
    const { prefix, suffix, locked, desecrated, crafted } = affixCounts.value
    const allowPrefix = prefix < item.value.maxPrefix
    const allowSuffix = suffix < item.value.maxSuffix
    const allowLocked = locked < item.value.maxLocked
    const allowDesecrated = desecrated < item.value.maxDesecrated
    const allowCrafted = crafted < item.value.maxCrafted
    return { allowPrefix, allowSuffix, allowLocked, allowDesecrated, allowCrafted }
  })

  // 校验 next 状态是否会溢出；prev 存在时先扣掉该词缀原本占用
  const canOccupy = (
    next: Pick<AffixStatus, 'locked' | 'desecrated' | 'crafted'>,
    prev?: Pick<AffixStatus, 'locked' | 'desecrated' | 'crafted'>,
  ): boolean => {
    const { locked, desecrated, crafted } = affixCounts.value
    const baseLocked = locked - (prev?.locked ? 1 : 0)
    const baseDesecrated = desecrated - (prev?.desecrated ? 1 : 0)
    const baseCrafted = crafted - (prev?.crafted ? 1 : 0)

    if (next.locked && baseLocked >= item.value.maxLocked) return false
    if (next.desecrated && baseDesecrated >= item.value.maxDesecrated) return false
    if (next.crafted && baseCrafted >= item.value.maxCrafted) return false

    return true
  }

  // test cases:
  // 新增 locked，无其他 locked => success
  // 新增 locked，已有 1 个 locked => fail
  // 新增非 locked => success
  const addAffix = (affix: Affix, status: AffixStatus): boolean => {
    const map = item.value.affixesMap
    const id = affix.id

    if (map.has(id)) return false

    const { allowPrefix, allowSuffix } = countsChecked.value

    if (affix.isPrefix ? !allowPrefix : !allowSuffix) return false

    if (!canOccupy(status)) return false

    map.set(id, { ...status, isPrefix: affix.isPrefix })
    return true
  }

  // test cases
  // 更新自己 locked -> locked => success
  // 更新自己 locked -> 非locked => success
  // 更新自己 非locked -> locked，已有别的 locked => fail
  const updateAffix = (affix: Affix, status: Partial<AffixStatus>): boolean => {
    const map = item.value.affixesMap
    const id = affix.id
    const existing = map.get(id)
    if (!existing) return false

    const next: AffixStatus = { ...existing, ...status, isPrefix: affix.isPrefix }

    // 合并后校验，扣掉该词缀原本占用
    if (!canOccupy(next, existing)) return false

    map.set(id, next)
    return true
  }

  const resetItem = () => {
    item.value = createInitItem(item.value.type)
  }

  const removeAffix = (affix: Affix): boolean => {
    const id = affix.id
    const target = item.value.affixesMap.get(id)
    if (!target || target.locked) {
      return false
    }

    return item.value.affixesMap.delete(id)
  }

  return {
    item,
    itemTypeOptions,
    itemRarityOptions,
    itemAffixesPools,
    affixCounts,
    countsChecked,
    addAffix,
    updateAffix,
    resetItem,
    removeAffix,
  }
})
export default useItemStore
