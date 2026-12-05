<script setup lang="ts">
import type { IBill, IEditRefundBill, IRefundBill } from '@/api/types/bill'
import type { ActionItem } from '@/typings'
import dayjs from 'dayjs'
import { createRefundBill, deleteRefundBill, getRefundBillList, updateRefundBill } from '@/api/bill'
import { useIndexBillStore } from '@/store'
import { formatDate, getTypeColor } from '@/utils'

defineOptions({
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = defineProps<{
  bill: IBill
}>()
const emit = defineEmits(['changeRefund'])
const show = defineModel<boolean>()

const mounted = ref(false)
const toast = useGlobalToast()
const { updateRefund } = useIndexBillStore()

const isCreate = ref(true)
const showEdit = ref(false)
const showDateTime = ref(false)
const showDelete = ref(false)

const refundList = ref<IRefundBill[]>([])
const refund = ref<IRefundBill>()
const refundEdit = ref<IEditRefundBill>({
  billId: '',
  accountId: '',
  amount: 0,
  date: dayjs().format(),
  remark: '',
})
const accountId = ref()
const date = ref(dayjs().valueOf())

const actions: ActionItem[] = [
  {
    text: '删除',
    icon: 'delete',
    type: 'danger',
    action: () => {
      if (isCreate.value)
        return
      showDelete.value = true
    },
  },
]

watch(() => show.value, (val) => {
  // 弹窗时获取退款列表
  if (val) {
    mounted.value = true
    getRefundBillList(props.bill.billId).then((res) => {
      refundList.value = res
    })
  }
})

function handleAddRefund() {
  refundEdit.value = {
    billId: props.bill.billId,
    accountId: props.bill.account.accountId,
    amount: props.bill.amount,
    remark: '',
    date: dayjs().format(),
  }
  isCreate.value = true
  showEdit.value = true
}

function handleRefundItemTap(item: IRefundBill) {
  // console.log('账单退款', item)
  refund.value = item
  refundEdit.value = {
    refundId: item.refundId,
    billId: item.billId,
    accountId: item.account.accountId,
    amount: item.amount,
    date: item.date,
    remark: item.remark,
  }
  isCreate.value = false
  showEdit.value = true
}

function handleEditAfterEnter() {
  accountId.value = refundEdit.value.accountId
  // console.log(refund.value)
}

function handleDelete() {
  if (!refund.value)
    return

  deleteRefundBill(refund.value.refundId).then(() => {
    showDelete.value = false
    showEdit.value = false
    updateRefundList(refund.value!, true)
    toast.success('删除成功')
  }).catch(() => {
    toast.error('删除失败')
  })
}

/**
 * 提交退款
 */
function handleConfirm() {
  // 校验退款输入
  if (!refundEdit.value.billId)
    return toast.error('退款的账单不能空')
  if (refundEdit.value.amount <= 0)
    return toast.error('退款金额不能小于0')

  refundEdit.value.accountId = accountId.value
  const promise = new Promise<IRefundBill>((resolve, reject) => {
    if (refundEdit.value.refundId) {
      // 更新退款
      updateRefundBill(refundEdit.value).then((dto) => {
        resolve(dto)
      }).catch((err) => {
        reject(err)
      })
    }
    else {
      // 创建退款
      createRefundBill(refundEdit.value).then((dto) => {
        resolve(dto)
      }).catch((err) => {
        reject(err)
      })
    }
  })

  promise.then((dto) => {
    updateRefundList(dto)
    showEdit.value = false
  }).catch((err) => {
    console.log(err)
    toast.error('操作失败')
  })
}

function updateRefundList(dto: IRefundBill, del: boolean = false) {
  let diff = dto.amount
  if (!del) {
    if (isCreate.value) {
      diff = -dto.amount
      // 将新退款插入数组首位
      refundList.value.unshift(dto)
    }
    else {
    // 获取旧数据
      const oldRefund = refundList.value.find(item => item.refundId === dto.refundId)
      if (oldRefund) {
        diff = oldRefund.amount - dto.amount
        // 替换更新后的数据
        refundList.value[refundList.value.indexOf(oldRefund)] = dto
      }
    }
  }
  else {
    // 删除refundList.value中的指定退款
    refundList.value = refundList.value.filter(item => item.refundId !== dto.refundId)
  }

  // 通知退款金额变动
  updateRefund(dto.billId, diff)

  emit('changeRefund', diff)
}
</script>

<template>
  <!-- 退款列表 -->
  <center-popup v-model="show" title="退款" confirm-text="新增退款" :show-cancel="false" @confirm="handleAddRefund">
    <view class="min-h-[50vh] px-2 pb-2 space-y-2">
      <view v-for="item in refundList" :key="item.refundId" class="bg-refund-color/10 flex flex-col rounded-lg p-2 space-y-3" @tap="handleRefundItemTap(item)">
        <view class="flex items-center justify-between font-semibold">
          <text>退款到：{{ item.account.fullName }}</text>
          <wd-text :text="item.amount" mode="price" :color="getTypeColor(3)" />
        </view>

        <view class="flex items-center justify-between text-xs">
          <view class="flex text-[var(--wot-text-secondary)] space-x-3">
            <text> {{ `${formatDate(item.date)} ${dayjs(item.date).format('HH:mm')}` }}</text>
            <text>{{ item.remark }}</text>
          </view>
          <wd-text :text="item.amountBefore" mode="price" decoration="line-through" />
        </view>
      </view>
    </view>
  </center-popup>

  <!-- 退款编辑 -->
  <bottom-popup v-if="mounted" v-model="showEdit" title="退款" :actions="isCreate ? [] : actions" @after-enter="handleEditAfterEnter" @confirm="handleConfirm">
    <view class="flex flex-col">
      <wd-form :model="refundEdit">
        <!-- 金额 -->
        <wd-form-item title="退款金额">
          <wd-input v-model="refundEdit.amount" compact type="digit" placeholder="金额" />
        </wd-form-item>
        <!-- 备注 -->
        <wd-form-item title="退款备注">
          <wd-input v-model="refundEdit.remark" compact type="text" placeholder="备注" />
        </wd-form-item>
        <!-- 时间 -->
        <wd-form-item title="退款时间">
          <view @tap="showDateTime = true">
            {{ `${formatDate(date)} ${dayjs(date).format('HH:mm')}` }}
          </view>
        </wd-form-item>
      </wd-form>
      <!-- 账户 -->
      <view>
        <view class="p-3">
          退款账户
        </view>
        <view>
          <account-view v-if="show" v-model="accountId" height="240px" />
        </view>
      </view>
    </view>
  </bottom-popup>

  <!-- 日期弹窗 -->
  <date-time-picker v-if="mounted" v-model="showDateTime" v-model:date="date" />

  <!-- 确认删除账单退款 -->
  <confirm-popup v-model="showDelete" danger title="删除账单退款" content="确定要删除账单退款？" confirm-text="删除" @confirm="handleDelete" />
</template>

<style lang="scss" scoped>
:deep(.wd-cell) {
  background: transparent;
}
</style>
