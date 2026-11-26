import { type Ref, ref } from 'vue'
import { defineStore } from 'pinia'
import type { DataFile } from '../../scripts'
import bowData from '@/data/done/bow.json'
import daggersData from '@/data/done/daggers.json'
import quarterstavesData from '@/data/done/quarterstaves.json'
import wandData from '@/data/done/wand.json'
import type { ItemType } from '@/stores/item.ts'

export const useDataStore = defineStore('data', () => {
  // normal affixes
  const bow = ref<DataFile>(bowData)
  const daggers = ref<DataFile>(daggersData)
  const quarterstaves = ref<DataFile>(quarterstavesData)
  const wand = ref<DataFile>(wandData)

  const dataPool: Record<ItemType, Ref<DataFile>> = {
    bow,
    daggers,
    quarterstaves,
    wand,
  }

  return { dataPool }
})
