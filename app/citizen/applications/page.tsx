import { getMyApplications } from "@/lib/supabase/applications"
import { MyApplicationsClient } from "./applications-client"

export const revalidate = 0

export default async function MyApplicationsPage() {
    const applications = await getMyApplications()

    return (
        <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div>
                <h1 className="heading" style={{ fontSize: 'var(--text-3xl)' }}>My Applications</h1>
                <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Track the status of your scheme applications</p>
            </div>
            <MyApplicationsClient applications={applications} />
        </div>
    )
}
