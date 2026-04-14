'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface AggregatedStats {
    totalChecks: number
    eligibleCount: number
    topScheme: string
    activeRegion: string
}

export function CitizenInsights({ stats }: { stats: AggregatedStats }) {
    const conversionRate = stats.totalChecks > 0
        ? Math.round((stats.eligibleCount / stats.totalChecks) * 100)
        : 0

    return (
        <Card style={{ borderLeft: '4px solid var(--color-teal-500)' }}>
            <CardHeader style={{ paddingBottom: 'var(--space-2)' }}>
                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-lg)' }}>
                    👥 Citizen Services Impact
                    <Badge style={{ marginLeft: 'auto', fontWeight: 400, fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Aggregated
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid-4" style={{ paddingTop: 'var(--space-2)' }}>
                    <div>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Eligibility Checks</p>
                        <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, fontFamily: 'monospace' }}>{stats.totalChecks.toLocaleString()}</p>
                    </div>
                    <div>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Eligibility Rate</p>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
                            <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, fontFamily: 'monospace' }}>{conversionRate}%</p>
                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>({stats.eligibleCount})</span>
                        </div>
                    </div>
                    <div>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Most Popular Scheme</p>
                        <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={stats.topScheme}>{stats.topScheme}</p>
                    </div>
                    <div>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Top Region</p>
                        <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{stats.activeRegion}</p>
                    </div>
                </div>
                <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-2)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    📊 Real-time aggregation. Individual citizen data is shielded via RLS and never exposed here.
                </div>
            </CardContent>
        </Card>
    )
}
