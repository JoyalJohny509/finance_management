import { createClient } from "@/lib/supabase/server"
import { MetricCard } from "@/components/metric-card"
import { TrendChart } from "@/components/trend-chart"
import { Separator } from "@/components/ui/separator"
import { AnalyticsSection } from "@/components/analytics-section"
import Link from 'next/link'

export const revalidate = 3600

export default async function PublicDashboard() {
    const supabase = createClient()

    const { data: metrics, error } = await supabase
        .from('financial_metrics')
        .select('*')
        .order('recorded_at', { ascending: true })

    if (error) {
        console.error('Error fetching public metrics:', error)
        return (
            <div style={{ padding: 'var(--space-8)', color: 'var(--color-danger)', textAlign: 'center' }}>
                Failed to load public data. Please try again later.
            </div>
        )
    }

    const publicData = metrics || []
    const uniqueMetrics = Array.from(new Set(publicData.map(m => m.metric_name)))

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chartData = publicData.reduce((acc: any[], curr) => {
        const label = `FY${curr.fiscal_year} Q${curr.fiscal_quarter}`
        let existingPoint = acc.find(p => p.label === label)
        if (!existingPoint) {
            existingPoint = { label }
            acc.push(existingPoint)
        }
        existingPoint[curr.metric_name] = curr.value ?? curr.metric_value ?? 0
        return acc
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }, []).sort((a: any, b: any) => a.label.localeCompare(b.label))

    // Category breakdown for pie chart
    const categoryBreakdown = publicData.reduce((acc: Record<string, number>, curr) => {
        const cat = curr.metric_category || curr.metric_type || 'other'
        acc[cat] = (acc[cat] || 0) + (curr.value ?? curr.metric_value ?? 0)
        return acc
    }, {})

    const pieData = Object.entries(categoryBreakdown).map(([name, value]) => ({ name, value: Math.abs(value as number) }))

    const kpis = uniqueMetrics.map(name => {
        const history = publicData.filter(d => d.metric_name === name).sort((a, b) =>
            new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
        )
        if (history.length === 0) return null
        const latest = history[0]
        const previous = history[1]
        let trend: "up" | "down" | "neutral" = "neutral"
        const val = latest.value ?? latest.metric_value ?? 0
        const prevVal = previous ? (previous.value ?? previous.metric_value ?? 0) : null
        if (prevVal !== null) {
            if (val > prevVal) trend = "up"
            else if (val < prevVal) trend = "down"
        }
        return {
            name: latest.metric_name,
            value: val,
            unit: (latest.metric_category || latest.metric_type) === 'gdp' || (latest.metric_category || latest.metric_type) === 'inflation' || (latest.metric_category || latest.metric_type) === 'deficit' ? 'Percentage' : 'INR',
            trend,
            date: new Date(latest.recorded_at).toLocaleDateString()
        }
    }).filter(Boolean)

    return (
        <div className="animate-fadeInUp">
            {/* Hero Section */}
            <div className="gradient-hero" style={{
                borderRadius: 'var(--radius-2xl)',
                padding: 'var(--space-12) var(--space-8)',
                marginBottom: 'var(--space-8)',
                position: 'relative',
                overflow: 'hidden',
            }}>
                <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.15)', filter: 'blur(60px)' }} />
                <div style={{ position: 'absolute', bottom: -40, left: '30%', width: 160, height: 160, borderRadius: '50%', background: 'rgba(20, 184, 166, 0.1)', filter: 'blur(50px)' }} />

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{
                        fontSize: 'clamp(2rem, 5vw, 3rem)',
                        fontWeight: 800,
                        letterSpacing: '-0.03em',
                        lineHeight: 1.1,
                        marginBottom: 'var(--space-4)',
                    }}>
                        Financial Dashboard
                    </h1>
                    <p style={{
                        fontSize: 'var(--text-xl)',
                        opacity: 0.8,
                        maxWidth: 600,
                        lineHeight: 1.5,
                    }}>
                        Public transparency report and scheme management for the citizens of India.
                    </p>
                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)', flexWrap: 'wrap' }}>
                        <Link href="/citizen/schemes">
                            <button className="btn btn-lg" style={{
                                background: 'rgba(255,255,255,0.15)',
                                backdropFilter: 'blur(10px)',
                                border: '1px solid rgba(255,255,255,0.25)',
                                color: 'white',
                            }}>
                                Browse Schemes →
                            </button>
                        </Link>
                        <Link href="/login">
                            <button className="btn btn-lg" style={{
                                background: 'white',
                                color: 'var(--color-navy-900)',
                                fontWeight: 600,
                            }}>
                                Get Started
                            </button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-3 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {kpis.map((kpi: any) => (
                    <MetricCard
                        key={kpi.name}
                        title={kpi.name}
                        value={`${kpi.unit === 'INR' ? '₹' : ''}${(kpi.value || 0).toLocaleString()} ${kpi.unit !== 'INR' ? kpi.unit : ''}`}
                        description={`Last updated: ${kpi.date}`}
                        trend={kpi.trend}
                        trendValue={kpi.trend !== "neutral" ? "vs last quarter" : undefined}
                    />
                ))}
                {kpis.length === 0 && (
                    <div style={{ gridColumn: '1 / -1' }}>
                        <div className="empty-state">
                            <div className="empty-state-title">No public metrics available currently</div>
                            <div className="empty-state-text">Financial metrics will appear here once published.</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Charts Section */}
            <TrendChart
                title="Historical Performance Trends"
                description="Fiscal Year Quarterly Performance (Public Data)"
                data={chartData}
                xAxisKey="label"
                lines={uniqueMetrics.map((name, i) => ({
                    key: name as string,
                    color: `hsl(${210 + (i * 30)}, 70%, 50%)`
                }))}
            />

            <Separator />

            {/* Analytics Section */}
            <AnalyticsSection
                chartData={chartData}
                pieData={pieData}
                uniqueMetrics={uniqueMetrics as string[]}
            />

            <Separator />

            {/* Transparency Notice */}
            <div className="card-glass" style={{
                padding: 'var(--space-6)',
                borderRadius: 'var(--radius-xl)',
            }}>
                <h3 style={{
                    fontWeight: 600,
                    fontSize: 'var(--text-lg)',
                    marginBottom: 'var(--space-2)',
                }}>
                    🏛️ Government Data Transparency
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    This dashboard displays official financial metrics approved for public release.
                    The data is sourced directly from the Ministry&apos;s central database.
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
                    <Link href="/login">
                        <button className="btn btn-outline btn-sm">Staff Login</button>
                    </Link>
                    <Link href="/citizen/schemes">
                        <button className="btn btn-ghost btn-sm">View Schemes →</button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
