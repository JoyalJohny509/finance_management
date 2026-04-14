'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export interface SystemHealthProps {
    health: {
        database: {
            status: 'healthy' | 'degraded' | 'down'
            responseTime: number
            connections: number
        }
        aiService: {
            status: 'healthy' | 'degraded' | 'down'
            responseTime: number
            lastCheck: string
        }
        application: {
            status: 'healthy' | 'degraded' | 'down'
            uptime: number
            memoryUsage: number
        }
    }
}

export function SystemHealth({ health }: SystemHealthProps) {
    const getStatusConfig = (status: 'healthy' | 'degraded' | 'down') => {
        switch (status) {
            case 'healthy': return { icon: '✅', variant: 'success' as const, label: 'Operational' }
            case 'degraded': return { icon: '⚠️', variant: 'warning' as const, label: 'Degraded' }
            case 'down': return { icon: '🔴', variant: 'danger' as const, label: 'Down' }
        }
    }

    const formatUptime = (seconds: number) => {
        const days = Math.floor(seconds / 86400)
        const hours = Math.floor((seconds % 86400) / 3600)
        const minutes = Math.floor((seconds % 3600) / 60)
        if (days > 0) return `${days}d ${hours}h`
        if (hours > 0) return `${hours}h ${minutes}m`
        return `${minutes}m`
    }

    const services = [
        {
            name: 'Database', icon: '🗄️', status: health.database.status,
            metrics: [
                { label: 'Response Time', value: `${health.database.responseTime}ms` },
                { label: 'Connections', value: health.database.connections.toString() },
            ],
        },
        {
            name: 'AI Service', icon: '🤖', status: health.aiService.status,
            metrics: [
                { label: 'Response Time', value: `${health.aiService.responseTime}ms` },
                { label: 'Last Check', value: new Date(health.aiService.lastCheck).toLocaleTimeString('en-IN') },
            ],
        },
        {
            name: 'Application', icon: '📊', status: health.application.status,
            metrics: [
                { label: 'Uptime', value: formatUptime(health.application.uptime) },
                { label: 'Memory', value: `${health.application.memoryUsage.toFixed(1)}%` },
            ],
        },
    ]

    const allHealthy = health.database.status === 'healthy' && health.aiService.status === 'healthy' && health.application.status === 'healthy'

    return (
        <Card>
            <CardHeader>
                <CardTitle style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>📊 System Health</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid-3">
                    {services.map((service, index) => {
                        const config = getStatusConfig(service.status)
                        return (
                            <div key={service.name} className="animate-fadeInUp" style={{
                                border: '1px solid var(--border-color)',
                                borderRadius: 'var(--radius-lg)',
                                padding: 'var(--space-4)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 'var(--space-3)',
                                animationDelay: `${index * 100}ms`,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                        <span>{service.icon}</span>
                                        <h4 style={{ fontWeight: 600 }}>{service.name}</h4>
                                    </div>
                                    <Badge variant={config.variant}>
                                        {config.icon} {config.label}
                                    </Badge>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                                    {service.metrics.map((metric) => (
                                        <div key={metric.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>{metric.label}</span>
                                            <span style={{ fontWeight: 500 }}>{metric.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-tertiary)' }}>
                    <h4 style={{ fontWeight: 600, fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>Overall System Status</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        {allHealthy ? (
                            <>
                                <span>✅</span>
                                <span style={{ fontSize: 'var(--text-sm)' }}>All systems operational</span>
                            </>
                        ) : (
                            <>
                                <span>⚠️</span>
                                <span style={{ fontSize: 'var(--text-sm)' }}>Some systems require attention</span>
                            </>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
