<template>
  <t-button :disabled="disabled" @click="handleClick">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { useItemStore } from '@/stores/item.ts'
import { computed } from 'vue'
import { randomByWeight } from '@/utils/randomByWeight.ts'

interface Props {
  name: string
  affixMinLevel: number
}

const { name, affixMinLevel } = defineProps<Props>()

const itemStore = useItemStore()

const disabled = computed(() => itemStore.item.rarity !== 'normal')

// 蜕变石
const handleClick = () => {
  const pool = itemStore.itemAffixesPools.normal
    .concat(itemStore.additionalAffixes)
    .filter((a) => a.level >= affixMinLevel)

  const picked = randomByWeight(pool, (a) => a.dropChance)

  if (!picked) return

  const success = itemStore.addAffix(picked, {
    desecrated: false,
    crafted: false,
    locked: false,
  })

  if (success) {
    itemStore.item.rarity = 'magic'
  }
}
</script>
