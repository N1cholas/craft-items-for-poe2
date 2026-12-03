<template>
  <section class="collapse-wrapper">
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
            <ThreeBones name="啃噬颚骨/肋骨/锁骨" :affixMinLevel="0" :affixMaxLevel="64" />
            <ThreeBones name="遗存颚骨/肋骨/锁骨" :affixMinLevel="0" :affixMaxLevel="100" />
            <ThreeBones name="远古颚骨/肋骨/锁骨" :affixMinLevel="40" :affixMaxLevel="100" />
          </div>
          <div v-if="isRingAmuletsBelt(itemStore.item.type)" class="currency-item">
            <ThreeBones name="变形锁骨" otherWorldly :affixMinLevel="0" :affixMaxLevel="100" />
          </div>
          <div class="currency-item">
            <AnnulmentOrb name="剥离石" />
            <FracturingOrb name="破溃宝珠" />
            <UnrevealedModal />
          </div>
        </section>
      </t-collapse-panel>
      <t-collapse-panel header="预兆">
        <div class="omen-wrapper">
          <div class="omen-left">
            <div>深渊相关</div>
            <OmenOf value="sinistralNecromancy" />
            <OmenOf value="dextralNecromancy" />
            <OmenOf value="abyssalEchoes" />
            <OmenOf value="light" />
            <OmenOf value="theSovereign" />
            <OmenOf value="theLiege" />
            <OmenOf value="theBlackBlooded" />
          </div>
          <div class="omen-right">
            <div class="currency-item">
              <div>富豪石相关</div>
              <OmenOf value="sinistralCoronation" />
              <OmenOf value="dextralCoronation" />
              <OmenOf value="homogenisingCoronation" />
            </div>
            <div class="currency-item">
              <div>崇高石相关</div>
              <OmenOf value="sinistralExaltation" />
              <OmenOf value="dextralExaltation" />
              <OmenOf value="greaterExaltation" />
              <OmenOf value="catalysingExaltation" />
            </div>
            <div class="currency-item">
              <div>混沌石相关</div>
              <OmenOf value="sinistralErasure" />
              <OmenOf value="dextralErasure" />
              <OmenOf value="whittling" />
            </div>

            <div class="currency-item">
              <div>剥离石相关</div>
              <OmenOf value="sinistralAnnulment" />
              <OmenOf value="dextralAnnulment" />
              <OmenOf value="greaterAnnulment" />
            </div>
            <div class="currency-item">
              <div>精华相关</div>
              <OmenOf value="sinistralCrystallisation" />
              <OmenOf value="dextralCrystallisation" />
            </div>
          </div>
        </div>
      </t-collapse-panel>
      <t-collapse-panel header="精华">
        <div class="currency-wrapper">
          <EssenceOf
            v-for="essence in itemStore.itemAffixesPools.essence"
            :key="essence.id"
            :name="essence.currency"
            :affix="essence"
            :removes="essence.removes"
          />
        </div>
      </t-collapse-panel>
      <t-collapse-panel header="合金">
        <div class="currency-wrapper">
          <AlloyOf
            v-for="alloy in itemStore.itemAffixesPools.alloy"
            :key="alloy.id"
            :name="alloy.currency"
            :affix="alloy"
          />
        </div>
      </t-collapse-panel>
      <t-collapse-panel header="催化剂">
        <div class="currency-wrapper">
          <CatalystOf
            v-for="catalyst in CATALYST_MAP"
            :key="catalyst.value"
            :value="catalyst.value"
          />
        </div>
      </t-collapse-panel>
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
import ThreeBones from '@/components/currency/ThreeBones.vue'
import UnrevealedModal from '@/components/currency/UnrevealedModal.vue'
import { useItemStore } from '@/stores/item.ts'
import { CATALYST_MAP, isRingAmuletsBelt } from '@/types'
import OmenOf from '@/components/currency/OmenOf.vue'
import EssenceOf from '@/components/currency/EssenceOf.vue'
import AlloyOf from '@/components/currency/AlloyOf.vue'
import CatalystOf from '@/components/currency/CatalystOf.vue'

const expand = ref([0, 1, 2, 3, 4])

const itemStore = useItemStore()
</script>

<style scoped>
.collapse-wrapper {
  height: calc(100vh - 350px);
  min-height: 500px;
  overflow: scroll;
}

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

.omen-wrapper {
  display: flex;
  gap: 10px;
}

.omen-left {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
}

.omen-right {
  display: flex;
  flex: 3;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
