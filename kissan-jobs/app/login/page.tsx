"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Phone } from "lucide-react"
import { LanguageAwareHeader } from "@/components/language-aware-header"
import { OTPVerification } from "@/components/otp-verification"
import { useLanguage } from "@/contexts/language-context"

type Step = 'phone' | 'otp'

export default function LoginPage() {
  const { t } = useLanguage()
  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sendOtp = async () => {
    setError('')
    if (!/^\d{10}$/.test(phone)) {
      setError(t("enterValidPhone") || 'Enter valid 10-digit phone')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP')
      setStep('otp')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const onVerified = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login failed')

      // Redirect based on user type
      if (data.user_type === 'owner') {
        window.location.href = '/owner/dashboard'
      } else {
        window.location.href = '/worker/dashboard'
      }
    } catch (e: any) {
      setError(e.message)
      setStep('phone')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <LanguageAwareHeader />
      <main className="max-w-md mx-auto px-4 py-8">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-3">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>{t("login")}</CardTitle>
            <CardDescription>{t("otpSentForLogin") || 'Login with OTP'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{error}</div>
            )}
            {step === 'phone' && (
              <div className="space-y-3">
                <Label htmlFor="phone">{t("mobileNumber")}</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder={t("enterPhoneNumber")} maxLength={10} />
                <Button onClick={sendOtp} disabled={loading} className="w-full">
                  {loading ? (t("sendingOTP") || 'Sending OTP...') : (t("sendOTP") || 'Send OTP')}
                </Button>
              </div>
            )}
            {step === 'otp' && (
              <OTPVerification phone={phone} onOTPVerified={onVerified} onBack={() => setStep('phone')} />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}






