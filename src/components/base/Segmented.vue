<script setup lang="ts">
import { getRect } from '@wot-ui/ui/common/util'

defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<{
  options: string[]
  gap?: number
}>(), {
  gap: 0,
})

const emit = defineEmits(['scrolltolower'])

defineExpose({
  init,
})

const active = defineModel({ default: 0 })
const { proxy } = getCurrentInstance() as any
const lineWidth = 32

const lineLeft = ref(0)
const scrollLeft = ref(0)
const targetScroll = ref(0)
const nodes = ref<UniApp.NodeInfo[]>([])
const segmentWidth = ref(0)

watch(() => active.value, (val) => {
  scrollTo(val)
}, { immediate: true })

function init() {
  initOptionNode()
}

watch(() => props.options, (ops) => {
  if (!ops || ops.length < 1)
    return
  initOptionNode()
}, { immediate: true, deep: true })

function initOptionNode() {
  // console.log('initOptionNode')
  // 使用nextTick 拿到的width=0
  setTimeout(() => {
    Promise.all([
      getRect('.MBILL_SEGMENTED_BOX', false, proxy),
      getRect('.bill-segment-item', true, proxy),
    ]).then(([boxRect, itemRects]) => {
      // console.log(boxRect, itemRects, 'SEGMENTED')
      segmentWidth.value = boxRect.width
      nodes.value = itemRects
      calcLineLeft(active.value)
    })
  }, 0)
}

function handleScroll(event: any) {
  // console.log(e)
  scrollLeft.value = event.detail.scrollLeft
}

function handelOptionTap(idx: number) {
  active.value = idx
  calcLineLeft(idx)
}

function scrollTo(idx: number) {
  if (!nodes.value || nodes.value.length < 1)
    return

  const segmentCenter = segmentWidth.value / 2
  const node = nodes.value[idx]

  // 计算元素中心位置
  let scroll = 0 // 左边 padding
  for (let i = 0; i < idx; i++) {
    scroll += nodes.value[i].width! + props.gap
  }
  // 居中滚动
  scroll = Math.floor((scroll + node.width! / 2) - segmentCenter)
  // 边界限制
  scroll = Math.max(0, scroll)

  // console.log(idx, scroll, segmentCenter, segmentWidth.value, 'scroll')
  targetScroll.value = scroll
}

function calcLineLeft(idx: number) {
  if (!nodes.value || nodes.value.length < 1)
    return

  let offset = 0// 初始化为 px 宽度
  for (let i = 0; i < idx; i++) {
    offset += nodes.value[i].width! + props.gap
  }
  const node = nodes.value[idx]
  lineLeft.value = Math.floor(offset + node.width! / 2 - lineWidth / 2)
}
</script>

<template>
  <view class="MBILL_SEGMENTED_BOX">
    <scroll-view
      scroll-x
      :show-scrollbar="false"
      scroll-with-animation
      :scroll-left="targetScroll"
      @scroll="handleScroll"
      @scrolltolower="emit('scrolltolower')"
    >
      <view class="relative">
        <!-- 选项 -->
        <view class="flex whitespace-nowrap" :style="{ gap: `${gap}px` }">
          <view v-for="(op, index) in options" :key="index + op" class="bill-segment-item z-1" @tap="handelOptionTap(index)">
            <view v-if="$slots.content">
              <slot name="content" :option="{ value: op, index }" />
            </view>
            <view v-else class="px-2 py-1">
              {{ op }}
            </view>
          </view>
        </view>

        <!-- 底部条 -->
        <view
          class="absolute bottom-1 h-2 rounded-full bg-[var(--wot-primary-4)] transition-all duration-300 dark:bg-[var(--wot-primary-8)]"
          :class="[$slots.content ? 'z-5' : '']"
          :style="{ width: `${lineWidth}px`, left: `${lineLeft}px` }"
        />
      </view>
    </scroll-view>
  </view>
</template>

<style lang="scss" scoped>
</style>
