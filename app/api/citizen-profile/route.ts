import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
    try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: profile, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', user.id)
            .single()

        if (error && error.code !== 'PGRST116') {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }

        return NextResponse.json(profile || {})
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : 'Failed to fetch profile'
        return NextResponse.json({ error: msg }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()

        const profileData = {
            id: user.id,
            email: user.email,
            full_name: body.full_name,
            date_of_birth: body.date_of_birth || null,
            gender: body.gender || null,
            phone: body.phone || null,
            aadhaar_last4: body.aadhaar_last4 || null,
            state: body.state || null,
            district: body.district || null,
            pin_code: body.pin_code || null,
            residence_type: body.residence_type || null,
            occupation: body.occupation || null,
            annual_income: body.annual_income ? parseInt(body.annual_income) : null,
            category: body.category || null,
            disability_status: body.disability_status || false,
            bpl_status: body.bpl_status || false,
            updated_at: new Date().toISOString(),
        }

        const { data, error } = await supabase
            .from('user_profiles')
            .upsert(profileData, { onConflict: 'id' })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }

        return NextResponse.json(data, { status: 200 })
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : 'Failed to save profile'
        return NextResponse.json({ error: msg }, { status: 500 })
    }
}
