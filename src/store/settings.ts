import type { BillTypeEnum } from '@/typings'
import { defineStore } from 'pinia'
import { getEnvPersistName } from '@/utils'
import { useLedgerPickerStore } from './ledgerPicker'

interface State {
  vibration: boolean
  weather: boolean
  address: boolean
  index: {
    charts: {
      show: boolean
      type?: BillTypeEnum
      date: number
    }
  }
  calendar: {
    ledgers: string[]
    heatMap: number
  }
  statis: {
    ledgers: string[]
  }
}

const initState: State = {
  vibration: true,
  weather: false,
  address: false,
  index: {
    charts: {
      show: true,
      date: 0,
    },
  },
  calendar: {
    ledgers: [],
    heatMap: -1,
  },
  statis: {
    ledgers: [],
  },
}

// 配置
export const useSettingsStore = defineStore(
  getEnvPersistName('settings'),
  () => {
    const ledgerPickerStore = useLedgerPickerStore()
    const state = reactive({ ...initState, calendar: { ...initState.calendar, ledgers: ledgerPickerStore.selecteds } })

    const updateIndexCharts = (date: number, type?: BillTypeEnum) => {
      state.index.charts.type = type
      state.index.charts.date = date
    }

    const updateCalendar = (ledgers: string[], heatMap: number) => {
      state.calendar.ledgers = ledgers
      state.calendar.heatMap = heatMap
    }

    const updateStatis = (ledgers: string[]) => {
      state.statis.ledgers = ledgers
    }

    return {
      ...toRefs(state),
      updateIndexCharts,
      updateCalendar,
      updateStatis,
      version: import.meta.env.VITE_APP_VERSION,
    }
  },
  {
    persist: true,
  },
)
