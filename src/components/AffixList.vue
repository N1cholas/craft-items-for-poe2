<template>
  <t-list :class="{ cursor }" split>
    <t-list-item
      class="list-item-hover"
      v-for="affix in affixes"
      :key="`${affix.id}-${affix.level}`"
      @click="() => handleClick(affix)"
    >
      <t-tag class="prefix" shape="round" theme="primary" variant="outline">
        {{ detail ? detailTextPrefix(affix) : textPrefix(affix) }}
        {{ affix.isPrefix ? '前缀' : '后缀' }}
      </t-tag>
      <span
        :class="{
          locked: itemStore.statusOf(affix)?.locked,
          desecrated: itemStore.statusOf(affix)?.desecrated || selectedId === affix.id,
        }"
      >
        {{ affix.name }}
      </span>
      <template #action v-if="action">
        <div class="action-wrapper">
          <t-button
            v-if="affix.type === 'normal'"
            @click.stop="() => toggleStatus(affix, 'desecrated')"
            size="small"
            :theme="itemStore.statusOf(affix)?.desecrated ? 'primary' : 'default'"
            :variant="itemStore.statusOf(affix)?.desecrated ? 'base' : 'outline'"
            :disabled="itemStore.itemAffixes.some((a) => a.type === 'desecrated')"
          >
            亵渎
          </t-button>
          <t-button
            @click.stop="() => toggleStatus(affix, 'locked')"
            size="small"
            :theme="itemStore.statusOf(affix)?.locked ? 'primary' : 'default'"
            :variant="itemStore.statusOf(affix)?.locked ? 'base' : 'outline'"
            :disabled="itemStore.statusOf(affix)?.desecrated"
          >
            锁定
          </t-button>
          <t-button
            @click.stop="() => itemStore.removeAffix(affix)"
            size="small"
            theme="danger"
            variant="outline"
            :disabled="itemStore.statusOf(affix)?.locked"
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
import { useItemStore } from '@/stores/item.ts'
import type { Affix } from '@/types'

interface Props {
  affixes: Affix[]
  selectedId?: string
  handleClick?: (affix: Affix) => void
  cursor?: boolean
  action?: boolean
  detail?: boolean
}

const {
  affixes,
  handleClick = () => void 0,
  cursor,
  action,
  detail,
  selectedId,
} = defineProps<Props>()
const itemStore = useItemStore()

const getTier = (affix: Affix): number =>
  itemStore.affixTierMap.get(`${affix.id}-${affix.level}`) ?? 0

const toggleStatus = (affix: Affix, status: 'locked' | 'desecrated'): void => {
  const current = itemStore.statusOf(affix)?.[status] ?? false

  if (current) {
    itemStore.updateAffix(affix, { [status]: false })
  } else {
    const unFn = status === 'locked' ? itemStore.unlocked : itemStore.undesecrated
    unFn()
    itemStore.updateAffix(affix, { [status]: true })
  }
}

const textPrefix = (affix: Affix) => {
  if (affix.type === 'desecrated') return '深渊'
  if (affix.type === 'essence') return '精华'
  if (affix.type === 'alloy') return '合金'
  if (
    affix.type === 'destruction' ||
    affix.type === 'marksman' ||
    affix.type === 'decay' ||
    affix.type === 'chronomancy' ||
    affix.type === 'soul' ||
    affix.type === 'berserking'
  )
    return '增幅'
  return 'T' + getTier(affix)
}

const detailTextPrefix = (affix: Affix) =>
  affix.type === 'normal' ? 'T' + getTier(affix) : affix.currency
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

.locked {
  color: #c8a96e;
}

.desecrated {
  color: #2d862d;
}
</style>
