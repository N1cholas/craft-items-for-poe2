<template>
  <t-button :disabled="disabled" @click="handleClick">{{ name }}</t-button>
</template>

<script setup lang="ts">
import { useItemStore } from '@/stores/item.ts'

interface Props {
  name: string
  affixMaxLevel: number
}

const { name, affixMaxLevel } = defineProps<Props>()

const itemStore = useItemStore()

const disabled = !(
  itemStore.countsChecked.allowDesecrated ||
  itemStore.countsChecked.allowPrefix ||
  itemStore.countsChecked.allowSuffix
)

const handleClick = () => {}
</script>
