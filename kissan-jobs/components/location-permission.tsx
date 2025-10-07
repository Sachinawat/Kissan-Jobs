"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Navigation, AlertCircle } from "lucide-react"
import { getCurrentLocation } from "@/lib/location"
import type { Coordinates } from "@/lib/location"

interface LocationPermissionProps {
  onLocationGranted: (coordinates: Coordinates) => void
  onLocationDenied: () => void
}

export function LocationPermission({ onLocationGranted, onLocationDenied }: LocationPermissionProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleRequestLocation = async () => {
    setLoading(true)
    setError("")

    const result = await getCurrentLocation()

    if (result.success && result.coordinates) {
      onLocationGranted(result.coordinates)
    } else {
      setError(result.error || "Failed to get location")
      onLocationDenied()
    }

    setLoading(false)
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-3">
          <MapPin className="h-6 w-6 text-primary" />
        </div>
        <CardTitle>Enable Location Access</CardTitle>
        <CardDescription>Find jobs near you and get accurate distances to work locations</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Navigation className="h-4 w-4 text-muted-foreground" />
            <span>Find nearby job opportunities</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>Calculate distance to work locations</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Navigation className="h-4 w-4 text-muted-foreground" />
            <span>Get directions to farms</span>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Button onClick={handleRequestLocation} className="w-full" disabled={loading}>
            {loading ? "Getting Location..." : "Allow Location Access"}
          </Button>
          <Button variant="outline" onClick={onLocationDenied} className="w-full bg-transparent">
            Skip for Now
          </Button>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Your location is only used to show nearby jobs and calculate distances. We don't store or share your location
          data.
        </p>
      </CardContent>
    </Card>
  )
}
