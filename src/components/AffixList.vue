<template>
  <t-list :class="{ cursor }" split>
    <t-list-item
      class="list-item-hover"
      v-for="affix in affixes"
      :key="`${affix.id}-${affix.level}`"
      @click="() => handleClick(affix)"
    >
      <t-tag class="prefix" shape="round" theme="primary" variant="outline">
        {{ `T${getTier(affix)}` }}
        {{ affix.isPrefix ? '前缀' : '后缀' }}
      </t-tag>
      {{ affix.name }}
      <template #action v-if="action">
        <div class="action-wrapper">
          <t-button
            @click.stop="() => toggleStatus(affix, 'locked')"
            size="small"
            :theme="itemStore.item.affixesMap.get(affix.id)?.locked ? 'primary' : 'default'"
            :variant="itemStore.item.affixesMap.get(affix.id)?.locked ? 'base' : 'outline'"
            :disabled="itemStore.item.affixesMap.get(affix.id)?.desecrated"
          >
            锁定
          </t-button>
          <t-button
            @click.stop="() => toggleStatus(affix, 'desecrated')"
            size="small"
            :theme="itemStore.item.affixesMap.get(affix.id)?.desecrated ? 'primary' : 'default'"
            :variant="itemStore.item.affixesMap.get(affix.id)?.desecrated ? 'base' : 'outline'"
            :disabled="itemStore.item.affixesMap.get(affix.id)?.locked"
          >
            亵渎
          </t-button>
          <t-button
            @click.stop="() => itemStore.removeAffix(affix)"
            size="small"
            theme="danger"
            variant="outline"
            :disabled="itemStore.item.affixesMap.get(affix.id)?.locked"
          >
            删除
          </t-button>
        </div>
      </template>
      <div></div>
    </t-list-item>
  </t-list>
</template>

<script setup lang="ts">
import type { Affix } from '@/data'
import { useItemStore } from '@/stores/item.ts'

interface Props {
  affixes: Affix[]
  handleClick?: (affix: Affix) => void
  cursor?: boolean
  action?: boolean
}

const { affixes, handleClick = () => void 0, cursor, action } = defineProps<Props>()
const itemStore = useItemStore()

const getTier = (affix: Affix): number =>
  itemStore.affixTierMap.get(`${affix.id}-${affix.level}`) ?? 0

const toggleStatus = (affix: Affix, status: 'locked' | 'desecrated'): void => {
  const current = itemStore.item.affixesMap.get(affix.id)?.[status] ?? false

  if (current) {
    itemStore.updateAffix(affix, { [status]: false })
  } else {
    const unFn = status === 'locked' ? itemStore.unlocked : itemStore.undesecrated
    unFn()
    itemStore.updateAffix(affix, { [status]: true })
  }
}
</script>

<style scoped>
.cursor {
  cursor: pointer;
}

.prefix {
  margin-right: 10px;
}

.list-item-hover:hover {
  background: antiquewhite;
}

.action-wrapper {
  display: flex;
  gap: 10px;
}
</style>
