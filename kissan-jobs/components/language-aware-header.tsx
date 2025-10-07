"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Languages, Check, Globe, Menu, X } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/contexts/language-context"
import { languages, type Language } from "@/lib/translations"
import { LanguageSelector } from "@/components/language-selector"
import { GoogleTranslate } from "@/components/translate"

interface LanguageAwareHeaderProps {
  showLanguageSelector?: boolean
  onLanguageSelected?: () => void
}

export function LanguageAwareHeader({ showLanguageSelector = false, onLanguageSelected }: LanguageAwareHeaderProps) {
  const { t, isLoaded, setLanguage } = useLanguage()
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showFullLanguageSelector, setShowFullLanguageSelector] = useState(false)

  useEffect(() => {
    const handleShowFullLanguageSelector = () => {
      setShowFullLanguageSelector(true)
    }

    window.addEventListener('show-full-language-selector', handleShowFullLanguageSelector)
    return () => {
      window.removeEventListener('show-full-language-selector', handleShowFullLanguageSelector)
    }
  }, [])

  if (!isLoaded) {
    return (
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-2 rounded-xl">
                <div className="h-6 w-6 bg-white rounded"></div>
              </div>
              <div>
                <div className="h-6 w-24 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mt-1"></div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <>
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-2 rounded-xl">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{t("appName")}</h1>
                <p className="text-xs text-gray-600">{t("appTagline")}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Desktop Language Selector */}
              <div className="hidden sm:block">
                <LanguageSelector compact showTitle={false} />
              </div>

              {/* Google Translate inline widget (synced) */}
              <div className="hidden sm:block">
                <GoogleTranslate />
              </div>
              
              {/* Mobile Menu Button */}
              <Button
                variant="outline"
                size="sm"
                className="sm:hidden"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
              >
                {showMobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
              
              <Link href="/login">
                <Button variant="outline" size="sm" className="hidden sm:block">
                  {t("login")}
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Mobile Menu */}
          {showMobileMenu && (
            <div className="sm:hidden mt-4 pb-4 border-t pt-4">
              <div className="space-y-3">
                <LanguageSelector compact showTitle={false} />
                <GoogleTranslate />
                <Link href="/login" className="block">
                  <Button variant="outline" size="sm" className="w-full">
                    {t("login")}
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Full Language Selector Modal */}
      {showFullLanguageSelector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <CardHeader className="text-center">
              <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-3">
                <Languages className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>{t("selectLanguage")}</CardTitle>
              <CardDescription>Choose your preferred language for the app</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {languages.map((lang) => (
                                     <Button
                     key={lang.code}
                     variant="outline"
                     className="h-auto p-4 flex flex-col items-center gap-2"
                     onClick={() => {
                       setLanguage(lang.code as Language)
                       setShowFullLanguageSelector(false)
                       onLanguageSelected?.()
                     }}
                   >
                    <div className="font-semibold text-sm">{lang.nativeName}</div>
                    <div className="text-xs text-muted-foreground">{lang.name}</div>
                  </Button>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => setShowFullLanguageSelector(false)}
              >
                {t("cancel")}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
