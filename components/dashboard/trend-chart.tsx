'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export interface TrendChartProps {
    title: string
    data: Array<{
        date: string
        value: number
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [key: string]: any
    }>
    dataKey?: string
    valueFormatter?: (value: number) => string
    type?: 'line' | 'area'
    color?: string
    height?: number
    showGrid?: boolean
    showLegend?: boolean
}

export function TrendChart({
    title, data, dataKey = 'value', valueFormatter,
    type = 'line', color = '#1e3a8a', height = 300, showGrid = true, showLegend = false,
}: TrendChartProps) {
    const formatValue = (value: number) => valueFormatter ? valueFormatter(value) : new Intl.NumberFormat('en-IN').format(value)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-3)',
                    boxShadow: 'var(--shadow-lg)',
                }}>
                    <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{new Date(label).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{formatValue(payload[0].value)}</p>
                </div>
            )
        }
        return null
    }

    const commonElements = (
        <>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />}
            <XAxis
                dataKey="date"
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--border-color)' }}
            />
            <YAxis tickFormatter={formatValue} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={{ stroke: 'var(--border-color)' }} />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
        </>
    )

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={height}>
                    {type === 'area' ? (
                        <AreaChart data={data}>
                            {commonElements}
                            <Area type="monotone" dataKey={dataKey} stroke={color} fill={color} fillOpacity={0.2} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                        </AreaChart>
                    ) : (
                        <LineChart data={data}>
                            {commonElements}
                            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                        </LineChart>
                    )}
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
