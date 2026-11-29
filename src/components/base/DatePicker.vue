<script setup lang="ts">
import type { DateTimeType } from '@wot-ui/ui/components/wd-datetime-picker-view/types'
import dayjs from 'dayjs'

defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<{
  date: number
  type: DateTimeType
  chooseType?: boolean
}>(), {
})
const emit = defineEmits(['change', 'update:date'])
const show = defineModel<boolean>()
const types = [
  {
    label: '按天',
    value: 'date',
    icon: 'icon-date',
  },
  {
    label: '按月',
    value: 'year-month',
    icon: 'icon-month',
  },
  {
    label: '按年',
    value: 'year',
    icon: 'icon-year',
  },
]
const innerType = ref<DateTimeType>()
const innerDate = ref(dayjs().valueOf())

watch(() => show.value, (val) => {
  if (val) {
    innerType.value = props.type
    innerDate.value = props.date
  }
})

watch(() => props.date, (val) => {
  innerDate.value = val
}, { immediate: true })

watch(() => props.type, (val) => {
  innerType.value = val
}, { immediate: true })

function handleDateChange() {
}

function handleConfirm() {
  const date = { value: innerDate.value, type: innerType.value }
  emit('change', date)
  emit('update:date', innerDate.value)
  show.value = false
}
</script>

<template>
  <bottom-popup v-model="show" auto-height @confirm="handleConfirm">
    <view v-if="chooseType" class="flex items-center justify-between px-7 pb-3 pt-2">
      <view
        v-for="item in types"
        :key="item.value"
        class="relative"
        @tap="innerType = item.value as DateTimeType"
      >
        <checked-mask :value="innerType === item.value" position="lt">
          <view class="flex flex-col items-center justify-between rounded-lg mb-filled-bg px-5 py-1">
            <view class="iconfont text-3xl" :class="[item.icon]" />
            <view>
              {{ item.label }}
            </view>
          </view>
        </checked-mask>
      </view>
    </view>
    <wd-datetime-picker-view v-model="innerDate" :type="innerType" @change="handleDateChange" />
  </bottom-popup>
</template>

<style lang="scss" scoped>

</style>
