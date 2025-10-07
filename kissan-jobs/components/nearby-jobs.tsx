"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Navigation, IndianRupee, Users, Calendar } from "lucide-react"
import Link from "next/link"
import { getJobPostings } from "@/lib/database"
import { calculateDistance, formatDistance, getMockCoordinates } from "@/lib/location"
import type { JobPosting } from "@/lib/types"
import type { Coordinates } from "@/lib/location"

interface NearbyJobsProps {
  userLocation: Coordinates
  maxDistance?: number // in kilometers
  limit?: number
}

interface JobWithDistance extends JobPosting {
  distance: number
}

export function NearbyJobs({ userLocation, maxDistance = 50, limit = 5 }: NearbyJobsProps) {
  const [nearbyJobs, setNearbyJobs] = useState<JobWithDistance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadNearbyJobs = async () => {
      try {
        const allJobs = await getJobPostings({ isActive: true })

        // Calculate distances and filter by maxDistance
        const jobsWithDistance: JobWithDistance[] = allJobs
          .map((job) => {
            const jobCoords = getMockCoordinates(job.location)
            const distance = calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              jobCoords.latitude,
              jobCoords.longitude,
            )
            return { ...job, distance }
          })
          .filter((job) => job.distance <= maxDistance)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, limit)

        setNearbyJobs(jobsWithDistance)
      } catch (error) {
        console.error("Failed to load nearby jobs:", error)
      } finally {
        setLoading(false)
      }
    }

    loadNearbyJobs()
  }, [userLocation, maxDistance, limit])

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="text-muted-foreground">Finding nearby jobs...</div>
        </CardContent>
      </Card>
    )
  }

  if (nearbyJobs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Nearby Jobs
          </CardTitle>
          <CardDescription>No jobs found within {maxDistance}km of your location</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Try expanding your search radius or check back later for new opportunities.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Nearby Jobs ({nearbyJobs.length})
        </CardTitle>
        <CardDescription>Jobs within {maxDistance}km of your location</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {nearbyJobs.map((job) => (
          <div key={job.id} className="border rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-semibold capitalize">
                  {job.workPurpose.replace("_", " ")}
                  {job.workPurposeCustom && ` - ${job.workPurposeCustom}`}
                </h4>
                <p className="text-sm text-muted-foreground">by {job.ownerName}</p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {job.location}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    <Navigation className="h-3 w-3 mr-1" />
                    {formatDistance(job.distance)} away
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary flex items-center">
                  <IndianRupee className="h-4 w-4" />
                  {job.salaryPerDay}
                </div>
                <p className="text-xs text-muted-foreground">per day</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm mb-3">
              <div className="flex items-center gap-2">
                <Users className="h-3 w-3 text-muted-foreground" />
                <span>{job.numberOfWorkers} workers</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3 text-muted-foreground" />
                <span>{job.numberOfDays} days</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Link href={`/worker/jobs/${job.id}`}>
                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const jobCoords = getMockCoordinates(job.location)
                  const directionsUrl = `https://www.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}/${jobCoords.latitude},${jobCoords.longitude}`
                  window.open(directionsUrl, "_blank")
                }}
              >
                <Navigation className="h-3 w-3 mr-1" />
                Directions
              </Button>
            </div>
          </div>
        ))}

        {nearbyJobs.length === limit && (
          <div className="text-center pt-2">
            <Link href="/worker/dashboard">
              <Button variant="outline" size="sm">
                View All Jobs
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
