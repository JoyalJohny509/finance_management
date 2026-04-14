'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export interface KPICardProps {
    title: string
    value: number
    unit?: 'currency' | 'number' | 'percentage'
    currency?: string
    trend?: {
        direction: 'up' | 'down' | 'stable'
        value: number
        label?: string
    }
    change?: {
        value: number
        period: string
    }
    className?: string
}

function formatValue(value: number, unit: string, currency: string) {
    switch (unit) {
        case 'currency':
            return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
        case 'percentage':
            return `${value.toFixed(1)}%`
        default:
            return new Intl.NumberFormat('en-IN').format(value)
    }
}

export function KPICard({ title, value, unit = 'number', currency = 'INR', trend, change, className }: KPICardProps) {
    const trendIcon = trend?.direction === 'up' ? '↑' : trend?.direction === 'down' ? '↓' : '→'
    const trendVariant = trend?.direction === 'up' ? 'success' : trend?.direction === 'down' ? 'danger' : 'default'
    const trendColor = trend?.direction === 'up' ? 'var(--color-success)' : trend?.direction === 'down' ? 'var(--color-danger)' : 'var(--text-tertiary)'

    return (
        <div className={`animate-fadeInUp ${className || ''}`}>
            <Card style={{ position: 'relative', overflow: 'hidden' }}>
                <CardHeader style={{ paddingBottom: 'var(--space-2)' }}>
                    <CardTitle style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-secondary)' }}>
                        {title}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>{formatValue(value, unit, currency)}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            {trend && (
                                <Badge variant={trendVariant as "default" | "success" | "danger"} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-xs)' }}>
                                    <span>{trendIcon}</span>
                                    <span>{trend.label || trend.direction}</span>
                                </Badge>
                            )}
                            {change && (
                                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                                    {change.value > 0 ? '+' : ''}{change.value.toFixed(1)}% {change.period}
                                </span>
                            )}
                        </div>
                    </div>
                </CardContent>
                {/* Bottom accent */}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
                    background: `linear-gradient(90deg, ${trendColor}, transparent)`,
                    borderRadius: '0 0 var(--radius-xl) var(--radius-xl)', opacity: 0.5,
                }} />
            </Card>
        </div>
    )
}
