'use client'

import { useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { BarChart3, PieChartIcon, Sun, Moon } from 'lucide-react'

import { Header } from '@/components/layout/header'
import { BPChart } from '@/components/blood-pressure/bp-chart'
import { BPStatsCards } from '@/components/blood-pressure/bp-stats'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBloodPressure } from '@/hooks/use-blood-pressure'
import { BP_CATEGORY_INFO, classifyBP } from '@/lib/bp-utils'
import type { TimeRange } from '@/lib/bp-types'
import { Toaster } from '@/components/ui/sonner'

export default function AnalysisPage() {
  const { filteredRecords, stats, timeRange, setTimeRange, isLoading } = useBloodPressure()

  // 血压分类饼图数据
  const pieData = useMemo(() => {
    return Object.entries(stats.categoryDistribution)
      .filter(([_, count]) => count > 0)
      .map(([category, count]) => ({
        name: BP_CATEGORY_INFO[category as keyof typeof BP_CATEGORY_INFO].label,
        value: count,
        color: BP_CATEGORY_INFO[category as keyof typeof BP_CATEGORY_INFO].color,
      }))
  }, [stats.categoryDistribution])

  // 早晚血压对比数据
  const morningEveningData = useMemo(() => {
    const morning = filteredRecords.filter(r => {
      const hour = new Date(r.measureTime).getHours()
      return hour >= 5 && hour < 12
    })
    const evening = filteredRecords.filter(r => {
      const hour = new Date(r.measureTime).getHours()
      return hour >= 18 && hour < 23
    })

    const calcAvg = (records: typeof filteredRecords, key: 'systolic' | 'diastolic' | 'heartRate') => {
      if (records.length === 0) return 0
      return Math.round(records.reduce((sum, r) => sum + r[key], 0) / records.length)
    }

    return [
      {
        name: '晨间 (5:00-12:00)',
        收缩压: calcAvg(morning, 'systolic'),
        舒张压: calcAvg(morning, 'diastolic'),
        心率: calcAvg(morning, 'heartRate'),
        count: morning.length,
      },
      {
        name: '晚间 (18:00-23:00)',
        收缩压: calcAvg(evening, 'systolic'),
        舒张压: calcAvg(evening, 'diastolic'),
        心率: calcAvg(evening, 'heartRate'),
        count: evening.length,
      },
    ]
  }, [filteredRecords])

  // 按周几统计数据
  const weekdayData = useMemo(() => {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const grouped: Record<number, typeof filteredRecords> = {}
    
    filteredRecords.forEach(record => {
      const day = new Date(record.measureTime).getDay()
      if (!grouped[day]) grouped[day] = []
      grouped[day].push(record)
    })

    return weekdays.map((name, index) => {
      const records = grouped[index] || []
      if (records.length === 0) {
        return { name, 平均收缩压: 0, 平均舒张压: 0, 记录数: 0 }
      }
      return {
        name,
        平均收缩压: Math.round(records.reduce((sum, r) => sum + r.systolic, 0) / records.length),
        平均舒张压: Math.round(records.reduce((sum, r) => sum + r.diastolic, 0) / records.length),
        记录数: records.length,
      }
    })
  }, [filteredRecords])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-muted-foreground">加载中...</div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Toaster position="top-center" />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* 页面标题和时间筛选 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">统计分析</h1>
            <p className="text-muted-foreground">
              深入分析您的血压数据趋势
            </p>
          </div>
          <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
            <TabsList>
              <TabsTrigger value="7d">7天</TabsTrigger>
              <TabsTrigger value="30d">30天</TabsTrigger>
              <TabsTrigger value="90d">90天</TabsTrigger>
              <TabsTrigger value="all">全部</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* 统计卡片 */}
        <BPStatsCards stats={stats} />

        {/* 趋势图表 */}
        <BPChart 
          records={filteredRecords} 
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
        />

        {/* 分析图表网格 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 血压分类分布饼图 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="h-5 w-5" />
                血压分类分布
              </CardTitle>
              <CardDescription>
                各血压等级的记录占比
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pieData.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  暂无数据
                </div>
              ) : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => [`${value} 次`, '记录数']}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 晨晚对比 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-5 w-5 text-yellow-500" />
                <Moon className="h-5 w-5 text-blue-500" />
                晨晚血压对比
              </CardTitle>
              <CardDescription>
                早晨与晚间测量的血压差异
              </CardDescription>
            </CardHeader>
            <CardContent>
              {morningEveningData.every(d => d.count === 0) ? (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  暂无晨晚时段数据
                </div>
              ) : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={morningEveningData} barCategoryGap="20%">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} domain={[0, 180]} />
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (!active || !payload?.length) return null
                          const data = payload[0].payload
                          return (
                            <div className="bg-background border rounded-lg shadow-lg p-3">
                              <p className="font-medium mb-2">{label}</p>
                              <p className="text-sm text-muted-foreground mb-1">
                                记录数: {data.count} 条
                              </p>
                              {payload.map((item, index) => (
                                <p key={index} className="text-sm" style={{ color: item.color }}>
                                  {item.name}: {item.value} {item.name === '心率' ? '次/分' : 'mmHg'}
                                </p>
                              ))}
                            </div>
                          )
                        }}
                      />
                      <Legend />
                      <Bar dataKey="收缩压" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="舒张压" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="心率" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 按周几统计 */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                每周血压分布
              </CardTitle>
              <CardDescription>
                按星期几查看血压平均值
              </CardDescription>
            </CardHeader>
            <CardContent>
              {weekdayData.every(d => d.记录数 === 0) ? (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  暂无数据
                </div>
              ) : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekdayData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} domain={[0, 180]} />
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (!active || !payload?.length) return null
                          const data = payload[0].payload
                          return (
                            <div className="bg-background border rounded-lg shadow-lg p-3">
                              <p className="font-medium mb-2">{label}</p>
                              <p className="text-sm text-muted-foreground mb-1">
                                记录数: {data.记录数} 条
                              </p>
                              <p className="text-sm text-red-500">
                                平均收缩压: {data.平均收缩压} mmHg
                              </p>
                              <p className="text-sm text-blue-500">
                                平均舒张压: {data.平均舒张压} mmHg
                              </p>
                            </div>
                          )
                        }}
                      />
                      <Legend />
                      <Bar dataKey="平均收缩压" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="平均舒张压" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 血压标准参考 */}
        <Card>
          <CardHeader>
            <CardTitle>血压分类标准参考</CardTitle>
            <CardDescription>
              根据中国高血压防治指南（2024年修订版）
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.values(BP_CATEGORY_INFO).map((info) => (
                <div 
                  key={info.category}
                  className="flex items-start gap-3 p-4 rounded-lg border"
                >
                  <div 
                    className="w-4 h-4 rounded-full mt-0.5 shrink-0"
                    style={{ backgroundColor: info.color }}
                  />
                  <div>
                    <div className="font-medium">{info.label}</div>
                    <div className="text-sm text-muted-foreground">
                      {info.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
