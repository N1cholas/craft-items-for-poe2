<template>
  <div>
    <t-button :disabled="disabled" @click="handleClick">解密词条</t-button>
    <t-dialog
      showInAttachedElement
      :preventScrollThrough="false"
      header="解密亵渎词条"
      v-model:visible="visible"
      :close-btn="false"
      :closeOnEscKeydown="false"
      :closeOnOverlayClick="false"
    >
      <AffixList :selectedId="picked?.id" cursor :affixes="affixes" :handleClick="handleSelect" />
      <template #footer>
        <t-button :disabled="!picked" @click="handleConfirm">确认</t-button>
        <t-button v-if="itemStore.item.omen.abyssalEchoes" @click="handleReset">重选</t-button>
      </template>
    </t-dialog>
  </div>
</template>

<script setup lang="ts">
import { useItemStore } from '@/stores/item.ts'
import { computed, ref } from 'vue'
import { randomManyByWeight } from '@/utils/randomManyByWeight.ts'
import AffixList from '@/components/AffixList.vue'
import { PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX } from '@/data/placeholder.ts'
import type { Affix, Omen } from '@/types'
import { randomByWeight } from '@/utils/randomByWeight.ts'

const itemStore = useItemStore()

const visible = ref(false)
const picked = ref<Affix | undefined>()
const affixes = ref<Affix[]>([])

const placeholderAffix = computed(() =>
  itemStore.itemAffixes.find(
    (a) =>
      a.id === PLACEHOLDER_PREFIX_AFFIX.id ||
      a.id === PLACEHOLDER_SUFFIX_AFFIX.id ||
      a.id === 'essence-EssenceAbyss--1' ||
      a.id === 'essence-EssenceAbyss--2',
  ),
)

const disabled = computed(() => !placeholderAffix.value)

// 预兆 → desecrated 池 mod_no 标识
const OMEN_MOD_MAP: { omen: keyof Omen; tag: string }[] = [
  { omen: 'theBlackBlooded', tag: 'kurgal' },
  { omen: 'theSovereign', tag: 'ulaman' },
  { omen: 'theLiege', tag: 'amanamu' },
]

// 当前开启的预兆池
const activeOmenPools = computed(() => {
  const placeholder = placeholderAffix.value
  if (!placeholder) return []

  const existIds = new Set(itemStore.itemAffixes.map((a) => a.id))
  const { min, max } = itemStore.item.unrevealed
  const desecrated = itemStore.itemAffixesPools.desecrated ?? []

  return OMEN_MOD_MAP.filter(({ omen }) => itemStore.item.omen[omen]).map(({ tag }) => ({
    tag,
    pool: desecrated.filter(
      (a) =>
        a.mod_no?.includes(tag) &&
        a.level >= min &&
        a.level <= max &&
        !existIds.has(a.id) &&
        a.isPrefix === placeholder.isPrefix,
    ),
  }))
})

// 基础池：normal + additionalAffixes + breach_otherworldly（异界）
const basePool = computed(() => {
  const placeholder = placeholderAffix.value
  if (!placeholder) return []

  const existIds = new Set(itemStore.itemAffixes.map((a) => a.id))
  const { min, max, otherWorldly } = itemStore.item.unrevealed

  const base = (itemStore.itemAffixesPools.normal ?? [])
    .concat(itemStore.itemAffixesPools.desecrated)
    .concat(itemStore.additionalAffixes ?? [])
  const breachPool = otherWorldly ? (itemStore.itemAffixesPools.breach_otherworldly ?? []) : []

  return base
    .filter((a) => a.level >= min && a.level <= max)
    .concat(breachPool)
    .filter((a) => a != null && !existIds.has(a.id) && a.isPrefix === placeholder.isPrefix)
})

const rollAffixes = () => {
  picked.value = undefined

  const pickedIds = new Set<string>()
  const pickedList: Affix[] = []

  // 每个开启的预兆保底抽 1 条
  for (const { pool } of activeOmenPools.value) {
    const got = randomByWeight(
      pool.filter((a) => !pickedIds.has(a.id)),
      (a) => a.dropChance,
    )
    if (got) {
      pickedIds.add(got.id)
      pickedList.push(got)
    }
  }

  const remain = 3 - pickedList.length
  const endPool = basePool.value.filter((a) => !pickedIds.has(a.id))

  affixes.value = [
    ...pickedList,
    ...randomManyByWeight(
      endPool,
      (a) => a.dropChance,
      remain,
      (a) => a.id,
    ),
  ]
}

const handleClick = () => {
  visible.value = true
  rollAffixes()
}

const handleReset = () => {
  itemStore.item.omen.abyssalEchoes = false
  rollAffixes()
}

const handleSelect = (affix: Affix) => {
  picked.value = affix
}

const handleConfirm = () => {
  const placeholder = placeholderAffix.value
  if (!picked.value || !placeholder) return

  const removed = itemStore.removeAffix(placeholder)
  if (!removed) return

  const added = itemStore.addAffix(picked.value, {
    desecrated: true,
    locked: false,
    crafted: false,
  })

  // 加失败回滚占位符，避免词缀数 -1
  if (!added) {
    itemStore.addAffix(placeholder, {
      desecrated: true,
      locked: false,
      crafted: false,
    })
    return
  }

  visible.value = false
}
</script>
