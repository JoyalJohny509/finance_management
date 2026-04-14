import { createClient } from "@/lib/supabase/server"
import { ApplicationReview } from "@/components/analyst/application-review"
import { getAllApplications } from "@/lib/supabase/applications"
import { getActiveSchemes } from "@/lib/supabase/schemes"

export const revalidate = 0

async function getApplicationData() {
    const applications = await getAllApplications()
    const activeSchemes = await getActiveSchemes()

    return {
        applications,
        reviewSchemes: activeSchemes.map(s => ({ id: s.id, title: s.title }))
    }
}

export default async function AnalystApplicationsPage() {
    const data = await getApplicationData()
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let userRole = 'analyst'
    if (user) {
        const { data: profile } = await supabase
            .from('user_profiles')
            .select('role')
            .eq('id', user.id)
            .single()
        if (profile) userRole = profile.role
    }

    return (
        <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div>
                <h1 className="heading" style={{ fontSize: 'var(--text-3xl)' }}>Application Management</h1>
                <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Review and process citizen applications for government schemes</p>
            </div>
            <ApplicationReview
                applications={data.applications}
                schemes={data.reviewSchemes}
                userRole={userRole}
            />
        </div>
    )
}
