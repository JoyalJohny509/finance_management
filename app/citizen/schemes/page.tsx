import { getActiveSchemes } from "@/lib/supabase/schemes"
import { createClient } from "@/lib/supabase/server"
import { SchemesClient } from "./schemes-client"

export const revalidate = 0

export default async function SchemesPage() {
    const schemes = await getActiveSchemes()
    const supabase = createClient()

    // Check if user is logged in
    const { data: { user } } = await supabase.auth.getUser()

    // citizenProfile fetching removed since it is no longer used

    return (
        <SchemesClient
            schemes={schemes}
            user={user ? { id: user.id, email: user.email || '' } : null}
        />
    )
}
