import type { BloodPressureRecord, BloodPressureInput } from './bp-types'
import { generateId } from './bp-utils'

const STORAGE_KEY = 'blood-pressure-records'

// 获取所有记录
export function getAllRecords(): BloodPressureRecord[] {
  if (typeof window === 'undefined') return []
  
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []
    const records = JSON.parse(data) as BloodPressureRecord[]
    // 按测量时间降序排序
    return records.sort((a, b) => 
      new Date(b.measureTime).getTime() - new Date(a.measureTime).getTime()
    )
  } catch {
    console.error('Failed to parse blood pressure records')
    return []
  }
}

// 添加记录
export function addRecord(input: BloodPressureInput): BloodPressureRecord {
  const now = new Date().toISOString()
  const newRecord: BloodPressureRecord = {
    id: generateId(),
    systolic: input.systolic,
    diastolic: input.diastolic,
    heartRate: input.heartRate,
    measureTime: input.measureTime.toISOString(),
    arm: input.arm,
    position: input.position,
    note: input.note,
    createdAt: now,
    updatedAt: now,
  }

  const records = getAllRecords()
  records.unshift(newRecord)
  saveRecords(records)
  
  return newRecord
}

// 更新记录
export function updateRecord(id: string, input: Partial<BloodPressureInput>): BloodPressureRecord | null {
  const records = getAllRecords()
  const index = records.findIndex(r => r.id === id)
  
  if (index === -1) return null

  const updated: BloodPressureRecord = {
    ...records[index],
    ...input,
    measureTime: input.measureTime ? input.measureTime.toISOString() : records[index].measureTime,
    updatedAt: new Date().toISOString(),
  }

  records[index] = updated
  saveRecords(records)
  
  return updated
}

// 删除记录
export function deleteRecord(id: string): boolean {
  const records = getAllRecords()
  const filtered = records.filter(r => r.id !== id)
  
  if (filtered.length === records.length) return false
  
  saveRecords(filtered)
  return true
}

// 批量删除记录
export function deleteRecords(ids: string[]): number {
  const records = getAllRecords()
  const filtered = records.filter(r => !ids.includes(r.id))
  const deletedCount = records.length - filtered.length
  
  saveRecords(filtered)
  return deletedCount
}

// 保存记录到本地存储
function saveRecords(records: BloodPressureRecord[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

// 清空所有记录
export function clearAllRecords(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

// 导入记录
export function importRecords(records: BloodPressureRecord[]): number {
  const existingRecords = getAllRecords()
  const existingIds = new Set(existingRecords.map(r => r.id))
  
  // 过滤掉已存在的记录
  const newRecords = records.filter(r => !existingIds.has(r.id))
  
  if (newRecords.length > 0) {
    const allRecords = [...existingRecords, ...newRecords]
    saveRecords(allRecords)
  }
  
  return newRecords.length
}
