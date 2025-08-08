'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProgressCardProps {
  title: string
  value: number
  target?: number
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: number
  icon?: React.ReactNode
  color?: 'primary' | 'success' | 'warning' | 'danger'
  className?: string
}

export function ProgressCard({
  title,
  value,
  target,
  unit = '',
  trend,
  trendValue,
  icon,
  color = 'primary',
  className,
}: ProgressCardProps) {
  const getColorClasses = () => {
    switch (color) {
      case 'success':
        return 'border-green-200 bg-green-50'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50'
      case 'danger':
        return 'border-red-200 bg-red-50'
      default:
        return 'border-blue-200 bg-blue-50'
    }
  }

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-green-600'
      case 'down':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const progress = target ? (value / target) * 100 : 0

  return (
    <Card className={cn('border-2', getColorClasses(), className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-800">
            {title}
          </CardTitle>
          {icon && <div className="text-gray-600">{icon}</div>}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Main Value */}
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-bold text-gray-900">
            {value.toLocaleString()}
          </span>
          {unit && (
            <span className="text-sm text-gray-600">{unit}</span>
          )}
        </div>

        {/* Progress Bar */}
        {target && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium text-gray-800">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="text-xs text-gray-500">
              {value} of {target.toLocaleString()} {unit}
            </div>
          </div>
        )}

        {/* Trend */}
        {trend && (
          <div className="flex items-center space-x-2">
            {getTrendIcon()}
            <span className={cn('text-sm font-medium', getTrendColor())}>
              {trend === 'up' ? '+' : ''}{trendValue?.toFixed(1)}%
            </span>
            <Badge variant="outline" className="text-xs">
              {trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable'}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
