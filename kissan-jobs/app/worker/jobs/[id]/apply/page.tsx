"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ArrowLeft, User, Phone, MapPin, Briefcase, CheckCircle } from "lucide-react"
import Link from "next/link"
import { getJobPostingById, createJobApplication, hasWorkerApplied } from "@/lib/database"
import type { JobPosting } from "@/lib/types"
import { useParams, useRouter } from "next/navigation"

export default function ApplyJobPage() {
  const [job, setJob] = useState<JobPosting | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const params = useParams()
  const router = useRouter()
  const jobId = params.id as string

  // Mock worker data - in real app, get from session
  const worker = {
    id: "worker1",
    name: "Suresh Kumar",
    mobile: "9876543210",
    location: "Pune, Maharashtra",
  }

  useEffect(() => {
    const loadJobData = async () => {
      try {
        const [jobData, alreadyApplied] = await Promise.all([
          getJobPostingById(jobId),
          hasWorkerApplied(jobId, worker.id),
        ])

        if (alreadyApplied) {
          router.push(`/worker/jobs/${jobId}`)
          return
        }

        setJob(jobData)
      } catch (error) {
        console.error("Failed to load job data:", error)
        setError("Failed to load job details")
      } finally {
        setLoading(false)
      }
    }

    if (jobId) {
      loadJobData()
    }
  }, [jobId, worker.id, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      await createJobApplication({
        jobId,
        workerId: worker.id,
        workerName: worker.name,
        workerMobile: worker.mobile,
        status: "pending",
      })

      setSubmitted(true)
    } catch (error) {
      setError("Failed to submit application. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-2xl mx-auto text-center py-8">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-2xl mx-auto text-center py-8">
          <div className="text-muted-foreground">Job not found</div>
          <Link href="/worker/dashboard">
            <Button className="mt-4">Back to Jobs</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <CardContent className="py-12">
              <div className="bg-green-100 p-4 rounded-full w-fit mx-auto mb-6">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Application Submitted!</h2>
              <p className="text-muted-foreground mb-6">
                Your application has been sent to {job.ownerName}. They will contact you directly if you're selected for
                the job.
              </p>
              <div className="space-y-3">
                <Link href={`/worker/jobs/${job.id}`}>
                  <Button variant="outline" className="w-full bg-transparent">
                    View Job Details
                  </Button>
                </Link>
                <Link href="/worker/dashboard">
                  <Button className="w-full">Back to Dashboard</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href={`/worker/jobs/${jobId}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Apply for Job</h1>
        </div>

        {/* Job Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="capitalize">
              {job.workPurpose.replace("_", " ")}
              {job.workPurposeCustom && ` - ${job.workPurposeCustom}`}
            </CardTitle>
            <CardDescription>
              {job.ownerName} • {job.location}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-lg font-bold">₹{job.salaryPerDay}</p>
                <p className="text-xs text-muted-foreground">per day</p>
              </div>
              <div>
                <p className="text-lg font-bold">{job.numberOfWorkers}</p>
                <p className="text-xs text-muted-foreground">workers</p>
              </div>
              <div>
                <p className="text-lg font-bold">{job.numberOfDays}</p>
                <p className="text-xs text-muted-foreground">days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Application Form */}
        <Card>
          <CardHeader>
            <CardTitle>Your Application</CardTitle>
            <CardDescription>Your contact information will be shared with the farm owner</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Worker Info Display */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{worker.name}</p>
                    <p className="text-sm text-muted-foreground">Your name</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">+91 {worker.mobile}</p>
                    <p className="text-sm text-muted-foreground">Contact number</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{worker.location}</p>
                    <p className="text-sm text-muted-foreground">Your location</p>
                  </div>
                </div>
              </div>

              {/* Optional Message */}
              <div className="space-y-2">
                <Label htmlFor="message">
                  <Briefcase className="h-4 w-4 inline mr-2" />
                  Message to Owner (Optional)
                </Label>
                <Textarea
                  id="message"
                  placeholder="Tell the owner about your experience, availability, or any questions..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Terms */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2">Before you apply:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Your contact information will be shared with the farm owner</li>
                  <li>• The owner will contact you directly if you're selected</li>
                  <li>• Make sure you're available for the specified work duration</li>
                  <li>• Confirm you can reach the work location</li>
                </ul>
              </div>

              {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}

              {/* Submit Button */}
              <div className="flex gap-4">
                <Link href={`/worker/jobs/${jobId}`} className="flex-1">
                  <Button type="button" variant="outline" className="w-full bg-transparent">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" className="flex-1" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Application"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
