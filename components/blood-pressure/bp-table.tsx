'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { MoreHorizontal, Pencil, Trash2, Download } from 'lucide-react'
import { toast } from 'sonner'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { BPCategoryBadge } from './bp-category-badge'
import { BPForm } from './bp-form'
import type { BloodPressureRecord, BloodPressureInput } from '@/lib/bp-types'
import { formatArm, formatPosition, exportToCSV, exportToJSON, downloadFile } from '@/lib/bp-utils'

interface BPTableProps {
  records: BloodPressureRecord[]
  onUpdate: (id: string, data: Partial<BloodPressureInput>) => void
  onDelete: (id: string) => void
}

export function BPTable({ records, onUpdate, onDelete }: BPTableProps) {
  const [editingRecord, setEditingRecord] = useState<BloodPressureRecord | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleEdit = (data: BloodPressureInput) => {
    if (editingRecord) {
      onUpdate(editingRecord.id, data)
      setEditingRecord(null)
      toast.success('记录已更新')
    }
  }

  const handleDelete = () => {
    if (deletingId) {
      onDelete(deletingId)
      setDeletingId(null)
      toast.success('记录已删除')
    }
  }

  const handleExportCSV = () => {
    const csv = exportToCSV(records)
    const filename = `血压记录_${format(new Date(), 'yyyyMMdd')}.csv`
    downloadFile(csv, filename, 'text/csv;charset=utf-8')
    toast.success('CSV 文件已导出')
  }

  const handleExportJSON = () => {
    const json = exportToJSON(records)
    const filename = `血压记录_${format(new Date(), 'yyyyMMdd')}.json`
    downloadFile(json, filename, 'application/json')
    toast.success('JSON 文件已导出')
  }

  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        暂无血压记录
      </div>
    )
  }

  return (
    <>
      {/* 导出按钮 */}
      <div className="flex justify-end gap-2 mb-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              导出数据
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleExportCSV}>
              导出为 CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportJSON}>
              导出为 JSON
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 数据表格 */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>测量时间</TableHead>
              <TableHead className="text-center">收缩压</TableHead>
              <TableHead className="text-center">舒张压</TableHead>
              <TableHead className="text-center">心率</TableHead>
              <TableHead>分类</TableHead>
              <TableHead className="hidden md:table-cell">测量方式</TableHead>
              <TableHead className="hidden lg:table-cell">备注</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-medium">
                  <div className="flex flex-col">
                    <span>{format(new Date(record.measureTime), 'MM/dd', { locale: zhCN })}</span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(record.measureTime), 'HH:mm', { locale: zhCN })}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-center font-semibold text-red-500">
                  {record.systolic}
                </TableCell>
                <TableCell className="text-center font-semibold text-blue-500">
                  {record.diastolic}
                </TableCell>
                <TableCell className="text-center">
                  {record.heartRate}
                </TableCell>
                <TableCell>
                  <BPCategoryBadge 
                    systolic={record.systolic} 
                    diastolic={record.diastolic} 
                  />
                </TableCell>
                <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                  {formatArm(record.arm)} / {formatPosition(record.position)}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-sm text-muted-foreground max-w-[150px] truncate">
                  {record.note || '-'}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">操作</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditingRecord(record)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        编辑
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => setDeletingId(record.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 编辑对话框 */}
      <Dialog open={!!editingRecord} onOpenChange={() => setEditingRecord(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑血压记录</DialogTitle>
          </DialogHeader>
          {editingRecord && (
            <BPForm 
              initialData={editingRecord} 
              onSubmit={handleEdit}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除这条血压记录吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
