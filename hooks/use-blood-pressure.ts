'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import type { BloodPressureRecord, BloodPressureInput, TimeRange } from '@/lib/bp-types'
import {
  getAllRecords,
  addRecord,
  updateRecord,
  deleteRecord,
} from '@/lib/bp-storage'
import { filterByTimeRange, calculateStats } from '@/lib/bp-utils'

export function useBloodPressure() {
  const [records, setRecords] = useState<BloodPressureRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')

  // 加载数据
  useEffect(() => {
    setRecords(getAllRecords())
    setIsLoading(false)
  }, [])

  // 添加记录
  const add = useCallback((input: BloodPressureInput) => {
    const newRecord = addRecord(input)
    setRecords(prev => [newRecord, ...prev])
    return newRecord
  }, [])

  // 更新记录
  const update = useCallback((id: string, input: Partial<BloodPressureInput>) => {
    const updated = updateRecord(id, input)
    if (updated) {
      setRecords(prev => {
        const index = prev.findIndex(r => r.id === id)
        if (index === -1) return prev
        const newRecords = [...prev]
        newRecords[index] = updated
        return newRecords
      })
    }
    return updated
  }, [])

  // 删除记录
  const remove = useCallback((id: string) => {
    const success = deleteRecord(id)
    if (success) {
      setRecords(prev => prev.filter(r => r.id !== id))
    }
    return success
  }, [])

  // 刷新数据
  const refresh = useCallback(() => {
    setRecords(getAllRecords())
  }, [])

  // 按时间范围筛选的记录
  const filteredRecords = useMemo(() => {
    return filterByTimeRange(records, timeRange)
  }, [records, timeRange])

  // 统计数据
  const stats = useMemo(() => {
    return calculateStats(filteredRecords)
  }, [filteredRecords])

  // 最近记录
  const recentRecords = useMemo(() => {
    return records.slice(0, 5)
  }, [records])

  // 最新一条记录
  const latestRecord = useMemo(() => {
    return records[0] || null
  }, [records])

  return {
    records,
    filteredRecords,
    recentRecords,
    latestRecord,
    stats,
    isLoading,
    timeRange,
    setTimeRange,
    add,
    update,
    remove,
    refresh,
  }
}
