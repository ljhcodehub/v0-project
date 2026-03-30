'use client'

import { useMemo } from 'react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { BloodPressureRecord, TimeRange } from '@/lib/bp-types'
import { TrendingUp } from 'lucide-react'

interface BPChartProps {
  records: BloodPressureRecord[]
  timeRange: TimeRange
  onTimeRangeChange: (range: TimeRange) => void
}

export function BPChart({ records, timeRange, onTimeRangeChange }: BPChartProps) {
  const chartData = useMemo(() => {
    // 按时间升序排列，这样图表从左到右是时间递增
    const sorted = [...records].sort(
      (a, b) => new Date(a.measureTime).getTime() - new Date(b.measureTime).getTime()
    )
    
    return sorted.map(record => ({
      time: format(new Date(record.measureTime), 'MM/dd HH:mm', { locale: zhCN }),
      fullTime: format(new Date(record.measureTime), 'yyyy-MM-dd HH:mm', { locale: zhCN }),
      systolic: record.systolic,
      diastolic: record.diastolic,
      heartRate: record.heartRate,
    }))
  }, [records])

  // 计算颜色值
  const systolicColor = '#ef4444' // red-500
  const diastolicColor = '#3b82f6' // blue-500
  const heartRateColor = '#22c55e' // green-500

  if (records.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            血压趋势图
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">
            暂无数据，请先添加血压记录
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              血压趋势图
            </CardTitle>
            <CardDescription>
              显示 {records.length} 条记录的变化趋势
            </CardDescription>
          </div>
          <Tabs value={timeRange} onValueChange={(v) => onTimeRangeChange(v as TimeRange)}>
            <TabsList>
              <TabsTrigger value="7d">7天</TabsTrigger>
              <TabsTrigger value="30d">30天</TabsTrigger>
              <TabsTrigger value="90d">90天</TabsTrigger>
              <TabsTrigger value="all">全部</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
                stroke="#9ca3af"
              />
              <YAxis 
                yAxisId="bp"
                domain={[40, 200]}
                tick={{ fontSize: 12 }}
                stroke="#9ca3af"
                label={{ value: 'mmHg', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
              />
              <YAxis 
                yAxisId="hr"
                orientation="right"
                domain={[40, 120]}
                tick={{ fontSize: 12 }}
                stroke="#9ca3af"
                label={{ value: '次/分', angle: 90, position: 'insideRight', style: { fontSize: 12 } }}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const data = payload[0].payload
                  return (
                    <div className="bg-background border rounded-lg shadow-lg p-3">
                      <p className="text-sm text-muted-foreground mb-2">{data.fullTime}</p>
                      <div className="space-y-1">
                        <p className="text-sm">
                          <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: systolicColor }} />
                          收缩压: <span className="font-medium">{data.systolic}</span> mmHg
                        </p>
                        <p className="text-sm">
                          <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: diastolicColor }} />
                          舒张压: <span className="font-medium">{data.diastolic}</span> mmHg
                        </p>
                        <p className="text-sm">
                          <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: heartRateColor }} />
                          心率: <span className="font-medium">{data.heartRate}</span> 次/分
                        </p>
                      </div>
                    </div>
                  )
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: 10 }}
                formatter={(value) => {
                  const labels: Record<string, string> = {
                    systolic: '收缩压',
                    diastolic: '舒张压',
                    heartRate: '心率',
                  }
                  return labels[value] || value
                }}
              />
              {/* 正常血压参考线 */}
              <ReferenceLine 
                yAxisId="bp"
                y={120} 
                stroke="#22c55e" 
                strokeDasharray="5 5" 
                label={{ value: '正常上限', position: 'right', fontSize: 10 }}
              />
              <ReferenceLine 
                yAxisId="bp"
                y={80} 
                stroke="#22c55e" 
                strokeDasharray="5 5"
              />
              <Line
                yAxisId="bp"
                type="monotone"
                dataKey="systolic"
                stroke={systolicColor}
                strokeWidth={2}
                dot={{ fill: systolicColor, strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6 }}
                name="systolic"
              />
              <Line
                yAxisId="bp"
                type="monotone"
                dataKey="diastolic"
                stroke={diastolicColor}
                strokeWidth={2}
                dot={{ fill: diastolicColor, strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6 }}
                name="diastolic"
              />
              <Line
                yAxisId="hr"
                type="monotone"
                dataKey="heartRate"
                stroke={heartRateColor}
                strokeWidth={2}
                dot={{ fill: heartRateColor, strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6 }}
                name="heartRate"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
