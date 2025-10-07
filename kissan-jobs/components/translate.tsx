"use client"

import { useEffect } from "react"
import { useLanguage } from "@/contexts/language-context"

// Lightweight Google Translate widget integration that syncs with app language.
// This uses Google Website Translator gadget. Note: It auto-injects UI; we keep it minimal and hidden.

declare global {
  interface Window {
    googleTranslateElementInit?: () => void
    google?: any
  }
}

export function GoogleTranslate() {
  const { language } = useLanguage()

  useEffect(() => {
    // Load Google Translate script once
    if (typeof window === 'undefined') return

    const existing = document.getElementById('google-translate-script') as HTMLScriptElement | null
    if (!existing) {
      window.googleTranslateElementInit = function googleTranslateElementInit() {
        // eslint-disable-next-line no-new
        new window.google.translate.TranslateElement(
          { pageLanguage: 'en', includedLanguages: 'en,hi,kn,ta,te,bn,mr,gu,pa,or,as,ml', layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE },
          'google_translate_element'
        )
      }

      const script = document.createElement('script')
      script.id = 'google-translate-script'
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
      script.async = true
      document.body.appendChild(script)
    }
  }, [])

  useEffect(() => {
    // Sync the Google Translate widget language with our app language
    if (typeof window === 'undefined') return
    const langMap: Record<string, string> = {
      en: 'en', hi: 'hi', kn: 'kn', ta: 'ta', te: 'te', bn: 'bn', mr: 'mr', gu: 'gu', pa: 'pa', or: 'or', as: 'as', ml: 'ml'
    }
    const target = langMap[language]
    if (!target) return

    // Google widget listens to select[name='goog-te-combo'] changes
    const interval = setInterval(() => {
      const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo')
      if (select) {
        if (select.value !== target) {
          select.value = target
          select.dispatchEvent(new Event('change'))
        }
        clearInterval(interval)
      }
    }, 500)

    return () => clearInterval(interval)
  }, [language])

  return (
    <div style={{ display: 'inline-block' }}>
      <div id="google_translate_element" />
      <style>{`
        .goog-te-banner-frame.skiptranslate { display: none !important; }
        body { top: 0 !important; }
        .goog-logo-link, .goog-te-gadget span { display: none !important; }
        .goog-te-gadget { height: 28px; overflow: hidden; }
      `}</style>
    </div>
  )
}






