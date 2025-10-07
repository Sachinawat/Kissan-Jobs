"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Languages, Check, Globe } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import { languages, type Language } from "@/lib/translations"

interface LanguageSelectorProps {
  onLanguageSelected?: () => void
  showTitle?: boolean
  compact?: boolean
  className?: string
}

export function LanguageSelector({ onLanguageSelected, showTitle = true, compact = false, className = "" }: LanguageSelectorProps) {
  const { language, setLanguage, t, isLoaded } = useLanguage()
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("en")

  useEffect(() => {
    if (isLoaded) {
      setSelectedLanguage(language)
    }
  }, [language, isLoaded])

  const handleLanguageSelect = async (langCode: Language) => {
    setSelectedLanguage(langCode)
    setLanguage(langCode)
    
    // Update language preference in backend if user is logged in
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ language: langCode as string }),
      })
      
      if (!response.ok) {
        console.warn('Failed to update language preference in backend')
      }
    } catch (error) {
      console.warn('Error updating language preference:', error)
    }
    
    onLanguageSelected?.()
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
      </div>
    )
  }

  if (compact) {
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {languages.slice(0, 6).map((lang) => (
          <Button
            key={lang.code}
            variant={selectedLanguage === lang.code ? "default" : "outline"}
            size="sm"
            onClick={() => handleLanguageSelect(lang.code as Language)}
            className="flex items-center gap-2"
          >
            {selectedLanguage === lang.code && <Check className="h-3 w-3" />}
            {lang.nativeName}
          </Button>
        ))}
        {languages.length > 6 && (
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => {
              // Show full language selector
              const event = new CustomEvent('show-full-language-selector')
              window.dispatchEvent(event)
            }}
          >
            <Globe className="h-3 w-3" />
            More
          </Button>
        )}
      </div>
    )
  }

  return (
    <Card className={`max-w-md mx-auto ${className}`}>
      {showTitle && (
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-3">
            <Languages className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>{t("selectLanguage")}</CardTitle>
          <CardDescription>Choose your preferred language for the app</CardDescription>
        </CardHeader>
      )}
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              variant={selectedLanguage === lang.code ? "default" : "outline"}
              className="h-auto p-4 flex flex-col items-center gap-2 relative"
              onClick={() => handleLanguageSelect(lang.code as Language)}
            >
              {selectedLanguage === lang.code && (
                <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center">
                  <Check className="h-3 w-3" />
                </Badge>
              )}
              <div className="font-semibold text-sm">{lang.nativeName}</div>
              <div className="text-xs text-muted-foreground">{lang.name}</div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
