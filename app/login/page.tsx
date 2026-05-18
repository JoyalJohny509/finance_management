"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/components/auth-provider"

export default function LoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    const { user, role, isLoading: authLoading } = useAuth()

    // Redirect if already logged in
    useEffect(() => {
        if (!authLoading && user) {
            if (role && ['admin', 'super_admin'].includes(role)) {
                window.location.href = "/admin"
            } else {
                window.location.href = "/citizen/schemes"
            }
        }
    }, [user, authLoading, role])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password })

            if (error) {
                alert(error.message)
            } else {
                const { data: { user: authUser } } = await supabase.auth.getUser()
                if (authUser) {
                    const { data: profile } = await supabase
                        .from('user_profiles')
                        .select('role')
                        .eq('id', authUser.id)
                        .single()

                    const isDemoAdmin = authUser.email?.startsWith('admin') || authUser.email === 'jessemonu999@gmail.com'
                    const userRole = isDemoAdmin ? 'admin' : (profile?.role || 'public_user')

                    if (['admin', 'super_admin'].includes(userRole)) {
                        window.location.href = "/admin"
                    } else {
                        window.location.href = "/citizen/schemes"
                    }
                } else {
                    window.location.href = "/citizen/schemes"
                }
            }
        } catch (err: any) {
            alert(err.message || "An unexpected error occurred during login")
            console.error("Login error:", err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{
            display: 'flex',
            minHeight: 'calc(100vh - 200px)',
            borderRadius: 'var(--radius-2xl)',
            overflow: 'hidden',
            margin: 'calc(-1 * var(--space-8)) calc(-1 * var(--space-4))',
        }}>
            {/* Left side - Branding */}
            <div className="hide-mobile gradient-hero" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 'var(--space-12)',
                position: 'relative',
                overflow: 'hidden',
            }}>
                <div style={{
                    position: 'absolute',
                    top: -80,
                    right: -80,
                    width: 300,
                    height: 300,
                    borderRadius: '50%',
                    background: 'rgba(59, 130, 246, 0.15)',
                    filter: 'blur(80px)',
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: -50,
                    left: '20%',
                    width: 200,
                    height: 200,
                    borderRadius: '50%',
                    background: 'rgba(20, 184, 166, 0.1)',
                    filter: 'blur(60px)',
                }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{
                        fontSize: 'var(--text-4xl)',
                        fontWeight: 800,
                        letterSpacing: '-0.03em',
                        lineHeight: 1.1,
                        marginBottom: 'var(--space-4)',
                    }}>
                        Welcome Back
                    </h1>
                    <p style={{
                        fontSize: 'var(--text-lg)',
                        opacity: 0.8,
                        maxWidth: 400,
                        lineHeight: 1.6,
                    }}>
                        Access government schemes, track your applications, and manage your benefits — all in one place.
                    </p>
                </div>
            </div>

            {/* Right side - Form */}
            <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-8)',
                background: 'var(--bg-primary)',
            }}>
                <div className="animate-fadeInUp" style={{ width: '100%', maxWidth: 380 }}>
                    <Card>
                        <CardHeader>
                            <CardTitle style={{ fontSize: 'var(--text-2xl)' }}>Citizen Login</CardTitle>
                            <CardDescription>Access your benefits and track applications.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                <div className="form-group">
                                    <label className="label">Email</label>
                                    <Input
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="label">Password</label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="submit" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                            <span className="spinner" /> Signing in...
                                        </span>
                                    ) : "Sign In"}
                                </Button>
                            </form>
                            <div style={{ marginTop: 'var(--space-4)', textAlign: 'center' }}>
                                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>
                                    <p>Demo Citizen:</p>
                                    <p>citizen@gmail.com / password123</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
