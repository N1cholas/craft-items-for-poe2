<template>
  <t-button :disabled="disabled" @click="handleClick">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { useItemStore } from '@/stores/item.ts'
import { computed } from 'vue'
import { randomByWeightAscending } from '@/utils/randomByWeightAscending.ts'
import { randomByWeight } from '@/utils/randomByWeight.ts'

interface Props {
  name: string
  affixMinLevel: number
}

const { name, affixMinLevel } = defineProps<Props>()

const itemStore = useItemStore()

const removePoolWithoutLocked = computed(() =>
  itemStore.itemAffixes.filter((a) => !itemStore.statusOf(a)?.locked),
)

const disabled = computed(
  () => !(itemStore.item.rarity === 'rare' && removePoolWithoutLocked.value.length),
)

// 混沌石
const handleClick = () => {
  const pickedRemoveAffix = randomByWeightAscending(
    removePoolWithoutLocked.value,
    (a) => a.dropChance,
  )
  if (!pickedRemoveAffix) return

  const removed = itemStore.removeAffix(pickedRemoveAffix)
  if (!removed) return

  let pool = itemStore.itemAffixesPools.normal
    .filter((a) => a.level >= affixMinLevel)
    .concat(itemStore.additionalAffixes)

  const existIds = new Set(itemStore.itemAffixes.map((a) => a.id))
  existIds.add(pickedRemoveAffix.id)
  pool = pool.filter((a) => !existIds.has(a.id))

  const { allowPrefix, allowSuffix } = itemStore.countsChecked
  pool = pool.filter((a) => (a.isPrefix ? allowPrefix : allowSuffix))

  const picked = randomByWeight(pool, (a) => a.dropChance)
  if (!picked) return

  itemStore.addAffix(picked, {
    desecrated: false,
    crafted: false,
    locked: false,
  })
}
</script>
