<template>
  <t-tabs v-model="curTap">
    <t-tab-panel class="collapse-wrapper" :value="0" label="装备词条" :destroy-on-hide="false">
      <template #panel>
        <AffixesPool type="normal" />
      </template>
    </t-tab-panel>
    <t-tab-panel class="collapse-wrapper" :value="1" label="深渊词条" :destroy-on-hide="false">
      <template #panel>
        <AffixesPool type="desecrated" />
      </template>
    </t-tab-panel>
    <t-tab-panel class="collapse-wrapper" :value="2" label="精华词条" :destroy-on-hide="false">
      <template #panel>
        <AffixesPool type="essence" />
      </template>
    </t-tab-panel>
    <t-tab-panel class="collapse-wrapper" :value="3" label="合金词条" :destroy-on-hide="false">
      <template #panel>
        <AffixesPool type="alloy" />
      </template>
    </t-tab-panel>
    <t-tab-panel class="collapse-wrapper" :value="4" label="毁灭词条" :destroy-on-hide="false">
      <template #panel>
        <AffixesPool type="destruction" />
      </template>
    </t-tab-panel>
  </t-tabs>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import AffixesPool from '@/components/AffixesPool.vue'

const curTap = ref(0)
</script>
<style scoped>
.collapse-wrapper {
  height: calc(100vh - 350px);
  min-height: 500px;
  overflow: scroll;
}
</style>
