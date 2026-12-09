<script lang="ts" setup>
import type { IBillAccount, IBillCategory, IEditBill } from '@/api/types/bill'
import type { ILedger } from '@/api/types/ledger'
import type { ITag } from '@/api/types/tag'
import { getRect } from '@wot-ui/ui/common/util'
import dayjs from 'dayjs'
import { getAddressInfo } from '@/api/aggregation'
import { getBill } from '@/api/bill'
import { useAccountStore, useCategoryStore, useIndexBillStore, useLedgerStore, useSettingsStore } from '@/store'
import { formatDate, systemInfo } from '@/utils'

definePage({
  style: {
    navigationBarTitleText: '新增账单',
    navigationStyle: 'custom',
  },
})
const { proxy } = getCurrentInstance() as any
const toast = useGlobalToast()
const loading = useGlobalLoading()
const ledgerStore = useLedgerStore()
const settingsStore = useSettingsStore()
const indexBillStore = useIndexBillStore()
const categoryStore = useCategoryStore()
const accountStore = useAccountStore()

const typeOptions = ['支出', '收入']
const showLedgers = ref(false)
const showDateTime = ref(false)
const showAccounts = ref(false)
const showTags = ref(false)
const cpHeight = ref(0)

const isCreate = ref(true)
const bill = ref<IEditBill>({
  type: 0,
  ledger: { ledgerId: '', name: '账单选择' },
  category: { categoryId: '', name: '', fullName: '', icon: '' },
  account: { accountId: '', name: '账户选择', fullName: '账户选择', icon: '' },
  amount: 0,
  date: dayjs().format('YYYY-MM-DD HH:mm:00'),
  remark: '',
  tags: [] as ITag[],
  location: '',
  address: '',
})
const billDate = ref(dayjs(bill.value.date).valueOf())
const tagIds = ref<string[]>([])
const amountInput = ref('')

const hasTag = computed(() => bill.value.tags && bill.value.tags.length > 0)

watch(() => bill.value.tags, () => {
  calcFixedHeight()
})

onLoad((options: any) => {
  bill.value.billId = options.id
  isCreate.value = !options.id
  // console.log('账单id', options.id, isCreate.value)
  initBill()
  categoryStore.loadCategories()
  accountStore.loadAccounts()
})

onMounted(() => {
  calcFixedHeight()
  // 创建订单才需要初始化
  if (isCreate.value) {
    initAccount()
    initAddress()
  }
})

function initBill() {
  if (!bill.value.billId) {
    // 赋默认值
    // 账本取第一个
    const ledger = ledgerStore.ledgers[0]
    bill.value.ledger = {
      ledgerId: ledger.ledgerId,
      name: ledger.name,
    }
  }
  else {
    getBill(bill.value.billId).then((res) => {
      bill.value = {
        ...res,
      }
      tagIds.value = res.tags.map((tag: ITag) => tag.tagId)
      billDate.value = dayjs(res.date).valueOf()
      amountInput.value = res.amount.toString()
    })
  }
}
/**
 * 计算固定高度
 */
function calcFixedHeight() {
  nextTick(() => {
    getRect('#TOP_NAVBAR', false, proxy).then((navRect) => {

    })

    Promise.all([
      getRect('#TOP_NAVBAR', false, proxy),
      getRect('#BOTTOM_INPUT', false, proxy),
    ]).then(([navRect, inputRect]) => {
      cpHeight.value = systemInfo.windowHeight - ((navRect.height ?? 0) + (inputRect.height ?? 0)) + 2 // 2px用作阴影的兼容
      // console.log(navRect, inputRect, cpHeight.value, 'cpHeight')
    })
  })
}

/**
 * 初始化地址信息
 */
function initAddress() {
  if (!settingsStore.address)
    return
  getAddress()
}

/**
 * 初始化默认账户
 */
function initAccount() {
  if (accountStore.list.length < 1)
    return

  let dac = accountStore.list[0]
  if (accountStore.tops.length > 0) {
    dac = accountStore.tops[0]
    const acp = accountStore.list.find(item => item.accountId === dac.parentId)
    // console.log(acp)
    if (acp) {
      dac.fullName = `${acp.name}-${dac.name}`
    }
  }

  bill.value.account = dac
}

/**
 * 获取地址信息
 */
function getAddress() {
  return new Promise((resolve, reject) => {
    uni.getLocation({
      type: 'gcj02', // 返回可以用于wx.openLocation的经纬度
      success: (res: any) => {
        // console.log(res, 'res')
        // bill.value.address = res.address
        bill.value.location = `${res.longitude},${res.latitude}`
        getAddressInfo(res.longitude, res.latitude).then((res) => {
          bill.value.address = res.address
          resolve(res)
        })
      },
      fail: (err) => {
        console.log(err, 'err')
        wx.showModal({
          title: '温馨提示',
          content: '获取位置失败，需要授权获取地理位置',
          confirmText: '前往设置',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              wx.openSetting({
                success: (res) => {
                // console.log(res);
                  if (res.authSetting['scope.userLocation']) {
                    // 重新获取地址
                    getAddress().then(() => {
                      resolve(res)
                    }).catch((err) => {
                      reject(err)
                    })
                  }
                  else {
                    toast.error('授权失败，请检查设置')
                    reject(new Error('授权失败，请检查设置'))
                  }
                },
              })
            }
            else {
              toast.error('用户取消了授权地理位置')
              reject(new Error('用户取消了授权地理位置'))
            }
          },
          fail: (err) => {
            console.log(err, 'err')
            reject(err)
          },
        })
      },
    })
  })
}

/**
 * 处理键盘按键按下
 * @param key 按下的键
 * @param value 按下的值
 */
function handlePressKeyboard(data: any) {
  // console.log(data)
  // key: 键盘按下的键，例如：0-9，+，-，*，÷，.，delete，confirm，custom
  // value: 键盘按下的值
  const { key } = data

  if (key === 'confirm') {
    // 完成键（创建/更新账单，关闭当前页面）
    handleEditComplete()
  }
  else if (key === 'custom') {
    // 再记键（继续创建/更新账单，不关闭当前页面）
    handleEditComplete(true)
  }
}

/**
 * 编辑完成，提交订单
 * @param keep 是否继续编辑
 */

function handleEditComplete(keep: boolean = false) {
  // console.log('handleEditComplete', bill.value)

  // 校验必要参数
  const edit = bill.value
  if (!edit.ledger || !edit.ledger.ledgerId)
    return toast.error('请选择账本')
  if (!edit.category || !edit.category.categoryId)
    return toast.error('请选择分类')
  if (!edit.account || !edit.account.accountId)
    return toast.error('请选择账户')
  if (edit.amount <= 0)
    return toast.error('请输入正确的金额')

  loading.loading('账单保存中...')
  if (isCreate.value) {
    indexBillStore.createBill(edit).then(() => {
      if (!keep) {
        uni.navigateBack()
      }
    }).finally(() => {
      loading.close()
    })
  }
  else {
    indexBillStore.updateBill(edit).then(() => {
      if (!keep) {
        uni.navigateBack()
      }
    }).finally(() => {
      loading.close()
    })
  }
}

function handleLedgerChange(ledger: ILedger) {
  bill.value.ledger = {
    ledgerId: ledger.ledgerId,
    name: ledger.name,
  }
}

/**
 * 分类选择
 */
function handleCategoryChange(category: IBillCategory) {
  // console.log(category, 'handleCategoryChange')
  bill.value.category = category
}

/**
 * 时间选择
 */
function handleDateTimeConfirm(datetime: number) {
  // console.log(datetime, 'datetime')
  bill.value.date = dayjs(datetime).format()
  // console.log(bill.value.date, 'datetime')
}

function handleAccountSelectConfirm(account: IBillAccount) {
  // console.log(account, 'handleAccountSelectConfirm')
  bill.value.account = account
}

function handleTagSelectConfirm(items: ITag[]) {
  // console.log(items, 'tags')
  showTags.value = false
  bill.value.tags = items
}

function handleAddressPrefixIcon() {
  loading.loading('获取位置中...')
  getAddress().finally(() => {
    loading.close()
  })
}
</script>

<template>
  <!-- <page-meta :page-style="`overflow:${showLedgers || showDateTime || showAccounts || showTags ? 'hidden' : 'visible'};`" /> -->
  <draw-background1 />
  <!-- 导航栏 -->
  <nav-bar id="TOP_NAVBAR">
    <template #title>
      <view class="w-full flex justify-between">
        <!-- 账本按钮 -->
        <view class="flex items-baseline" @tap="showLedgers = true">
          <text class="mr-2">{{ bill.ledger.name }}</text>
          <wd-icon class="flex-shrink-0" name="caret-down" />
        </view>
      </view>
    </template>
    <template #prefix>
      <view class="rounded-full mb-filled-op-bg px-2 py-1">
        <segmented v-model="bill.type" :gap="6" :options="typeOptions" />
      </view>
    </template>
  </nav-bar>

  <!-- 账单分类 -->
  <category-view
    v-model="bill.category.categoryId"
    v-model:type="bill.type"
    show-top
    :height="`${cpHeight}px`"
    @change="handleCategoryChange"
  />

  <view id="BOTTOM_INPUT" class="!shadow-t-lg absolute bottom-0 left-0 right-0 z-3 mb-backdrop-blur-bg pt-2 space-y-2">
    <!-- 标签 -->
    <view v-if="hasTag" class="hide-view-scrollbar overflow-x-auto px-1">
      <view class="min-w-max flex items-center gap-1 whitespace-nowrap">
        <view v-for="tag in bill.tags" :key="tag.tagId" class="z-1 flex-shrink-0 rounded-md mb-filled-op-bg px-2 py-1 text-sm" @tap="showTags = true">
          {{ tag.name }}
        </view>
      </view>
    </view>

    <!-- 账单属性 -->
    <view class="hide-view-scrollbar overflow-x-auto px-1">
      <view class="bill-attr-box min-w-max">
        <view class="bill-attr-box-item" @tap="showDateTime = true">
          <!-- 日期 -->
          <wd-icon name="calendar-line" size="20" />
          <text class="ml-1">{{ `${formatDate(billDate)} ${dayjs(billDate).format('HH:mm')}` }}</text>
        </view>
        <view class="bill-attr-box-item" @tap="showAccounts = true">
          <!-- 账户 -->
          <bill-icon size="20" :icon="bill.account.icon" :text="bill.account.name" />
          <text class="ml-1">{{ bill.account.fullName }}</text>
        </view>

        <view class="bill-attr-box-item" @tap="showTags = true">
          <!-- 标签 -->
          <wd-icon name="tag" size="20" />
          <text class="ml-1">标签</text>
        </view>
      </view>
    </view>

    <view class="flex gap-2 px-2">
      <wd-input v-model="bill.remark" compact prefix-icon="message" placeholder="备注" />
      <wd-input v-model="bill.address" compact prefix-icon="location" placeholder="地址" @clickprefixicon="handleAddressPrefixIcon" />
    </view>

    <!-- 金额键盘 -->
    <keyboard v-model="bill.amount" :input="amountInput" :type="bill.type" @press="handlePressKeyboard" />
  </view>

  <!-- 账本弹窗 -->
  <ledger-picker v-model="showLedgers" v-model:value="bill.ledger.ledgerId" single @change="handleLedgerChange" />
  <!-- 日期弹窗 -->
  <date-time-picker v-model="showDateTime" v-model:date="billDate" @confirm="handleDateTimeConfirm" />
  <!-- 账户弹窗 -->
  <account-picker v-model="showAccounts" :account="bill.account.accountId" @confirm="handleAccountSelectConfirm" />
  <!-- 标签弹窗 -->
  <tag-list-picker v-model="tagIds" v-model:visible="showTags" @confirm="handleTagSelectConfirm" />
</template>

<style lang="scss" scoped>
:deep(.wd-button__loading) {
  margin-right: 0px !important;
}

.bill-attr-box {
  @apply: flex items-center gap-2 whitespace-nowrap;
  &-item {
    @apply: flex items-center justify-center py-1.5 px-2.5 mb-filled-op-bg rounded-full gap-0.5 z-1;
  }
}

.truncate-start {
  direction: rtl; /* 文本从右向左排列 */
}
</style>
