<script setup lang="ts">
import { ref } from 'vue'
import { useStartupStore } from '@/store'

onShow(() => {
  console.log('App.ku.vue onShow')
})

const helloKuRoot = ref('Hello AppKuVue')
const exposeRef = ref('this is form app.Ku.vue')

const { isDark, theme, themeVars } = useTheme()
const startupStore = useStartupStore()

function GetThemeVars() {
  return {
    ...themeVars.value,
    filledContent: isDark.value ? '#000000' : '#f2f3f5',
  }
}

defineExpose({
  exposeRef,
})
</script>

<template>
  <view>
    <!-- 这个先隐藏了，知道这样用就行 -->
    <!-- <view class="text-center">
      {{ helloKuRoot }}，这里可以配置全局的东西
    </view> -->

    <wd-config-provider :theme="theme" :theme-vars="GetThemeVars()" :custom-class="`page-wraper ${theme}`">
      <KuRootView />
      <global-loading />
      <global-toast />
      <global-dialog />
    </wd-config-provider>

    <!-- 启动加载页 -->
    <startup-loading v-if="startupStore.showStartup" />
  </view>
</template>
