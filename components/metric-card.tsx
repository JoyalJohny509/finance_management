"use client"

interface MetricCardProps {
    title: string
    value: string
    description?: string
    trend?: "up" | "down" | "neutral"
    trendValue?: string
}

export function MetricCard({ title, value, description, trend, trendValue }: MetricCardProps) {
    const trendColor = trend === 'up' ? 'var(--color-success)' : trend === 'down' ? 'var(--color-danger)' : 'var(--text-tertiary)'
    const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'
    const trendBg = trend === 'up' ? 'var(--color-success-light)' : trend === 'down' ? 'var(--color-danger-light)' : 'var(--bg-tertiary)'

    return (
        <div className="card" style={{
            padding: 'var(--space-6)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            cursor: 'default',
        }}>
            <div style={{
                fontSize: 'var(--text-sm)',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                marginBottom: 'var(--space-3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}>
                <span>{title}</span>
                {trend && trend !== 'neutral' && (
                    <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        color: trendColor,
                        background: trendBg,
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                    }}>
                        {trendIcon} {trendValue}
                    </span>
                )}
            </div>

            <div style={{
                fontSize: 'var(--text-2xl)',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
                marginBottom: 'var(--space-1)',
            }}>
                {value}
            </div>

            {description && (
                <div style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-tertiary)',
                }}>
                    {description}
                </div>
            )}

            {/* Bottom accent line */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 3,
                background: trend === 'up'
                    ? 'linear-gradient(90deg, var(--color-success), transparent)'
                    : trend === 'down'
                        ? 'linear-gradient(90deg, var(--color-danger), transparent)'
                        : 'linear-gradient(90deg, var(--accent), transparent)',
                borderRadius: '0 0 var(--radius-xl) var(--radius-xl)',
                opacity: 0.6,
            }} />
        </div>
    )
}
