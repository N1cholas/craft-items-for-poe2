<template>
  <t-collapse :disabled="disabled" expand-mutex>
    <t-collapse-panel
      v-for="affixFamily in affixFamilies"
      :value="affixFamily.id"
      :key="affixFamily.id"
      :header="cleanTitle(affixFamily)"
    >
      <AffixList
        v-if="!disabled"
        :affixes="generateAffixesPool.filter((a) => a.id === affixFamily.id)"
        cursor
        :handleClick="handleSelect"
      />
    </t-collapse-panel>
  </t-collapse>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useItemStore } from '@/stores/item.ts'
import { deduplicateByMax } from '@/utils/deduplicateByMax.ts'
import AffixList from '@/components/AffixList.vue'
import type { Affix, DataFile } from '@/types'

interface Props {
  type: keyof DataFile
  disabled?: boolean
}

const { type, disabled } = defineProps<Props>()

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
  if (
    affix.type === 'normal' ||
    affix.type === 'destruction' ||
    affix.type === 'marksman' ||
    affix.type === 'decay' ||
    affix.type === 'chronomancy' ||
    affix.type === 'soul' ||
    affix.type === 'berserking' ||
    affix.type === 'breach_otherworldly' ||
    affix.type === 'breach_minion' ||
    affix.type === 'breach_caster' ||
    affix.type === 'liquid'
  ) {
    const target = itemStore.statusOf(affix)

    target
      ? itemStore.updateAffix(affix, { level: affix.level })
      : itemStore.addAffix(affix, {
          locked: false,
          desecrated: false,
          crafted: false,
        })
  }

  if (affix.type === 'desecrated') {
    itemStore.addAffix(affix, {
      desecrated: true,
      crafted: false,
      locked: false,
    })
  }

  if (affix.type === 'essence' || affix.type === 'alloy') {
    itemStore.addAffix(affix, {
      desecrated: false,
      crafted: true,
      locked: false,
    })
  }
}

const cleanTitle = (affix: Affix): string => {
  return `${affix.isPrefix ? '前缀' : '后缀'} ${affix.name
    .replace(/[()0-9.%+—–-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()}`
}
</script>
<style scoped></style>
