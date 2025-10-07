"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Camera, Upload, X, Image as ImageIcon } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

interface FileUploadProps {
  onFileUploaded: (fileUrl: string) => void
  currentFile?: string
  label?: string
  accept?: string
  multiple?: boolean
  className?: string
}

export function FileUpload({ 
  onFileUploaded, 
  currentFile, 
  label = "Upload File",
  accept = "image/*",
  multiple = false,
  className = ""
}: FileUploadProps) {
  const { t } = useLanguage()
  const [isUploading, setIsUploading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<string[]>(currentFile ? [currentFile] : [])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)

    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          throw new Error('Upload failed')
        }

        const data = await response.json()
        return data.file_url
      })

      const uploadedUrls = await Promise.all(uploadPromises)
      
      if (multiple) {
        const newFiles = [...uploadedFiles, ...uploadedUrls]
        setUploadedFiles(newFiles)
        onFileUploaded(newFiles.join(','))
      } else {
        setUploadedFiles(uploadedUrls)
        onFileUploaded(uploadedUrls[0])
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert(t("uploadFailed") || 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const removeFile = (index: number) => {
    const newFiles = uploadedFiles.filter((_, i) => i !== index)
    setUploadedFiles(newFiles)
    onFileUploaded(multiple ? newFiles.join(',') : newFiles[0] || '')
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <Label>{label}</Label>
      
      {/* File Input */}
      <Input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Upload Button */}
      <Button
        type="button"
        variant="outline"
        onClick={triggerFileInput}
        disabled={isUploading}
        className="w-full"
      >
        {isUploading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
            {t("uploading") || "Uploading..."}
          </>
        ) : (
          <>
            <Upload className="h-4 w-4 mr-2" />
            {t("selectFile") || "Select File"}
          </>
        )}
      </Button>

      {/* Preview Images */}
      {uploadedFiles.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {uploadedFiles.map((fileUrl, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square rounded-lg overflow-hidden border">
                <img
                  src={fileUrl}
                  alt={`Uploaded file ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => removeFile(index)}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Camera Button for Mobile */}
      <Button
        type="button"
        variant="outline"
        onClick={triggerFileInput}
        disabled={isUploading}
        className="sm:hidden w-full"
      >
        <Camera className="h-4 w-4 mr-2" />
        {t("takePhoto") || "Take Photo"}
      </Button>
    </div>
  )
}

