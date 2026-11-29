import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type { DataFile, ItemType } from '@/types'

type LoadState = 'idle' | 'loading' | 'loaded' | 'error'

const loaders: Record<ItemType, () => Promise<{ default: DataFile }>> = {
  bow: () => import('@/data/done/bow.json') as Promise<{ default: DataFile }>,
  gloves: () => import('@/data/done/gloves.json') as Promise<{ default: DataFile }>,
  boots: () => import('@/data/done/boots.json') as Promise<{ default: DataFile }>,
  armours: () => import('@/data/done/armours.json') as Promise<{ default: DataFile }>,
  helmets: () => import('@/data/done/helmets.json') as Promise<{ default: DataFile }>,
  rings: () => import('@/data/done/rings.json') as Promise<{ default: DataFile }>,
  amulets: () => import('@/data/done/amulets.json') as Promise<{ default: DataFile }>,
  ruby: () => import('@/data/done/ruby.json') as Promise<{ default: DataFile }>,
  belts: () => import('@/data/done/belts.json') as Promise<{ default: DataFile }>,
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
