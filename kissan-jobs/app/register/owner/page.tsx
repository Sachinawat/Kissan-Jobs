"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, User, MapPin, Link as LinkIcon, Camera } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/contexts/language-context"
import { LanguageAwareHeader } from "@/components/language-aware-header"
import { FileUpload } from "@/components/file-upload"
import { OTPVerification } from "@/components/otp-verification"

type RegistrationStep = "details" | "otp" | "complete"

export default function OwnerRegistrationPage() {
  const { t, isLoaded } = useLanguage()
  const [step, setStep] = useState<RegistrationStep>("details")
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    location: "",
    landLocationLink: "",
    language: "en",
    profilePicture: "",
    landImages: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    if (isLoaded) {
      const savedLanguage = localStorage.getItem("kissan-jobs-language")
      if (savedLanguage) {
        setFormData(prev => ({ ...prev, language: savedLanguage }))
      }
    }
  }, [isLoaded])

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError(t("enterFullName") || "Please enter your full name")
      return false
    }
    if (!formData.phone.trim() || formData.phone.length !== 10 || !/^\d+$/.test(formData.phone)) {
      setError(t("enterValidPhone") || "Please enter a valid 10-digit phone number")
      return false
    }
    if (!formData.address.trim()) {
      setError(t("enterAddress") || "Please enter your address")
      return false
    }
    if (!formData.location.trim()) {
      setError(t("enterLocation") || "Please enter your location")
      return false
    }
    return true
  }

  const handleSendOTP = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    setError("")

    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ phone: formData.phone }),
      })

      const data = await response.json()

      if (response.ok) {
        setStep("otp")
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError(t("networkError") || "Network error. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOTPVerified = async () => {
    setIsSubmitting(true)
    setError("")

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...formData,
          profile_picture: formData.profilePicture,
          land_location_link: formData.landLocationLink,
          land_images: formData.landImages ? formData.landImages.split(',') : [],
          user_type: 'owner'
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(t("registrationSuccess") || "Registration successful!")
        setStep("complete")
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          window.location.href = '/owner/dashboard'
        }, 3000)
      } else {
        setError(data.error || t("registrationFailed") || "Registration failed")
        setStep("details")
      }
    } catch (err) {
      setError(t("networkError") || "Network error. Please try again.")
      setStep("details")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleBackToDetails = () => {
    setStep("details")
    setError("")
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t("loading")}</p>
        </div>
      </div>
    )
  }

  if (step === "otp") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <LanguageAwareHeader />
        <main className="max-w-2xl mx-auto px-4 py-8">
          <OTPVerification
            phone={formData.phone}
            onOTPVerified={handleOTPVerified}
            onBack={handleBackToDetails}
            isRegistration={true}
          />
        </main>
      </div>
    )
  }

  if (step === "complete") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <LanguageAwareHeader />
        <main className="max-w-2xl mx-auto px-4 py-8">
          <Card className="w-full text-center">
            <CardContent className="p-8">
              <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-4">
                <User className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {t("registrationSuccess") || "Registration Successful!"}
              </h2>
              <p className="text-gray-600 mb-4">
                {t("redirectingToDashboard") || "Redirecting to your dashboard..."}
              </p>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <LanguageAwareHeader />

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-4 w-4" />
          {t("back")}
        </Link>

        <Card className="w-full">
          <CardHeader className="text-center">
            <div className="mx-auto bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-full w-fit mb-4">
              <User className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-2xl">{t("registerAsOwner")}</CardTitle>
            <CardDescription>{t("ownerDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => { e.preventDefault(); handleSendOTP(); }} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
                  {success}
                </div>
              )}

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">{t("ownerName")}</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder={t("enterFullName")}
                  required
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone">{t("mobileNumber")}</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder={t("enterPhoneNumber")}
                  maxLength={10}
                  required
                />
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label htmlFor="address">{t("address")}</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  placeholder={t("enterAddress")}
                  required
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">{t("location")}</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="location"
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    placeholder={t("enterLocation")}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {/* Land Location Link */}
              <div className="space-y-2">
                <Label htmlFor="landLocationLink">{t("landLocationLink")}</Label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="landLocationLink"
                    type="url"
                    value={formData.landLocationLink}
                    onChange={(e) => handleInputChange("landLocationLink", e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Profile Picture */}
              <FileUpload
                onFileUploaded={(fileUrl) => handleInputChange("profilePicture", fileUrl)}
                currentFile={formData.profilePicture}
                label={t("profilePicture")}
                accept="image/*"
                multiple={false}
              />

              {/* Land Images */}
              <FileUpload
                onFileUploaded={(fileUrl) => handleInputChange("landImages", fileUrl)}
                currentFile={formData.landImages}
                label={t("landImages")}
                accept="image/*"
                multiple={true}
              />

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? t("sendingOTP") || "Sending OTP..." : t("sendOTP") || "Send OTP"}
              </Button>
            </form>

            {/* Login Link */}
            <div className="text-center mt-6">
              <p className="text-gray-600">
                {t("alreadyHaveAccount")}{" "}
                <Link href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                  {t("loginHere")}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
