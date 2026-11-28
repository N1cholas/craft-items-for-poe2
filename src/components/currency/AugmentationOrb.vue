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

const disabled = computed(
  () => !(itemStore.item.rarity === 'magic' && itemStore.itemAffixes.length < 2),
)

// 增幅石
const handleClick = () => {
  let pool = itemStore.itemAffixesPools.normal
    .filter((a) => a.level >= affixMinLevel)
    .concat(itemStore.additionalAffixes)

  const existAffix = itemStore.itemAffixes?.[0]
  if (existAffix) {
    pool = pool.filter((a) => a.id !== existAffix.id && a.isPrefix !== existAffix.isPrefix)
  }

  const picked = randomByWeight(pool, (a) => a.dropChance)

  if (!picked) return

  itemStore.addAffix(picked, {
    desecrated: false,
    crafted: false,
    locked: false,
  })
}
</script>

<style scoped></style>
