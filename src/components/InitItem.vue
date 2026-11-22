<template>
  <EqualLayout>
    <template #left>
      <EqualLayout>
        <template #left>
          <t-typography-title level="h5">
            物品类型：{{ itemTypeLabelMap[itemStore.item.type] }}
          </t-typography-title>
          <t-select v-model="itemStore.item.type" :disabled="disabled">
            <t-option
              v-for="option in itemStore.itemTypeOptions"
              :key="option.value"
              :value="option.value"
              :label="option.label"
            />
          </t-select>
        </template>
        <template #right>
          <t-typography-title level="h5">
            物品品级：{{ itemRarityLabelMap[itemStore.item.rarity] }}
          </t-typography-title>
          <t-radio-group
            :disabled="disabled"
            variant="primary-filled"
            v-model="itemStore.item.rarity"
          >
            <t-radio-button
              v-for="option in itemStore.itemRarityOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </t-radio-button>
          </t-radio-group>
        </template>
      </EqualLayout>
      <t-typography-title level="h5"> 物品等级：{{ itemStore.item.level }} </t-typography-title>
      <t-slider
        :disabled="disabled"
        v-model="itemStore.item.level"
        :show-tooltip="true"
        :marks="[0, 20, 40, 60, 80, 100]"
      />
      <t-typography-title level="h5" :style="{ marginTop: '40px' }">
        词缀上限：前缀{{ itemStore.item.maxPrefix }} 后缀{{ itemStore.item.maxSuffix }} 工艺
        {{ itemStore.item.maxCrafted }}
      </t-typography-title>
      <t-space whitespace-nowrap="nowrap">
        <t-input-adornment prepend="前缀上限：">
          <t-input-number
            :disabled="disabled"
            v-model="itemStore.item.maxPrefix"
            :min="0"
            :max="10"
            align="center"
            theme="column"
          />
        </t-input-adornment>
        <t-input-adornment prepend="后缀上限：">
          <t-input-number
            :disabled="disabled"
            v-model="itemStore.item.maxSuffix"
            :min="0"
            :max="10"
            align="center"
            theme="column"
          />
        </t-input-adornment>
        <t-input-adornment prepend="工艺上限：">
          <t-input-number
            :disabled="disabled"
            v-model="itemStore.item.maxCrafted"
            :min="1"
            :max="2"
            align="center"
            theme="column"
          />
        </t-input-adornment>
      </t-space>
      <t-typography-title level="h5">物品词缀</t-typography-title>
      <AffixList :affixes="initAffixes" />
    </template>
    <template #right>
      <t-typography-title level="h5">选择初始化词缀</t-typography-title>
      <InitItemAffixes />
    </template>
  </EqualLayout>
</template>

<script setup lang="ts">
import { itemRarityLabelMap, itemTypeLabelMap, useItemStore } from '@/stores/item.ts'
import EqualLayout from '@/components/EqualLayout.vue'
import AffixList from '@/components/AffixList.vue'
import InitItemAffixes from '@/components/InitItemAffixes.vue'
import { computed } from 'vue'

const itemStore = useItemStore()

const disabled = computed(() => itemStore.item.step !== 0)

const initAffixes = computed(() => {
  return itemStore.itemAffixes.sort((a) => (a.isPrefix ? -1 : 1))
})

const minLevel = computed(() => {
  let max = 0
  for (const status of itemStore.item.affixesMap.values()) {
    if (status.level > max) max = status.level
  }
  return max
})
</script>

<style scoped></style>
