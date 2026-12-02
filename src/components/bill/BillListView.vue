<script setup lang="ts">
import type { IBillDateGroupItem } from '@/api/types/bill'
import { amountFormat, formatDate, getTypeTextColor, weekDate } from '@/utils'

defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = defineProps<{
  groups: IBillDateGroupItem[]
  showSummary?: boolean
  fixedDateFormat?: boolean
}>()
</script>

<template>
  <view class="p-3 space-y-2">
    <view v-for="g in groups" :key="g.date">
      <view class="flex items-center justify-between">
        <view class="flex">
          <view class="font-bold">
            {{ formatDate(g.date, fixedDateFormat) }}
          </view>
          <view class="ml-2 text-gray">
            {{ weekDate(g.date) }}
          </view>
        </view>
        <view v-if="showSummary" class="flex items-center gap-3 text-sm">
          <view class="flex gap-1">
            <text>支</text>
            <text class="font-semibold" :class="getTypeTextColor(0)">
              {{ amountFormat(g.expend) }}
            </text>
          </view>

          <view class="flex gap-1">
            <text>收</text>
            <text class="font-semibold" :class="getTypeTextColor(1)">
              {{ amountFormat(g.income) }}
            </text>
          </view>
        </view>
      </view>
      <view class="bill-list-view">
        <view v-for="b in g.items" :key="b.billId">
          <bill-item :bill="b" navigate-to />
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.bill-list-view {
  @apply mb-block-bg mt-2 flex flex-col gap-2 rounded-lg py-3 px-2;
}
</style>
