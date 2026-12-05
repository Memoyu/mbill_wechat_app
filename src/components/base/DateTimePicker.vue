<script setup lang="ts">
import dayjs from 'dayjs'
import { set } from 'lodash'

defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})
const props = withDefaults(defineProps<{
  date: number
}>(), {

})
const emit = defineEmits(['confirm', 'update:date'])
const show = defineModel<boolean>()
const innerDate = ref(Date.now())
const defaultTime = ref()
const calendarViewRef = ref()

watch(() => show.value, (val) => {
  if (val) {
    handleAfterEnter()
  }
}, { immediate: true })

watch(() => props.date, (val) => {
  if (val) {
    innerDate.value = val
    defaultTime.value = dayjs(val).format('HH:mm:00')
    // console.log(val, defaultTime.value)
  }
}, { immediate: true })

function handleDateChange() {

}

function handleAfterEnter() {
  // 判断innerDate.value，大于2周就滚动到底部，保持当前时间在可视范围内
  if (weekOfMonth(innerDate.value) > 2) {
    setTimeout(() => {
      calendarViewRef.value && calendarViewRef.value.scrollIntoView()
    }, 0)
  }
}

/**
 * 当前时间是本月第几周(周一为一周的第一天)
 * @param date 日期时间戳
 * @returns 当前日期是本月第几周
 */
function weekOfMonth(value: number): number {
  const date = dayjs(value)
  const startOfMonth = date.startOf('month') // 本月1号
  // day(): 0=周日,1=周一,...,6=周六
  // 换算成以周一为起点: 周一=0, 周二=1, ..., 周日=6
  const offset = (startOfMonth.day() + 6) % 7
  const dayOfMonth = date.date() // 今天是几号
  return Math.ceil((dayOfMonth + offset) / 7)
}

function handleConfirm() {
  // console.log('handleConfirm', innerDate.value)
  emit('update:date', innerDate.value)
  emit('confirm', innerDate.value)
  show.value = false
}
</script>

<template>
  <bottom-popup v-model="show" auto-height @confirm="handleConfirm" @after-enter="() => {}">
    <wd-calendar-view
      ref="calendarViewRef"
      v-model="innerDate"
      switch-mode="year-month"
      :default-time="defaultTime"
      type="datetime"
      hide-second
      :first-day-of-week="1"
      :min-date="dayjs().subtract(5, 'year').valueOf()"
      @change="handleDateChange"
    />
  </bottom-popup>
</template>

<style lang="scss" scoped>

</style>
