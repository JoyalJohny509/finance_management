'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

export interface AuditLog {
    id: string
    user_email: string
    user_role: string
    action: string
    resource_type: string
    resource_id?: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    details?: any
    created_at: string
}

export interface AuditLogViewerProps {
    logs: AuditLog[]
}

export function AuditLogViewer({ logs }: AuditLogViewerProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [filterAction, setFilterAction] = useState<string>('all')

    const filteredLogs = logs.filter((log) => {
        const matchesSearch =
            log.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.resource_type.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesFilter = filterAction === 'all' || log.action === filterAction
        return matchesSearch && matchesFilter
    })

    const getActionVariant = (action: string): "default" | "success" | "info" | "warning" | "danger" => {
        switch (action) {
            case 'create': return 'success'
            case 'read': return 'info'
            case 'update': return 'warning'
            case 'delete': return 'danger'
            default: return 'default'
        }
    }

    const getRoleVariant = (role: string): "default" | "success" | "info" | "warning" | "danger" => {
        switch (role) {
            case 'super_admin': return 'danger'
            case 'admin': return 'warning'
            case 'analyst': return 'info'
            default: return 'default'
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>📋 Audit Logs</CardTitle>
                <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                        </svg>
                        <Input
                            placeholder="Search by user or resource..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ paddingLeft: 38 }}
                        />
                    </div>
                    <select className="select" value={filterAction} onChange={(e) => setFilterAction(e.target.value)} style={{ maxWidth: 200 }}>
                        <option value="all">All Actions</option>
                        <option value="create">Create</option>
                        <option value="read">Read</option>
                        <option value="update">Update</option>
                        <option value="delete">Delete</option>
                        <option value="login">Login</option>
                        <option value="logout">Logout</option>
                        <option value="config_change">Config Change</option>
                    </select>
                </div>
            </CardHeader>
            <CardContent>
                <div style={{ maxHeight: 600, overflow: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Timestamp</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>Resource</TableHead>
                                <TableHead>Details</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredLogs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 'var(--space-8)' }}>No audit logs found</TableCell>
                                </TableRow>
                            ) : (
                                filteredLogs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)' }}>
                                            {new Date(log.created_at).toLocaleString('en-IN')}
                                        </TableCell>
                                        <TableCell style={{ fontWeight: 500 }}>{log.user_email}</TableCell>
                                        <TableCell>
                                            <Badge variant={getRoleVariant(log.user_role)}>{log.user_role}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getActionVariant(log.action)}>{log.action}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span style={{ fontSize: 'var(--text-sm)' }}>
                                                {log.resource_type}
                                                {log.resource_id && (
                                                    <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-xs)', marginLeft: 4 }}>
                                                        ({log.resource_id.slice(0, 8)}...)
                                                    </span>
                                                )}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {log.details && (
                                                <details style={{ cursor: 'pointer' }}>
                                                    <summary style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>View</summary>
                                                    <pre style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', background: 'var(--bg-tertiary)', padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', overflow: 'auto', maxWidth: 300 }}>
                                                        {JSON.stringify(log.details, null, 2)}
                                                    </pre>
                                                </details>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    Showing {filteredLogs.length} of {logs.length} logs
                </div>
            </CardContent>
        </Card>
    )
}
