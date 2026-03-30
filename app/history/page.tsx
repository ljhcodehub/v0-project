'use client'

import { useState, useMemo } from 'react'
import { Search, Calendar } from 'lucide-react'

import { Header } from '@/components/layout/header'
import { BPTable } from '@/components/blood-pressure/bp-table'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBloodPressure } from '@/hooks/use-blood-pressure'
import type { TimeRange } from '@/lib/bp-types'
import { Toaster } from '@/components/ui/sonner'

export default function HistoryPage() {
  const { records, filteredRecords, timeRange, setTimeRange, update, remove, isLoading } = useBloodPressure()
  const [searchQuery, setSearchQuery] = useState('')

  // 搜索过滤
  const displayRecords = useMemo(() => {
    if (!searchQuery.trim()) return filteredRecords
    
    const query = searchQuery.toLowerCase()
    return filteredRecords.filter(record => {
      const dateStr = new Date(record.measureTime).toLocaleDateString('zh-CN')
      const values = `${record.systolic}/${record.diastolic}`
      const note = record.note?.toLowerCase() || ''
      
      return dateStr.includes(query) || 
             values.includes(query) || 
             note.includes(query)
    })
  }, [filteredRecords, searchQuery])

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
        {/* 页面标题 */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">历史记录</h1>
          <p className="text-muted-foreground">
            查看和管理您的所有血压记录
          </p>
        </div>

        {/* 筛选器 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              筛选记录
            </CardTitle>
            <CardDescription>
              共 {records.length} 条记录，当前显示 {displayRecords.length} 条
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* 时间范围筛选 */}
              <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
                <TabsList>
                  <TabsTrigger value="7d">最近7天</TabsTrigger>
                  <TabsTrigger value="30d">最近30天</TabsTrigger>
                  <TabsTrigger value="90d">最近90天</TabsTrigger>
                  <TabsTrigger value="all">全部记录</TabsTrigger>
                </TabsList>
              </Tabs>

              {/* 搜索框 */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索日期、血压值或备注..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 数据表格 */}
        <Card>
          <CardContent className="pt-6">
            <BPTable 
              records={displayRecords}
              onUpdate={update}
              onDelete={remove}
            />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
