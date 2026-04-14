"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface TrendChartProps {
    title: string
    description?: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any[]
    xAxisKey?: string
    lines?: { key: string; color: string }[]
}

export function TrendChart({ title, description, data, xAxisKey = 'label', lines }: TrendChartProps) {
    return (
        <div className="card" style={{ padding: 'var(--space-6)' }}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
                <h3 style={{
                    fontWeight: 600,
                    fontSize: 'var(--text-lg)',
                    color: 'var(--text-primary)',
                }}>
                    {title}
                </h3>
                {description && (
                    <p style={{
                        fontSize: 'var(--text-sm)',
                        color: 'var(--text-secondary)',
                        marginTop: 'var(--space-1)',
                    }}>
                        {description}
                    </p>
                )}
            </div>

            {data.length > 0 ? (
                <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                            <XAxis
                                dataKey={xAxisKey}
                                tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
                                axisLine={{ stroke: 'var(--border-color)' }}
                                tickLine={{ stroke: 'var(--border-color)' }}
                            />
                            <YAxis
                                tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
                                axisLine={{ stroke: 'var(--border-color)' }}
                                tickLine={{ stroke: 'var(--border-color)' }}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--bg-elevated)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--radius-lg)',
                                    boxShadow: 'var(--shadow-lg)',
                                    fontSize: 13,
                                }}
                            />
                            <Legend />
                            {lines?.map((line) => (
                                <Line
                                    key={line.key}
                                    type="monotone"
                                    dataKey={line.key}
                                    stroke={line.color}
                                    strokeWidth={2}
                                    dot={{ r: 3, fill: line.color }}
                                    activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                    <div className="empty-state-title">No chart data available</div>
                    <div className="empty-state-text">Data will appear once metrics are recorded.</div>
                </div>
            )}
        </div>
    )
}
