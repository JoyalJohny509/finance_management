"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import type { Scheme } from "@/lib/types/schemes"

interface SchemesClientProps {
    schemes: Scheme[]
    user: { id: string; email: string } | null
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    citizenProfile: any
}

type Occupation = "employed" | "self_employed" | "unemployed" | "student" | "farmer" | "retired" | "homemaker" | "daily_wage" | ""

interface CitizenProfile {
    age: number
    state: string
    residence: string
    annual_income: number
    occupation: Occupation
    disability_status: boolean
    category: string
}

function calculateAge(dob: string): number {
    const birth = new Date(dob)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
    return age
}

export function SchemesClient({ schemes, user, citizenProfile }: SchemesClientProps) {
    const [profile, setProfile] = useState<CitizenProfile>({
        age: 30, state: "Delhi", residence: "urban", annual_income: 300000, occupation: "employed", disability_status: false, category: "general",
    })

    const [results, setResults] = useState<{ id: string, status: string, reasons: string[] }[]>([])
    const [hasChecked, setHasChecked] = useState(false)
    const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null)
    const [isApplyOpen, setIsApplyOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [detailScheme, setDetailScheme] = useState<Scheme | null>(null)
    const [searchQuery, setSearchQuery] = useState("")

    const [bankDetails, setBankDetails] = useState({
        account_name: "", account_number: "", ifsc_code: "", bank_name: ""
    })

    // Auto-populate from stored profile and run eligibility check
    useEffect(() => {
        if (citizenProfile) {
            const age = citizenProfile.date_of_birth ? calculateAge(citizenProfile.date_of_birth) : 30
            const populated: CitizenProfile = {
                age,
                state: citizenProfile.state || "Delhi",
                residence: citizenProfile.residence_type || "urban",
                annual_income: citizenProfile.annual_income || 300000,
                occupation: citizenProfile.occupation || "employed",
                disability_status: citizenProfile.disability_status || false,
                category: citizenProfile.category || "general",
            }
            setProfile(populated)

            // Auto-run eligibility check
            setTimeout(() => {
                runEligibilityCheck(populated)
            }, 300)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [citizenProfile])

    const runEligibilityCheck = (p: CitizenProfile) => {
        const eligibilityResults = schemes.map(scheme => {
            const criteria = scheme.eligibility_criteria.toLowerCase()
            const reasons: string[] = []
            let eligible = true

            if (criteria.includes('rural') && p.residence !== 'rural') { eligible = false; reasons.push('Requires Rural residence') }
            if (criteria.includes('urban') && p.residence !== 'urban') { eligible = false; reasons.push('Requires Urban residence') }
            if (criteria.includes('student') && p.occupation !== 'student') { eligible = false; reasons.push('Requires Student occupation') }
            if (criteria.includes('farmer') && p.occupation !== 'farmer') { eligible = false; reasons.push('Requires Farmer occupation') }
            if (criteria.includes('bpl') && !p.disability_status) { eligible = false; reasons.push('Requires BPL status') }
            if (criteria.includes('sc') && p.category !== 'sc' && p.category !== 'st') { eligible = false; reasons.push('Requires SC/ST category') }

            // Income-based criteria
            const incomeMatch = criteria.match(/income\s*(?:below|under|less than|<|≤)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i)
            if (incomeMatch) {
                const maxIncome = parseInt(incomeMatch[1].replace(/,/g, ''))
                if (p.annual_income > maxIncome) { eligible = false; reasons.push(`Income must be below ₹${maxIncome.toLocaleString()}`) }
            }

            // Age-based criteria
            const ageMatch = criteria.match(/age\s*(?:between|from)?\s*(\d+)\s*(?:to|-)\s*(\d+)/i)
            if (ageMatch) {
                const minAge = parseInt(ageMatch[1])
                const maxAge = parseInt(ageMatch[2])
                if (p.age < minAge || p.age > maxAge) { eligible = false; reasons.push(`Age must be ${minAge}-${maxAge}`) }
            }

            if (eligible) reasons.push('You appear to meet the basic criteria based on your profile.')

            return { id: scheme.id, status: eligible ? 'eligible' : 'not_eligible', reasons }
        })
        setResults(eligibilityResults)
        setHasChecked(true)
    }

    const handleCheck = () => {
        runEligibilityCheck(profile)
    }

    const getSchemeStatus = (id: string) => {
        if (!hasChecked) return null
        return results.find(r => r.id === id)
    }

    const handleApply = (scheme: Scheme) => {
        if (!user) {
            window.location.href = `/login?redirect=/citizen/schemes`
            return
        }
        setSelectedScheme(scheme)
        setIsApplyOpen(true)
    }

    const handleSubmitApplication = async () => {
        if (!selectedScheme) return
        setIsSubmitting(true)
        try {
            const response = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    scheme_id: selectedScheme.id,
                    application_data: {
                        age: profile.age, occupation: profile.occupation, annual_income: profile.annual_income,
                        state: profile.state, residence: profile.residence, disability_status: profile.disability_status,
                        category: profile.category,
                        bank_details: bankDetails
                    }
                })
            })
            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Failed to submit application')
            }
            alert('Application submitted successfully! You can track its status in "My Applications".')
            setIsApplyOpen(false)
            setSelectedScheme(null)
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "An error occurred"
            alert(message)
        } finally { setIsSubmitting(false) }
    }

    const filteredSchemes = schemes.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()))
    const eligibleCount = results.filter(r => r.status === 'eligible').length

    return (
        <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            {/* Header */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                <div>
                    <h1 className="heading" style={{ fontSize: 'var(--text-3xl)' }}>Government Schemes</h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Discover, check eligibility, and apply for verified government programs.</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                    {user ? (
                        <Badge variant="success" style={{ padding: '6px 14px' }}>✅ Logged in as {user.email}</Badge>
                    ) : (
                        <a href="/login?redirect=/citizen/schemes">
                            <Button size="sm">🔐 Login to Apply</Button>
                        </a>
                    )}
                </div>
            </div>

            {/* Auto-eligibility banner */}
            {user && citizenProfile && hasChecked && (
                <div style={{
                    background: 'linear-gradient(135deg, var(--color-success-light), var(--color-info-light))',
                    padding: 'var(--space-4) var(--space-5)',
                    borderRadius: 'var(--radius-xl)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 'var(--space-3)',
                }}>
                    <div>
                        <span style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>🎯 {eligibleCount} scheme{eligibleCount !== 1 ? 's' : ''} matched</span>
                        <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginLeft: 'var(--space-2)' }}>
                            based on your profile ({citizenProfile.full_name || user.email})
                        </span>
                    </div>
                    <Badge variant="info">Auto-matched</Badge>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-8)' }} className="schemes-layout">
                <style>{`.schemes-layout { grid-template-columns: 1fr !important; } @media (min-width: 1024px) { .schemes-layout { grid-template-columns: 300px 1fr !important; } }`}</style>

                {/* Eligibility Form */}
                <Card style={{ alignSelf: 'start', position: 'sticky', top: 90 }}>
                    <CardHeader>
                        <CardTitle>Check Eligibility</CardTitle>
                        <CardDescription>
                            {citizenProfile ? 'Auto-filled from your profile. Adjust if needed.' : 'Enter details to find matching schemes.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        <div className="form-group">
                            <Label>Age</Label>
                            <Input type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })} />
                        </div>
                        <div className="form-group">
                            <Label>Occupation</Label>
                            <select className="select" value={profile.occupation} onChange={(e) => setProfile({ ...profile, occupation: e.target.value as Occupation })}>
                                <option value="employed">Salaried Employee</option>
                                <option value="self_employed">Self Employed</option>
                                <option value="unemployed">Unemployed</option>
                                <option value="student">Student</option>
                                <option value="farmer">Farmer</option>
                                <option value="retired">Retired</option>
                                <option value="homemaker">Homemaker</option>
                                <option value="daily_wage">Daily Wage Worker</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <Label>Annual Income (₹)</Label>
                            <Input type="number" value={profile.annual_income} onChange={(e) => setProfile({ ...profile, annual_income: parseInt(e.target.value) || 0 })} />
                        </div>
                        <div className="form-group">
                            <Label>Residence</Label>
                            <select className="select" value={profile.residence} onChange={(e) => setProfile({ ...profile, residence: e.target.value })}>
                                <option value="urban">Urban</option>
                                <option value="rural">Rural</option>
                                <option value="semi-urban">Semi-Urban</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <Label>Category</Label>
                            <select className="select" value={profile.category} onChange={(e) => setProfile({ ...profile, category: e.target.value })}>
                                <option value="general">General</option>
                                <option value="obc">OBC</option>
                                <option value="sc">SC</option>
                                <option value="st">ST</option>
                                <option value="ews">EWS</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', paddingTop: 'var(--space-2)' }}>
                            <Checkbox id="terms" checked={true} disabled />
                            <label htmlFor="terms" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', lineHeight: 1.4 }}>
                                I consent to processing this data for eligibility checking only.
                            </label>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleCheck} style={{ width: '100%' }}>
                            {hasChecked ? '🔄 Re-check Eligibility' : 'Check Eligibility'}
                        </Button>
                    </CardFooter>
                </Card>

                {/* Schemes List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    {/* Search */}
                    <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                            </svg>
                            <Input placeholder="Search schemes by name..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ paddingLeft: 38 }} />
                        </div>
                    </div>

                    {filteredSchemes.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-title">No schemes found</div>
                            <div className="empty-state-text">Try adjusting your search or check back later.</div>
                        </div>
                    ) : (
                        <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                            {filteredSchemes.map((scheme) => {
                                const result = getSchemeStatus(scheme.id)
                                const isEligible = result?.status === 'eligible'
                                const isNotEligible = result?.status === 'not_eligible'

                                return (
                                    <Card key={scheme.id} style={{
                                        borderLeft: isEligible ? '4px solid var(--color-success)' : isNotEligible ? '4px solid var(--color-danger)' : undefined,
                                        opacity: isNotEligible ? 0.7 : 1,
                                        transition: 'all 0.3s',
                                    }}>
                                        <CardHeader>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                                                <div>
                                                    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-teal-500)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                                        {scheme.category}
                                                    </span>
                                                    <CardTitle style={{ fontSize: 'var(--text-xl)', marginTop: 4 }}>{scheme.title}</CardTitle>
                                                </div>
                                                {hasChecked && (
                                                    <Badge variant={isEligible ? "success" : "danger"}>
                                                        {isEligible ? "✅ Eligible" : "❌ Not Eligible"}
                                                    </Badge>
                                                )}
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-3)', lineHeight: 1.6 }}>{scheme.description}</p>
                                            <Badge>{scheme.benefits_description.split('.')[0]}</Badge>
                                            {hasChecked && result && (
                                                <div style={{
                                                    marginTop: 'var(--space-3)',
                                                    padding: 'var(--space-3)',
                                                    borderRadius: 'var(--radius-md)',
                                                    fontSize: 'var(--text-sm)',
                                                    background: isEligible ? 'var(--color-success-light)' : 'var(--color-danger-light)',
                                                    color: isEligible ? 'var(--color-success)' : 'var(--color-danger)',
                                                }}>
                                                    {result.reasons.map((r, i) => <div key={i}>{isEligible ? '✓' : '✗'} {r}</div>)}
                                                </div>
                                            )}
                                        </CardContent>
                                        <CardFooter style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                                            <Button variant="outline" onClick={() => setDetailScheme(scheme)}>View Details</Button>
                                            {isEligible && (
                                                user ? (
                                                    <Button onClick={() => handleApply(scheme)}>Apply Now</Button>
                                                ) : (
                                                    <a href="/login?redirect=/citizen/schemes">
                                                        <Button>🔐 Login to Apply</Button>
                                                    </a>
                                                )
                                            )}
                                        </CardFooter>
                                    </Card>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Scheme Details Dialog */}
            <Dialog open={!!detailScheme} onOpenChange={(open) => !open && setDetailScheme(null)}>
                <DialogContent style={{ maxWidth: 640 }}>
                    {detailScheme && (
                        <>
                            <DialogHeader>
                                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-teal-500)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                    {detailScheme.category}
                                </span>
                                <DialogTitle style={{ fontSize: 'var(--text-2xl)' }}>{detailScheme.title}</DialogTitle>
                                <DialogDescription style={{ fontSize: 'var(--text-base)', marginTop: 'var(--space-2)' }}>
                                    {detailScheme.description}
                                </DialogDescription>
                            </DialogHeader>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', padding: 'var(--space-4) 0' }}>
                                <div>
                                    <h4 style={{ fontWeight: 600, fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>Key Benefits</h4>
                                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{detailScheme.benefits_description}</p>
                                </div>
                                <div>
                                    <h4 style={{ fontWeight: 600, fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>Eligibility Criteria</h4>
                                    <div style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', fontSize: 'var(--text-sm)', fontWeight: 500, lineHeight: 1.7 }}>
                                        {detailScheme.eligibility_criteria}
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setDetailScheme(null)}>Close</Button>
                                {hasChecked && getSchemeStatus(detailScheme.id)?.status === 'eligible' && (
                                    user ? (
                                        <Button onClick={() => { setDetailScheme(null); handleApply(detailScheme) }}>Apply From Here</Button>
                                    ) : (
                                        <a href="/login?redirect=/citizen/schemes">
                                            <Button>🔐 Login to Apply</Button>
                                        </a>
                                    )
                                )}
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Application Dialog */}
            <Dialog open={isApplyOpen} onOpenChange={setIsApplyOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apply for {selectedScheme?.title}</DialogTitle>
                        <DialogDescription>Submit your application for this scheme</DialogDescription>
                    </DialogHeader>
                    {selectedScheme && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                            <div style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)' }}>
                                <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>Your Profile Data:</p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
                                    <p><span style={{ color: 'var(--text-secondary)' }}>Age:</span> {profile.age}</p>
                                    <p><span style={{ color: 'var(--text-secondary)' }}>Occupation:</span> {profile.occupation}</p>
                                    <p><span style={{ color: 'var(--text-secondary)' }}>Income:</span> ₹{profile.annual_income.toLocaleString()}</p>
                                    <p><span style={{ color: 'var(--text-secondary)' }}>State:</span> {profile.state}</p>
                                    <p><span style={{ color: 'var(--text-secondary)' }}>Category:</span> {profile.category.toUpperCase()}</p>
                                    <p><span style={{ color: 'var(--text-secondary)' }}>Residence:</span> {profile.residence}</p>
                                </div>
                            </div>
                            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                <h4 style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                    🏦 Bank Account Details
                                </h4>
                                <div className="form-group">
                                    <Label>Account Holder Name</Label>
                                    <Input placeholder="As per bank records" value={bankDetails.account_name} onChange={(e) => setBankDetails({ ...bankDetails, account_name: e.target.value })} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                    <div className="form-group">
                                        <Label>Account Number</Label>
                                        <Input type="password" placeholder="XXXXXXXXXXXX" value={bankDetails.account_number} onChange={(e) => setBankDetails({ ...bankDetails, account_number: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <Label>IFSC Code</Label>
                                        <Input placeholder="SBIN000XXXX" maxLength={11} value={bankDetails.ifsc_code} onChange={(e) => setBankDetails({ ...bankDetails, ifsc_code: e.target.value })} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <Label>Bank Name</Label>
                                    <Input placeholder="e.g. State Bank of India" value={bankDetails.bank_name} onChange={(e) => setBankDetails({ ...bankDetails, bank_name: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ background: 'var(--color-info-light)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)', color: 'var(--color-info)' }}>
                                <strong>Note:</strong> The subsidy amount (if applicable) will be transferred directly to this bank account via DBT after approval.
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsApplyOpen(false)}>Cancel</Button>
                        <Button onClick={handleSubmitApplication} disabled={isSubmitting || !bankDetails.account_number || !bankDetails.ifsc_code}>
                            {isSubmitting ? 'Submitting...' : 'Submit Application'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
