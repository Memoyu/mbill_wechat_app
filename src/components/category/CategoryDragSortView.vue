<script setup lang="ts">
import type { ICategory } from '@/api/types/category'
import { useCategoryStore } from '@/store'
import { BillTypeEnum } from '@/typings'

defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = defineProps<{
  type: BillTypeEnum
  scrollHeight: number
}>()
const emit = defineEmits(['actions', 'sort-change', 'child-sort-change', 'child-tap'])
defineExpose({
  init,
})

const categoryStore = useCategoryStore()
const isInit = ref(false)

// isInit 用于在init后才赋值数据，不然导致排序组件计算高度有问题
const categories = computed(() => isInit.value ? (props.type === BillTypeEnum.Expend ? categoryStore.expends : categoryStore.incomes) : [])

function init() {
  if (isInit.value)
    return
  isInit.value = true
  // console.log('init', props.type)
}

/**
 * 分类排序触发
 */
function handleSortChange(list: ICategory[]) {
  emit('sort-change', list)
}

/**
 * 分类子项排序触发
 */
function handleChildSortChange(list: ICategory[], parent: any) {
  // console.log('handleChildSortChange', list, parent as ICategory)
  parent = parent as ICategory
  emit('child-sort-change', list, parent)
}

/**
 * 分类操作面板展示
 */
function handleCategoryActions(item: any) {
  emit('actions', item as ICategory)
}

/**
 * 分类子项点击
 */
function handleChildItemTap(parent: any, data: any) {
  // console.log(data, parent, 'com handleChildItemTap')
  // type: add 时为添加按钮，其余为项
  const { item, type } = data
  parent = parent as ICategory
  const child = item as ICategory

  emit('child-tap', type, parent, child)
}
</script>

<template>
  <drag-sort-list-view expand :gap="8" :list="categories" key-prop="categoryId" :height="scrollHeight" @change="handleSortChange">
    <template #title="{ listItem }">
      <view class="mx-3 mb-block-bg p-3" :class="[listItem.expand ? 'rounded-t-lg' : 'rounded-lg']">
        <view class="flex items-center justify-center">
          <view class="mr-3">
            <wd-icon v-if="listItem.expand" name="caret-down" />
            <wd-icon v-else name="caret-right" />
          </view>
          <bill-icon size="28" :icon="listItem.icon" :text="listItem.name" />
          <view class="ml-1 flex-1 font-bold">
            {{ listItem.name }}
          </view>

          <action-btn @tap.stop="handleCategoryActions(listItem)">
            <wd-icon size="10" name="more" />
          </action-btn>
        </view>
      </view>
    </template>
    <template #content="{ listItem }">
      <view class="mx-3 rounded-b-lg mb-block-bg p-2">
        <drag-sort-grid-view
          :gap="8"
          :column="5"
          :init-height="62"
          :list="listItem.childs"
          key-prop="categoryId"
          @change="list => handleChildSortChange(list, listItem)"
          @tap="data => handleChildItemTap(listItem, data)"
        >
          <template #content="{ gridItem }">
            <view class="flex flex-col p-2 text-center">
              <view class="w-full flex items-center justify-center">
                <bill-icon :icon="gridItem.icon" :text="gridItem.name" />
              </view>
              <view class="mt-1 truncate text-xs">
                {{ gridItem.name }}
              </view>
            </view>
          </template>
        </drag-sort-grid-view>
      </view>
    </template>
  </drag-sort-list-view>
</template>

<style lang="scss" scoped>
</style>
