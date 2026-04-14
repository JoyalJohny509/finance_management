"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import type { ApplicationWithDetails, ApplicationStatus } from "@/lib/types/schemes"
import { format } from "date-fns"

interface MyApplicationsClientProps {
    applications: ApplicationWithDetails[]
}

export function MyApplicationsClient({ applications }: MyApplicationsClientProps) {
    const [selectedApp, setSelectedApp] = useState<ApplicationWithDetails | null>(null)
    const [isDetailsOpen, setIsDetailsOpen] = useState(false)

    const getStatusConfig = (status: ApplicationStatus) => {
        const config: Record<ApplicationStatus, { variant: "default" | "success" | "danger" | "info" | "warning"; color: string; label: string }> = {
            pending: { variant: "warning", color: "var(--color-warning)", label: "Pending" },
            submitted: { variant: "info", color: "var(--color-info)", label: "Submitted" },
            under_review: { variant: "info", color: "var(--color-info)", label: "Under Review" },
            forwarded_to_admin: { variant: "info", color: "var(--accent)", label: "Forwarded" },
            approved: { variant: "success", color: "var(--color-success)", label: "Approved" },
            rejected: { variant: "danger", color: "var(--color-danger)", label: "Rejected" },
        }
        return config[status] || { variant: "default" as const, color: "var(--text-tertiary)", label: status }
    }

    if (applications.length === 0) {
        return (
            <div className="empty-state">
                <svg className="empty-state-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.4 }}>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
                <div className="empty-state-title">No Applications Yet</div>
                <p className="empty-state-text">You haven&apos;t applied for any schemes yet.</p>
                <Button style={{ marginTop: 'var(--space-4)' }}>
                    <a href="/citizen/schemes">Browse Schemes</a>
                </Button>
            </div>
        )
    }

    return (
        <>
            <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {applications.map((app) => {
                    const statusConfig = getStatusConfig(app.status)
                    return (
                        <Card key={app.id}>
                            <CardHeader>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <CardTitle style={{ fontSize: 'var(--text-xl)' }}>{app.scheme?.title}</CardTitle>
                                        <CardDescription style={{ marginTop: 4 }}>{app.scheme?.category}</CardDescription>
                                    </div>
                                    <Badge variant={statusConfig.variant}>
                                        <span className="status-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: statusConfig.color }} />
                                        {statusConfig.label}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                    {/* Timeline */}
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-info-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-info)" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                            </div>
                                            {app.reviewed_at && (
                                                <>
                                                    <div style={{ width: 2, height: 32, background: 'var(--border-color)' }} />
                                                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: app.status === 'approved' ? 'var(--color-success-light)' : 'var(--color-danger-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <span style={{ color: statusConfig.color, fontSize: 14 }}>{app.status === 'approved' ? '✓' : '✗'}</span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                            <div>
                                                <p style={{ fontWeight: 500 }}>Application Submitted</p>
                                                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{format(new Date(app.submitted_at), 'PPP')}</p>
                                            </div>
                                            {app.reviewed_at && (
                                                <div>
                                                    <p style={{ fontWeight: 500 }}>{app.status === 'approved' ? 'Approved' : 'Rejected'}</p>
                                                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{format(new Date(app.reviewed_at), 'PPP')}</p>
                                                    {app.review_notes && <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)', fontStyle: 'italic' }}>&quot;{app.review_notes}&quot;</p>}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-color)' }}>
                                        <Button variant="outline" onClick={() => { setSelectedApp(app); setIsDetailsOpen(true) }}>View Details</Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>

            {/* Details Dialog */}
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent style={{ maxWidth: 640 }}>
                    <DialogHeader>
                        <DialogTitle>Application Details</DialogTitle>
                        <DialogDescription>Complete information about your application</DialogDescription>
                    </DialogHeader>
                    {selectedApp && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                            <div>
                                <h3 style={{ fontWeight: 600, fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>{selectedApp.scheme?.title}</h3>
                                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{selectedApp.scheme?.category}</p>
                                <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>{selectedApp.scheme?.description}</p>
                            </div>
                            <div>
                                <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>Status</p>
                                <Badge variant={getStatusConfig(selectedApp.status).variant}>{getStatusConfig(selectedApp.status).label}</Badge>
                            </div>
                            <div>
                                <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 'var(--space-2)' }}>Submitted Information</p>
                                <div style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                                    {Object.entries(selectedApp.application_data).map(([key, value]) => (
                                        <div key={key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                                            <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}:</span>
                                            <span>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {selectedApp.reviewed_at && (
                                <div style={{ background: selectedApp.status === 'approved' ? 'var(--color-success-light)' : 'var(--color-danger-light)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)' }}>
                                    <p style={{ fontSize: 'var(--text-sm)' }}><strong>Reviewed on:</strong> {format(new Date(selectedApp.reviewed_at), 'PPP')}</p>
                                    {selectedApp.review_notes && <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)', fontStyle: 'italic' }}>&quot;{selectedApp.review_notes}&quot;</p>}
                                </div>
                            )}
                            {selectedApp.status === 'pending' && (
                                <div style={{ background: 'var(--color-info-light)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', fontSize: 'var(--text-sm)', color: 'var(--color-info)' }}>
                                    Your application is pending review. You will be notified once it has been processed.
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
