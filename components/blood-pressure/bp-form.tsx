'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { CalendarIcon, Heart, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import type { BloodPressureInput, BloodPressureRecord } from '@/lib/bp-types'
import { BPCategoryBadge } from './bp-category-badge'

interface BPFormProps {
  onSubmit: (data: BloodPressureInput) => void
  initialData?: BloodPressureRecord
  isLoading?: boolean
}

export function BPForm({ onSubmit, initialData, isLoading = false }: BPFormProps) {
  const [systolic, setSystolic] = useState(initialData?.systolic?.toString() || '')
  const [diastolic, setDiastolic] = useState(initialData?.diastolic?.toString() || '')
  const [heartRate, setHeartRate] = useState(initialData?.heartRate?.toString() || '')
  const [measureTime, setMeasureTime] = useState<Date>(
    initialData ? new Date(initialData.measureTime) : new Date()
  )
  const [arm, setArm] = useState<'left' | 'right'>(initialData?.arm || 'left')
  const [position, setPosition] = useState<'sitting' | 'lying' | 'standing'>(
    initialData?.position || 'sitting'
  )
  const [note, setNote] = useState(initialData?.note || '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const systolicNum = parseInt(systolic) || 0
  const diastolicNum = parseInt(diastolic) || 0
  const showCategory = systolicNum > 0 && diastolicNum > 0

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    const sys = parseInt(systolic)
    const dia = parseInt(diastolic)
    const hr = parseInt(heartRate)

    if (!systolic || isNaN(sys)) {
      newErrors.systolic = '请输入收缩压'
    } else if (sys < 60 || sys > 250) {
      newErrors.systolic = '收缩压范围: 60-250 mmHg'
    }

    if (!diastolic || isNaN(dia)) {
      newErrors.diastolic = '请输入舒张压'
    } else if (dia < 40 || dia > 150) {
      newErrors.diastolic = '舒张压范围: 40-150 mmHg'
    }

    if (!heartRate || isNaN(hr)) {
      newErrors.heartRate = '请输入心率'
    } else if (hr < 40 || hr > 200) {
      newErrors.heartRate = '心率范围: 40-200 次/分钟'
    }

    if (sys && dia && sys <= dia) {
      newErrors.systolic = '收缩压必须大于舒张压'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    onSubmit({
      systolic: parseInt(systolic),
      diastolic: parseInt(diastolic),
      heartRate: parseInt(heartRate),
      measureTime,
      arm,
      position,
      note: note.trim() || undefined,
    })

    // 重置表单
    if (!initialData) {
      setSystolic('')
      setDiastolic('')
      setHeartRate('')
      setMeasureTime(new Date())
      setNote('')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-red-500" />
          {initialData ? '编辑血压记录' : '记录血压'}
        </CardTitle>
        <CardDescription>
          请输入您的血压测量数据
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 血压数值输入 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="systolic" className="flex items-center gap-1">
                收缩压 <span className="text-xs text-muted-foreground">(高压)</span>
              </Label>
              <div className="relative">
                <Input
                  id="systolic"
                  type="number"
                  placeholder="120"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className={cn('text-lg font-medium pr-16', errors.systolic && 'border-destructive')}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  mmHg
                </span>
              </div>
              {errors.systolic && (
                <p className="text-xs text-destructive">{errors.systolic}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="diastolic" className="flex items-center gap-1">
                舒张压 <span className="text-xs text-muted-foreground">(低压)</span>
              </Label>
              <div className="relative">
                <Input
                  id="diastolic"
                  type="number"
                  placeholder="80"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className={cn('text-lg font-medium pr-16', errors.diastolic && 'border-destructive')}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  mmHg
                </span>
              </div>
              {errors.diastolic && (
                <p className="text-xs text-destructive">{errors.diastolic}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="heartRate" className="flex items-center gap-1">
                <Activity className="h-4 w-4" />
                心率
              </Label>
              <div className="relative">
                <Input
                  id="heartRate"
                  type="number"
                  placeholder="72"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  className={cn('text-lg font-medium pr-16', errors.heartRate && 'border-destructive')}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  次/分
                </span>
              </div>
              {errors.heartRate && (
                <p className="text-xs text-destructive">{errors.heartRate}</p>
              )}
            </div>
          </div>

          {/* 实时血压分类显示 */}
          {showCategory && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <span className="text-sm text-muted-foreground">血压分类:</span>
              <BPCategoryBadge systolic={systolicNum} diastolic={diastolicNum} showDescription />
            </div>
          )}

          {/* 测量时间和其他选项 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>测量时间</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !measureTime && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {measureTime ? (
                      format(measureTime, 'PPP HH:mm', { locale: zhCN })
                    ) : (
                      <span>选择时间</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={measureTime}
                    onSelect={(date) => date && setMeasureTime(date)}
                    initialFocus
                  />
                  <div className="p-3 border-t">
                    <Input
                      type="time"
                      value={format(measureTime, 'HH:mm')}
                      onChange={(e) => {
                        const [hours, minutes] = e.target.value.split(':').map(Number)
                        const newDate = new Date(measureTime)
                        newDate.setHours(hours, minutes)
                        setMeasureTime(newDate)
                      }}
                    />
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>测量手臂</Label>
              <Select value={arm} onValueChange={(v) => setArm(v as 'left' | 'right')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">左臂</SelectItem>
                  <SelectItem value="right">右臂</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>测量体位</Label>
              <Select value={position} onValueChange={(v) => setPosition(v as 'sitting' | 'lying' | 'standing')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sitting">坐位</SelectItem>
                  <SelectItem value="lying">卧位</SelectItem>
                  <SelectItem value="standing">站位</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 备注 */}
          <div className="space-y-2">
            <Label htmlFor="note">备注 (可选)</Label>
            <Textarea
              id="note"
              placeholder="记录其他相关信息，如用药情况、身体状况等..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
            />
          </div>

          {/* 提交按钮 */}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? '保存中...' : initialData ? '更新记录' : '保存记录'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
