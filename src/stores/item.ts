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
  maxPrefix: number
  maxSuffix: number
  step: number
  maxCrafted: number
}

const createInitItem = (type: ItemType = 'bow'): Item => ({
  type,
  level: 82,
  rarity: 'rare',
  affixesMap: new Map<string, AffixStatus>(),
  maxPrefix: 3,
  maxSuffix: 3,
  step: 0,
  maxCrafted: 1,
})

export type AffixStatus = {
  desecrated?: boolean
  locked?: boolean
  level: number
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
export const useItemStore = defineStore('item', () => {
  const dataStore = useDataStore()

  const item = ref<Item>(createInitItem())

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

  const affixCounts = computed(() => {
    const prefix = itemAffixes.value.filter((itemAffix) => itemAffix?.isPrefix).length
    const suffix = itemAffixes.value.length - prefix
    const canAddPrefix = prefix < item.value.maxPrefix
    const canAddSuffix = suffix < item.value.maxSuffix
    return { prefix, suffix, canAddPrefix, canAddSuffix }
  })

  const itemAffixes = computed(() => {
    const _itemAffixes = []

    for (const [id, status] of item.value.affixesMap.entries()) {
      const target = itemAffixesPools.value.all.find(
        (affixInPool) => affixInPool.id === id && affixInPool.level === status.level,
      )
      if (target) {
        _itemAffixes.push(target)
      }
    }
    return _itemAffixes
  })

  const addAffix = (affix: Affix, status: AffixStatus): boolean => {
    const map = item.value.affixesMap
    const id = affix.id

    // update
    if (map.has(id)) return updateAffix(affix, status)

    const canAdd = affix.isPrefix ? affixCounts.value.canAddPrefix : affixCounts.value.canAddSuffix

    if (!canAdd) {
      return false
    }

    map.set(id, status)
    return true
  }

  const updateAffix = (affix: Affix, status: Partial<AffixStatus>): boolean => {
    const map = item.value.affixesMap
    const id = affix.id
    const existing = map.get(id)

    if (!existing) return false

    map.set(id, { ...existing, ...status })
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

  const toggleAffixStatus = (affix: Affix, boolStatus: keyof Omit<AffixStatus, 'level'>) => {
    const id = affix.id
    const target = item.value.affixesMap.get(id)
    if (!target) {
      return false
    }

    const isCurActive = target[boolStatus]

    const map = item.value.affixesMap
    for (const [id, affixStatus] of item.value.affixesMap.entries()) {
      map.set(id, { ...affixStatus, [boolStatus]: false })
    }

    if (!isCurActive) map.set(id, { ...target, [boolStatus]: true })

    return true
  }

  const isLocked = (affix: Affix): boolean => !!item.value.affixesMap.get(affix.id)?.locked

  const isDesecrated = (affix: Affix): boolean => !!item.value.affixesMap.get(affix.id)?.desecrated

  return {
    item,
    affixCounts,
    itemTypeOptions,
    itemRarityOptions,
    itemAffixesPools,
    itemAffixes,
    addAffix,
    updateAffix,
    resetItem,
    removeAffix,
    toggleAffixStatus,
    isLocked,
    isDesecrated,
  }
})
