<template>
  <t-button :disabled="disabled" @click="handleClick">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { useItemStore } from '@/stores/item.ts'
import { computed } from 'vue'
import { randomByWeightAscending } from '@/utils/randomByWeightAscending.ts'

interface Props {
  name: string
}

const { name } = defineProps<Props>()

const itemStore = useItemStore()

const disabled = computed(
  () => !(itemStore.item.rarity === 'magic' || itemStore.item.rarity === 'rare'),
)

const handleClick = () => {
  const pool = itemStore.itemAffixes

  const picked = randomByWeightAscending(pool, (a) => a.dropChance)

  if (!picked) return

  itemStore.removeAffix(picked)
}
</script>

<style scoped></style>
