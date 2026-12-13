<script lang="ts" setup>
import { amountFormat } from '@/utils'

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '账本详情',
  },
})

const editShow = ref(false)
const ledgerId = ref<string>()
const total = ref(0)
const expend = ref(0)
const income = ref(0)

onLoad((options: any) => {
  // console.log('账本id', options.id)
  ledgerId.value = options.id
})
</script>

<template>
  <page-meta :page-style="`overflow:${editShow ? 'hidden' : 'visible'};`" />
  <draw-background2 />
  <nav-bar id="TOP_NAVBAR" title="账本详情">
    <template #suffix>
      <view class="mt-3 w-full">
        <view class="flex justify-between text-sm">
          <view class="flex gap-1">
            <text>账单数</text>
            <text class="font-semibold">
              {{ total }}
            </text>
          </view>

          <view class="flex items-center gap-3">
            <view class="flex gap-1">
              <text>支</text>
              <text class="text-expend-color font-semibold">
                {{ amountFormat(expend) }}
              </text>
            </view>

            <view class="flex gap-1">
              <text>收</text>
              <text class="text-income-color font-semibold">
                {{ amountFormat(income) }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </template>
  </nav-bar>
  <view class="">
    <view>
      账本详情
    </view>
  </view>
</template>
