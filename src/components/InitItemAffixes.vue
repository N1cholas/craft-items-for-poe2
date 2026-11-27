<template>
  <section>
    <t-typography-title level="h5">插槽绑定</t-typography-title>
    <div class="socket-wrapper">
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
      <div class="socket-item">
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
    <t-tabs v-model="curTap">
      <t-tab-panel
        class="collapse-wrapper"
        v-for="pool in poolsMap"
        :key="pool.value"
        :value="pool.value"
        :label="pool.label"
        :destroy-on-hide="false"
      >
        <template #panel>
          <AffixesPool :type="pool.value" />
        </template>
      </t-tab-panel>
      <t-tab-panel
        class="collapse-wrapper"
        v-for="pool in filteredPools"
        :key="pool.value"
        :value="pool.value"
        :label="pool.label"
        :destroy-on-hide="false"
        :disabled="!itemStore.item.socket[pool.value as keyof typeof itemStore.item.socket]"
      >
        <template #panel>
          <AffixesPool
            :disabled="!itemStore.item.socket[pool.value as keyof typeof itemStore.item.socket]"
            :type="pool.value"
          />
        </template>
      </t-tab-panel>
    </t-tabs>
  </section>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import AffixesPool from '@/components/AffixesPool.vue'
import { useItemStore } from '@/stores/item.ts'
import type { DataFile } from '@/types'
import EqualLayout from '@/components/EqualLayout.vue'

const itemStore = useItemStore()

const curTap = ref('normal')

const poolsMap: { value: keyof DataFile; label: string }[] = [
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
]

const additionalPoolsMap: { value: keyof DataFile; label: string }[] = [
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
]

const filteredPools = computed(() => {
  return additionalPoolsMap.filter((p) => itemStore.itemAffixesPools[p.value].length)
})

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
