import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useDataStore } from '@/stores/data.ts'
import type { Affix, AffixStatus, DataFile, Item, ItemRarity, ItemType } from '@/types'

const createInitItem = (type: ItemType = 'bow'): Item => ({
  type,
  level: 82,
  rarity: 'rare',
  affixesMap: new Map(),
  additionalAffixEnable: new Map(),
  step: 0,
  unrevealed: {
    min: 0,
    max: 100,
  },
  maxPrefix: 3,
  maxSuffix: 3,
  maxLocked: 1,
  maxDesecrated: 1,
  maxCrafted: 1,
  socket: {
    increaseSuffix: false,
    increaseCrafted: false,
    decay: false,
    destruction: false,
    soul: false,
    chronomancy: false,
    berserking: false,
    marksman: false,
  },
})

export const ITEM_TYPE_MAP: Record<ItemType, string> = {
  bow: '弓',
  gloves: '手套',
  boots: '鞋子',
  armours: '衣服',
  helmets: '头盔',
}

export const ITEM_RARITY_MAP: Record<ItemRarity, string> = {
  normal: '普通',
  magic: '魔法',
  rare: '稀有',
}

const ITEM_TYPE_OPTIONS = Object.entries(ITEM_TYPE_MAP).map(([value, label]) => ({
  value,
  label,
}))

const ITEM_RARITY_OPTIONS = Object.entries(ITEM_RARITY_MAP).map(([value, label]) => ({
  value,
  label,
}))

// 只放数据逻辑，不放视图逻辑
export const useItemStore = defineStore('item', () => {
  const dataStore = useDataStore()

  const item = ref<Item>(createInitItem())

  watch(
    () => item.value.type,
    () => {
      item.value = createInitItem(item.value.type)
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
        alloy: [],
        destruction: [],
        marksman: [],
        decay: [],
        chronomancy: [],
        soul: [],
        berserking: [],
      } as DataFile)

    const normal = pools.normal.filter((a) => a.level <= item.value.level)
    const desecrated = pools.desecrated.filter((a) => a.level <= item.value.level)
    const essence = pools.essence.filter((a) => a.level <= item.value.level)
    const alloy = pools.alloy.filter((a) => a.level <= item.value.level)
    const destruction = pools.destruction.filter((a) => a.level <= item.value.level)
    const marksman = pools.marksman.filter((a) => a.level <= item.value.level)
    const decay = pools.decay.filter((a) => a.level <= item.value.level)
    const chronomancy = pools.chronomancy.filter((a) => a.level <= item.value.level)
    const soul = pools.soul.filter((a) => a.level <= item.value.level)
    const berserking = pools.berserking.filter((a) => a.level <= item.value.level)

    return {
      normal,
      desecrated,
      essence,
      alloy,
      destruction,
      marksman,
      decay,
      chronomancy,
      soul,
      berserking,
      all: [
        ...normal,
        ...desecrated,
        ...essence,
        ...alloy,
        ...destruction,
        ...marksman,
        ...decay,
        ...chronomancy,
        ...soul,
        ...berserking,
      ],
    }
  })

  const itemAffixStatusCounts = computed(() => {
    const prefix: string[] = []
    const suffix: string[] = []
    const locked: string[] = []
    const desecrated: string[] = []
    const crafted: string[] = []

    for (const [id, status] of item.value.affixesMap.entries()) {
      if (status.isPrefix) prefix.push(id)
      else suffix.push(id)

      if (status.locked) locked.push(id)
      if (status.desecrated) desecrated.push(id)
      if (status.crafted) crafted.push(id)
    }

    return { prefix, suffix, locked, desecrated, crafted }
  })

  // 词缀类型是否溢出
  const countsChecked = computed(() => {
    const { prefix, suffix, locked, desecrated, crafted } = itemAffixStatusCounts.value
    const allowPrefix = prefix.length < item.value.maxPrefix
    const allowSuffix = suffix.length < item.value.maxSuffix
    const allowLocked = locked.length < item.value.maxLocked
    const allowDesecrated = desecrated.length < item.value.maxDesecrated
    const allowCrafted = crafted.length < item.value.maxCrafted
    return { allowPrefix, allowSuffix, allowLocked, allowDesecrated, allowCrafted }
  })

  // 校验
  const canOccupy = (
    next: Omit<AffixStatus, 'isPrefix' | 'level'>,
    prev?: Omit<AffixStatus, 'isPrefix' | 'level'>,
  ): boolean => {
    const { locked, desecrated, crafted } = itemAffixStatusCounts.value
    const baseLocked = locked.length - (prev?.locked ? 1 : 0)
    const baseDesecrated = desecrated.length - (prev?.desecrated ? 1 : 0)
    const baseCrafted = crafted.length - (prev?.crafted ? 1 : 0)

    if (next.locked && baseLocked >= item.value.maxLocked) return false
    if (next.desecrated && baseDesecrated >= item.value.maxDesecrated) return false
    if (next.crafted && baseCrafted >= item.value.maxCrafted) return false

    if (next.desecrated && next.locked) return false

    return true
  }

  // test cases:
  // 新增 locked，无其他 locked => success
  // 新增 locked，已有 1 个 locked => fail
  // 新增非 locked => success
  const addAffix = (affix: Affix, status: Omit<AffixStatus, 'isPrefix' | 'level'>): boolean => {
    const map = item.value.affixesMap
    const id = affix.id
    const { allowPrefix, allowSuffix } = countsChecked.value

    if (map.has(id)) return false

    if (affix.level > item.value.level) return false

    if (affix.isPrefix ? !allowPrefix : !allowSuffix) return false

    if (!canOccupy(status)) return false

    map.set(id, { ...status, isPrefix: affix.isPrefix, level: affix.level })

    return true
  }

  // test cases
  // 更新自己 locked -> locked => success
  // 更新自己 locked -> 非locked => success
  // 更新自己 非locked -> locked，已有别的 locked => fail
  const updateAffix = (affix: Affix, status: Partial<Omit<AffixStatus, 'isPrefix'>>): boolean => {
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

  const unlocked = (): number => {
    const map = item.value.affixesMap
    let count = 0
    for (const [id, status] of map.entries()) {
      if (status.locked) {
        map.set(id, { ...status, locked: false })
        count++
      }
    }
    return count
  }

  const undesecrated = (): number => {
    const map = item.value.affixesMap
    let count = 0
    for (const [id, status] of map.entries()) {
      if (status.desecrated) {
        map.set(id, { ...status, desecrated: false })
        count++
      }
    }
    return count
  }

  const itemAffixes = computed(() => {
    const result: Affix[] = []

    for (const [id, status] of item.value.affixesMap.entries()) {
      const target = itemAffixesPools.value.all.find((a) => a.id === id && a.level === status.level)
      if (target) result.push(target)
    }

    return result
  })

  const affixTierMap = computed(() => {
    const pools = dataStore.dataPool[item.value.type]
    const map = new Map<string, number>()
    if (!pools) return map
    const all = [
      ...pools.normal,
      ...pools.desecrated,
      ...pools.essence,
      ...pools.alloy,
      ...pools.destruction,
      ...pools.marksman,
      ...pools.decay,
      ...pools.chronomancy,
      ...pools.soul,
      ...pools.berserking,
    ]
    const byId = new Map<string, Affix[]>()
    for (const a of all) {
      if (!byId.has(a.id)) byId.set(a.id, [])
      byId.get(a.id)!.push(a)
    }
    for (const list of byId.values()) {
      list.sort((a, b) => b.level - a.level)
      list.forEach((a, i) => map.set(`${a.id}-${a.level}`, i + 1))
    }
    return map
  })

  const statusOf = (affix: Affix) => item.value.affixesMap.get(affix.id)

  return {
    item,
    ITEM_TYPE_OPTIONS,
    ITEM_RARITY_OPTIONS,
    itemAffixesPools,
    itemAffixStatusCounts,
    countsChecked,
    addAffix,
    updateAffix,
    resetItem,
    removeAffix,
    unlocked,
    undesecrated,
    itemAffixes,
    affixTierMap,
    statusOf,
  }
})
