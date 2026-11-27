import { type Ref, ref } from 'vue'
import { defineStore } from 'pinia'
import bowData from '@/data/done/bow.json'
import glovesData from '@/data/done/gloves.json'
import bootsData from '@/data/done/boots.json'
import armoursData from '@/data/done/armours.json'
import helmetsData from '@/data/done/helmets.json'
import type { DataFile, ItemType } from '@/types'

export const useDataStore = defineStore('data', () => {
  // normal affixes
  const bow = ref<DataFile>(bowData as DataFile)
  const gloves = ref<DataFile>(glovesData as DataFile)
  const boots = ref<DataFile>(bootsData as DataFile)
  const armours = ref<DataFile>(armoursData as DataFile)
  const helmets = ref<DataFile>(helmetsData as DataFile)

  const dataPool: Record<ItemType, Ref<DataFile>> = {
    bow,
    gloves,
    boots,
    armours,
    helmets,
  }

  return { dataPool }
})
