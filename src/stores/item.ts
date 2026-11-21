import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useDataStore } from '@/stores/data.ts'
import type { Affix } from '@/data'

export type ItemType = 'bow' | 'daggers' | 'quarterstaves' | 'wand'
export type ItemRarity = 'normal' | 'magic' | 'rare'

export type Item = {
  type: ItemType
  level: number
  rarity: ItemRarity
  affixesMap: Map<string, number>
  maxPrefix: number
  maxSuffix: number
  lockedID: string
  step: number
  desecratedID: string
}

const createInitItem = (type: ItemType = 'bow'): Item => ({
  type,
  level: 82,
  rarity: 'rare',
  affixesMap: new Map<string, number>(),
  maxPrefix: 3,
  maxSuffix: 3,
  lockedID: '',
  step: 0,
  desecratedID: '',
})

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

  const itemAffixesPool = computed(() => {
    return dataStore.dataPool[item.value.type] ?? []
  })

  watch(
    () => item.value.type,
    () => {
      item.value = createInitItem(item.value.type)
    },
  )

  const isPrefix = (id: string) =>
    itemAffixesPool.value.normal.find((affixInPool) => affixInPool.id === id)?.isPrefix

  const affixCounts = computed(() => {
    let prefix = 0
    let suffix = 0
    for (const id of item.value.affixesMap.keys()) {
      if (item.value.affixesMap.has(id)) {
        isPrefix(id) ? prefix++ : suffix++
      }
    }
    return { prefix, suffix }
  })

  const addAffix = (affix: Affix): boolean => {
    const map = item.value.affixesMap
    const id = affix.id

    if (map.has(id)) {
      map.set(id, affix.level)
      return true
    }

    const { prefix, suffix } = affixCounts.value
    const canAdd = isPrefix(affix.id)
      ? prefix < item.value.maxPrefix
      : suffix < item.value.maxSuffix

    if (!canAdd) {
      return false
    }

    map.set(id, affix.level)
    return true
  }

  const resetItem = () => {
    item.value = createInitItem(item.value.type)
  }

  const removeAffix = (affix: Affix): boolean => {
    const id = affix.id
    const target = item.value.affixesMap.has(id)
    if (!target || id === item.value.lockedID) {
      return false
    }

    if (item.value.desecratedID === id) item.value.desecratedID = ''

    return item.value.affixesMap.delete(id)
  }

  const toggleLockAffix = (affix: Affix): boolean => {
    const id = affix.id
    const target = item.value.affixesMap.has(id)
    if (!target) {
      return false
    }

    if (item.value.lockedID !== id) {
      item.value.lockedID = id
    } else {
      item.value.lockedID = ''
    }

    return true
  }

  const toggleDesecrateAffix = (affix: Affix): boolean => {
    const id = affix.id
    const target = item.value.affixesMap.has(id)
    if (!target) {
      return false
    }

    if (item.value.desecratedID !== id) {
      item.value.desecratedID = id
    } else {
      item.value.desecratedID = ''
    }

    return true
  }

  return {
    item,
    affixCounts,
    itemTypeOptions,
    itemRarityOptions,
    itemAffixesPool,
    addAffix,
    resetItem,
    isPrefix,
    removeAffix,
    toggleLockAffix,
    toggleDesecrateAffix,
  }
})
