"use client"

import { useState } from "react"
import {
    BarChart, Bar, PieChart, Pie, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts'

const CHART_COLORS = [
    'hsl(210, 70%, 50%)', 'hsl(150, 65%, 45%)', 'hsl(30, 85%, 55%)',
    'hsl(270, 60%, 55%)', 'hsl(350, 70%, 55%)', 'hsl(180, 60%, 45%)',
    'hsl(60, 70%, 45%)', 'hsl(310, 55%, 50%)',
]

interface AnalyticsSectionProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chartData: any[]
    pieData: { name: string; value: number }[]
    uniqueMetrics: string[]
}

export function AnalyticsSection({ chartData, pieData, uniqueMetrics }: AnalyticsSectionProps) {
    const [activeTab, setActiveTab] = useState<'bar' | 'pie' | 'area'>('bar')

    const tabs = [
        { id: 'bar' as const, label: '📊 Bar Comparison', icon: '📊' },
        { id: 'pie' as const, label: '🥧 Category Split', icon: '🥧' },
        { id: 'area' as const, label: '📈 Area Trends', icon: '📈' },
    ]

    return (
        <div className="card" style={{ padding: 'var(--space-6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                <div>
                    <h3 style={{ fontWeight: 700, fontSize: 'var(--text-xl)', letterSpacing: '-0.01em' }}>
                        📊 Analytics Dashboard
                    </h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 2 }}>
                        Interactive visualizations of financial data
                    </p>
                </div>
            </div>

            {/* Tab Buttons */}
            <div style={{
                display: 'flex',
                gap: 'var(--space-1)',
                padding: 4,
                background: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-lg)',
                marginBottom: 'var(--space-6)',
            }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            flex: 1,
                            padding: 'var(--space-2) var(--space-3)',
                            borderRadius: 'var(--radius-md)',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 'var(--text-sm)',
                            fontWeight: activeTab === tab.id ? 600 : 400,
                            background: activeTab === tab.id ? 'var(--bg-elevated)' : 'transparent',
                            color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                            boxShadow: activeTab === tab.id ? 'var(--shadow-sm)' : 'none',
                            transition: 'all 0.2s',
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {chartData.length === 0 && pieData.length === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                    <div className="empty-state-title">No analytics data available</div>
                    <div className="empty-state-text">Analytics will appear once financial metrics are recorded.</div>
                </div>
            ) : (
                <div style={{ width: '100%', height: 400 }}>
                    {/* Bar Chart */}
                    {activeTab === 'bar' && (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                <XAxis dataKey="label" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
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
                                {uniqueMetrics.map((metric, i) => (
                                    <Bar
                                        key={metric}
                                        dataKey={metric}
                                        fill={CHART_COLORS[i % CHART_COLORS.length]}
                                        radius={[4, 4, 0, 0]}
                                        opacity={0.85}
                                    />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    )}

                    {/* Pie Chart */}
                    {activeTab === 'pie' && (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={140}
                                    paddingAngle={3}
                                    dataKey="value"
                                    nameKey="name"
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                >
                                    {pieData.map((_, i) => (
                                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                                    contentStyle={{
                                        background: 'var(--bg-elevated)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: 'var(--radius-lg)',
                                        boxShadow: 'var(--shadow-lg)',
                                        fontSize: 13,
                                    }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}

                    {/* Area Chart */}
                    {activeTab === 'area' && (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                                <defs>
                                    {uniqueMetrics.map((metric, i) => (
                                        <linearGradient key={metric} id={`gradient-${i}`} x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={0.3} />
                                            <stop offset="95%" stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={0} />
                                        </linearGradient>
                                    ))}
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                <XAxis dataKey="label" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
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
                                {uniqueMetrics.map((metric, i) => (
                                    <Area
                                        key={metric}
                                        type="monotone"
                                        dataKey={metric}
                                        stroke={CHART_COLORS[i % CHART_COLORS.length]}
                                        fill={`url(#gradient-${i})`}
                                        strokeWidth={2}
                                    />
                                ))}
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            )}
        </div>
    )
}
