"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function SignupPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [fullName, setFullName] = useState("")
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: { data: { full_name: fullName } },
            })
            if (error) {
                alert(error.message)
            } else {
                alert("Account created! Please check your email/log in.")
                router.push("/login")
            }
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "An error occurred"
            alert(message)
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
            {/* Left - Branding */}
            <div className="hide-mobile gradient-hero" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 'var(--space-12)',
                position: 'relative',
                overflow: 'hidden',
            }}>
                <div style={{ position: 'absolute', top: -60, right: -60, width: 250, height: 250, borderRadius: '50%', background: 'rgba(20, 184, 166, 0.15)', filter: 'blur(70px)' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: 'var(--text-4xl)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 'var(--space-4)' }}>
                        Join the Platform
                    </h1>
                    <p style={{ fontSize: 'var(--text-lg)', opacity: 0.8, maxWidth: 400, lineHeight: 1.6 }}>
                        Create your citizen account to access government schemes and track your welfare applications.
                    </p>
                </div>
            </div>

            {/* Right - Form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-8)', background: 'var(--bg-primary)' }}>
                <div className="animate-fadeInUp" style={{ width: '100%', maxWidth: 400 }}>
                    <Card>
                        <CardHeader>
                            <CardTitle style={{ fontSize: 'var(--text-2xl)', textAlign: 'center' }}>Citizen Registration</CardTitle>
                            <CardDescription style={{ textAlign: 'center' }}>Create an account to access benefits</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                <div className="form-group">
                                    <Label>Full Name</Label>
                                    <Input type="text" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                                </div>
                                <div className="form-group">
                                    <Label>Email</Label>
                                    <Input type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                </div>
                                <div className="form-group">
                                    <Label>Password</Label>
                                    <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                                </div>
                                <Button type="submit" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? "Creating Account..." : "Create Account"}
                                </Button>
                            </form>
                            <div style={{ textAlign: 'center', marginTop: 'var(--space-4)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-color)' }}>
                                <a href="/login" style={{ fontSize: 'var(--text-sm)', color: 'var(--accent)' }}>
                                    Already have an account? Login here
                                </a>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
