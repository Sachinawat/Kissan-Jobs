"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Search, MapPin, IndianRupee, Calendar, Phone, Eye } from "lucide-react"
import Link from "next/link"
import { getApplicationsByWorker, getJobPostingById } from "@/lib/database"
import type { JobApplication, JobPosting } from "@/lib/types"

interface ApplicationWithJob extends JobApplication {
  job?: JobPosting
}

export default function WorkerApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationWithJob[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // Mock worker data - in real app, get from session
  const worker = {
    id: "worker1",
    name: "Suresh Kumar",
  }

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const workerApplications = await getApplicationsByWorker(worker.id)

        // Fetch job details for each application
        const applicationsWithJobs = await Promise.all(
          workerApplications.map(async (app) => {
            const job = await getJobPostingById(app.jobId)
            return { ...app, job }
          }),
        )

        setApplications(applicationsWithJobs)
      } catch (error) {
        console.error("Failed to load applications:", error)
      } finally {
        setLoading(false)
      }
    }

    loadApplications()
  }, [worker.id])

  // Filter applications based on search and status
  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.job &&
      (app.job.workPurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.job.ownerName.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = statusFilter === "all" || app.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted":
        return "default"
      case "rejected":
        return "destructive"
      default:
        return "secondary"
    }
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
          <h1 className="text-xl font-semibold">My Applications</h1>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search applications by job type, location, or owner..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Applications</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Applications List */}
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading applications...</div>
        ) : filteredApplications.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                {applications.length === 0 ? "No applications yet" : "No applications match your search"}
              </div>
              {applications.length === 0 && (
                <Link href="/worker/dashboard">
                  <Button>Browse Jobs</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((application) => {
              const job = application.job
              if (!job) return null

              return (
                <Card key={application.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold capitalize">
                          {job.workPurpose.replace("_", " ")}
                          {job.workPurposeCustom && ` - ${job.workPurposeCustom}`}
                        </h3>
                        <p className="text-muted-foreground">by {job.ownerName}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {job.location}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={getStatusColor(application.status)} className="mb-2">
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </Badge>
                        <p className="text-xs text-muted-foreground">
                          Applied {new Date(application.appliedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <IndianRupee className="h-4 w-4 text-muted-foreground" />
                        <span>₹{job.salaryPerDay} per day</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{job.numberOfDays} days work</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>+91 {job.ownerMobile}</span>
                      </div>
                    </div>

                    {application.status === "accepted" && (
                      <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800 font-medium">
                          Congratulations! Your application has been accepted.
                        </p>
                        <p className="text-xs text-green-700 mt-1">The owner will contact you with further details.</p>
                      </div>
                    )}

                    {application.status === "rejected" && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-800">Your application was not selected for this job.</p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Link href={`/worker/jobs/${job.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-3 w-3 mr-1" />
                          View Job
                        </Button>
                      </Link>

                      {application.status === "accepted" && (
                        <a href={`tel:+91${job.ownerMobile}`}>
                          <Button size="sm">
                            <Phone className="h-3 w-3 mr-1" />
                            Call Owner
                          </Button>
                        </a>
                      )}

                      {job.landLocationLink && (
                        <a href={job.landLocationLink} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm">
                            <MapPin className="h-3 w-3 mr-1" />
                            Location
                          </Button>
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Summary Stats */}
        {applications.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Application Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold">{applications.length}</p>
                  <p className="text-sm text-muted-foreground">Total Applications</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">
                    {applications.filter((app) => app.status === "pending").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Pending</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {applications.filter((app) => app.status === "accepted").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Accepted</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">
                    {applications.filter((app) => app.status === "rejected").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Rejected</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
