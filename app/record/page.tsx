'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

import { Header } from '@/components/layout/header'
import { BPForm } from '@/components/blood-pressure/bp-form'
import { Button } from '@/components/ui/button'
import { useBloodPressure } from '@/hooks/use-blood-pressure'
import type { BloodPressureInput } from '@/lib/bp-types'
import { Toaster } from '@/components/ui/sonner'

export default function RecordPage() {
  const router = useRouter()
  const { add } = useBloodPressure()

  const handleSubmit = (data: BloodPressureInput) => {
    add(data)
    toast.success('血压记录已保存', {
      description: '您可以在历史记录中查看',
    })
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Toaster position="top-center" />
      
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* 返回按钮 */}
        <Link href="/">
          <Button variant="ghost" className="gap-2 mb-6">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Button>
        </Link>

        {/* 页面标题 */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">记录血压</h1>
          <p className="text-muted-foreground">
            请输入您的血压测量数据，建议每天定时测量
          </p>
        </div>

        {/* 录入表单 */}
        <BPForm onSubmit={handleSubmit} />

        {/* 测量建议 */}
        <div className="mt-8 p-4 rounded-lg bg-muted/50">
          <h3 className="font-medium mb-3">血压测量小贴士</h3>
          <ul className="text-sm text-muted-foreground space-y-2">
            <li>1. 测量前休息 5 分钟，保持放松状态</li>
            <li>2. 避免在运动、进食、饮酒、吸烟后立即测量</li>
            <li>3. 建议每天在相同时间测量（如早晨起床后、晚间睡前）</li>
            <li>4. 测量时手臂与心脏保持同一高度</li>
            <li>5. 每次测量 2-3 次，取平均值更准确</li>
          </ul>
        </div>
      </main>
    </div>
  )
}
