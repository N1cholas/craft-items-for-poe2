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
  () =>
    !(
      itemStore.item.rarity === 'rare' &&
      (itemStore.countsChecked.allowPrefix || itemStore.countsChecked.allowSuffix)
    ),
)

// 崇高石
const handleClick = () => {
  for (let i = 0; i < (itemStore.item.omen.greaterExaltation ? 2 : 1); i++) {
    let pool = itemStore.itemAffixesPools.normal
      .filter((a) => a.level >= affixMinLevel)
      .concat(itemStore.additionalAffixes)

    const existIds = new Set(itemStore.itemAffixes.map((a) => a.id))
    pool = pool.filter((a) => !existIds.has(a.id))

    const { allowPrefix, allowSuffix } = itemStore.countsChecked
    pool = pool.filter((a) => (a.isPrefix ? allowPrefix : allowSuffix))

    if (itemStore.item.omen.sinistralExaltation) {
      pool = pool.filter((a) => a.isPrefix)
    }

    if (itemStore.item.omen.dextralExaltation) {
      pool = pool.filter((a) => !a.isPrefix)
    }

    const picked = randomByWeight(pool, (a) => a.dropChance)
    if (!picked) return

    itemStore.addAffix(picked, {
      desecrated: false,
      crafted: false,
      locked: false,
    })
  }
}
</script>
