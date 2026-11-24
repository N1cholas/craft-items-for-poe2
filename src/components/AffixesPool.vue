<template>
  <t-collapse expand-mutex>
    <t-collapse-panel
      v-for="affixFamily in affixFamilies"
      :value="affixFamily.id"
      :key="affixFamily.id"
      :header="cleanTitle(affixFamily)"
    >
      <AffixList
        :affixes="generateAffixesPool.filter((a) => a.id === affixFamily.id)"
        cursor
        :handleClick="handleSelect"
        detail
      />
    </t-collapse-panel>
  </t-collapse>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useItemStore } from '@/stores/item.ts'
import { deduplicateByMax } from '@/utils/deduplicateByMax.ts'
import type { Affix, DataFile } from '@/data'
import AffixList from '@/components/AffixList.vue'

interface Props {
  type: keyof DataFile
}

const { type } = defineProps<Props>()

const itemStore = useItemStore()

const generateAffixesPool = computed(() => {
  return itemStore.itemAffixesPools[type]
})

const affixFamilies = computed(() => {
  return deduplicateByMax(generateAffixesPool.value, 'id', 'level').sort((a, b) => {
    if (a.isPrefix !== b.isPrefix) return a.isPrefix ? -1 : 1
    return a.name.localeCompare(b.name)
  })
})

const handleSelect = (affix: Affix) => {
  const target = itemStore.item.affixesMap.get(affix.id)

  target
    ? itemStore.updateAffix(affix, { level: affix.level })
    : itemStore.addAffix(affix, {
        level: affix.level,
        isPrefix: affix.isPrefix,
        locked: false,
        desecrated: false,
        crafted: false,
      })
}

const cleanTitle = (affix: Affix): string => {
  return `${affix.isPrefix ? '前缀' : '后缀'} ${affix.name
    .replace(/[()0-9.%+—–-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()}`
}
</script>
<style scoped></style>
