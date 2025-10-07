"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Phone, ArrowLeft, RotateCcw } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

interface OTPVerificationProps {
  phone: string
  onOTPVerified: () => void
  onBack: () => void
  isRegistration?: boolean
}

export function OTPVerification({ phone, onOTPVerified, onBack, isRegistration = false }: OTPVerificationProps) {
  const { t } = useLanguage()
  const [otp, setOtp] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const sendOTP = async () => {
    setIsSending(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ phone }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(data.message)
        setCountdown(60) // 60 seconds cooldown
      } else {
        setError(data.error)
      }
    } catch (error) {
      setError(t("networkError") || "Network error")
    } finally {
      setIsSending(false)
    }
  }

  const verifyOTP = async () => {
    if (otp.length !== 6) {
      setError(t("enterValidOTP") || "Please enter a valid 6-digit OTP")
      return
    }

    setIsVerifying(true)
    setError("")

    try {
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ phone, otp }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(data.message)
        setTimeout(() => {
          onOTPVerified()
        }, 1000)
      } else {
        setError(data.error)
      }
    } catch (error) {
      setError(t("networkError") || "Network error")
    } finally {
      setIsVerifying(false)
    }
  }

  const handleOtpChange = (value: string) => {
    // Only allow digits and limit to 6 characters
    const numericValue = value.replace(/\D/g, '').slice(0, 6)
    setOtp(numericValue)
    if (numericValue.length === 6) {
      // Auto verify when 6 digits are entered
      void verifyOTP()
    }
  }

  const formatPhone = (phone: string) => {
    return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-3">
          <Phone className="h-6 w-6 text-primary" />
        </div>
        <CardTitle>{t("verifyOTP")}</CardTitle>
        <CardDescription>
          {isRegistration 
            ? t("otpSentForRegistration") || "OTP sent for registration"
            : t("otpSentForLogin") || "OTP sent for login"
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Phone Number Display */}
        <div className="text-center">
          <p className="text-sm text-gray-600">{t("otpSentTo") || "OTP sent to"}</p>
          <p className="font-semibold text-lg">{formatPhone(phone)}</p>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
            {success}
          </div>
        )}

        {/* OTP Input */}
        <div className="space-y-2">
          <Label htmlFor="otp">{t("enterOTP")}</Label>
          <Input
            id="otp"
            type="text"
            value={otp}
            onChange={(e) => handleOtpChange(e.target.value)}
            placeholder="000000"
            className="text-center text-lg tracking-widest"
            maxLength={6}
            autoComplete="one-time-code"
          />
          <p className="text-xs text-gray-500 text-center">
            {t("enter6DigitOTP") || "Enter the 6-digit OTP sent to your phone"}
          </p>
        </div>

        {/* Verify Button */}
        <Button
          onClick={verifyOTP}
          disabled={isVerifying || otp.length !== 6}
          className="w-full"
        >
          {isVerifying ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              {t("verifying") || "Verifying..."}
            </>
          ) : (
            t("verifyOTP")
          )}
        </Button>

        {/* Resend OTP */}
        <div className="text-center">
          <Button
            variant="ghost"
            onClick={sendOTP}
            disabled={isSending || countdown > 0}
            className="text-sm"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            {countdown > 0 
              ? `${t("resendIn") || "Resend in"} ${countdown}s`
              : t("resendOTP") || "Resend OTP"
            }
          </Button>
        </div>

        {/* Back Button */}
        <Button
          variant="outline"
          onClick={onBack}
          className="w-full"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("back")}
        </Button>
      </CardContent>
    </Card>
  )
}

