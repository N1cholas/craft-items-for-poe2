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
  () => !(itemStore.item.rarity === 'magic' && itemStore.itemAffixes.length <= 2),
)

// 富豪石
const handleClick = () => {
  let pool = itemStore.itemAffixesPools.normal
    .filter((a) => a.level >= affixMinLevel)
    .concat(itemStore.additionalAffixes)

  const existIds = new Set(itemStore.itemAffixes.map((a) => a.id))
  pool = pool.filter((a) => !existIds.has(a.id))

  if (itemStore.item.omen.sinistralCoronation) {
    pool = pool.filter((a) => a.isPrefix)
  }

  if (itemStore.item.omen.dextralCoronation) {
    pool = pool.filter((a) => !a.isPrefix)
  }

  if (itemStore.item.omen.homogenisingCoronation) {
    const existTags = new Set(itemStore.itemAffixes.map((a) => a.tags).flat())
    pool = pool.filter((a) => a.tags.some((tag) => existTags.has(tag)))
  }

  const picked = randomByWeight(pool, (a) => a.dropChance)

  if (!picked) return

  const success = itemStore.addAffix(picked, {
    desecrated: false,
    crafted: false,
    locked: false,
  })

  if (success) itemStore.item.rarity = 'rare'
}
</script>

<style scoped></style>
