import { createClient } from "@/lib/supabase/server"
import { UserManagement } from "@/components/admin/user-management"
import { SchemeManagement } from "@/components/admin/scheme-management"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getAllSchemes } from "@/lib/supabase/schemes"
import { ApplicationReview } from "@/components/analyst/application-review"
import { getAllApplications } from "@/lib/supabase/applications"
import { getActiveSchemes } from "@/lib/supabase/schemes"
import { updateUserRole, toggleUserActive, createUser } from "@/app/admin/actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const revalidate = 0

async function getAdminData() {
    const supabase = createClient()
    const { data: users } = await supabase.from('user_profiles').select('*').order('created_at', { ascending: false })
    const schemes = await getAllSchemes()
    const applications = await getAllApplications()
    const activeSchemes = await getActiveSchemes()

    return {
        users: users || [],
        schemes,
        applications,
        reviewSchemes: activeSchemes.map(s => ({ id: s.id, title: s.title }))
    }
}

export default async function AdminPage() {
    const data = await getAdminData()

    return (
        <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div>
                <h1 className="heading" style={{ fontSize: 'var(--text-3xl)' }}>Admin Console</h1>
                <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>System management and final approvals</p>
            </div>

            <Tabs defaultValue="approvals">
                <TabsList>
                    <TabsTrigger value="approvals">Approvals & Review</TabsTrigger>
                    <TabsTrigger value="schemes">Schemes</TabsTrigger>
                    <TabsTrigger value="workshop">Staff Workshop</TabsTrigger>
                    <TabsTrigger value="users">User Management</TabsTrigger>
                </TabsList>

                <TabsContent value="approvals">
                    <ApplicationReview
                        applications={data.applications}
                        schemes={data.reviewSchemes}
                        userRole="admin"
                    />
                </TabsContent>

                <TabsContent value="schemes">
                    <SchemeManagement schemes={data.schemes} />
                </TabsContent>

                <TabsContent value="users">
                    <UserManagement
                        users={data.users}
                        onUpdateRole={updateUserRole}
                        onToggleActive={toggleUserActive}
                        onCreateUser={createUser}
                    />
                </TabsContent>

                <TabsContent value="workshop">
                    <Card>
                        <CardHeader>
                            <CardTitle>Staff Internal Workshop</CardTitle>
                            <CardDescription>Internal HR and Financial Services for Ministry Staff</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                                <span style={{ fontSize: 48, opacity: 0.4 }}>🕐</span>
                                <h3 className="empty-state-title" style={{ fontStyle: 'italic', textDecoration: 'underline' }}>
                                    Coming Soon: Leave Applications & Salary Checks
                                </h3>
                                <p className="empty-state-text">Integrating internal ministry HR systems...</p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
