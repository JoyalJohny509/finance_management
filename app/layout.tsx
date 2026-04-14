import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/components/auth-provider"
import { MainNav } from "@/components/main-nav"
import "./globals.css"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
    title: {
        template: '%s | Ministry of Finance',
        default: 'Ministry of Finance | Government of India',
    },
    description: "Official Financial Data & Analytics Platform — Transparent governance through technology",
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={inter.variable} style={{ fontFamily: 'var(--font-sans)' }}>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="light"
                    enableSystem
                    disableTransitionOnChange
                >
                    <AuthProvider>
                        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                            {/* Gov Banner */}
                            <div className="gov-banner">
                                <div className="container">
                                    An Official Government of India Platform
                                </div>
                            </div>

                            <MainNav />

                            <main className="flex-1" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-8)' }}>
                                <div className="container">
                                    {children}
                                </div>
                            </main>

                            <footer style={{
                                borderTop: '1px solid var(--border-color)',
                                background: 'var(--bg-secondary)',
                                marginTop: 'var(--space-12)'
                            }}>
                                <div className="container" style={{
                                    padding: 'var(--space-8) var(--space-4)',
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: 'var(--space-4)',
                                    fontSize: 'var(--text-sm)',
                                    color: 'var(--text-secondary)'
                                }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Ministry of Finance</span>
                                        <span style={{ fontSize: 'var(--text-xs)' }}>Government of India</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
                                        <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Privacy Policy</span>
                                        <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Terms of Use</span>
                                        <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Accessibility</span>
                                        <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Contact</span>
                                    </div>
                                    <div style={{ fontSize: 'var(--text-xs)' }}>
                                        &copy; {new Date().getFullYear()} All rights reserved.
                                    </div>
                                </div>
                            </footer>
                        </div>
                        <Toaster />
                    </AuthProvider>
                </ThemeProvider>
            </body>
        </html>
    )
}
