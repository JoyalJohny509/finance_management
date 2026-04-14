"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

export default function EligibilityWizardPage() {
    const router = useRouter()
    const [age, setAge] = useState("")
    const [state, setState] = useState("Delhi")
    const [occupation, setOccupation] = useState("")

    const handleSubmit = () => {
        router.push(`/citizen/schemes?age=${age}&occupation=${occupation}`)
    }

    return (
        <div className="animate-fadeInUp" style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--color-info-light)', color: 'var(--color-info)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>
                </div>
                <h1 className="heading" style={{ fontSize: 'var(--text-3xl)' }}>Check Your Eligibility</h1>
                <p style={{ fontSize: 'var(--text-lg)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    Answer a few questions to find government schemes you qualify for.
                    <br />
                    <span style={{ fontSize: 'var(--text-sm)' }}>Your data is not stored and is used only for this check.</span>
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>All fields are optional, but help improve accuracy.</CardDescription>
                </CardHeader>
                <CardContent style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
                        <div className="form-group">
                            <Label htmlFor="age">Age (Years)</Label>
                            <Input id="age" type="number" placeholder="e.g. 35" value={age} onChange={e => setAge(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <Label htmlFor="state">State / Territory</Label>
                            <select id="state" className="select" value={state} onChange={e => setState(e.target.value)}>
                                <option value="Delhi">Delhi</option>
                                <option value="Maharashtra">Maharashtra</option>
                                <option value="Uttar Pradesh">Uttar Pradesh</option>
                                <option value="Karnataka">Karnataka</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <Label htmlFor="occupation">Occupation</Label>
                        <select id="occupation" className="select" value={occupation} onChange={e => setOccupation(e.target.value)}>
                            <option value="">Select occupation...</option>
                            <option value="farmer">Farmer</option>
                            <option value="student">Student</option>
                            <option value="employed">Salaried Employee</option>
                            <option value="entrepreneur">Entrepreneur</option>
                            <option value="unemployed">Unemployed</option>
                        </select>
                    </div>
                    <div style={{ padding: 'var(--space-4)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                        <Checkbox id="consent" style={{ marginTop: 2 }} />
                        <div>
                            <Label htmlFor="consent" style={{ fontWeight: 600 }}>Privacy Consent</Label>
                            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', marginTop: 2 }}>
                                I verify that I am entering my own details or details of a family member for the purpose of finding eligible government schemes.
                            </p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-6)' }}>
                    <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
                    <Button onClick={handleSubmit}>
                        Find Schemes →
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
