"use client"

import { useState } from "react"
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
}

type Occupation = "employed" | "unemployed" | "student" | "farmer" | "retired"
type Residence = "urban" | "rural"

interface CitizenProfile {
    age: number
    state: string
    residence: Residence
    annual_income: number
    occupation: Occupation
    disability_status: boolean
}

export function SchemesClient({ schemes }: SchemesClientProps) {
    const [profile, setProfile] = useState<CitizenProfile>({
        age: 30, state: "Delhi", residence: "urban", annual_income: 300000, occupation: "employed", disability_status: false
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

    const handleCheck = () => {
        const eligibilityResults = schemes.map(scheme => {
            const criteria = scheme.eligibility_criteria.toLowerCase()
            const reasons: string[] = []
            let eligible = true

            if (criteria.includes('rural') && profile.residence !== 'rural') { eligible = false; reasons.push('Requires Rural residence') }
            if (criteria.includes('urban') && profile.residence !== 'urban') { eligible = false; reasons.push('Requires Urban residence') }
            if (criteria.includes('student') && profile.occupation !== 'student') { eligible = false; reasons.push('Requires Student occupation') }
            if (criteria.includes('farmer') && profile.occupation !== 'farmer') { eligible = false; reasons.push('Requires Farmer occupation') }

            if (eligible) reasons.push('You appear to meet the basic criteria based on your profile.')

            return { id: scheme.id, status: eligible ? 'eligible' : 'not_eligible', reasons }
        })
        setResults(eligibilityResults)
        setHasChecked(true)
    }

    const getSchemeStatus = (id: string) => {
        if (!hasChecked) return null
        return results.find(r => r.id === id)
    }

    const handleApply = (scheme: Scheme) => { setSelectedScheme(scheme); setIsApplyOpen(true) }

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

    return (
        <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            {/* Header */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                <div>
                    <h1 className="heading" style={{ fontSize: 'var(--text-3xl)' }}>Government Schemes</h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>Discover, check eligibility, and apply for verified government programs.</p>
                </div>
                <span className="badge badge-success" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    Verified Programs
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-8)' }} className="schemes-layout">
                <style>{`.schemes-layout { grid-template-columns: 1fr !important; } @media (min-width: 1024px) { .schemes-layout { grid-template-columns: 300px 1fr !important; } }`}</style>

                {/* Eligibility Form */}
                <Card style={{ alignSelf: 'start', position: 'sticky', top: 90 }}>
                    <CardHeader>
                        <CardTitle>Check Eligibility</CardTitle>
                        <CardDescription>Enter details to find matching schemes.</CardDescription>
                    </CardHeader>
                    <CardContent style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        <div className="form-group">
                            <Label>Age</Label>
                            <Input type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })} />
                        </div>
                        <div className="form-group">
                            <Label>Occupation</Label>
                            <select className="select" value={profile.occupation} onChange={(e) => setProfile({ ...profile, occupation: e.target.value as Occupation })}>
                                <option value="employed">Employed</option>
                                <option value="unemployed">Unemployed</option>
                                <option value="student">Student</option>
                                <option value="farmer">Farmer</option>
                                <option value="retired">Retired</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <Label>Annual Income (₹)</Label>
                            <Input type="number" value={profile.annual_income} onChange={(e) => setProfile({ ...profile, annual_income: parseInt(e.target.value) || 0 })} />
                        </div>
                        <div className="form-group">
                            <Label>Residence</Label>
                            <select className="select" value={profile.residence} onChange={(e) => setProfile({ ...profile, residence: e.target.value as Residence })}>
                                <option value="urban">Urban</option>
                                <option value="rural">Rural</option>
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
                        <Button onClick={handleCheck} style={{ width: '100%' }}>Check Eligibility</Button>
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
                                                        {isEligible ? "Eligible" : "Not Eligible"}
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
                                                    <strong>Status:</strong> {isEligible ? 'You are eligible!' : 'Check requirements in details.'}
                                                </div>
                                            )}
                                        </CardContent>
                                        <CardFooter style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                                            <Button variant="outline" onClick={() => setDetailScheme(scheme)}>View Details</Button>
                                            {isEligible && <Button onClick={() => handleApply(scheme)}>Apply Now</Button>}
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
                                    <Button onClick={() => { setDetailScheme(null); handleApply(detailScheme) }}>Apply From Here</Button>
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
                                </div>
                            </div>
                            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                                <h4 style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                    Bank Account Details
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
                            {isSubmitting ? 'Submitting...' : 'Submit Authorization'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
