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

// 增幅石：魔法物品（严格 1 前 1 后），词缀数 < 2 时可点
const disabled = computed(
  () => !(itemStore.item.rarity === 'magic' && itemStore.itemAffixes.length < 2),
)

const handleClick = () => {
  // normal 池按 affixMinLevel 过滤，additionalAffixes（插槽词缀）不按等级过滤
  let pool = itemStore.itemAffixesPools.normal
    .filter((a) => a.level >= affixMinLevel)
    .concat(itemStore.additionalAffixes)

  // 魔法物品 1 前 1 后：排除同 id、同前缀/后缀的已有词缀
  const existAffixes = itemStore.itemAffixes
  if (existAffixes.length) {
    pool = pool.filter((a) =>
      existAffixes.every((exist) => a.id !== exist.id && a.isPrefix !== exist.isPrefix),
    )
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
