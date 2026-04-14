"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { hasRole, ROLES, UserRole } from "@/lib/auth/rbac"
import { createClient } from "@/lib/supabase/client"
import { useState } from "react"

export function MainNav() {
    const pathname = usePathname()
    const { user, role, isLoading } = useAuth()
    const supabase = createClient()
    const [mobileOpen, setMobileOpen] = useState(false)

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        window.location.href = '/'
    }

    if (isLoading) {
        return (
            <header style={{
                height: 64,
                borderBottom: '1px solid var(--border-color)',
                background: 'var(--bg-primary)'
            }} />
        )
    }

    interface NavItem {
        title: string
        href: string
        requiredRole: UserRole
        showAlways: boolean
        requireAuth?: boolean
    }

    const navItems: NavItem[] = [
        { title: "Overview", href: "/", requiredRole: ROLES.PUBLIC, showAlways: true },
        { title: "Schemes & Eligibility", href: "/citizen/schemes", requiredRole: ROLES.PUBLIC, showAlways: true },
        { title: "My Applications", href: "/citizen/applications", requiredRole: ROLES.PUBLIC, showAlways: false, requireAuth: true },
        { title: "Analyst Workspace", href: "/analyst", requiredRole: ROLES.ANALYST, showAlways: false },
        { title: "Applications", href: "/analyst/applications", requiredRole: ROLES.ANALYST, showAlways: false },
        { title: "Admin Console", href: "/admin", requiredRole: ROLES.ADMIN, showAlways: false },
    ]

    const visibleItems = navItems.filter(item => {
        const canView = item.showAlways || hasRole(role || undefined, item.requiredRole)
        const needsAuth = item.requireAuth && !user
        return canView && !needsAuth
    })

    const isActive = (href: string) =>
        pathname === href || (href !== '/' && pathname?.startsWith(href))

    return (
        <>
            <header className="glass-strong" style={{
                position: 'sticky',
                top: 0,
                zIndex: 100,
                borderBottom: '1px solid var(--border-color)',
            }}>
                <div className="container" style={{
                    display: 'flex',
                    alignItems: 'center',
                    height: 64,
                }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginRight: 'var(--space-8)' }}>
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, var(--color-navy-900), var(--color-blue-600))',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: 'var(--text-xs)',
                            boxShadow: 'var(--shadow-glow)',
                            letterSpacing: '0.05em',
                        }}>
                            FP
                        </div>
                        <Link href="/" className="hide-mobile" style={{
                            display: 'flex',
                            flexDirection: 'column',
                            lineHeight: 1.2,
                        }}>
                            <span style={{
                                fontSize: 'var(--text-lg)',
                                fontWeight: 700,
                                letterSpacing: '-0.02em',
                                color: 'var(--text-primary)',
                            }}>Finance Platform</span>
                            <span style={{
                                fontSize: '10px',
                                fontWeight: 600,
                                color: 'var(--text-tertiary)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.12em',
                            }}>Gov-Tech Demo</span>
                        </Link>
                    </div>

                    {/* Desktop Nav */}
                    <nav className="hide-mobile" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-1)',
                        flex: 1,
                    }}>
                        {visibleItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                style={{
                                    padding: 'var(--space-2) var(--space-3)',
                                    fontSize: 'var(--text-sm)',
                                    fontWeight: isActive(item.href) ? 600 : 500,
                                    color: isActive(item.href) ? 'var(--accent)' : 'var(--text-secondary)',
                                    borderRadius: 'var(--radius-md)',
                                    background: isActive(item.href) ? 'var(--accent-bg)' : 'transparent',
                                    transition: 'all 0.2s',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {item.title}
                            </Link>
                        ))}
                    </nav>

                    {/* Auth Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginLeft: 'auto' }}>
                        {user ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                <div className="hide-mobile" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>
                                        {user.email?.split('@')[0]}
                                    </span>
                                    <span className="badge badge-primary" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                        {role?.replace('_', ' ')}
                                    </span>
                                </div>
                                <button
                                    onClick={handleSignOut}
                                    className="btn btn-ghost btn-sm"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                    <span className="hide-mobile">Sign Out</span>
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                <Link href="/login">
                                    <button className="btn btn-outline btn-sm">Citizen Login</button>
                                </Link>
                                <Link href="/signup" className="hide-mobile">
                                    <button className="btn btn-primary btn-sm">Sign Up</button>
                                </Link>
                                <Link href="/staff-login" className="hide-mobile">
                                    <button className="btn btn-ghost btn-sm">Staff Access</button>
                                </Link>
                            </div>
                        )}

                        {/* Mobile hamburger */}
                        <button
                            className="show-mobile btn btn-ghost btn-icon"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            aria-label="Toggle menu"
                            style={{ display: 'none' }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                {mobileOpen ? (
                                    <>
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </>
                                ) : (
                                    <>
                                        <line x1="3" y1="6" x2="21" y2="6" />
                                        <line x1="3" y1="12" x2="21" y2="12" />
                                        <line x1="3" y1="18" x2="21" y2="18" />
                                    </>
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile slide-out drawer */}
            {mobileOpen && (
                <>
                    <div
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'var(--bg-overlay)',
                            zIndex: 99,
                        }}
                        onClick={() => setMobileOpen(false)}
                    />
                    <nav
                        className="animate-slideInRight"
                        style={{
                            position: 'fixed',
                            top: 0,
                            right: 0,
                            bottom: 0,
                            width: 280,
                            background: 'var(--bg-elevated)',
                            borderLeft: '1px solid var(--border-color)',
                            padding: 'var(--space-6)',
                            zIndex: 100,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 'var(--space-2)',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-4)' }}>
                            <button className="btn btn-ghost btn-icon" onClick={() => setMobileOpen(false)}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>
                        {visibleItems.map(item => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                style={{
                                    padding: 'var(--space-3) var(--space-4)',
                                    borderRadius: 'var(--radius-lg)',
                                    fontWeight: isActive(item.href) ? 600 : 400,
                                    color: isActive(item.href) ? 'var(--accent)' : 'var(--text-primary)',
                                    background: isActive(item.href) ? 'var(--accent-bg)' : 'transparent',
                                    transition: 'all 0.2s',
                                    fontSize: 'var(--text-base)',
                                }}
                            >
                                {item.title}
                            </Link>
                        ))}
                    </nav>
                </>
            )}
        </>
    )
}
