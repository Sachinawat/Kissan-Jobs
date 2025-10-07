"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, User, MapPin, Phone, Briefcase } from "lucide-react"
import Link from "next/link"
import ProfilePictureUpload from "@/components/profile-picture-upload"

export default function WorkerProfile() {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)

  const [profileData, setProfileData] = useState({
    name: "",
    mobileNumber: "",
    location: "",
    address: "",
    profilePicture: "",
  })
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/profile', { credentials: 'include' })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load profile')
        setProfileData({
          name: data.name || '',
          mobileNumber: data.phone || '',
          location: data.location || '',
          address: data.address || '',
          profilePicture: data.profile_picture || '',
        })
      } catch (e: any) {
        setError(e.message)
      }
    }
    load()
  }, [])

  const handleInputChange = (field: keyof typeof profileData, value: string) => {
    setProfileData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: profileData.name,
          address: profileData.address,
          location: profileData.location,
          profile_picture: profileData.profilePicture,
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update profile')
      setIsEditing(false)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/worker/dashboard">
            <Button variant="ghost" size="sm" className="hover:bg-white/50">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold text-gray-900">Profile</h1>
        </div>

        <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <ProfilePictureUpload
                  currentImage={profileData.profilePicture}
                  onImageChange={(imageUrl) => handleInputChange("profilePicture", imageUrl)}
                  userName={profileData.name}
                />
                <div>
                  <CardTitle className="text-gray-900">Worker Profile</CardTitle>
                  <CardDescription>Manage your account information</CardDescription>
                </div>
              </div>
              {error && (
                <div className="text-sm text-red-600">{error}</div>
              )}
              {!isEditing ? (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                >
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={loading}
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                  >
                    {loading ? "Saving..." : "Save"}
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Worker Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-700 font-medium">
                <User className="h-4 w-4 inline mr-2 text-emerald-600" />
                Full Name
              </Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={profileData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                />
              ) : (
                <p className="text-lg font-medium text-gray-900">{profileData.name}</p>
              )}
            </div>

            {/* Mobile Number */}
            <div className="space-y-2">
              <Label className="text-gray-700 font-medium">
                <Phone className="h-4 w-4 inline mr-2 text-emerald-600" />
                Mobile Number
              </Label>
              <div className="flex items-center gap-2">
                <p className="text-lg text-gray-900">+91 {profileData.mobileNumber}</p>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">Verified</span>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="text-gray-700 font-medium">
                <MapPin className="h-4 w-4 inline mr-2 text-emerald-600" />
                City/District
              </Label>
              {isEditing ? (
                <Input
                  id="location"
                  value={profileData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                />
              ) : (
                <p className="text-lg text-gray-900">{profileData.location}</p>
              )}
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address" className="text-gray-700 font-medium">
                <MapPin className="h-4 w-4 inline mr-2 text-emerald-600" />
                Address
              </Label>
              {isEditing ? (
                <Textarea
                  id="address"
                  value={profileData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  rows={3}
                  className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                />
              ) : (
                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg">{profileData.address}</p>
              )}
            </div>

            {/* Work Experience Section */}
            <div className="pt-6 border-t space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-600" />
                Work Experience
              </h3>
              <div className="space-y-3">
                <div className="p-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border border-emerald-100">
                  <p className="font-medium text-gray-900">Agricultural Experience</p>
                  <p className="text-sm text-gray-600">5+ years in farming and agricultural work</p>
                </div>
                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                  <p className="font-medium text-gray-900">Skills</p>
                  <p className="text-sm text-gray-600">Harvesting, Irrigation, Land preparation, Crop cutting</p>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div className="pt-6 border-t space-y-4">
              <h3 className="font-semibold text-gray-900">Account Actions</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent hover:bg-gray-50">
                  Change Mobile Number
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                >
                  Delete Account
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
