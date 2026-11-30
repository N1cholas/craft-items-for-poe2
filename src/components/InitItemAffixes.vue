<template>
  <section>
    <t-typography-title v-if="!isJewels(itemStore.item.type)" level="h5">
      插槽绑定
    </t-typography-title>
    <div v-if="!isJewels(itemStore.item.type)" class="socket-wrapper">
      <EqualLayout>
        <template #right>
          <div class="socket-item">
            后缀+1
            <t-switch
              @change="handleIncreaseSuffix"
              v-model="itemStore.item.socket.increaseSuffix"
              size="large"
              :label="['瑟尔的凯旋', '瑟尔的凯旋']"
            />
          </div>
        </template>
        <template #left>
          <div class="socket-item">
            额外工艺+1
            <t-switch
              @change="handleIncreaseCrated"
              v-model="itemStore.item.socket.increaseCrafted"
              size="large"
              :label="['阿斯特丽德的创造', '阿斯特丽德的创造']"
            />
          </div>
        </template>
      </EqualLayout>
      <div class="socket-item" v-if="showSocket">
        增幅词条
        <t-switch
          v-if="itemStore.itemAffixesPools.destruction.length"
          v-model="itemStore.item.socket.destruction"
          size="large"
          :label="['斯鲁德的神力', '斯鲁德的神力']"
        />
        <t-switch
          v-if="itemStore.itemAffixesPools.marksman.length"
          v-model="itemStore.item.socket.marksman"
          size="large"
          :label="['克尔的狩猎', '克尔的狩猎']"
        />
        <t-switch
          v-if="itemStore.itemAffixesPools.decay.length"
          v-model="itemStore.item.socket.decay"
          size="large"
          :label="['卡塔拉的阴霾', '卡塔拉的阴霾']"
        />
        <t-switch
          v-if="itemStore.itemAffixesPools.chronomancy.length"
          v-model="itemStore.item.socket.chronomancy"
          size="large"
          :label="['乌崔德的星辰', '乌崔德的星辰']"
        />
        <t-switch
          v-if="itemStore.itemAffixesPools.soul.length"
          v-model="itemStore.item.socket.soul"
          size="large"
          :label="['梅德维德的照料', '梅德维德的照料']"
        />
        <t-switch
          v-if="itemStore.itemAffixesPools.berserking.length"
          v-model="itemStore.item.socket.berserking"
          size="large"
          :label="['沃拉娜的屠戮', '沃拉娜的屠戮']"
        />
      </div>
    </div>
    <t-tabs v-if="loadState === 'loaded'" v-model="curTap">
      <t-tab-panel
        class="collapse-wrapper"
        v-for="pool in filteredPools"
        :key="pool.value"
        :value="pool.value"
        :label="pool.label"
        :destroy-on-hide="false"
      >
        <template #panel>
          <AffixesPool
            :disabled="
              pool.value in itemStore.item.socket
                ? !itemStore.item.socket[pool.value as keyof typeof itemStore.item.socket]
                : false
            "
            :type="pool.value"
          />
        </template>
      </t-tab-panel>
    </t-tabs>
    <div v-else>
      <t-skeleton theme="tab" />
      <t-skeleton theme="tab" />
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import AffixesPool from '@/components/AffixesPool.vue'
import { useItemStore } from '@/stores/item.ts'
import { type AffixType, isJewels } from '@/types'
import EqualLayout from '@/components/EqualLayout.vue'
import { useDataStore } from '@/stores/data.ts'

const dataStore = useDataStore()
const itemStore = useItemStore()

const loadState = computed(() => dataStore.getLoadState(itemStore.item.type))

const curTap = ref('normal')

const showSocket = computed(
  () =>
    itemStore.itemAffixesPools.destruction.length ||
    itemStore.itemAffixesPools.marksman.length ||
    itemStore.itemAffixesPools.decay.length ||
    itemStore.itemAffixesPools.chronomancy.length ||
    itemStore.itemAffixesPools.soul.length ||
    itemStore.itemAffixesPools.berserking.length,
)

const poolsMap: { value: AffixType; label: string }[] = [
  {
    value: 'normal',
    label: '装备词条',
  },
  {
    value: 'desecrated',
    label: '深渊词条',
  },
  {
    value: 'essence',
    label: '精华词条',
  },
  {
    value: 'alloy',
    label: '合金词条',
  },
  {
    value: 'destruction',
    label: '毁灭词条',
  },
  {
    value: 'marksman',
    label: '神射手词条',
  },
  {
    value: 'decay',
    label: '腐蚀词条',
  },
  {
    value: 'chronomancy',
    label: '塑时术师词条',
  },
  {
    value: 'soul',
    label: '灵魂词条',
  },
  {
    value: 'berserking',
    label: '盛怒词条',
  },
  {
    value: 'breach_otherworldly',
    label: '异界词条',
  },
  {
    value: 'breach_minion',
    label: '裂隙召唤词条',
  },
  {
    value: 'breach_caster',
    label: '裂隙施法词条',
  },
  {
    value: 'liquid',
    label: '液化情感',
  },
]

const filteredPools = computed(() =>
  poolsMap.filter((p) => itemStore.itemAffixesPools[p.value]?.length),
)

const handleIncreaseSuffix = (value: boolean) => {
  const maxSuffix = itemStore.item.maxSuffix
  itemStore.item.maxSuffix = value ? maxSuffix + 1 : maxSuffix - 1
}

const handleIncreaseCrated = (value: boolean) => {
  const maxCrafted = itemStore.item.maxCrafted
  itemStore.item.maxCrafted = value ? maxCrafted + 1 : maxCrafted - 1
}
</script>
<style scoped>
.collapse-wrapper {
  height: calc(100vh - 350px);
  min-height: 500px;
  overflow: scroll;
}

.socket-item {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
</style>
