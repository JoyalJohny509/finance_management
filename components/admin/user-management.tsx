'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { UserRole } from '@/lib/auth/rbac'

export interface UserProfile {
    id: string
    email: string
    full_name: string | null
    role: UserRole
    department: string | null
    is_active: boolean
    created_at: string
}

export interface UserManagementProps {
    users: UserProfile[]
    onUpdateRole?: (userId: string, newRole: UserRole) => Promise<void>
    onToggleActive?: (userId: string, isActive: boolean) => Promise<void>
    onCreateUser?: (data: { email: string; fullName: string; role: UserRole }) => Promise<unknown>
}

export function UserManagement({ users, onUpdateRole, onToggleActive, onCreateUser }: UserManagementProps) {
    const [isLoading, setIsLoading] = useState<string | null>(null)
    const [isCreating, setIsCreating] = useState(false)
    const [showInviteDialog, setShowInviteDialog] = useState(false)
    const [newUser, setNewUser] = useState({ email: '', fullName: '', role: 'analyst' as UserRole })

    const handleRoleChange = async (userId: string, newRole: UserRole) => {
        if (!onUpdateRole) return
        setIsLoading(userId)
        try { await onUpdateRole(userId, newRole) }
        catch (error: unknown) { alert(`Failed to update role: ${error instanceof Error ? error.message : "An error occurred"}`) }
        finally { setIsLoading(null) }
    }

    const handleToggleActive = async (userId: string, isActive: boolean) => {
        if (!onToggleActive) return
        setIsLoading(userId)
        try { await onToggleActive(userId, !isActive) }
        catch (error: unknown) { alert(`Failed to update status: ${error instanceof Error ? error.message : "An error occurred"}`) }
        finally { setIsLoading(null) }
    }

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!onCreateUser) return
        setIsCreating(true)
        try {
            await onCreateUser(newUser)
            setShowInviteDialog(false)
            setNewUser({ email: '', fullName: '', role: 'analyst' })
            alert("User created successfully!")
        } catch (error: unknown) { alert(`Failed to create user: ${error instanceof Error ? error.message : "An error occurred"}`) }
        finally { setIsCreating(false) }
    }

    const roleOptions: UserRole[] = ['public_user', 'analyst', 'admin', 'super_admin']

    return (
        <Card>
            <CardHeader>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <CardTitle style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        👥 User Management
                    </CardTitle>
                    <Button variant="outline" size="sm" onClick={() => setShowInviteDialog(true)}>
                        + Invite User
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 'var(--space-8)' }}>No users found</TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div style={{ fontWeight: 500 }}>{user.full_name || 'N/A'}</div>
                                        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{user.email}</div>
                                    </TableCell>
                                    <TableCell style={{ fontSize: 'var(--text-sm)' }}>{user.department || 'N/A'}</TableCell>
                                    <TableCell>
                                        <select
                                            className="select"
                                            value={user.role}
                                            onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                                            disabled={isLoading === user.id}
                                            style={{ fontSize: 'var(--text-sm)', padding: '4px 8px' }}
                                        >
                                            {roleOptions.map((role) => (
                                                <option key={role} value={role}>{role}</option>
                                            ))}
                                        </select>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={user.is_active ? 'success' : 'default'}>
                                            {user.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                                        {new Date(user.created_at).toLocaleDateString('en-IN')}
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="outline" size="sm" onClick={() => handleToggleActive(user.id, user.is_active)} disabled={isLoading === user.id}>
                                            {isLoading === user.id ? '...' : (user.is_active ? 'Deactivate' : 'Activate')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
                <div style={{ marginTop: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    🛡️ Total Users: {users.length}
                </div>
            </CardContent>

            <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Invite New User</DialogTitle>
                        <DialogDescription>Create a new account for a staff member or citizen.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        <div className="form-group">
                            <Label>Full Name</Label>
                            <Input value={newUser.fullName} onChange={e => setNewUser({ ...newUser, fullName: e.target.value })} placeholder="Jane Doe" required />
                        </div>
                        <div className="form-group">
                            <Label>Email Address</Label>
                            <Input type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} placeholder="jane@example.com" required />
                        </div>
                        <div className="form-group">
                            <Label>Role</Label>
                            <select className="select" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}>
                                {roleOptions.map((role) => (
                                    <option key={role} value={role}>{role}</option>
                                ))}
                            </select>
                        </div>
                        <div style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                            Default password will be set to: <strong>TemporaryPassword123!</strong>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setShowInviteDialog(false)}>Cancel</Button>
                            <Button type="submit" disabled={isCreating}>{isCreating ? "Creating..." : "Create User"}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </Card>
    )
}
