// Location and maps utilities
export interface Coordinates {
  latitude: number
  longitude: number
}

export interface LocationResult {
  success: boolean
  coordinates?: Coordinates
  error?: string
}

// Get user's current location
export const getCurrentLocation = (): Promise<LocationResult> => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        success: false,
        error: "Geolocation is not supported by this browser",
      })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          success: true,
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        })
      },
      (error) => {
        let errorMessage = "Unable to get location"
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied by user"
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information unavailable"
            break
          case error.TIMEOUT:
            errorMessage = "Location request timed out"
            break
        }
        resolve({
          success: false,
          error: errorMessage,
        })
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      },
    )
  })
}

// Calculate distance between two coordinates using Haversine formula
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371 // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Format distance for display
export const formatDistance = (distance: number): string => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m`
  } else if (distance < 10) {
    return `${distance.toFixed(1)}km`
  } else {
    return `${Math.round(distance)}km`
  }
}

// Extract coordinates from Google Maps link
export const extractCoordinatesFromMapsLink = (mapsLink: string): Coordinates | null => {
  try {
    // Handle different Google Maps URL formats
    const patterns = [
      /@(-?\d+\.?\d*),(-?\d+\.?\d*)/, // @lat,lng format
      /q=(-?\d+\.?\d*),(-?\d+\.?\d*)/, // q=lat,lng format
      /ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/, // ll=lat,lng format
    ]

    for (const pattern of patterns) {
      const match = mapsLink.match(pattern)
      if (match) {
        return {
          latitude: Number.parseFloat(match[1]),
          longitude: Number.parseFloat(match[2]),
        }
      }
    }

    return null
  } catch (error) {
    return null
  }
}

// Generate Google Maps directions URL
export const getDirectionsUrl = (fromLat: number, fromLng: number, toLat: number, toLng: number): string => {
  return `https://www.google.com/maps/dir/${fromLat},${fromLng}/${toLat},${toLng}`
}

// Mock coordinates for demo purposes (in real app, these would come from geocoding)
export const getMockCoordinates = (location: string): Coordinates => {
  const mockLocations: Record<string, Coordinates> = {
    pune: { latitude: 18.5204, longitude: 73.8567 },
    mumbai: { latitude: 19.076, longitude: 72.8777 },
    nashik: { latitude: 19.9975, longitude: 73.7898 },
    aurangabad: { latitude: 19.8762, longitude: 75.3433 },
    kolhapur: { latitude: 16.705, longitude: 74.2433 },
    satara: { latitude: 17.6805, longitude: 74.0183 },
    sangli: { latitude: 16.8524, longitude: 74.5815 },
    solapur: { latitude: 17.6599, longitude: 75.9064 },
  }

  const key = location.toLowerCase().split(",")[0].trim()
  return mockLocations[key] || { latitude: 18.5204, longitude: 73.8567 } // Default to Pune
}
