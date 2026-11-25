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
  () =>
    !(
      itemStore.item.rarity === 'rare' &&
      itemStore.itemAffixes.length >= 4 &&
      itemStore.itemAffixes.every((a) => !itemStore.item.affixesMap.get(a.id)?.locked)
    ),
)

// 破溃宝珠
const handleClick = () => {
  const pool = itemStore.itemAffixes.filter((a) => !itemStore.item.affixesMap.get(a.id)?.desecrated)

  if (!pool.length) return

  const picked = randomByWeightAscending(pool, (a) => a.dropChance)

  if (!picked) return

  itemStore.updateAffix(picked, {
    locked: true,
  })
}
</script>
