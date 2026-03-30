// 血压记录类型定义

export interface BloodPressureRecord {
  id: string
  systolic: number        // 收缩压 (mmHg)
  diastolic: number       // 舒张压 (mmHg)
  heartRate: number       // 心率 (次/分钟)
  measureTime: string     // 测量时间 (ISO 8601)
  arm: 'left' | 'right'   // 测量手臂
  position: 'sitting' | 'lying' | 'standing'  // 体位
  note?: string           // 备注
  createdAt: string       // 创建时间
  updatedAt: string       // 更新时间
}

// 血压分类
export type BPCategory = 
  | 'normal'        // 正常
  | 'elevated'      // 偏高
  | 'hypertension1' // 高血压1级
  | 'hypertension2' // 高血压2级
  | 'hypertension3' // 高血压3级
  | 'low'           // 低血压

// 血压分类信息
export interface BPCategoryInfo {
  category: BPCategory
  label: string
  description: string
  color: string
  bgColor: string
  textColor: string
}

// 表单输入类型
export interface BloodPressureInput {
  systolic: number
  diastolic: number
  heartRate: number
  measureTime: Date
  arm: 'left' | 'right'
  position: 'sitting' | 'lying' | 'standing'
  note?: string
}

// 统计数据类型
export interface BPStats {
  count: number
  avgSystolic: number
  avgDiastolic: number
  avgHeartRate: number
  maxSystolic: number
  minSystolic: number
  maxDiastolic: number
  minDiastolic: number
  maxHeartRate: number
  minHeartRate: number
  categoryDistribution: Record<BPCategory, number>
}

// 时间范围筛选
export type TimeRange = '7d' | '30d' | '90d' | 'all'

// 导出格式
export type ExportFormat = 'csv' | 'json'
