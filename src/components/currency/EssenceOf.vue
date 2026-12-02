<template>
  <t-button @click="handleClick" :disabled="disabled">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Affix } from '@/types'
import { useItemStore } from '@/stores/item.ts'
import { randomByWeightAscending } from '@/utils/randomByWeightAscending.ts'

interface Props {
  name: string
  affix: Affix
  removes?: boolean
}

const { name, affix, removes } = defineProps<Props>()

const itemStore = useItemStore()

const disabled = computed(() => {
  if (affix.currency === '深渊精华') {
    if (!itemStore.countsChecked.allowDesecrated) return true
  } else {
    if (!itemStore.countsChecked.allowCrafted) return true
  }

  if (removes) {
    return !(itemStore.item.rarity === 'rare')
  } else {
    return !(itemStore.item.rarity === 'magic')
  }
})

const handleClick = () => {
  const { allowPrefix, allowSuffix } = itemStore.countsChecked
  if (removes) {
    let removablePool = itemStore.itemAffixes.filter((a) => !itemStore.statusOf(a)?.locked)

    if (!allowPrefix && affix.isPrefix) {
      removablePool = removablePool.filter((a) => a.isPrefix)
    } else if (!allowSuffix && !affix.isPrefix) {
      removablePool = removablePool.filter((a) => !a.isPrefix)
    }

    if (itemStore.item.omen.sinistralCrystallisation) {
      removablePool = removablePool.filter((a) => a.isPrefix)
    }

    if (itemStore.item.omen.dextralCrystallisation) {
      removablePool = removablePool.filter((a) => !a.isPrefix)
    }

    const pickedRemoveAffix = randomByWeightAscending(removablePool, (a) => a.dropChance)
    if (!pickedRemoveAffix) return

    const ok = itemStore.removeAffix(pickedRemoveAffix)
    if (!ok) return

    if (affix.currency === '深渊精华') {
      const ok = itemStore.addAffix(affix, {
        desecrated: true,
        crafted: false,
        locked: false,
      })
      if (!ok) return
      itemStore.item.unrevealed.min = 0
      itemStore.item.unrevealed.max = 100
      itemStore.item.unrevealed.otherWorldly = false
    } else {
      itemStore.addAffix(affix, {
        desecrated: false,
        crafted: true,
        locked: false,
      })
    }
  } else {
    const ok = itemStore.addAffix(affix, { desecrated: false, crafted: true, locked: false })
    if (ok) itemStore.item.rarity = 'rare'
  }
}
</script>

<style scoped></style>
