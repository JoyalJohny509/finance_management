"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function StaffLoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const { error } = await supabase.auth.signInWithPassword({ email, password })

        if (error) {
            alert(error.message)
            setLoading(false)
            return
        }

        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { data: profile } = await supabase
                .from('user_profiles')
                .select('role')
                .eq('id', user.id)
                .single()

            if (profile) {
                if (['admin', 'super_admin'].includes(profile.role)) {
                    router.push("/admin")
                } else {
                    router.push("/analyst/applications")
                }
            } else {
                router.push("/")
            }
        }
        router.refresh()
        setLoading(false)
    }

    return (
        <div style={{
            display: 'flex',
            minHeight: 'calc(100vh - 200px)',
            borderRadius: 'var(--radius-2xl)',
            overflow: 'hidden',
            margin: 'calc(-1 * var(--space-8)) calc(-1 * var(--space-4))',
        }}>
            {/* Left - Branding (dark navy variant for staff) */}
            <div className="hide-mobile" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 'var(--space-12)',
                position: 'relative',
                overflow: 'hidden',
                background: 'linear-gradient(135deg, var(--color-navy-950) 0%, var(--color-navy-800) 50%, var(--color-navy-700) 100%)',
                color: 'white',
            }}>
                <div style={{ position: 'absolute', top: -60, right: -60, width: 250, height: 250, borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)', filter: 'blur(70px)' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 'var(--space-6)',
                    }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                    </div>
                    <h1 style={{ fontSize: 'var(--text-4xl)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 'var(--space-4)' }}>
                        Internal Portal
                    </h1>
                    <p style={{ fontSize: 'var(--text-lg)', opacity: 0.7, maxWidth: 400, lineHeight: 1.6 }}>
                        Restricted access for authorized government staff. Review applications, analyze data, and manage the platform.
                    </p>
                </div>
            </div>

            {/* Right - Form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-8)', background: 'var(--bg-primary)' }}>
                <div className="animate-fadeInUp" style={{ width: '100%', maxWidth: 380 }}>
                    <Card>
                        <CardHeader style={{ textAlign: 'center' }}>
                            <CardTitle style={{ fontSize: 'var(--text-2xl)' }}>Staff Login</CardTitle>
                            <CardDescription>Restricted access for authorized staff only</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                <div className="form-group">
                                    <Label>Official Email ID</Label>
                                    <Input type="email" placeholder="name@gov.in" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                </div>
                                <div className="form-group">
                                    <Label>Secure Password</Label>
                                    <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                </div>
                                <Button type="submit" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? "Authenticating..." : "Secure Login"}
                                </Button>
                            </form>
                            <div style={{ marginTop: 'var(--space-4)', textAlign: 'center' }}>
                                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', marginBottom: 'var(--space-3)' }}>
                                    Unauthorized access is prohibited and monitored.
                                </p>
                                <a href="/login" style={{ fontSize: 'var(--text-sm)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                    Go to Citizen Login
                                </a>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
