<template>
  <t-button :disabled="disabled" @click="handleClick">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { useItemStore } from '@/stores/item.ts'
import { computed } from 'vue'
import { randomByWeightAscending } from '@/utils/randomByWeightAscending.ts'
import { PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX } from '@/data/placeholder.ts'

interface Props {
  name: string
  affixMinLevel: number
  affixMaxLevel: number
}

const { name, affixMinLevel, affixMaxLevel } = defineProps<Props>()

const itemStore = useItemStore()

const hasUnrevealed = computed(() =>
  itemStore.itemAffixes.some(
    (a) => a.id === PLACEHOLDER_PREFIX_AFFIX.id || a.id === PLACEHOLDER_SUFFIX_AFFIX.id,
  ),
)

const disabled = computed(
  () =>
    !(
      itemStore.item.rarity === 'rare' &&
      itemStore.countsChecked.allowDesecrated &&
      !hasUnrevealed.value
    ),
)

const handleClick = () => {
  const canPrefix = itemStore.countsChecked.allowPrefix
  const canSuffix = itemStore.countsChecked.allowSuffix

  let isPrefix: boolean

  if (!canPrefix && !canSuffix) {
    const picked = randomByWeightAscending(
      itemStore.itemAffixes.filter((a) => !itemStore.statusOf(a)?.locked),
      (a) => a.dropChance,
    )
    if (!picked) return
    const ok = itemStore.removeAffix(picked)
    if (!ok) return
    isPrefix = picked.isPrefix
  } else if (canPrefix && canSuffix) {
    isPrefix = Math.random() < 0.5
  } else {
    isPrefix = canPrefix
  }

  const ok = itemStore.addAffix(isPrefix ? PLACEHOLDER_PREFIX_AFFIX : PLACEHOLDER_SUFFIX_AFFIX, {
    locked: false,
    desecrated: true,
    crafted: false,
  })

  if (ok) {
    itemStore.item.unrevealed.min = affixMinLevel
    itemStore.item.unrevealed.max = affixMaxLevel
    itemStore.item.unrevealed.otherWorldly = false
  }
}
</script>
