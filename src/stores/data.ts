import { defineStore } from 'pinia'
import bowJSON from '@/data/done/bow.json'
import glovesJSON from '@/data/done/gloves.json'
import bootsJSON from '@/data/done/boots.json'
import armoursJSON from '@/data/done/armours.json'
import helmetsJSON from '@/data/done/helmets.json'
import ringsJSON from '@/data/done/rings.json'
import amuletsJSON from '@/data/done/amulets.json'
import rubyJSON from '@/data/done/ruby.json'
import beltsJSON from '@/data/done/belts.json'
import type { DataFile, ItemType } from '@/types'

export const useDataStore = defineStore('data', () => {
  const dataPool = new Map(
    Object.entries({
      bow: bowJSON as DataFile,
      gloves: glovesJSON as DataFile,
      boots: bootsJSON as DataFile,
      armours: armoursJSON as DataFile,
      helmets: helmetsJSON as DataFile,
      rings: ringsJSON as DataFile,
      amulets: amuletsJSON as DataFile,
      ruby: rubyJSON as DataFile,
      belts: beltsJSON as DataFile,
    }) as [ItemType, DataFile][],
  )

  return { dataPool }
})
