<template>
  <t-button @click="handleClick">{{ CATALYST_MAP[value].label }}</t-button>
</template>

<script setup lang="ts">
import { type Catalyst, CATALYST_MAP } from '@/types'
import { useItemStore } from '@/stores/item.ts'

interface Props {
  value: Catalyst
}

// 20% = 5倍权重
// 40% = 7.5倍权重
const { value } = defineProps<Props>()

const itemStore = useItemStore()

const handleClick = () => {
  itemStore.item.catalyst = value
}
</script>

<style scoped></style>
