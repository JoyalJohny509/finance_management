import { createClient } from "@/lib/supabase/server"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendChart } from "@/components/dashboard/trend-chart"
import { InsightPanel } from "@/components/dashboard/insight-panel"
import { KPICard } from "@/components/dashboard/kpi-card"
import { Button } from "@/components/ui/button"

export const revalidate = 0

async function getDashboardData() {
    const supabase = createClient()

    const { data: metrics } = await supabase
        .from('financial_metrics')
        .select('*')
        .order('recorded_at', { ascending: true })
        .gte('recorded_at', new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString())

    const { data: insights } = await supabase
        .from('ai_insights')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

    const { data: forecasts } = await supabase
        .from('forecasts')
        .select('*')
        .order('forecast_date', { ascending: true })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const revenueData = metrics?.filter((m: any) => (m.metric_category || m.metric_type) === 'revenue').map((m: any) => ({
        date: m.recorded_at,
        value: m.value ?? m.metric_value ?? 0
    })) || []

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const expenditureData = metrics?.filter((m: any) => (m.metric_category || m.metric_type) === 'expenditure').map((m: any) => ({
        date: m.recorded_at,
        value: m.value ?? m.metric_value ?? 0
    })) || []

    const totalRevenue = revenueData.reduce((acc: number, curr: { value: number }) => acc + Number(curr.value), 0)
    const totalExpenditure = expenditureData.reduce((acc: number, curr: { value: number }) => acc + Number(curr.value), 0)
    const deficit = totalRevenue - totalExpenditure

    return {
        revenueData,
        expenditureData,
        insights: insights || [],
        kpis: { revenue: totalRevenue, expenditure: totalExpenditure, deficit },
        forecasts: forecasts || []
    }
}

export default async function AnalystDashboard() {
    const data = await getDashboardData()

    return (
        <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            {/* KPI Section */}
            <div className="grid grid-4">
                <KPICard
                    title="Total Revenue (YTD)"
                    value={data.kpis.revenue}
                    unit="currency"
                    trend={{ direction: 'up', value: 12.5, label: 'vs last year' }}
                />
                <KPICard
                    title="Total Expenditure (YTD)"
                    value={data.kpis.expenditure}
                    unit="currency"
                    trend={{ direction: 'up', value: 8.2, label: 'vs last year' }}
                />
                <KPICard
                    title="Fiscal Deficit"
                    value={data.kpis.deficit}
                    unit="currency"
                    trend={{ direction: data.kpis.deficit < 0 ? 'down' : 'up', value: 5.1 }}
                />
                <div className="card" style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 'var(--space-3)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-secondary)' }}>
                        ⚠️ Active Alerts
                    </div>
                    <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
                        {data.insights.filter((i: { severity: string }) => i.severity === 'high' || i.severity === 'critical').length}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>Requires immediate attention</div>
                </div>
            </div>

            <Separator />

            <Tabs defaultValue="overview">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
                        <TabsTrigger value="forecasts">Forecasts</TabsTrigger>
                    </TabsList>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <Button variant="outline" size="sm">🔄 Refresh Data</Button>
                        <Button size="sm">📈 Run AI Analysis</Button>
                    </div>
                </div>

                <TabsContent value="overview">
                    <div style={{ display: 'grid', gridTemplateColumns: '4fr 3fr', gap: 'var(--space-4)' }}>
                        <TrendChart
                            title="Revenue vs Expenditure"
                            data={data.revenueData}
                            type="area"
                            color="#0f766e"
                        />
                        <InsightPanel insights={data.insights} />
                    </div>
                </TabsContent>

                <TabsContent value="trends">
                    <div className="grid grid-2">
                        <TrendChart title="Revenue Trends" data={data.revenueData} type="line" color="#1e3a8a" />
                        <TrendChart title="Expenditure Trends" data={data.expenditureData} type="line" color="#b91c1c" />
                    </div>
                </TabsContent>

                <TabsContent value="forecasts">
                    <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                        <div className="empty-state-title">Forecasting Module</div>
                        <div className="empty-state-text">Visualization requires merging forecast data with historical trends.</div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
