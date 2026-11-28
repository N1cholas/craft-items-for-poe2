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
        <t-button v-if="itemStore.item.unrevealed.reset" @click="handleReset">重选</t-button>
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
import type { Affix } from '@/types'

const itemStore = useItemStore()

const visible = ref(false)
const picked = ref<Affix | undefined>()
const affixes = ref<Affix[]>([])

const placeholderAffix = computed(() =>
  itemStore.itemAffixes.find(
    (a) => a.id === PLACEHOLDER_PREFIX_AFFIX.id || a.id === PLACEHOLDER_SUFFIX_AFFIX.id,
  ),
)

const disabled = computed(() => !placeholderAffix.value)

const pool = computed(() => {
  const existIds = new Set(itemStore.itemAffixes.map((a) => a.id))
  const placeholder = placeholderAffix.value
  if (!placeholder) return []

  return itemStore.itemAffixesPools.normal
    .filter(
      (a) =>
        a.level >= itemStore.item.unrevealed.min &&
        a.level <= itemStore.item.unrevealed.max &&
        a.isPrefix === placeholder.isPrefix,
    )
    .concat(itemStore.additionalAffixes)
    .concat(
      itemStore.item.unrevealed.otherWorldly ? itemStore.itemAffixesPools.breach_otherworldly : [],
    )
    .filter((a) => !existIds.has(a.id))
})

const handleClick = () => {
  visible.value = true
  picked.value = undefined
  affixes.value = randomManyByWeight(
    pool.value,
    (a) => a.dropChance,
    3,
    (a) => a.id,
  )
}

const handleReset = () => {
  picked.value = undefined
  affixes.value = randomManyByWeight(
    pool.value,
    (a) => a.dropChance,
    3,
    (a) => a.id,
  )
}

const handleSelect = (affix: Affix) => {
  console.log(itemStore.itemAffixesPools.breach_otherworldly)
  picked.value = affix
}

const handleConfirm = () => {
  if (!picked.value || !placeholderAffix.value) return

  const removed = itemStore.removeAffix(placeholderAffix.value)
  if (!removed) return

  const added = itemStore.addAffix(picked.value, {
    desecrated: true,
    locked: false,
    crafted: false,
  })

  if (added) {
    visible.value = false
  }
}
</script>
