'use client'

import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Plus, Heart, Clock, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

import { Header } from '@/components/layout/header'
import { BPForm } from '@/components/blood-pressure/bp-form'
import { BPChart } from '@/components/blood-pressure/bp-chart'
import { BPStatsCards } from '@/components/blood-pressure/bp-stats'
import { BPCategoryBadge } from '@/components/blood-pressure/bp-category-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useBloodPressure } from '@/hooks/use-blood-pressure'
import type { BloodPressureInput } from '@/lib/bp-types'
import { formatArm, formatPosition } from '@/lib/bp-utils'
import { Toaster } from '@/components/ui/sonner'

export default function HomePage() {
  const { 
    filteredRecords, 
    recentRecords, 
    latestRecord,
    stats, 
    isLoading,
    timeRange,
    setTimeRange,
    add 
  } = useBloodPressure()

  const handleSubmit = (data: BloodPressureInput) => {
    add(data)
    toast.success('血压记录已保存')
  }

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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">血压监测仪表板</h1>
            <p className="text-muted-foreground">记录和追踪您的血压数据</p>
          </div>
          <Link href="/record">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              添加记录
            </Button>
          </Link>
        </div>

        {/* 医疗声明 */}
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="flex items-start gap-3 py-4">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              本工具仅供参考，不能替代专业医疗建议。如有健康问题，请咨询医生。
            </p>
          </CardContent>
        </Card>

        {/* 最新记录卡片 */}
        {latestRecord && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4" />
                最新记录
              </CardTitle>
              <CardDescription>
                {format(new Date(latestRecord.measureTime), 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-red-500">{latestRecord.systolic}</div>
                    <div className="text-xs text-muted-foreground">收缩压</div>
                  </div>
                  <div className="text-2xl text-muted-foreground">/</div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-500">{latestRecord.diastolic}</div>
                    <div className="text-xs text-muted-foreground">舒张压</div>
                  </div>
                  <div className="text-sm text-muted-foreground">mmHg</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-green-600">{latestRecord.heartRate}</div>
                  <div className="text-xs text-muted-foreground">心率 (次/分)</div>
                </div>
                <BPCategoryBadge 
                  systolic={latestRecord.systolic} 
                  diastolic={latestRecord.diastolic} 
                />
                <div className="text-sm text-muted-foreground">
                  {formatArm(latestRecord.arm)} | {formatPosition(latestRecord.position)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 统计卡片 */}
        <BPStatsCards stats={stats} />

        {/* 趋势图表 */}
        <BPChart 
          records={filteredRecords} 
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
        />

        {/* 快速录入和最近记录 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 快速录入表单 */}
          <BPForm onSubmit={handleSubmit} />

          {/* 最近记录列表 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  最近记录
                </CardTitle>
                <Link href="/history">
                  <Button variant="ghost" size="sm">
                    查看全部
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentRecords.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  暂无记录，开始添加您的第一条血压记录吧
                </div>
              ) : (
                <div className="space-y-3">
                  {recentRecords.map((record) => (
                    <div 
                      key={record.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-center min-w-[80px]">
                          <div className="font-semibold">
                            {record.systolic}/{record.diastolic}
                          </div>
                          <div className="text-xs text-muted-foreground">mmHg</div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {record.heartRate} 次/分
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <BPCategoryBadge 
                          systolic={record.systolic} 
                          diastolic={record.diastolic} 
                        />
                        <div className="text-xs text-muted-foreground text-right min-w-[60px]">
                          {format(new Date(record.measureTime), 'MM/dd HH:mm', { locale: zhCN })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
