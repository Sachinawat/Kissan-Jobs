"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Phone, Calendar, Clock, Users, DollarSign, Briefcase, Search } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/contexts/language-context"
import { LanguageAwareHeader } from "@/components/language-aware-header"

export default function WorkerDashboardPage() {
  const { t, isLoaded } = useLanguage()
  const [user, setUser] = useState<any>(null)
  const [jobs, setJobs] = useState<any[]>([])
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null)

  useEffect(() => {
    if (isLoaded) {
      fetchUserProfile()
      fetchJobs()
      fetchApplications()
      getUserLocation()
    }
  }, [isLoaded])

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
        },
        (error) => {
          console.log('Error getting location:', error)
        }
      )
    }
  }

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/profile')
      if (response.ok) {
        const userData = await response.json()
        setUser(userData)
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const fetchJobs = async () => {
    try {
      let url = '/api/jobs'
      const params = new URLSearchParams()
      
      if (searchTerm) {
        params.append('work_purpose', searchTerm)
      }
      
      if (userLocation) {
        params.append('lat', userLocation.lat.toString())
        params.append('lng', userLocation.lng.toString())
        params.append('radius', '50') // 50km radius
      }
      
      if (params.toString()) {
        url += '?' + params.toString()
      }
      
      const response = await fetch(url)
      if (response.ok) {
        const jobsData = await response.json()
        setJobs(jobsData)
      }
    } catch (error) {
      console.error('Error fetching jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/applications')
      if (response.ok) {
        const applicationsData = await response.json()
        setApplications(applicationsData)
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
    }
  }

  const applyForJob = async (jobId: string) => {
    try {
      const response = await fetch(`/api/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        // Refresh applications
        fetchApplications()
        // Show success message
        alert(t("applicationSubmitted") || "Application submitted successfully!")
      } else {
        const data = await response.json()
        alert(data.error || t("applicationFailed") || "Application failed")
      }
    } catch (error) {
      console.error('Error applying for job:', error)
      alert(t("networkError") || "Network error")
    }
  }

  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`
    }
    return `${distance.toFixed(1)}km`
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

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("welcome")}, {user?.name || "Worker"}!
          </h1>
          <p className="text-gray-600">{t("workerDescription")}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("availableJobs")}</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jobs.length}</div>
              <p className="text-xs text-muted-foreground">
                {t("nearbyJobs")}: {jobs.filter(job => job.distance && job.distance <= 10).length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("myApplications")}</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{applications.length}</div>
              <p className="text-xs text-muted-foreground">
                {t("pending")}: {applications.filter(app => app.status === 'pending').length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("acceptedJobs")}</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {applications.filter(app => app.status === 'accepted').length}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("thisMonth")}: {applications.filter(app => app.status === 'accepted').length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={t("searchJobs") || "Search jobs by work type..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <Button onClick={fetchJobs} className="bg-green-600 hover:bg-green-700">
              {t("search")}
            </Button>
          </div>
        </div>

        {/* Available Jobs */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">{t("availableJobs")}</h2>
            <Button variant="outline" size="sm" onClick={fetchJobs}>
              {t("refresh")}
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t("loadingJobs")}</p>
            </div>
          ) : jobs.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{t("noJobsAvailable")}</h3>
                <p className="text-gray-600 mb-4">{t("noJobsDescription")}</p>
                <Button onClick={fetchJobs} variant="outline">
                  {t("refreshJobs")}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {jobs.map((job) => (
                <Card key={job._id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{job.title}</h3>
                          <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
                            {job.status}
                          </Badge>
                          {job.distance && (
                            <Badge variant="outline">
                              {formatDistance(job.distance)} {t("away")}
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-600 mb-3">{job.work_purpose}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500 mb-4">
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            ₹{job.salary_per_day} {t("perDay")}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {job.workers_needed} {t("workersNeeded")}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {job.location}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {job.job_start_date}
                          </div>
                        </div>

                        {job.benefits && (
                          <p className="text-sm text-gray-600 mb-3">
                            <strong>{t("benefits")}:</strong> {job.benefits}
                          </p>
                        )}

                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <span>{t("postedBy")}: {job.owner_name}</span>
                          <span>•</span>
                          <span>{new Date(job.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          onClick={() => applyForJob(job._id)}
                          className="bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          {t("applyNow")}
                        </Button>
                        <Link href={`/worker/jobs/${job._id}`}>
                          <Button variant="outline" size="sm">
                            {t("viewDetails")}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* My Applications */}
        {applications.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t("myApplications")}</h2>
            <div className="grid gap-4">
              {applications.slice(0, 5).map((application) => (
                <Card key={application._id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">{application.job_title}</h4>
                        <p className="text-sm text-gray-600">{application.job_location}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                          <span>₹{application.salary_per_day} {t("perDay")}</span>
                          <span>•</span>
                          <span>{new Date(application.applied_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Badge 
                        variant={
                          application.status === 'accepted' ? 'default' : 
                          application.status === 'rejected' ? 'destructive' : 'secondary'
                        }
                      >
                        {application.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {applications.length > 5 && (
              <div className="text-center mt-4">
                <Link href="/worker/applications">
                  <Button variant="outline">
                    {t("viewAllApplications")}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
