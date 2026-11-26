<template>
  <t-button :disabled="disabled" @click="handleClick">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX, useItemStore } from '@/stores/item.ts'
import { computed } from 'vue'

interface Props {
  name: string
  affixMinLevel: number
  affixMaxLevel: number
}

const { name, affixMinLevel, affixMaxLevel } = defineProps<Props>()

const itemStore = useItemStore()

const disabled = computed(
  () =>
    !(
      itemStore.item.rarity === 'rare' &&
      itemStore.countsChecked.allowDesecrated &&
      (itemStore.countsChecked.allowPrefix || itemStore.countsChecked.allowSuffix)
    ),
)

const handleClick = () => {
  const canPrefix = itemStore.countsChecked.allowPrefix
  const canSuffix = itemStore.countsChecked.allowSuffix

  let isPrefix: boolean
  if (canPrefix && canSuffix) {
    isPrefix = Math.random() < 0.5
  } else isPrefix = canPrefix

  itemStore.addAffix(isPrefix ? PLACEHOLDER_PREFIX_AFFIX : PLACEHOLDER_SUFFIX_AFFIX, {
    locked: false,
    desecrated: true,
    crafted: false,
  })
}
</script>
