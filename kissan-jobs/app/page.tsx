"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Briefcase, Sprout, MapPin, Phone, Star, ArrowRight, CheckCircle } from "lucide-react"
import Link from "next/link"
import { LanguageSelector } from "@/components/language-selector"
import { LanguageAwareHeader } from "@/components/language-aware-header"
import { useLanguage } from "@/contexts/language-context"

export default function HomePage() {
  const { t, isLoaded } = useLanguage()
  const [showLanguageSelector, setShowLanguageSelector] = useState(false)

  useEffect(() => {
    if (isLoaded) {
      const hasSelectedLanguage = localStorage.getItem("kissan-jobs-language")
      if (!hasSelectedLanguage) {
        setShowLanguageSelector(true)
      }
    }
  }, [isLoaded])

  // Show loading state while language context is loading
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (showLanguageSelector) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <LanguageSelector onLanguageSelected={() => setShowLanguageSelector(false)} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <LanguageAwareHeader />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <CheckCircle className="h-4 w-4" />
            {t("trustedBy")}
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t("welcome")}
            <span className="block text-green-600">{t("nearYou")}</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            {t("heroSubtitle")}
          </p>
        </div>

        {/* Registration Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Farm Owner Card */}
          <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-white/70 backdrop-blur-sm hover:bg-white/90">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-2xl w-fit mb-4 group-hover:scale-110 transition-transform">
                <Users className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-900">
                {t("registerAsOwner").replace("Register as ", "")}
              </CardTitle>
              <CardDescription className="text-gray-600">{t("ownerDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("postUnlimitedJobs")}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("connectDirectly")}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("shareFarmLocation")}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("manageApplications")}
                </div>
              </div>
              <Link href="/register/owner" className="block">
                <Button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white group">
                  {t("registerAsOwner")}
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Worker Card */}
          <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-white/70 backdrop-blur-sm hover:bg-white/90">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 rounded-2xl w-fit mb-4 group-hover:scale-110 transition-transform">
                <Briefcase className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-900">
                {t("registerAsWorker").replace("Register as ", "")}
              </CardTitle>
              <CardDescription className="text-gray-600">{t("workerDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("browseNearbyJobs")}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("applyOneClick")}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("getDirections")}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t("directContact")}
                </div>
              </div>
              <Link href="/register/worker" className="block">
                <Button className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white group">
                  {t("registerAsWorker")}
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-8 mb-16">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-8">{t("whyChooseKissanJobs")}</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-2xl w-fit mx-auto mb-4">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">{t("locationBasedMatching")}</h4>
              <p className="text-gray-600 text-sm">
                {t("locationBasedMatchingDesc")}
              </p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-2xl w-fit mx-auto mb-4">
                <Phone className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">{t("directCommunication")}</h4>
              <p className="text-gray-600 text-sm">{t("directCommunicationDesc")}</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-pink-500 to-pink-600 p-3 rounded-2xl w-fit mx-auto mb-4">
                <Star className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">{t("verifiedProfiles")}</h4>
              <p className="text-gray-600 text-sm">{t("verifiedProfilesDesc")}</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-8 text-white">
          <h3 className="text-2xl font-bold mb-4">{t("readyToGetStarted")}</h3>
          <p className="text-green-100 mb-6">{t("joinThousands")}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register/owner">
              <Button size="lg" variant="secondary" className="bg-white text-green-600 hover:bg-gray-100">
                {t("imAFarmOwner")}
              </Button>
            </Link>
            <Link href="/register/worker">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
                {t("imLookingForWork")}
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-2 rounded-xl">
              <Sprout className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold">{t("appName")}</span>
          </div>
          <p className="text-gray-400 text-sm">
            {t("footerDescription")}
          </p>
        </div>
      </footer>
    </div>
  )
}
