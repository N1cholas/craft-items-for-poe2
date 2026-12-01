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

const removablePool = computed(() =>
  itemStore.itemAffixes.filter((a) => !itemStore.statusOf(a)?.locked),
)

const disabled = computed(
  () =>
    !(
      (itemStore.item.rarity === 'magic' || itemStore.item.rarity === 'rare') &&
      removablePool.value.length
    ),
)

// 剥离石：移除物品上未锁的词条，越稀有的词条越容易被剔除
const handleClick = () => {
  if (itemStore.item.omen.light) {
    const picked = itemStore.itemAffixes.find((a) =>
      itemStore.itemAffixStatusCounts.desecrated.includes(a.id),
    )

    if (picked) itemStore.removeAffix(picked)

    return
  }

  for (let i = 0; i < (itemStore.item.omen.greaterAnnulment ? 2 : 1); i++) {
    let pool = removablePool.value

    if (itemStore.item.omen.sinistralAnnulment) {
      pool = pool.filter((a) => a.isPrefix)
    }

    if (itemStore.item.omen.dextralAnnulment) {
      pool = pool.filter((a) => !a.isPrefix)
    }

    const picked = randomByWeightAscending(pool, (a) => a.dropChance)

    if (!picked) return

    itemStore.removeAffix(picked)
  }
}
</script>
