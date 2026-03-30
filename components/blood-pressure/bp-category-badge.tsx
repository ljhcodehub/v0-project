'use client'

import { cn } from '@/lib/utils'
import { getBPCategoryInfo } from '@/lib/bp-utils'

interface BPCategoryBadgeProps {
  systolic: number
  diastolic: number
  className?: string
  showDescription?: boolean
}

export function BPCategoryBadge({ 
  systolic, 
  diastolic, 
  className,
  showDescription = false 
}: BPCategoryBadgeProps) {
  const info = getBPCategoryInfo(systolic, diastolic)
  
  return (
    <div className={cn('inline-flex flex-col', className)}>
      <span 
        className={cn(
          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
          info.bgColor,
          info.textColor
        )}
      >
        {info.label}
      </span>
      {showDescription && (
        <span className="text-xs text-muted-foreground mt-1">
          {info.description}
        </span>
      )}
    </div>
  )
}
