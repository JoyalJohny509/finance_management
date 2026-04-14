"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { ApplicationWithDetails, ApplicationStatus } from "@/lib/types/schemes"
import { useRouter } from "next/navigation"
import { format } from "date-fns"

interface ApplicationReviewProps {
    applications: ApplicationWithDetails[]
    schemes: Array<{ id: string; title: string }>
    userRole: string
}

export function ApplicationReview({ applications: initialApplications, schemes, userRole }: ApplicationReviewProps) {
    const router = useRouter()
    const [applications] = useState(initialApplications)
    const [selectedApp, setSelectedApp] = useState<ApplicationWithDetails | null>(null)
    const [isReviewOpen, setIsReviewOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [reviewNotes, setReviewNotes] = useState("")
    const [filterStatus, setFilterStatus] = useState<ApplicationStatus | "all">("all")
    const [filterScheme, setFilterScheme] = useState<string>("all")

    const handleReview = async (status: ApplicationStatus) => {
        if (!selectedApp) return
        setIsLoading(true)
        try {
            const response = await fetch(`/api/applications/${selectedApp.id}/review`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, review_notes: reviewNotes })
            })
            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || 'Failed to review application')
            }
            setIsReviewOpen(false)
            setSelectedApp(null)
            setReviewNotes("")
            router.refresh()
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "An error occurred"
            alert(message)
        } finally {
            setIsLoading(false)
        }
    }

    const openReviewDialog = (app: ApplicationWithDetails) => {
        setSelectedApp(app)
        setReviewNotes(app.review_notes || "")
        setIsReviewOpen(true)
    }

    const getStatusConfig = (status: ApplicationStatus) => {
        const config: Record<ApplicationStatus, { variant: "default" | "success" | "danger" | "warning" | "info"; label: string }> = {
            pending: { variant: "warning", label: "Pending" },
            submitted: { variant: "info", label: "Submitted" },
            under_review: { variant: "info", label: "Under Review" },
            forwarded_to_admin: { variant: "warning", label: "Forwarded" },
            approved: { variant: "success", label: "Approved" },
            rejected: { variant: "danger", label: "Rejected" },
        }
        return config[status] || { variant: "default" as const, label: status }
    }

    const filteredApplications = applications.filter(app => {
        if (filterStatus !== "all" && app.status !== filterStatus) return false
        if (filterScheme !== "all" && app.scheme_id !== filterScheme) return false
        return true
    })

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        Application Review
                        <Badge>Viewing as: <span style={{ fontWeight: 600, textTransform: 'capitalize', marginLeft: 4 }}>{userRole.replace('_', ' ')}</span></Badge>
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Review and approve citizen applications</p>
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent style={{ display: 'flex', gap: 'var(--space-4)' }}>
                    <div style={{ flex: 1 }} className="form-group">
                        <Label>Status</Label>
                        <select className="select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as ApplicationStatus | "all")}>
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="submitted">Submitted</option>
                            <option value="under_review">Under Review</option>
                            <option value="forwarded_to_admin">Forwarded to Admin</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>
                    <div style={{ flex: 1 }} className="form-group">
                        <Label>Scheme</Label>
                        <select className="select" value={filterScheme} onChange={(e) => setFilterScheme(e.target.value)}>
                            <option value="all">All Schemes</option>
                            {schemes.map(scheme => (
                                <option key={scheme.id} value={scheme.id}>{scheme.title}</option>
                            ))}
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Applications Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Applications ({filteredApplications.length})</CardTitle>
                    <CardDescription>Click on an application to review</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Citizen</TableHead>
                                <TableHead>Scheme</TableHead>
                                <TableHead>Submitted</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredApplications.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No applications found</TableCell>
                                </TableRow>
                            ) : (
                                filteredApplications.map((app) => {
                                    const config = getStatusConfig(app.status)
                                    return (
                                        <TableRow key={app.id} style={{ cursor: 'pointer' }} onClick={() => openReviewDialog(app)}>
                                            <TableCell style={{ fontWeight: 500 }}>{app.citizen?.full_name || app.citizen?.email || 'Unknown'}</TableCell>
                                            <TableCell style={{ fontSize: 'var(--text-sm)' }}>{app.scheme?.title || 'Unknown Scheme'}</TableCell>
                                            <TableCell style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{format(new Date(app.submitted_at), 'MMM dd, yyyy')}</TableCell>
                                            <TableCell><Badge variant={config.variant}>{config.label}</Badge></TableCell>
                                            <TableCell style={{ textAlign: 'right' }}>
                                                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); openReviewDialog(app) }}>Review</Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Review Dialog */}
            <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
                <DialogContent style={{ maxWidth: 720, maxHeight: '90vh', overflowY: 'auto' }}>
                    <DialogHeader>
                        <DialogTitle>Review Application</DialogTitle>
                        <DialogDescription>Review and approve or reject this application</DialogDescription>
                    </DialogHeader>
                    {selectedApp && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                <div>
                                    <Label style={{ color: 'var(--text-secondary)' }}>Citizen</Label>
                                    <p style={{ fontWeight: 500 }}>{selectedApp.citizen?.full_name || selectedApp.citizen?.email}</p>
                                </div>
                                <div>
                                    <Label style={{ color: 'var(--text-secondary)' }}>Submitted</Label>
                                    <p style={{ fontWeight: 500 }}>{format(new Date(selectedApp.submitted_at), 'PPP')}</p>
                                </div>
                            </div>
                            <div>
                                <Label style={{ color: 'var(--text-secondary)' }}>Scheme</Label>
                                <p style={{ fontWeight: 500, fontSize: 'var(--text-lg)' }}>{selectedApp.scheme?.title}</p>
                                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{selectedApp.scheme?.category}</p>
                            </div>
                            <div>
                                <Label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Application Details</Label>
                                <div style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                                    {Object.entries(selectedApp.application_data).map(([key, value]) => (
                                        <div key={key} style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}:</span>
                                            <span>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <Label style={{ color: 'var(--text-secondary)' }}>Current Status</Label>
                                <div style={{ marginTop: 4 }}>
                                    <Badge variant={getStatusConfig(selectedApp.status).variant}>{getStatusConfig(selectedApp.status).label}</Badge>
                                </div>
                            </div>
                            <div className="form-group">
                                <Label htmlFor="notes">Review Notes</Label>
                                <Textarea
                                    id="notes" rows={4}
                                    placeholder="Add your review notes here..."
                                    value={reviewNotes}
                                    onChange={(e) => setReviewNotes(e.target.value)}
                                    disabled={selectedApp.status === 'approved' || selectedApp.status === 'rejected'}
                                />
                            </div>
                            {selectedApp.reviewed_by && (
                                <div style={{ background: 'var(--color-info-light)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)' }}>
                                    <Label style={{ color: 'var(--color-info)' }}>Previous Review</Label>
                                    <p style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                                        Reviewed by {selectedApp.reviewer?.full_name || selectedApp.reviewer?.email} on{' '}
                                        {selectedApp.reviewed_at && format(new Date(selectedApp.reviewed_at), 'PPP')}
                                    </p>
                                    {selectedApp.review_notes && (
                                        <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)', fontStyle: 'italic' }}>&quot;{selectedApp.review_notes}&quot;</p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsReviewOpen(false)}>Close</Button>
                        {selectedApp && selectedApp.status !== 'approved' && selectedApp.status !== 'rejected' && (
                            <>
                                <Button variant="destructive" onClick={() => handleReview('rejected')} disabled={isLoading || !reviewNotes.trim()}>
                                    ✗ Reject
                                </Button>
                                {userRole === 'analyst' ? (
                                    <Button onClick={() => handleReview('forwarded_to_admin')} disabled={isLoading || !reviewNotes.trim()}
                                        style={{ background: 'var(--color-warning)', color: 'white' }}>
                                        → Forward to Admin
                                    </Button>
                                ) : (
                                    <Button onClick={() => handleReview('approved')} disabled={isLoading || !reviewNotes.trim()}
                                        style={{ background: 'var(--color-success)', color: 'white' }}>
                                        ✓ Approve & Disburse
                                    </Button>
                                )}
                            </>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
