<template>
  <t-button :disabled="disabled" @click="handleClick">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { useItemStore } from '@/stores/item.ts'
import { PLACEHOLDER_AFFIX } from '@/data'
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

  itemStore.addAffix(PLACEHOLDER_AFFIX(isPrefix), {
    locked: false,
    desecrated: true,
    crafted: false,
  })
}
</script>
