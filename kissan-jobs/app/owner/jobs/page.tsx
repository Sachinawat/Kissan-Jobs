"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Search, Plus, MapPin, IndianRupee, Users, Calendar, Eye, Edit } from "lucide-react"
import Link from "next/link"
import { getJobPostingsByOwner } from "@/lib/database"
import type { JobPosting } from "@/lib/types"

export default function OwnerJobsPage() {
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // Mock owner data - in real app, get from session
  const owner = {
    id: "owner1",
    name: "Ramesh Patil",
  }

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const ownerJobs = await getJobPostingsByOwner(owner.id)
        setJobs(ownerJobs)
      } catch (error) {
        console.error("Failed to load jobs:", error)
      } finally {
        setLoading(false)
      }
    }

    loadJobs()
  }, [owner.id])

  // Filter jobs based on search and status
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.workPurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && job.isActive) ||
      (statusFilter === "closed" && !job.isActive)

    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/owner/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">My Job Postings</h1>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs by work type or location..."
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
                  <SelectItem value="all">All Jobs</SelectItem>
                  <SelectItem value="active">Active Jobs</SelectItem>
                  <SelectItem value="closed">Closed Jobs</SelectItem>
                </SelectContent>
              </Select>
              <Link href="/owner/post-job">
                <Button className="w-full md:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Post New Job
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Job Listings */}
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading jobs...</div>
        ) : filteredJobs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                {jobs.length === 0 ? "No jobs posted yet" : "No jobs match your search"}
              </div>
              {jobs.length === 0 && (
                <Link href="/owner/post-job">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Post Your First Job
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <Card key={job.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold capitalize">
                        {job.workPurpose.replace("_", " ")}
                        {job.workPurposeCustom && ` - ${job.workPurposeCustom}`}
                      </h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Posted on {new Date(job.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={job.isActive ? "default" : "secondary"}>
                        {job.isActive ? "Active" : "Closed"}
                      </Badge>
                      {job.applications.length > 0 && (
                        <Badge variant="outline">{job.applications.length} Applications</Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="text-lg font-bold text-primary flex items-center justify-center">
                        <IndianRupee className="h-4 w-4" />
                        {job.salaryPerDay}
                      </div>
                      <p className="text-xs text-muted-foreground">per day</p>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="text-lg font-bold flex items-center justify-center">
                        <Users className="h-4 w-4 mr-1" />
                        {job.numberOfWorkers}
                      </div>
                      <p className="text-xs text-muted-foreground">workers</p>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="text-lg font-bold flex items-center justify-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {job.numberOfDays}
                      </div>
                      <p className="text-xs text-muted-foreground">days</p>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="text-lg font-bold">{job.applications.length}</div>
                      <p className="text-xs text-muted-foreground">applications</p>
                    </div>
                  </div>

                  {job.benefits && (
                    <div className="mb-4 p-3 bg-accent/10 rounded-lg">
                      <p className="text-sm">
                        <span className="font-medium">Benefits: </span>
                        {job.benefits}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/owner/jobs/${job.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                    </Link>
                    <Link href={`/owner/jobs/${job.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    </Link>
                    {job.applications.length > 0 && (
                      <Link href={`/owner/jobs/${job.id}/applications`}>
                        <Button size="sm">View Applications ({job.applications.length})</Button>
                      </Link>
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
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
