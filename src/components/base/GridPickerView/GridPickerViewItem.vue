<script setup lang="ts">
defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = defineProps<{
  item: any
  isSelected: boolean
  height: number
  cssIcon?: boolean
}>()

// const isSelected = computed(() => props.selected === props.item.id)
const hasChild = computed(() => props.item.childs && props.item.childs.length > 0)
</script>

<template>
  <view class="rounded-lg">
    <checked-mask :value="isSelected" position="lt" :show-bg="true">
      <view class="h-full flex flex-col justify-center gap-1 px-1" :style="{ height: `${height}px` }">
        <view class="flex justify-center" :class="[hasChild ? 'grid-select-item-has-more' : '']">
          <bill-icon :icon="item.icon" :text="item.name" :css-icon="cssIcon" />
        </view>
        <view class="z-1 truncate text-center text-xs">
          {{ item.name }}
        </view>
      </view>
    </checked-mask>
  </view>
</template>

<style lang="scss" scoped>
.grid-select-item-has-more {
  position: relative;
  &:before {
    content: '';
    position: absolute;
    right: 7px;
    bottom: 0;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    z-index: 2;
    border: 2px solid white;
    @apply: dark:bg-[var(--wot-primary-9)] bg-[var(--wot-primary-5)];
  }
}
</style>
