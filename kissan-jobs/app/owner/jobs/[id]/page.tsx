"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, MapPin, IndianRupee, Users, Calendar, Camera, ExternalLink, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { getJobPostingById } from "@/lib/database"
import type { JobPosting } from "@/lib/types"
import { useParams } from "next/navigation"

export default function JobDetailPage() {
  const [job, setJob] = useState<JobPosting | null>(null)
  const [loading, setLoading] = useState(true)
  const params = useParams()
  const jobId = params.id as string

  useEffect(() => {
    const loadJob = async () => {
      try {
        const jobData = await getJobPostingById(jobId)
        setJob(jobData)
      } catch (error) {
        console.error("Failed to load job:", error)
      } finally {
        setLoading(false)
      }
    }

    if (jobId) {
      loadJob()
    }
  }, [jobId])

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
          <Link href="/owner/jobs">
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
          <Link href="/owner/jobs">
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
                  </div>
                  <Badge variant={job.isActive ? "default" : "secondary"} className="text-sm">
                    {job.isActive ? "Active" : "Closed"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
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
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{job.applications.length}</div>
                    <p className="text-sm text-muted-foreground">applications</p>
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
                    <h4 className="font-semibold mb-2">Farm Address</h4>
                    <p className="text-sm text-muted-foreground">{job.address}</p>
                  </div>

                  {job.landLocationLink && (
                    <div>
                      <h4 className="font-semibold mb-2">Location</h4>
                      <a
                        href={job.landLocationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1 text-sm"
                      >
                        View on Google Maps
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}

                  <div>
                    <h4 className="font-semibold mb-2">Posted Date</h4>
                    <p className="text-sm text-muted-foreground">{new Date(job.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Land Images */}
            {job.landImages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Farm Images ({job.landImages.length})
                  </CardTitle>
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
            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href={`/owner/jobs/${job.id}/edit`}>
                  <Button className="w-full bg-transparent" variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Job
                  </Button>
                </Link>

                {job.applications.length > 0 && (
                  <Link href={`/owner/jobs/${job.id}/applications`}>
                    <Button className="w-full">View Applications ({job.applications.length})</Button>
                  </Link>
                )}

                <Button variant="outline" className="w-full text-destructive hover:text-destructive bg-transparent">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Job
                </Button>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="font-semibold">{job.ownerName}</p>
                    <p className="text-sm text-muted-foreground">Farm Owner</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Mobile</p>
                    <p className="text-sm">+91 {job.ownerMobile}</p>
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
