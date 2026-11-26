<template>
  <EqualLayout>
    <template #left>
      <EqualLayout>
        <template #left>
          <t-typography-title level="h5">
            物品类型：{{ ITEM_TYPE_MAP[itemStore.item.type] }}
          </t-typography-title>
          <t-select v-if="step === 0" v-model="itemStore.item.type" :disabled="disabled">
            <t-option
              v-for="option in itemStore.ITEM_TYPE_OPTIONS"
              :key="option.value"
              :value="option.value"
              :label="option.label"
            />
          </t-select>
        </template>
        <template #right>
          <t-typography-title level="h5">
            物品品级：{{ ITEM_RARITY_MAP[itemStore.item.rarity] }}
          </t-typography-title>
          <t-radio-group
            v-if="step === 0"
            :disabled="disabled"
            variant="primary-filled"
            v-model="itemStore.item.rarity"
          >
            <t-radio-button
              v-for="option in itemStore.ITEM_RARITY_OPTIONS"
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
        v-if="step === 0"
        :disabled="disabled"
        v-model="itemStore.item.level"
        :show-tooltip="true"
        :min="minLevel"
        :max="82"
      />
      <t-typography-title level="h5">
        词缀上限：前缀{{ itemStore.item.maxPrefix }} 后缀{{ itemStore.item.maxSuffix }} 工艺
        {{ itemStore.item.maxCrafted }}
      </t-typography-title>
      <t-space whitespace-nowrap="nowrap" v-if="step === 0">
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
      <t-typography-title level="h5">
        词缀信息:
        <span>
          前缀
          {{ itemStore.itemAffixStatusCounts.prefix.length }}/{{ itemStore.item.maxPrefix }}
        </span>
        <span>
          后缀 {{ itemStore.itemAffixStatusCounts.suffix.length }}/{{ itemStore.item.maxSuffix }}
        </span>
        <span>
          亵渎词条
          {{ itemStore.itemAffixStatusCounts.desecrated.length }}/{{ itemStore.item.maxDesecrated }}
        </span>
        <span>
          工艺词条
          {{ itemStore.itemAffixStatusCounts.crafted.length }}/{{ itemStore.item.maxCrafted }}
        </span>
      </t-typography-title>
      <AffixList :affixes="initAffixes" :action="step === 0" />
    </template>
    <template #right>
      <InitItemAffixes v-if="step === 0" />
      <CraftItem v-if="step === 1" />
    </template>
  </EqualLayout>
</template>

<script setup lang="ts">
import { ITEM_RARITY_MAP, ITEM_TYPE_MAP, useItemStore } from '@/stores/item.ts'
import EqualLayout from '@/components/EqualLayout.vue'
import AffixList from '@/components/AffixList.vue'
import InitItemAffixes from '@/components/InitItemAffixes.vue'
import { computed } from 'vue'
import CraftItem from '@/components/CraftItem.vue'

interface Props {
  step: number
}

const { step } = defineProps<Props>()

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
