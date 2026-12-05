<script setup lang="ts">
import type { IAccount } from '@/api/types/account'
import type { IIcon } from '@/api/types/icon'
import type { ActionGroup, ActionItem } from '@/typings'
import { getRect } from '@wot-ui/ui/common/util'
import { useAccountStore } from '@/store'
import { systemInfo } from '@/utils'

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '账户管理',
  },
})
const { proxy } = getCurrentInstance() as any
const toast = useGlobalToast()
const accountStore = useAccountStore()

const iconPickerRef = ref()
const editShow = ref(false)
const editMounted = ref(false)
const editTitle = ref('创建账户')
const scrollHeight = ref(300)
const actionShow = ref(false)
const showDelete = ref(false)
const currentAccount = ref<IAccount>()

const navActions: ActionItem[] = [
  {
    text: '创建',
    icon: 'plus',
    action: handleCreateAction,
  },
]
const accountActions: ActionGroup[] = [
  {
    actions: [
      {
        icon: 'i-lucide-edit',
        text: '编辑账户',
        action: handleEditAction,
      },
      {
        icon: 'i-lucide-package',
        text: '新增子账户',
        action: handleCreateChildAction,
      },
      {
        icon: 'i-lucide-trash',
        text: '删除账户',
        type: 'danger',
        action: () => {
          showDelete.value = true
        },
      },
    ],
  },
]

const accounts = computed(() => accountStore.list)

const editAccount = ref<{
  isCreate: boolean
  name: string
  icon: string
  accountId?: string
  parentId?: string
}>({ isCreate: true, name: '', icon: '' })

watch(() => editShow.value, (val) => {
  if (val)
    editMounted.value = true
})

onMounted(() => {
  // 进入管理页面重新加载一下数据
  accountStore.loadAccounts()
  nextTick(() => {
    getRect('#TOP_NAVBAR', false, proxy).then((navRect) => {
      scrollHeight.value = systemInfo.windowHeight - ((navRect.height ?? 0) + 16) // 16为外层view的padding
    })
  })
})

/**
 * 新增账户Action触发
 */
function handleCreateAction() {
  // console.log('handleCreateTap')
  editAccount.value = {
    isCreate: true,
    name: '',
    icon: '',
    parentId: '',
    accountId: '',
  }
  editTitle.value = '创建账户'
  editAccount.value.isCreate = true
  editShow.value = true
}

/**
 * 账户编辑参数检查
 */
function checkAccount(data: any) {
  // console.log('checkAccount', data)
  if (!data.name || data.name.length < 1) {
    toast.error('账户名称不能为空')
    return false
  }

  return true
}

/**
 * 账户排序触发
 */
function handleSortChange(list: IAccount[]) {
  // console.log('handleSortChange', list)
  accountStore.sortAccount(list)
}

/**
 * 账户子项排序触发
 */
function handleChildSortChange(list: IAccount[], parent: any) {
  // console.log('handleChildSortChange', list, parent as IAccount)
  parent = parent as IAccount
  accountStore.sortAccount(list, parent.accountId)
}

/**
 * 账户项点击
 */
function handleChildItemTap(parent: any, data: any) {
  const { item, type } = data
  parent = parent as IAccount
  const child = item as IAccount

  if (type === 'add') {
    createChildAccount(parent)
  }
  else {
    // 展示操作面板
    currentAccount.value = child
    actionShow.value = true
  }
}

/**
 * 账户操作面板展示
 */
function handleAccountActions(item: any) {
  currentAccount.value = item as IAccount
  actionShow.value = true
}

/**
 * 编辑账户Action触发
 */
function handleEditAction() {
  // console.log('handleEditAction')

  if (!currentAccount.value)
    return
  const { accountId, name, icon, parentId } = currentAccount.value

  editAccount.value = {
    isCreate: false,
    name,
    icon,
    accountId,
    parentId,
  }
  editTitle.value = name
  editShow.value = true
}

/**
 * 新增子账户Action触发
 */
function handleCreateChildAction() {
  // console.log('handleCreateChildAction')
  if (!currentAccount.value)
    return
  createChildAccount(currentAccount.value)
}

/**
 * 创建子账户
 */
function createChildAccount(parent: IAccount) {
  // console.log('handleChildAdd', parent)
  editAccount.value = {
    isCreate: true,
    name: '',
    icon: '',
    accountId: '',
    parentId: parent.accountId,
  }

  editTitle.value = `${parent.name} 新增子账户`
  editShow.value = true
}

/**
 * 分类图标选择
 */
function handleIconChange(icon: IIcon) {
  editAccount.value.icon = icon.url
  // console.log('handleIconSelected', icon, editCategory.value)
}

/**
 * 创建/编辑分类
 */
async function handleEditConfirm() {
  const { isCreate, accountId, name, icon, parentId } = editAccount.value

  if (!checkAccount(editAccount.value))
    return

  if (isCreate) {
    await accountStore.createAccount(name, icon, parentId)
  }
  else {
    if (!accountId) {
      toast.error('账户ID不能为空')
      return
    }
    await accountStore.updateAccount({ accountId, name, icon }, parentId)
  }

  editShow.value = false
}

/**
 * 删除账户Action触发
 */
function handleDelete() {
  // console.log('handleEditAction')
  if (!currentAccount.value)
    return

  const { accountId, parentId } = currentAccount.value
  accountStore.deleteAccount(accountId, parentId).then(() => {
    toast.success('删除成功')
  }).catch(() => {
    toast.error('删除失败')
  })
}
</script>

<template>
  <page-meta :page-style="`overflow:${editShow ? 'hidden' : 'visible'};`" />
  <draw-background2 />
  <nav-bar id="TOP_NAVBAR" :actions="navActions" title="账户管理" />
  <view class="w-screen">
    <view class="p-2">
      <drag-sort-list-view expand :gap="8" :list="accounts" key-prop="accountId" :height="scrollHeight" @change="handleSortChange">
        <template #title="{ listItem }">
          <view class="account-title-box">
            <view class="flex items-center justify-between">
              <view class="mr-3">
                <wd-icon v-if="listItem.expand" name="caret-down" />
                <wd-icon v-else name="caret-right" />
              </view>
              <bill-icon size="28" :icon="listItem.icon" :text="listItem.name" />
              <view class="ml-1 flex-1 font-bold">
                {{ listItem.name }}
              </view>

              <action-btn @tap.stop="handleAccountActions(listItem)">
                <wd-icon size="10" name="more" />
              </action-btn>
            </view>
          </view>
        </template>
        <template #content="{ listItem }">
          <view class="account-content-box">
            <drag-sort-grid-view
              :gap="8"
              :column="5"
              :init-height="62"
              :list="listItem.childs"
              key-prop="accountId"
              @change="list => handleChildSortChange(list, listItem)"
              @tap="data => handleChildItemTap(listItem, data)"
            >
              <template #content="{ gridItem }">
                <view class="flex flex-col items-center p-2">
                  <bill-icon :icon="gridItem.icon" :text="gridItem.name" />
                  <view class="account-item-title line-clamp-1 mt-1 mt-1 text-nowrap">
                    {{ gridItem.name }}
                  </view>
                </view>
              </template>
            </drag-sort-grid-view>
          </view>
        </template>
      </drag-sort-list-view>
    </view>
  </view>

  <!-- 更多操作 -->
  <action-popup
    v-model="actionShow"
    :title="currentAccount?.name || ''"
    :items="accountActions"
  />

  <!-- 编辑账户 -->
  <bottom-popup
    v-model="editShow"
    auto-height
    show-cancel
    :title="editTitle"
    confirm-text="确认"
    @confirm="handleEditConfirm"
    @after-enter="iconPickerRef.scrollIntoView()"
  >
    <template #title>
      <view class="flex items-center gap-2 px-2">
        <view class="shrink-0">
          <bill-icon :icon="editAccount.icon" :text="editAccount.name" />
        </view>
        <wd-input v-model="editAccount.name" custom-class="w-full" type="text" placeholder="账户名称" />
      </view>
    </template>

    <icon-picker v-if="editMounted" ref="iconPickerRef" :path="editAccount.icon" @change="handleIconChange" />
  </bottom-popup>

  <!-- 确认删除账户 -->
  <confirm-popup v-model="showDelete" danger title="删除账户" content="确定要删除账户？" confirm-text="删除" @confirm="handleDelete" />
</template>

<style lang="scss" scoped>
.account-title-box {
  box-sizing: border-box;
  padding: 0.7rem;
  @apply mb-block-bg;
}

.account-content-box {
  @apply mb-block-bg p-2;
}
.account-item-title {
  font-size: 12px;
}
</style>
