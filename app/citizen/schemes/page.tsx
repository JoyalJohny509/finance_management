import { getActiveSchemes } from "@/lib/supabase/schemes"
import { createClient } from "@/lib/supabase/server"
import { SchemesClient } from "./schemes-client"

export const revalidate = 0

export default async function SchemesPage() {
    const schemes = await getActiveSchemes()
    const supabase = createClient()

    // Check if user is logged in
    const { data: { user } } = await supabase.auth.getUser()

    let citizenProfile = null
    if (user) {
        const { data: profile } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', user.id)
            .single()
        citizenProfile = profile
    }

    return (
        <SchemesClient
            schemes={schemes}
            user={user ? { id: user.id, email: user.email || '' } : null}
            citizenProfile={citizenProfile}
        />
    )
}
