<template>
  <t-switch
    v-model="itemStore.item.omen[value]"
    :label="[OMEN_MAP[value], OMEN_MAP[value]]"
    size="large"
  />
</template>

<script setup lang="ts">
import { type Omen, OMEN_MAP } from '@/types'
import { useItemStore } from '@/stores/item.ts'

interface Props {
  value: keyof Omen
}

const { value } = defineProps<Props>()

const itemStore = useItemStore()
</script>

<style scoped></style>
