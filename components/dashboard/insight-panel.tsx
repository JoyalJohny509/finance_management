'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical'

export interface InsightPanelProps {
    insights: Array<{
        id: string
        title: string
        insight: string
        severity: SeverityLevel
        confidence: number
        recommendation?: string
        created_at: string
    }>
    maxItems?: number
}

export function InsightPanel({ insights, maxItems = 5 }: InsightPanelProps) {
    const displayedInsights = insights.slice(0, maxItems)

    const getSeverityConfig = (severity: SeverityLevel) => {
        switch (severity) {
            case 'critical': return { icon: '⚠️', variant: 'danger' as const, bgColor: 'var(--color-danger-light)' }
            case 'high': return { icon: '🔶', variant: 'warning' as const, bgColor: 'var(--color-warning-light)' }
            case 'medium': return { icon: 'ℹ️', variant: 'info' as const, bgColor: 'var(--color-info-light)' }
            case 'low':
            default: return { icon: '💡', variant: 'success' as const, bgColor: 'var(--color-success-light)' }
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    💡 AI Insights
                </CardTitle>
            </CardHeader>
            <CardContent style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {displayedInsights.length === 0 ? (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', textAlign: 'center', padding: 'var(--space-8) 0' }}>
                        No insights available at this time.
                    </p>
                ) : (
                    displayedInsights.map((insight, index) => {
                        const config = getSeverityConfig(insight.severity)
                        return (
                            <div
                                key={insight.id}
                                className="animate-fadeInUp"
                                style={{
                                    borderRadius: 'var(--radius-lg)',
                                    border: '1px solid var(--border-color)',
                                    padding: 'var(--space-4)',
                                    background: config.bgColor,
                                    animationDelay: `${index * 100}ms`,
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                                    <span style={{ fontSize: 18, marginTop: 2 }}>{config.icon}</span>
                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
                                            <h4 style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{insight.title}</h4>
                                            <Badge variant={config.variant} style={{ fontSize: 'var(--text-xs)' }}>
                                                {insight.severity}
                                            </Badge>
                                        </div>
                                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{insight.insight}</p>
                                        {insight.recommendation && (
                                            <div style={{ marginTop: 'var(--space-2)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--border-color)' }}>
                                                <p style={{ fontSize: 'var(--text-xs)', fontWeight: 500 }}>Recommendation:</p>
                                                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>{insight.recommendation}</p>
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                                            <span>Confidence: {insight.confidence.toFixed(1)}%</span>
                                            <span>{new Date(insight.created_at).toLocaleDateString('en-IN')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}
            </CardContent>
        </Card>
    )
}
