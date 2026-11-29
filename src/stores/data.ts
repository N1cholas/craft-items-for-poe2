import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type { DataFile, ItemType } from '@/types'

type LoadState = 'idle' | 'loading' | 'loaded' | 'error'

const loaders: Record<ItemType, () => Promise<{ default: DataFile }>> = {
  // 双手武器
  bow: () => import('@/data/done/two_handed/bow.json') as Promise<{ default: DataFile }>,
  crossbows: () =>
    import('@/data/done/two_handed/crossbows.json') as Promise<{ default: DataFile }>,
  quarterstaves: () =>
    import('@/data/done/two_handed/quarterstaves.json') as Promise<{ default: DataFile }>,
  staves: () => import('@/data/done/two_handed/staves.json') as Promise<{ default: DataFile }>,
  talismans: () =>
    import('@/data/done/two_handed/talismans.json') as Promise<{ default: DataFile }>,
  traps: () => import('@/data/done/two_handed/traps.json') as Promise<{ default: DataFile }>,
  two_hand_axes: () =>
    import('@/data/done/two_handed/two_hand_axes.json') as Promise<{ default: DataFile }>,
  two_hand_maces: () =>
    import('@/data/done/two_handed/two_hand_maces.json') as Promise<{ default: DataFile }>,
  two_hand_swords: () =>
    import('@/data/done/two_handed/two_hand_swords.json') as Promise<{ default: DataFile }>,
  // 单手武器
  claws: () => import('@/data/done/one_handed/claws.json') as Promise<{ default: DataFile }>,
  daggers: () => import('@/data/done/one_handed/daggers.json') as Promise<{ default: DataFile }>,
  flails: () => import('@/data/done/one_handed/flails.json') as Promise<{ default: DataFile }>,
  one_hand_axes: () =>
    import('@/data/done/one_handed/one_hand_axes.json') as Promise<{ default: DataFile }>,
  one_hand_maces: () =>
    import('@/data/done/one_handed/one_hand_maces.json') as Promise<{ default: DataFile }>,
  one_hand_swords: () =>
    import('@/data/done/one_handed/one_hand_swords.json') as Promise<{ default: DataFile }>,
  sceptres: () => import('@/data/done/one_handed/sceptres.json') as Promise<{ default: DataFile }>,
  spears: () => import('@/data/done/one_handed/spears.json') as Promise<{ default: DataFile }>,
  wands: () => import('@/data/done/one_handed/wands.json') as Promise<{ default: DataFile }>,
  // 副手
  bucklers: () => import('@/data/done/off_hand/bucklers.json') as Promise<{ default: DataFile }>,
  foci: () => import('@/data/done/off_hand/foci.json') as Promise<{ default: DataFile }>,
  quivers: () => import('@/data/done/off_hand/quivers.json') as Promise<{ default: DataFile }>,
  shields_str: () =>
    import('@/data/done/off_hand/shields_str.json') as Promise<{ default: DataFile }>,
  shields_str_dex: () =>
    import('@/data/done/off_hand/shields_str_dex.json') as Promise<{ default: DataFile }>,
  shields_str_int: () =>
    import('@/data/done/off_hand/shields_str_int.json') as Promise<{ default: DataFile }>,
  // 首饰和腰带
  rings: () => import('@/data/done/rings.json') as Promise<{ default: DataFile }>,
  amulets: () => import('@/data/done/amulets.json') as Promise<{ default: DataFile }>,
  belts: () => import('@/data/done/belts.json') as Promise<{ default: DataFile }>,
  // 珠宝
  ruby: () => import('@/data/done/jewels/ruby.json') as Promise<{ default: DataFile }>,
  lost_ruby: () => import('@/data/done/jewels/lost_ruby.json') as Promise<{ default: DataFile }>,
  emerald: () => import('@/data/done/jewels/emerald.json') as Promise<{ default: DataFile }>,
  lost_emerald: () =>
    import('@/data/done/jewels/lost_emerald.json') as Promise<{ default: DataFile }>,
  sapphire: () => import('@/data/done/jewels/sapphire.json') as Promise<{ default: DataFile }>,
  lost_sapphire: () =>
    import('@/data/done/jewels/lost_sapphire.json') as Promise<{ default: DataFile }>,
  diamond: () => import('@/data/done/jewels/diamond.json') as Promise<{ default: DataFile }>,
  lost_diamond: () =>
    import('@/data/done/jewels/lost_diamond.json') as Promise<{ default: DataFile }>,
  // 防具
  gloves_str: () => import('@/data/done/gloves/gloves_str.json') as Promise<{ default: DataFile }>,
  gloves_int: () => import('@/data/done/gloves/gloves_int.json') as Promise<{ default: DataFile }>,
  gloves_dex: () => import('@/data/done/gloves/gloves_dex.json') as Promise<{ default: DataFile }>,
  gloves_str_int: () =>
    import('@/data/done/gloves/gloves_str_int.json') as Promise<{ default: DataFile }>,
  gloves_str_dex: () =>
    import('@/data/done/gloves/gloves_str_dex.json') as Promise<{ default: DataFile }>,
  gloves_dex_int: () =>
    import('@/data/done/gloves/gloves_dex_int.json') as Promise<{ default: DataFile }>,
  armours_str_int: () =>
    import('@/data/done/armours/armours_str_int.json') as Promise<{ default: DataFile }>,
  armours_str_dex: () =>
    import('@/data/done/armours/armours_str_dex.json') as Promise<{ default: DataFile }>,
  armours_str: () =>
    import('@/data/done/armours/armours_str.json') as Promise<{ default: DataFile }>,
  armours_int: () =>
    import('@/data/done/armours/armours_int.json') as Promise<{ default: DataFile }>,
  armours_dex_int: () =>
    import('@/data/done/armours/armours_dex_int.json') as Promise<{ default: DataFile }>,
  armours_dex: () =>
    import('@/data/done/armours/armours_dex.json') as Promise<{ default: DataFile }>,
  boots_str_int: () =>
    import('@/data/done/boots/boots_str_int.json') as Promise<{ default: DataFile }>,
  boots_str_dex: () =>
    import('@/data/done/boots/boots_str_dex.json') as Promise<{ default: DataFile }>,
  boots_str: () => import('@/data/done/boots/boots_str.json') as Promise<{ default: DataFile }>,
  boots_int: () => import('@/data/done/boots/boots_int.json') as Promise<{ default: DataFile }>,
  boots_dex_int: () =>
    import('@/data/done/boots/boots_dex_int.json') as Promise<{ default: DataFile }>,
  boots_dex: () => import('@/data/done/boots/boots_dex.json') as Promise<{ default: DataFile }>,
  helmets_str_int: () =>
    import('@/data/done/helmets/helmets_str_int.json') as Promise<{ default: DataFile }>,
  helmets_str_dex: () =>
    import('@/data/done/helmets/helmets_str_dex.json') as Promise<{ default: DataFile }>,
  helmets_str: () =>
    import('@/data/done/helmets/helmets_str.json') as Promise<{ default: DataFile }>,
  helmets_int: () =>
    import('@/data/done/helmets/helmets_int.json') as Promise<{ default: DataFile }>,
  helmets_dex_int: () =>
    import('@/data/done/helmets/helmets_dex_int.json') as Promise<{ default: DataFile }>,
  helmets_dex: () =>
    import('@/data/done/helmets/helmets_dex.json') as Promise<{ default: DataFile }>,
}

export const useDataStore = defineStore('data', () => {
  const dataPool = shallowRef<Map<ItemType, DataFile>>(new Map())
  const loadState = ref<Map<ItemType, LoadState>>(new Map())
  const pending = new Map<ItemType, Promise<DataFile | undefined>>()

  const loadData = async (type: ItemType): Promise<DataFile | undefined> => {
    const cached = dataPool.value.get(type)
    if (cached) return cached

    const inflight = pending.get(type)
    if (inflight) return inflight

    loadState.value.set(type, 'loading')

    const promise = (async () => {
      try {
        const mod = await loaders[type]()
        const data = mod.default
        dataPool.value = new Map(dataPool.value).set(type, data)
        loadState.value.set(type, 'loaded')
        return data
      } catch (err) {
        loadState.value.set(type, 'error')
        console.error(`Failed to load data for ${type}:`, err)
        return undefined
      } finally {
        pending.delete(type)
      }
    })()

    pending.set(type, promise)
    return promise
  }

  const getData = (type: ItemType): DataFile | undefined => dataPool.value.get(type)
  const getLoadState = (type: ItemType): LoadState => loadState.value.get(type) ?? 'idle'
  const isLoaded = (type: ItemType): boolean => dataPool.value.has(type)

  return { dataPool, loadData, getData, getLoadState, isLoaded }
})
