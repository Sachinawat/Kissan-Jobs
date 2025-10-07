"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, MapPin, IndianRupee, Users, Calendar, Camera, ExternalLink, Phone, User } from "lucide-react"
import Link from "next/link"
import { getJobPostingById, hasWorkerApplied } from "@/lib/database"
import type { JobPosting } from "@/lib/types"
import { useParams } from "next/navigation"

export default function WorkerJobDetailPage() {
  const [job, setJob] = useState<JobPosting | null>(null)
  const [hasApplied, setHasApplied] = useState(false)
  const [loading, setLoading] = useState(true)
  const params = useParams()
  const jobId = params.id as string

  // Mock worker data - in real app, get from session
  const worker = {
    id: "worker1",
    name: "Suresh Kumar",
  }

  useEffect(() => {
    const loadJobData = async () => {
      try {
        const [jobData, applicationStatus] = await Promise.all([
          getJobPostingById(jobId),
          hasWorkerApplied(jobId, worker.id),
        ])
        setJob(jobData)
        setHasApplied(applicationStatus)
      } catch (error) {
        console.error("Failed to load job data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (jobId) {
      loadJobData()
    }
  }, [jobId, worker.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto text-center py-8">
          <div className="text-muted-foreground">Loading job details...</div>
        </div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto text-center py-8">
          <div className="text-muted-foreground">Job not found</div>
          <Link href="/worker/dashboard">
            <Button className="mt-4">Back to Jobs</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/worker/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Job Details</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl capitalize">
                      {job.workPurpose.replace("_", " ")}
                      {job.workPurposeCustom && ` - ${job.workPurposeCustom}`}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-2">
                      <MapPin className="h-4 w-4" />
                      {job.location}
                    </CardDescription>
                    <p className="text-sm text-muted-foreground mt-1">
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={job.isActive ? "default" : "secondary"} className="text-sm">
                    {job.isActive ? "Active" : "Closed"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 bg-primary/10 rounded-lg">
                    <div className="text-2xl font-bold text-primary flex items-center justify-center">
                      <IndianRupee className="h-5 w-5" />
                      {job.salaryPerDay}
                    </div>
                    <p className="text-sm text-muted-foreground">per day</p>
                  </div>
                  <div className="text-center p-4 bg-secondary/10 rounded-lg">
                    <div className="text-2xl font-bold text-secondary flex items-center justify-center">
                      <Users className="h-5 w-5 mr-1" />
                      {job.numberOfWorkers}
                    </div>
                    <p className="text-sm text-muted-foreground">workers needed</p>
                  </div>
                  <div className="text-center p-4 bg-accent/10 rounded-lg">
                    <div className="text-2xl font-bold text-accent flex items-center justify-center">
                      <Calendar className="h-5 w-5 mr-1" />
                      {job.numberOfDays}
                    </div>
                    <p className="text-sm text-muted-foreground">days work</p>
                  </div>
                </div>

                {job.benefits && (
                  <div className="mb-6 p-4 bg-accent/10 rounded-lg">
                    <h4 className="font-semibold mb-2">Additional Benefits</h4>
                    <p className="text-sm">{job.benefits}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Work Location</h4>
                    <p className="text-sm text-muted-foreground">{job.address}</p>
                  </div>

                  {job.landLocationLink && (
                    <div>
                      <h4 className="font-semibold mb-2">Directions</h4>
                      <a
                        href={job.landLocationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1 text-sm"
                      >
                        Get directions on Google Maps
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Farm Images */}
            {job.landImages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Farm Images ({job.landImages.length})
                  </CardTitle>
                  <CardDescription>View the farm where you'll be working</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {job.landImages.map((image, index) => (
                      <div key={index} className="aspect-square">
                        <img
                          src={image || "/placeholder.svg"}
                          alt={`Farm image ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg border hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => window.open(image, "_blank")}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Application Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Apply for this Job</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {hasApplied ? (
                  <div className="text-center py-4">
                    <Badge variant="secondary" className="mb-3">
                      Application Submitted
                    </Badge>
                    <p className="text-sm text-muted-foreground mb-4">
                      You have already applied for this job. The owner will contact you if selected.
                    </p>
                    <Link href="/worker/applications">
                      <Button variant="outline" className="w-full bg-transparent">
                        View My Applications
                      </Button>
                    </Link>
                  </div>
                ) : job.isActive ? (
                  <div className="space-y-3">
                    <Link href={`/worker/jobs/${job.id}/apply`}>
                      <Button className="w-full" size="lg">
                        Apply Now
                      </Button>
                    </Link>
                    <p className="text-xs text-muted-foreground text-center">
                      Your application will be sent directly to the farm owner
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Badge variant="secondary" className="mb-3">
                      Job Closed
                    </Badge>
                    <p className="text-sm text-muted-foreground">This job is no longer accepting applications</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Farm Owner Info */}
            <Card>
              <CardHeader>
                <CardTitle>Farm Owner</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{job.ownerName}</p>
                      <p className="text-sm text-muted-foreground">Farm Owner</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-secondary/10 p-2 rounded-full">
                      <Phone className="h-4 w-4 text-secondary" />
                    </div>
                    <div>
                      <p className="font-medium">+91 {job.ownerMobile}</p>
                      <p className="text-sm text-muted-foreground">Contact number</p>
                    </div>
                  </div>

                  {hasApplied && (
                    <div className="pt-3 border-t">
                      <a href={`tel:+91${job.ownerMobile}`}>
                        <Button variant="outline" className="w-full bg-transparent">
                          <Phone className="h-4 w-4 mr-2" />
                          Call Owner
                        </Button>
                      </a>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Job Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Job Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Applications</span>
                    <span className="font-medium">{job.applications.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Posted</span>
                    <span className="font-medium">{new Date(job.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant={job.isActive ? "default" : "secondary"} className="text-xs">
                      {job.isActive ? "Active" : "Closed"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
