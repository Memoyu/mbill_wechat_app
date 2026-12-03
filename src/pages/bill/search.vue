<script lang="ts" setup>
import type { IBillDateGroupItem } from '@/api/types/bill'
import { groupSearchBill } from '@/api/bill'
import { useFilterBillStore } from '@/store'
import { amountFormat, mergeSourceGroup } from '@/utils'

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '账单搜索',
  },
})

const loading = useGlobalLoading()
const filterBillStore = useFilterBillStore()

const showFilter = ref(false)
const search = ref('')
const filter = computed(() => filterBillStore.filter)
const groups = ref<IBillDateGroupItem[]>([])
const paging = ref()
const total = ref(0)
const expend = ref(0)
const income = ref(0)

function handleFilterConfirm() {
  // console.log('handleFilterConfirm', filter)
  handleSearch()
}

function handleSearch() {
  // console.log('handleSearch')
  paging.value.reload()
}

function handleQuery(page: number, size: number) {
  // console.log('handleQuery', page, size)
  const showLoading = page === 1
  if (showLoading) {
    loading.loading('数据加载...')
  }

  groupSearchBill({
    keyword: search.value,
    beginDate: filter.value.beginDate,
    endDate: filter.value.endDate,
    type: filter.value.type,
    ledgerIds: filter.value.ledgers,
    categoryIds: filter.value.categories,
    accountIds: filter.value.accounts,
    tagIds: filter.value.tags,
    size,
    page,
  }).then((res) => {
    total.value = res.total
    expend.value = res.expend
    income.value = res.income
    const items = mergeSourceGroup(groups.value, res.items)
    paging.value.completeByNoMore(items, page * size >= res.total)
  }).catch((res) => {
    paging.value.complete(false)
  }).finally(() => {
    if (showLoading) {
      loading.close()
    }
  })
}
</script>

<template>
  <page-meta :page-style="`overflow:${showFilter ? 'hidden' : 'visible'};`" />
  <draw-background2 />
  <z-paging ref="paging" v-model="groups" :auto="false" :default-page-size="15" @query="handleQuery">
    <template #top>
      <!-- 导航栏 -->
      <nav-bar id="TOP_NAVBAR" title="账单搜索">
        <template #suffix-action>
          <view class="mt-3 w-full">
            <wd-search
              v-model="search"
              custom-class="!p-0 !bg-transparent"
              variant="light"
              placeholder="账单关键字"
              @search="handleSearch"
            >
              <template #suffix>
                <view class="flex gap-3">
                  <text class="i-lucide-filter text-base" @tap="showFilter = true" />
                  <wd-text type="primary" text="搜索" @tap="handleSearch" />
                </view>
              </template>
            </wd-search>

            <view class="mt-3 flex justify-between text-sm">
              <view class="flex gap-1">
                <text>总条数</text>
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
    </template>

    <view>
      <bill-list-view :groups="groups" fixed-date-format />
    </view>
  </z-paging>

  <!-- 筛选弹窗 -->
  <bill-filter-popup v-model="showFilter" @confirm="handleFilterConfirm" />
</template>

<style lang="scss" scoped>
//
</style>
