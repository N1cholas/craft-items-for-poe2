<template>
  <t-button @click="handleClick" :disabled="disabled">{{ name }}</t-button>
</template>

<script setup lang="ts">
import type { Affix } from '@/types'
import { computed } from 'vue'
import { useItemStore } from '@/stores/item.ts'
import { randomByWeightAscending } from '@/utils/randomByWeightAscending.ts'

interface Props {
  name: string
  affix: Affix
}

const { name, affix } = defineProps<Props>()

const itemStore = useItemStore()

const disabled = computed(
  () => !(itemStore.countsChecked.allowCrafted && itemStore.item.rarity === 'rare'),
)

const handleClick = () => {
  const { allowPrefix, allowSuffix } = itemStore.countsChecked

  let removablePool = itemStore.itemAffixes.filter((a) => !itemStore.statusOf(a)?.locked)

  if (!allowPrefix && affix.isPrefix) {
    removablePool = removablePool.filter((a) => a.isPrefix)
  } else if (!allowSuffix && !affix.isPrefix) {
    removablePool = removablePool.filter((a) => !a.isPrefix)
  }

  const pickedRemoveAffix = randomByWeightAscending(removablePool, (a) => a.dropChance)
  if (!pickedRemoveAffix) return

  const ok = itemStore.removeAffix(pickedRemoveAffix)
  if (!ok) return

  itemStore.addAffix(affix, {
    crafted: true,
    desecrated: false,
    locked: false,
  })
}
</script>

<style scoped></style>
