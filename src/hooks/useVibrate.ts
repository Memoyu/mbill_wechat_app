import { useSettingsStore } from '@/store'

// 震动反馈
function useVibrate() {
  const settingsStore = useSettingsStore()

  const vibrate = () => {
    if (settingsStore.vibration) {
      uni.vibrateShort({
        type: 'heavy',
        success: () => {
          // console.log('震动反馈')
        },
        fail: (err) => {
          console.log('err', err)
        },
      })
    }
  }

  return { vibrate }
}
export default useVibrate
