import type { BloodPressureRecord, BPCategory, BPCategoryInfo, BPStats, TimeRange } from './bp-types'
import { subDays, isAfter, parseISO } from 'date-fns'

// 血压分类信息配置
export const BP_CATEGORY_INFO: Record<BPCategory, BPCategoryInfo> = {
  normal: {
    category: 'normal',
    label: '正常',
    description: '收缩压 < 120 且 舒张压 < 80',
    color: '#22c55e',
    bgColor: 'bg-green-100',
    textColor: 'text-green-700',
  },
  elevated: {
    category: 'elevated',
    label: '偏高',
    description: '收缩压 120-129 且 舒张压 < 80',
    color: '#eab308',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-700',
  },
  hypertension1: {
    category: 'hypertension1',
    label: '高血压1级',
    description: '收缩压 130-139 或 舒张压 80-89',
    color: '#f97316',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-700',
  },
  hypertension2: {
    category: 'hypertension2',
    label: '高血压2级',
    description: '收缩压 140-179 或 舒张压 90-119',
    color: '#ef4444',
    bgColor: 'bg-red-100',
    textColor: 'text-red-700',
  },
  hypertension3: {
    category: 'hypertension3',
    label: '高血压3级',
    description: '收缩压 >= 180 或 舒张压 >= 120',
    color: '#dc2626',
    bgColor: 'bg-red-200',
    textColor: 'text-red-800',
  },
  low: {
    category: 'low',
    label: '低血压',
    description: '收缩压 < 90 或 舒张压 < 60',
    color: '#8b5cf6',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-700',
  },
}

// 血压分类判断
export function classifyBP(systolic: number, diastolic: number): BPCategory {
  // 低血压优先判断
  if (systolic < 90 || diastolic < 60) return 'low'
  // 高血压3级 (危急)
  if (systolic >= 180 || diastolic >= 120) return 'hypertension3'
  // 高血压2级
  if (systolic >= 140 || diastolic >= 90) return 'hypertension2'
  // 高血压1级
  if (systolic >= 130 || diastolic >= 80) return 'hypertension1'
  // 偏高
  if (systolic >= 120) return 'elevated'
  // 正常
  return 'normal'
}

// 获取血压分类信息
export function getBPCategoryInfo(systolic: number, diastolic: number): BPCategoryInfo {
  const category = classifyBP(systolic, diastolic)
  return BP_CATEGORY_INFO[category]
}

// 按时间范围筛选记录
export function filterByTimeRange(records: BloodPressureRecord[], range: TimeRange): BloodPressureRecord[] {
  if (range === 'all') return records
  
  const now = new Date()
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90
  const startDate = subDays(now, days)
  
  return records.filter(record => {
    const recordDate = parseISO(record.measureTime)
    return isAfter(recordDate, startDate)
  })
}

// 计算统计数据
export function calculateStats(records: BloodPressureRecord[]): BPStats {
  if (records.length === 0) {
    return {
      count: 0,
      avgSystolic: 0,
      avgDiastolic: 0,
      avgHeartRate: 0,
      maxSystolic: 0,
      minSystolic: 0,
      maxDiastolic: 0,
      minDiastolic: 0,
      maxHeartRate: 0,
      minHeartRate: 0,
      categoryDistribution: {
        normal: 0,
        elevated: 0,
        hypertension1: 0,
        hypertension2: 0,
        hypertension3: 0,
        low: 0,
      },
    }
  }

  const systolicValues = records.map(r => r.systolic)
  const diastolicValues = records.map(r => r.diastolic)
  const heartRateValues = records.map(r => r.heartRate)

  const categoryDistribution: Record<BPCategory, number> = {
    normal: 0,
    elevated: 0,
    hypertension1: 0,
    hypertension2: 0,
    hypertension3: 0,
    low: 0,
  }

  records.forEach(record => {
    const category = classifyBP(record.systolic, record.diastolic)
    categoryDistribution[category]++
  })

  return {
    count: records.length,
    avgSystolic: Math.round(systolicValues.reduce((a, b) => a + b, 0) / records.length),
    avgDiastolic: Math.round(diastolicValues.reduce((a, b) => a + b, 0) / records.length),
    avgHeartRate: Math.round(heartRateValues.reduce((a, b) => a + b, 0) / records.length),
    maxSystolic: Math.max(...systolicValues),
    minSystolic: Math.min(...systolicValues),
    maxDiastolic: Math.max(...diastolicValues),
    minDiastolic: Math.min(...diastolicValues),
    maxHeartRate: Math.max(...heartRateValues),
    minHeartRate: Math.min(...heartRateValues),
    categoryDistribution,
  }
}

// 生成唯一ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

// 格式化手臂标签
export function formatArm(arm: 'left' | 'right'): string {
  return arm === 'left' ? '左臂' : '右臂'
}

// 格式化体位标签
export function formatPosition(position: 'sitting' | 'lying' | 'standing'): string {
  const labels = {
    sitting: '坐位',
    lying: '卧位',
    standing: '站位',
  }
  return labels[position]
}

// 导出为CSV
export function exportToCSV(records: BloodPressureRecord[]): string {
  const headers = ['测量时间', '收缩压(mmHg)', '舒张压(mmHg)', '心率(次/分)', '测量手臂', '体位', '血压分类', '备注']
  const rows = records.map(record => {
    const category = getBPCategoryInfo(record.systolic, record.diastolic)
    return [
      record.measureTime,
      record.systolic,
      record.diastolic,
      record.heartRate,
      formatArm(record.arm),
      formatPosition(record.position),
      category.label,
      record.note || '',
    ].join(',')
  })
  return [headers.join(','), ...rows].join('\n')
}

// 导出为JSON
export function exportToJSON(records: BloodPressureRecord[]): string {
  return JSON.stringify(records, null, 2)
}

// 下载文件
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
