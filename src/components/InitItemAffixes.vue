<template>
  <t-tabs v-model="curTap">
    <t-tab-panel class="collapse-wrapper" :value="0" label="装备词条" :destroy-on-hide="false">
      <template #panel>
        <t-collapse expand-mutex @change="handlePanelChange">
          <t-collapse-panel
            v-for="affixFamily in affixFamilies"
            :value="affixFamily.id"
            :key="affixFamily.id"
            :header="cleanTitle(affixFamily.name)"
          >
            <template #headerRightContent v-if="itemStore.item.affixesMap.has(affixFamily.id)">
              <t-space size="small">
                <t-button
                  :theme="
                    itemStore.item.affixesMap.get(affixFamily.id)?.locked ? 'primary' : 'default'
                  "
                  variant="outline"
                  @click="() => handleLock(affixFamily)"
                  size="small"
                  :disabled="itemStore.item.affixesMap.get(affixFamily.id)?.desecrated"
                >
                  <t-icon
                    v-if="itemStore.item.affixesMap.get(affixFamily.id)?.locked"
                    name="lock-on"
                  />
                  <t-icon v-else name="lock-off" />
                </t-button>
                <t-button
                  :theme="
                    itemStore.item.affixesMap.get(affixFamily.id)?.desecrated
                      ? 'primary'
                      : 'default'
                  "
                  variant="outline"
                  @click="() => handleDesecrate(affixFamily)"
                  size="small"
                  :disabled="itemStore.item.affixesMap.get(affixFamily.id)?.locked"
                >
                  亵渎
                </t-button>
                <t-button
                  theme="danger"
                  variant="outline"
                  @click="() => handleRemove(affixFamily)"
                  size="small"
                  :disabled="itemStore.item.affixesMap.get(affixFamily.id)?.locked"
                >
                  删除
                </t-button>
              </t-space>
            </template>
            <AffixList
              :affixes="selectedAffixFamily"
              cursor
              :handleClick="handleSelectAffixWithTier"
            />
          </t-collapse-panel>
        </t-collapse>
      </template>
    </t-tab-panel>
    <t-tab-panel class="collapse-wrapper" :value="1" label="深渊特定词条" :destroy-on-hide="false">
      <template #panel>
        <p style="padding: 25px">选项卡2的内容，使用 t-tab-panel 渲染</p>
      </template>
    </t-tab-panel>
  </t-tabs>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useItemStore } from '@/stores/item.ts'
import { deduplicateByMax } from '@/utils/deduplicateByMax.ts'
import type { CollapseProps } from 'tdesign-vue-next'
import type { Affix } from '@/data'
import AffixList from '@/components/AffixList.vue'

const itemStore = useItemStore()

const curTap = ref(0)

const generateAffixesPool = computed(() => {
  return itemStore.itemAffixesPool.normal
})

const affixFamilies = computed(() => {
  return deduplicateByMax(generateAffixesPool.value, 'id', 'level')
})

const curAffixIDs = ref<string[]>([])
const handlePanelChange: CollapseProps['onChange'] = (val) => {
  curAffixIDs.value = val.map(String)
}
const selectedAffixFamily = computed(() => {
  return generateAffixesPool.value.filter((affix) => curAffixIDs.value[0] === affix.id)
})

// 这里包含添加词条和更新词条，更新的时候保留其余状态
const handleSelectAffixWithTier = (affix: Affix) => {
  const target = itemStore.item.affixesMap.get(affix.id)
  itemStore.addAffix(affix, {
    level: affix.level,
    locked: target?.locked,
    desecrated: target?.desecrated,
  })
}

const handleRemove = (affix: Affix) => {
  itemStore.removeAffix(affix)
}

const handleLock = (affix: Affix) => {
  itemStore.toggleAffixStatus(affix, 'locked')
}

const handleDesecrate = (affix: Affix) => {
  itemStore.toggleAffixStatus(affix, 'desecrated')
}

const cleanTitle = (str: string): string => {
  return str
    .replace(/[()0-9.%+—–-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
</script>
<style scoped>
.collapse-wrapper {
  height: calc(100vh - 350px);
  overflow: scroll;
}
</style>
