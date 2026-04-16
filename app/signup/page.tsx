"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

const INDIAN_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Delhi", "Jammu & Kashmir", "Ladakh", "Puducherry",
    "Chandigarh", "Andaman & Nicobar Islands", "Dadra & Nagar Haveli",
    "Lakshadweep",
]

export default function SignupPage() {
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    // Step 1: Identity
    const [fullName, setFullName] = useState("")
    const [dob, setDob] = useState("")
    const [gender, setGender] = useState("")
    const [phone, setPhone] = useState("")
    const [aadhaarLast4, setAadhaarLast4] = useState("")

    // Step 2: Address
    const [state, setState] = useState("")
    const [district, setDistrict] = useState("")
    const [pinCode, setPinCode] = useState("")
    const [residenceType, setResidenceType] = useState("")

    // Step 3: Socioeconomic
    const [occupation, setOccupation] = useState("")
    const [annualIncome, setAnnualIncome] = useState("")
    const [category, setCategory] = useState("")
    const [disabilityStatus, setDisabilityStatus] = useState(false)
    const [bplStatus, setBplStatus] = useState(false)

    // Step 4: Account
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [consent, setConsent] = useState(false)

    const totalSteps = 4

    const canProceed = () => {
        switch (step) {
            case 1: return fullName.trim() && dob && gender && phone.length >= 10
            case 2: return state && district.trim() && pinCode.length === 6 && residenceType
            case 3: return occupation && annualIncome && category
            case 4: return email && password.length >= 6 && password === confirmPassword && consent
            default: return false
        }
    }

    const handleSignup = async () => {
        setLoading(true)
        try {
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        phone,
                        gender,
                        date_of_birth: dob,
                    },
                },
            })

            if (authError) { alert(authError.message); setLoading(false); return }

            // Save extended profile
            if (authData.user) {
                await fetch('/api/citizen-profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        full_name: fullName,
                        date_of_birth: dob,
                        gender,
                        phone,
                        aadhaar_last4: aadhaarLast4,
                        state,
                        district,
                        pin_code: pinCode,
                        residence_type: residenceType,
                        occupation,
                        annual_income: annualIncome,
                        category,
                        disability_status: disabilityStatus,
                        bpl_status: bplStatus,
                    }),
                })
            }

            alert("Account created successfully! Please check your email or log in.")
            router.push("/login")
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "An error occurred"
            alert(message)
        } finally {
            setLoading(false)
        }
    }

    const stepLabels = ["Identity", "Address", "Socioeconomic", "Account"]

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
                flex: '0 0 380px',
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
                        Citizen Registration
                    </h1>
                    <p style={{ fontSize: 'var(--text-lg)', opacity: 0.8, maxWidth: 400, lineHeight: 1.6 }}>
                        Complete your profile to access government welfare schemes, track applications, and receive benefits directly.
                    </p>
                    <div style={{ marginTop: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                        {stepLabels.map((label, i) => (
                            <div key={label} style={{
                                display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                                opacity: step > i + 1 ? 1 : step === i + 1 ? 1 : 0.4,
                                transition: 'opacity 0.3s',
                            }}>
                                <div style={{
                                    width: 28, height: 28, borderRadius: '50%',
                                    background: step > i + 1 ? 'var(--color-success)' : step === i + 1 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 'var(--text-xs)', fontWeight: 700,
                                    transition: 'background 0.3s',
                                }}>
                                    {step > i + 1 ? '✓' : i + 1}
                                </div>
                                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right - Form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)', background: 'var(--bg-primary)', overflowY: 'auto' }}>
                <div className="animate-fadeInUp" style={{ width: '100%', maxWidth: 520 }}>
                    <Card>
                        <CardHeader>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <CardTitle style={{ fontSize: 'var(--text-xl)' }}>Step {step}: {stepLabels[step - 1]}</CardTitle>
                                    <CardDescription>Fill in your {stepLabels[step - 1].toLowerCase()} details</CardDescription>
                                </div>
                                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', fontWeight: 600 }}>{step}/{totalSteps}</span>
                            </div>
                            {/* Progress bar */}
                            <div style={{ height: 4, background: 'var(--bg-tertiary)', borderRadius: 2, marginTop: 'var(--space-3)', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${(step / totalSteps) * 100}%`, background: 'var(--accent)', borderRadius: 2, transition: 'width 0.4s ease' }} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>

                                {/* ========== STEP 1: Identity ========== */}
                                {step === 1 && (
                                    <>
                                        <div className="form-group">
                                            <Label>Full Name (as per ID) *</Label>
                                            <Input placeholder="Enter your full legal name" value={fullName} onChange={e => setFullName(e.target.value)} required />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                            <div className="form-group">
                                                <Label>Date of Birth *</Label>
                                                <Input type="date" value={dob} onChange={e => setDob(e.target.value)} required max={new Date().toISOString().split('T')[0]} />
                                            </div>
                                            <div className="form-group">
                                                <Label>Gender *</Label>
                                                <select className="select" value={gender} onChange={e => setGender(e.target.value)}>
                                                    <option value="">Select...</option>
                                                    <option value="male">Male</option>
                                                    <option value="female">Female</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                            <div className="form-group">
                                                <Label>Phone Number *</Label>
                                                <Input type="tel" placeholder="+91 XXXXX XXXXX" maxLength={10} value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} />
                                            </div>
                                            <div className="form-group">
                                                <Label>Aadhaar (Last 4 Digits)</Label>
                                                <Input type="text" placeholder="XXXX" maxLength={4} value={aadhaarLast4} onChange={e => setAadhaarLast4(e.target.value.replace(/\D/g, ''))} />
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* ========== STEP 2: Address ========== */}
                                {step === 2 && (
                                    <>
                                        <div className="form-group">
                                            <Label>State / Union Territory *</Label>
                                            <select className="select" value={state} onChange={e => setState(e.target.value)}>
                                                <option value="">Select state...</option>
                                                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                            <div className="form-group">
                                                <Label>District *</Label>
                                                <Input placeholder="e.g. Central Delhi" value={district} onChange={e => setDistrict(e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <Label>PIN Code *</Label>
                                                <Input type="text" placeholder="110001" maxLength={6} value={pinCode} onChange={e => setPinCode(e.target.value.replace(/\D/g, ''))} />
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <Label>Residence Type *</Label>
                                            <select className="select" value={residenceType} onChange={e => setResidenceType(e.target.value)}>
                                                <option value="">Select...</option>
                                                <option value="urban">Urban</option>
                                                <option value="rural">Rural</option>
                                                <option value="semi-urban">Semi-Urban</option>
                                            </select>
                                        </div>
                                    </>
                                )}

                                {/* ========== STEP 3: Socioeconomic ========== */}
                                {step === 3 && (
                                    <>
                                        <div className="form-group">
                                            <Label>Occupation *</Label>
                                            <select className="select" value={occupation} onChange={e => setOccupation(e.target.value)}>
                                                <option value="">Select...</option>
                                                <option value="employed">Salaried Employee</option>
                                                <option value="self_employed">Self Employed</option>
                                                <option value="farmer">Farmer / Agricultural Worker</option>
                                                <option value="student">Student</option>
                                                <option value="unemployed">Unemployed</option>
                                                <option value="retired">Retired / Pensioner</option>
                                                <option value="homemaker">Homemaker</option>
                                                <option value="daily_wage">Daily Wage Worker</option>
                                            </select>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                            <div className="form-group">
                                                <Label>Annual Household Income (₹) *</Label>
                                                <Input type="number" placeholder="e.g. 250000" value={annualIncome} onChange={e => setAnnualIncome(e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <Label>Category *</Label>
                                                <select className="select" value={category} onChange={e => setCategory(e.target.value)}>
                                                    <option value="">Select...</option>
                                                    <option value="general">General</option>
                                                    <option value="obc">OBC</option>
                                                    <option value="sc">SC</option>
                                                    <option value="st">ST</option>
                                                    <option value="ews">EWS</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                                <Checkbox id="disability" checked={disabilityStatus} onChange={() => setDisabilityStatus(!disabilityStatus)} />
                                                <Label htmlFor="disability">Person with Disability (PwD)</Label>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                                <Checkbox id="bpl" checked={bplStatus} onChange={() => setBplStatus(!bplStatus)} />
                                                <Label htmlFor="bpl">Below Poverty Line (BPL) Card Holder</Label>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* ========== STEP 4: Account ========== */}
                                {step === 4 && (
                                    <>
                                        <div className="form-group">
                                            <Label>Email Address *</Label>
                                            <Input type="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                            <div className="form-group">
                                                <Label>Password *</Label>
                                                <Input type="password" placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} minLength={6} />
                                            </div>
                                            <div className="form-group">
                                                <Label>Confirm Password *</Label>
                                                <Input type="password" placeholder="Re-enter password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                                            </div>
                                        </div>
                                        {password && confirmPassword && password !== confirmPassword && (
                                            <div style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>
                                                ⚠️ Passwords do not match
                                            </div>
                                        )}
                                        <div style={{ padding: 'var(--space-4)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                                            <Checkbox id="consent" checked={consent} onChange={() => setConsent(!consent)} style={{ marginTop: 2 }} />
                                            <div>
                                                <Label htmlFor="consent" style={{ fontWeight: 600 }}>Terms & Privacy Consent *</Label>
                                                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', marginTop: 2, lineHeight: 1.5 }}>
                                                    I verify that the information provided is true. I consent to the Ministry storing and processing my data for scheme eligibility, application processing, and benefit disbursement as per the Data Protection Act.
                                                </p>
                                            </div>
                                        </div>
                                        <div style={{ background: 'var(--color-info-light)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)', color: 'var(--color-info)' }}>
                                            <strong>🔒 Data Privacy:</strong> Your personal information is encrypted and stored securely. Aadhaar details are used only for verification purposes.
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Navigation Buttons */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-6)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-color)' }}>
                                {step > 1 ? (
                                    <Button variant="outline" onClick={() => setStep(step - 1)}>← Back</Button>
                                ) : (
                                    <div />
                                )}
                                {step < totalSteps ? (
                                    <Button onClick={() => setStep(step + 1)} disabled={!canProceed()}>
                                        Continue →
                                    </Button>
                                ) : (
                                    <Button onClick={handleSignup} disabled={loading || !canProceed()}>
                                        {loading ? "Creating Account..." : "Create Account"}
                                    </Button>
                                )}
                            </div>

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
