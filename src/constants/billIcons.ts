/**
 * 账单颜色
 * 0: 支出
 * 1: 收入
 * 2: 结余
 */
export const billColors = ['#F87171', '#4ADE80', '#818CF8', '#F57F00']
// https://readdy.ai/zh/tools/color-palette-generator-from-hex 生成配色
export const billSecColors = ['#F3ACAC', '#95E2B1', '#B5BAF4', '#F0AF69']

export const billTypes = [
  { label: '支出', value: 0 },
  { label: '收入', value: 1 },
]

export const dateTypes = [
  { label: '本周', value: 0 },
  { label: '近7天', value: 1 },
  { label: '近15天', value: 2 },
]
