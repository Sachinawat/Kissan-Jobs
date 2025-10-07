"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Briefcase, MapPin, Calendar, Clock, Users, DollarSign } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/contexts/language-context"
import { LanguageAwareHeader } from "@/components/language-aware-header"
import { FileUpload } from "@/components/file-upload"

export default function PostJobPage() {
  const { t, isLoaded } = useLanguage()
  const [formData, setFormData] = useState({
    title: "",
    workPurpose: "",
    salaryPerDay: "",
    workersNeeded: "",
    workDays: "",
    jobStartDate: "",
    jobEndDate: "",
    workStartTime: "",
    workEndTime: "",
    location: "",
    landLocationLink: "",
    benefits: "",
    landImages: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError(t("enterJobTitle") || "Please enter job title")
      return false
    }
    if (!formData.workPurpose.trim()) {
      setError(t("enterWorkPurpose") || "Please enter work purpose")
      return false
    }
    if (!formData.salaryPerDay || isNaN(Number(formData.salaryPerDay))) {
      setError(t("enterValidSalary") || "Please enter a valid salary")
      return false
    }
    if (!formData.workersNeeded || isNaN(Number(formData.workersNeeded))) {
      setError(t("enterValidWorkers") || "Please enter a valid number of workers")
      return false
    }
    if (!formData.location.trim()) {
      setError(t("enterLocation") || "Please enter location")
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          title: formData.title,
          work_purpose: formData.workPurpose,
          salary_per_day: Number(formData.salaryPerDay),
          workers_needed: Number(formData.workersNeeded),
          work_days: Number(formData.workDays) || 1,
          job_start_date: formData.jobStartDate,
          job_end_date: formData.jobEndDate,
          work_start_time: formData.workStartTime,
          work_end_time: formData.workEndTime,
          location: formData.location,
          land_location_link: formData.landLocationLink,
          benefits: formData.benefits,
          land_images: formData.landImages ? formData.landImages.split(',') : []
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(t("jobPostedSuccessfully") || "Job posted successfully!")
        // Reset form
        setFormData({
          title: "",
          workPurpose: "",
          salaryPerDay: "",
          workersNeeded: "",
          workDays: "",
          jobStartDate: "",
          jobEndDate: "",
          workStartTime: "",
          workEndTime: "",
          location: "",
          landLocationLink: "",
          benefits: "",
          landImages: ""
        })
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          window.location.href = '/owner/dashboard'
        }, 2000)
      } else {
        setError(data.error || t("jobPostingFailed") || "Job posting failed")
      }
    } catch (err) {
      setError(t("networkError") || "Network error. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <LanguageAwareHeader />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/owner/dashboard" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-4 w-4" />
          {t("backToDashboard")}
        </Link>

        <Card className="w-full">
          <CardHeader className="text-center">
            <div className="mx-auto bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-full w-fit mb-4">
              <Briefcase className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-2xl">{t("postNewJob")}</CardTitle>
            <CardDescription>{t("postJobDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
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

              {/* Job Title */}
              <div className="space-y-2">
                <Label htmlFor="title">{t("jobTitle")}</Label>
                <Input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder={t("enterJobTitle")}
                  required
                />
              </div>

              {/* Work Purpose */}
              <div className="space-y-2">
                <Label htmlFor="workPurpose">{t("workPurpose")}</Label>
                <Textarea
                  id="workPurpose"
                  value={formData.workPurpose}
                  onChange={(e) => handleInputChange("workPurpose", e.target.value)}
                  placeholder={t("enterWorkPurpose")}
                  required
                />
              </div>

              {/* Salary and Workers */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salaryPerDay">{t("salaryPerDay")}</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="salaryPerDay"
                      type="number"
                      value={formData.salaryPerDay}
                      onChange={(e) => handleInputChange("salaryPerDay", e.target.value)}
                      placeholder="500"
                      className="pl-10"
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="workersNeeded">{t("workersNeeded")}</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="workersNeeded"
                      type="number"
                      value={formData.workersNeeded}
                      onChange={(e) => handleInputChange("workersNeeded", e.target.value)}
                      placeholder="2"
                      className="pl-10"
                      min="1"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Work Days */}
              <div className="space-y-2">
                <Label htmlFor="workDays">{t("workDays")}</Label>
                <Input
                  id="workDays"
                  type="number"
                  value={formData.workDays}
                  onChange={(e) => handleInputChange("workDays", e.target.value)}
                  placeholder="5"
                  min="1"
                  max="30"
                />
              </div>

              {/* Job Dates */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="jobStartDate">{t("jobStartDate")}</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="jobStartDate"
                      type="date"
                      value={formData.jobStartDate}
                      onChange={(e) => handleInputChange("jobStartDate", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jobEndDate">{t("jobEndDate")}</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="jobEndDate"
                      type="date"
                      value={formData.jobEndDate}
                      onChange={(e) => handleInputChange("jobEndDate", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Work Times */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="workStartTime">{t("workStartTime")}</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="workStartTime"
                      type="time"
                      value={formData.workStartTime}
                      onChange={(e) => handleInputChange("workStartTime", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="workEndTime">{t("workEndTime")}</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="workEndTime"
                      type="time"
                      value={formData.workEndTime}
                      onChange={(e) => handleInputChange("workEndTime", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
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
                <Input
                  id="landLocationLink"
                  type="url"
                  value={formData.landLocationLink}
                  onChange={(e) => handleInputChange("landLocationLink", e.target.value)}
                  placeholder="https://maps.google.com/..."
                />
              </div>

              {/* Benefits */}
              <div className="space-y-2">
                <Label htmlFor="benefits">{t("benefits")}</Label>
                <Textarea
                  id="benefits"
                  value={formData.benefits}
                  onChange={(e) => handleInputChange("benefits", e.target.value)}
                  placeholder={t("enterBenefits")}
                />
              </div>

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
                {isSubmitting ? t("postingJob") || "Posting Job..." : t("postJob") || "Post Job"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
