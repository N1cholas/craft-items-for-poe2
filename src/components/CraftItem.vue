<template>
  <section>
    <t-collapse v-model="expand">
      <t-collapse-panel header="通货">
        <section class="currency-wrapper">
          <div class="currency-item">
            <TransmutationOrb name="蜕变石" :affixMinLevel="0" />
            <TransmutationOrb name="高级蜕变石" :affixMinLevel="44" />
            <TransmutationOrb name="完美蜕变石" :affixMinLevel="70" />
          </div>
          <div class="currency-item">
            <AugmentationOrb name="增幅石" :affixMinLevel="0" />
            <AugmentationOrb name="高级增幅石" :affixMinLevel="44" />
            <AugmentationOrb name="完美增幅石" :affixMinLevel="70" />
          </div>
          <div class="currency-item">
            <RegalOrb name="富豪石" :affixMinLevel="0" />
            <RegalOrb name="高级富豪石" :affixMinLevel="35" />
            <RegalOrb name="完美富豪石" :affixMinLevel="50" />
          </div>
          <div class="currency-item">
            <ExaltedOrb name="崇高石" :affixMinLevel="0" />
            <ExaltedOrb name="高级崇高石" :affixMinLevel="35" />
            <ExaltedOrb name="完美崇高石" :affixMinLevel="50" />
          </div>
          <div class="currency-item">
            <ChaosOrb name="混沌石" :affixMinLevel="0" />
            <ChaosOrb name="高级混沌石" :affixMinLevel="35" />
            <ChaosOrb name="完美混沌石" :affixMinLevel="50" />
          </div>
          <div class="currency-item">
            <JawboneOrb name="啃噬颚骨" :affixMinLevel="0" :affixMaxLevel="64" />
            <JawboneOrb name="遗存颚骨" :affixMinLevel="0" :affixMaxLevel="100" />
            <JawboneOrb name="远古颚骨" :affixMinLevel="40" :affixMaxLevel="100" />
          </div>
          <div class="currency-item">
            <AnnulmentOrb name="剥离石" />
            <FracturingOrb name="破溃宝珠" />
            <UnrevealedModal />
          </div>
        </section>
      </t-collapse-panel>
      <t-collapse-panel header="预兆"> </t-collapse-panel>
      <t-collapse-panel header="精华"> </t-collapse-panel>
      <t-collapse-panel header="合金"> </t-collapse-panel>
    </t-collapse>
  </section>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import TransmutationOrb from '@/components/currency/TransmutationOrb.vue'
import AugmentationOrb from '@/components/currency/AugmentationOrb.vue'
import AnnulmentOrb from '@/components/currency/AnnulmentOrb.vue'
import RegalOrb from '@/components/currency/RegalOrb.vue'
import ExaltedOrb from '@/components/currency/ExaltedOrb.vue'
import ChaosOrb from '@/components/currency/ChaosOrb.vue'
import FracturingOrb from '@/components/currency/FracturingOrb.vue'
import JawboneOrb from '@/components/currency/JawboneOrb.vue'
import UnrevealedModal from '@/components/currency/UnrevealedModal.vue'

const expand = ref([0, 1, 2, 3])
</script>

<style scoped>
.currency-wrapper {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.currency-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
