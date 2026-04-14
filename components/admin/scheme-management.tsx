"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import type { SchemeWithStats, SchemeStatus } from "@/lib/types/schemes"
import { useRouter } from "next/navigation"

interface SchemeManagementProps {
    schemes: SchemeWithStats[]
}

export function SchemeManagement({ schemes: initialSchemes }: SchemeManagementProps) {
    const router = useRouter()
    const schemes = initialSchemes
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [editingScheme, setEditingScheme] = useState<SchemeWithStats | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const [formData, setFormData] = useState({
        title: "", category: "", description: "", benefits_description: "",
        eligibility_criteria: "Occupation: \nMax Annual Income: \nResidence: ",
        required_documents: "", status: "draft" as SchemeStatus
    })

    const resetForm = () => {
        setFormData({
            title: "", category: "", description: "", benefits_description: "",
            eligibility_criteria: "Occupation: \nMax Annual Income: \nResidence: ",
            required_documents: "", status: "draft"
        })
        setEditingScheme(null)
    }

    const handleEdit = (scheme: SchemeWithStats) => {
        setEditingScheme(scheme)
        setFormData({
            title: scheme.title, category: scheme.category, description: scheme.description,
            benefits_description: scheme.benefits_description, eligibility_criteria: scheme.eligibility_criteria,
            required_documents: scheme.required_documents?.join('\n') || '', status: scheme.status
        })
        setIsCreateOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        try {
            const schemeData = {
                title: formData.title, category: formData.category, description: formData.description,
                benefits_description: formData.benefits_description, eligibility_criteria: formData.eligibility_criteria,
                required_documents: formData.required_documents.split('\n').filter(Boolean), status: formData.status
            }
            const url = editingScheme ? `/api/schemes/${editingScheme.id}` : '/api/schemes'
            const method = editingScheme ? 'PUT' : 'POST'
            const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(schemeData) })
            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || 'Failed to save scheme')
            }
            setIsCreateOpen(false)
            resetForm()
            router.refresh()
        } catch (error: unknown) {
            alert(error instanceof Error ? error.message : "An error occurred")
        } finally { setIsLoading(false) }
    }

    const handleToggleStatus = async (id: string, currentStatus: SchemeStatus) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
        try {
            const response = await fetch(`/api/schemes/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) })
            if (!response.ok) throw new Error('Failed to toggle status')
            router.refresh()
        } catch (error: unknown) { alert(error instanceof Error ? error.message : "An error occurred") }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this scheme?')) return
        try {
            const response = await fetch(`/api/schemes/${id}`, { method: 'DELETE' })
            if (!response.ok) throw new Error('Failed to delete scheme')
            router.refresh()
        } catch (error: unknown) { alert(error instanceof Error ? error.message : "An error occurred") }
    }

    const getStatusBadge = (status: SchemeStatus) => {
        const variants: Record<SchemeStatus, "default" | "success" | "warning"> = { active: "success", inactive: "default", draft: "warning" }
        return <Badge variant={variants[status]}>{status.toUpperCase()}</Badge>
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>Scheme Management</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Create and manage government schemes</p>
                </div>
                <Button onClick={() => { resetForm(); setIsCreateOpen(true) }}>+ Create Scheme</Button>
            </div>

            <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) resetForm() }}>
                <DialogContent style={{ maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }}>
                    <DialogHeader>
                        <DialogTitle>{editingScheme ? 'Edit Scheme' : 'Create New Scheme'}</DialogTitle>
                        <DialogDescription>{editingScheme ? 'Update scheme details' : 'Add a new government scheme or subsidy'}</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                            <div className="form-group"><Label>Scheme Title</Label><Input value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
                            <div className="form-group"><Label>Category</Label><Input value={formData.category || ''} onChange={(e) => setFormData({ ...formData, category: e.target.value })} /></div>
                        </div>
                        <div className="form-group"><Label>Description *</Label><Textarea required rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
                        <div className="form-group"><Label>Benefits Description *</Label><Textarea required rows={3} placeholder="₹6000 per year&#10;Direct Bank Transfer" value={formData.benefits_description} onChange={(e) => setFormData({ ...formData, benefits_description: e.target.value })} /></div>
                        <div className="form-group"><Label>Eligibility Criteria *</Label><Textarea required rows={5} placeholder='Occupation: &#10;Max Annual Income: &#10;Residence: ' value={formData.eligibility_criteria} onChange={(e) => setFormData({ ...formData, eligibility_criteria: e.target.value })} style={{ fontFamily: 'monospace', fontSize: 'var(--text-sm)' }} /></div>
                        <div className="form-group"><Label>Required Documents (one per line)</Label><Textarea rows={3} placeholder="Aadhar Card&#10;PAN Card&#10;Income Certificate" value={formData.required_documents} onChange={(e) => setFormData({ ...formData, required_documents: e.target.value })} /></div>
                        <div className="form-group">
                            <Label>Status *</Label>
                            <select className="select" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as SchemeStatus })}>
                                <option value="draft">Draft</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : editingScheme ? 'Update' : 'Create'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Card>
                <CardHeader>
                    <CardTitle>All Schemes</CardTitle>
                    <CardDescription>Manage all government schemes and subsidies</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead style={{ textAlign: 'right' }}>Applications</TableHead>
                                <TableHead style={{ textAlign: 'right' }}>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {schemes.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No schemes found. Create your first scheme to get started.</TableCell>
                                </TableRow>
                            ) : (
                                schemes.map((scheme) => (
                                    <TableRow key={scheme.id}>
                                        <TableCell style={{ fontWeight: 500 }}>{scheme.title}</TableCell>
                                        <TableCell style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{scheme.category}</TableCell>
                                        <TableCell>{getStatusBadge(scheme.status)}</TableCell>
                                        <TableCell style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
                                                <span style={{ fontWeight: 500 }}>{scheme.application_count || 0}</span>
                                                {scheme.pending_count ? <Badge>{scheme.pending_count} pending</Badge> : null}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
                                                <Button variant="ghost" size="icon" onClick={() => handleToggleStatus(scheme.id, scheme.status)} title={scheme.status === 'active' ? 'Deactivate' : 'Activate'}>
                                                    {scheme.status === 'active' ? '🟢' : '⚪'}
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(scheme)}>✏️</Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(scheme.id)} style={{ color: 'var(--color-danger)' }}>🗑️</Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
