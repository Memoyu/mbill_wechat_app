<script setup lang="ts">
import { normalizeClass } from 'vue'

defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<{
  value: boolean
  showBg?: boolean
  showCheck?: boolean
  position?: 'lt' | 'lc' | 'rc'
  maskClass?: string
  checkClass?: string
}>(), {
  showCheck: true,
  position: 'rc',
  maskClass: '',
  checkClass: '',
})

const checked = computed(() => props.value)

const rootClass = computed(() => {
  const clazz: Record<string, boolean> = {
    'relative z-1 rounded-[inherit]': true,
  }
  return normalizeClass([clazz])
})

const maskClass = computed(() => {
  const clazz: Record<string, boolean> = {
    'absolute inset-0 rounded-[inherit] overflow-hidden transition-all duration-200 ring-2 mb-selected-ring': true,
    'before:mb-filled-op-bg': props.showBg,
  }
  return normalizeClass([clazz, props.maskClass])
})

const checkClass = computed(() => {
  const clazz: Record<string, boolean> = {
    'absolute h-6 w-6 bg-[var(--wot-primary-6)] flex animate-fade-in animate-duration-200 rounded-full shadow-sm z-10': true,
    'items-end justify-end -left-2 -top-2': props.position === 'lt',
    'items-center justify-center inset-y-1/2 -translate-y-1/2 left-2': props.position === 'lc',
    'items-center justify-center inset-y-1/2 -translate-y-1/2 right-2': props.position === 'rc',
  }
  return normalizeClass([clazz, props.checkClass])
})
</script>

<template>
  <view :class="rootClass">
    <!-- 选中遮罩层 -->
    <view v-if="checked" :class="maskClass" class="checked-mask">
      <!-- 选中状态的 check 图标 -->
      <view v-if="showCheck" :class="[position === 'lt' ? 'pb-0.2 pr-0.2' : '', checkClass]">
        <text class="i-lucide-check text-xs text-white" />
      </view>
    </view>

    <view
      class="overflow-hidden rounded-[inherit] transition-all duration-200"
      hover-class="scale-95 shadow-md"
      :hover-start-time="0"
      :hover-stay-time="200"
    >
      <slot />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.checked-mask {
  &:before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    z-index: -1;
  }
}
</style>
