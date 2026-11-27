import { type Ref, ref } from 'vue'
import { defineStore } from 'pinia'
import bowData from '@/data/done/bow.json'
import type { DataFile, ItemType } from '@/types'

export const useDataStore = defineStore('data', () => {
  // normal affixes
  const bow = ref<DataFile>(bowData as DataFile)

  const dataPool: Record<ItemType, Ref<DataFile>> = {
    bow,
  }

  return { dataPool }
})
