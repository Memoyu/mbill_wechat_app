import type { IBillDateGroupItem, IBillSummaryAmountItem } from '@/api/types/bill'
import dayjs from 'dayjs'
import { billColors } from '@/constants/billIcons'
import { BillTypeEnum, BillWayEnum } from '@/typings'

export function getBillType(type: BillTypeEnum) {
  return type === BillTypeEnum.Expend ? '支出' : '收入'
}

export function getBillWay(type: BillWayEnum) {
  return type === BillWayEnum.Manual ? '手动记账' : '自动记账'
}

export function getTypeColor(type: number) {
  switch (type) {
    case 0: return billColors[0]
    case 1: return billColors[1]
    case 2: return billColors[2]
    case 3: return billColors[3]
  }
}

export function getTypeTextColor(type: number) {
  switch (type) {
    case 0: return 'text-expend-color'
    case 1: return 'text-income-color'
    case 2: return 'text-surplus-color'
    case 3: return 'text-refund-color'
  }
}

export function calcHeat(type: number, summary: IBillSummaryAmountItem, item: IBillSummaryAmountItem) {
  let heat = 0
  if (type === 0 && item.expend !== 0) {
    heat = item.expend / summary.expend
  }
  else if (type === 1 && item.income !== 0) {
    heat = item.income / summary.income
  }
  else if (type === 2 && item.income - item.expend !== 0) {
    heat = (item.income - item.expend) / summary.surplus
  }
  return heat === 0 ? 0 : Number.parseFloat((heat + 0.2).toFixed(2))
}

export function mergeSourceGroup(sources: IBillDateGroupItem[], targets: IBillDateGroupItem[]) {
  // 组合数据
  // 新增组交给z-paging处理
  let items: IBillDateGroupItem[] = []
  if (sources.length === 0) {
    items = targets
  }
  else {
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i]
      const source = sources.find(i => dayjs(i.date).isSame(dayjs(target.date), 'date'))
      if (source) {
        // 去重：过滤掉已存在的账单，避免同一日期组内出现重复 billId
        const existingIds = new Set(source.items.map(item => item.billId))
        const newItems = target.items.filter(item => !existingIds.has(item.billId))
        if (newItems.length > 0) {
          source.items.push(...newItems)
          source.items.sort((a, b) => dayjs(a.date).isBefore(dayjs(b.date)) ? 1 : -1)
        }
      }
      else {
        items.push(target)
      }
    }
  }
  return items
}
