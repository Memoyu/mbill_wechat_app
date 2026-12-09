<template>
  <view
    id="scrollArea"
    class="scroll-wrapper"
    scroll-x
    :style="maskStyle"
    @scroll="onScroll"
  >
    <view class="scroll-content">
      <slot />
    </view>
  </view>
</template>

<script lang="ts" setup>
const showLeft = ref(false)
const showRight = ref(false)
const scrollLeft = ref(0)

const maskStyle = computed(() => {
  if (!showRight.value && !showLeft.value)
    return {}

  // 动态拼接 mask gradient
  const leftFade = showLeft.value
    ? 'transparent 0%, #000 60rpx'
    : '#000 0%, #000 0%'

  const rightFade = showRight.value
    ? '#000 calc(100% - 60rpx), transparent 100%'
    : '#000 100%, #000 100%'

  const gradient = `linear-gradient(to right, ${leftFade}, ${rightFade})`

  return {
    '-webkit-mask-image': gradient,
    'mask-image': gradient,
  }
})

function onScroll(e: any) {
  const { scrollLeft: sl, scrollWidth, ...rest } = e.detail || e.target
  const clientWidth = uni.upx2px(750) // 或动态获取

  // 左边有隐藏内容
  showLeft.value = sl > 0
  // 右边还有隐藏内容
  showRight.value = sl + clientWidth < scrollWidth - 2
}

onMounted(() => {
  nextTick(() => {
    uni.createSelectorQuery().select('#scrollArea').fields({ size: true, scrollWidth: true }).exec((res) => {
      if (res[0]) {
        const canScroll = res[0].scrollWidth > res[0].width
        showLeft.value = false
        showRight.value = canScroll
      }
    })
  })
})
</script>

<style lang="scss" scoped>
.scroll-wrapper {
  white-space: nowrap;
  overflow-x: auto;
}

.scroll-content {
  display: inline-flex;
}
</style>
