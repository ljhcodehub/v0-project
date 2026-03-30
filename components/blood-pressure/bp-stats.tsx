'use client'

import { Heart, Activity, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { BPStats } from '@/lib/bp-types'
import { BPCategoryBadge } from './bp-category-badge'

interface BPStatsCardsProps {
  stats: BPStats
  className?: string
}

export function BPStatsCards({ stats, className }: BPStatsCardsProps) {
  if (stats.count === 0) {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">
            暂无数据，请先添加血压记录
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={className}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 平均血压 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均血压</CardTitle>
            <Heart className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.avgSystolic}/{stats.avgDiastolic}
              <span className="text-sm font-normal text-muted-foreground ml-1">mmHg</span>
            </div>
            <div className="mt-2">
              <BPCategoryBadge systolic={stats.avgSystolic} diastolic={stats.avgDiastolic} />
            </div>
          </CardContent>
        </Card>

        {/* 平均心率 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均心率</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.avgHeartRate}
              <span className="text-sm font-normal text-muted-foreground ml-1">次/分</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              范围: {stats.minHeartRate} - {stats.maxHeartRate} 次/分
            </p>
          </CardContent>
        </Card>

        {/* 最高血压 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">最高血压</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.maxSystolic}/{stats.maxDiastolic}
              <span className="text-sm font-normal text-muted-foreground ml-1">mmHg</span>
            </div>
            <div className="mt-2">
              <BPCategoryBadge systolic={stats.maxSystolic} diastolic={stats.maxDiastolic} />
            </div>
          </CardContent>
        </Card>

        {/* 最低血压 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">最低血压</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.minSystolic}/{stats.minDiastolic}
              <span className="text-sm font-normal text-muted-foreground ml-1">mmHg</span>
            </div>
            <div className="mt-2">
              <BPCategoryBadge systolic={stats.minSystolic} diastolic={stats.minDiastolic} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 记录次数和分类分布 */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-sm font-medium">血压分类统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <span className="text-muted-foreground">共 {stats.count} 条记录</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <CategoryStat 
              label="正常" 
              count={stats.categoryDistribution.normal} 
              total={stats.count}
              colorClass="bg-green-500"
            />
            <CategoryStat 
              label="偏高" 
              count={stats.categoryDistribution.elevated} 
              total={stats.count}
              colorClass="bg-yellow-500"
            />
            <CategoryStat 
              label="高血压1级" 
              count={stats.categoryDistribution.hypertension1} 
              total={stats.count}
              colorClass="bg-orange-500"
            />
            <CategoryStat 
              label="高血压2级" 
              count={stats.categoryDistribution.hypertension2} 
              total={stats.count}
              colorClass="bg-red-500"
            />
            <CategoryStat 
              label="高血压3级" 
              count={stats.categoryDistribution.hypertension3} 
              total={stats.count}
              colorClass="bg-red-700"
            />
            <CategoryStat 
              label="低血压" 
              count={stats.categoryDistribution.low} 
              total={stats.count}
              colorClass="bg-purple-500"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface CategoryStatProps {
  label: string
  count: number
  total: number
  colorClass: string
}

function CategoryStat({ label, count, total, colorClass }: CategoryStatProps) {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0
  
  return (
    <div className="text-center p-3 rounded-lg bg-muted/50">
      <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${colorClass}`} />
      <div className="text-lg font-semibold">{count}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-xs text-muted-foreground">({percentage}%)</div>
    </div>
  )
}
