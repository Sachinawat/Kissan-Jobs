// Database models for Kissan Jobs app

export interface Owner {
  id: string
  name: string
  address: string
  location: string
  mobileNumber: string
  landLocationLink: string
  profilePicture?: string
  language: string
  createdAt: Date
  isVerified: boolean
}

export interface Worker {
  id: string
  name: string
  location: string
  mobileNumber: string
  address: string
  profilePicture?: string
  language: string
  createdAt: Date
  isVerified: boolean
}

export interface JobPosting {
  id: string
  ownerId: string
  ownerName: string
  ownerMobile: string
  salaryPerDay: number
  workPurpose: "harvesting" | "irrigation" | "land_cleaning" | "grape_cutting" | "sugarcane_cutting" | "other"
  workPurposeCustom?: string
  numberOfWorkers: number
  numberOfDays: number
  jobStartDate: string
  jobEndDate: string
  workStartTime: string
  workEndTime: string
  landLocationLink: string
  benefits?: string
  landImages: string[]
  location: string
  address: string
  createdAt: Date
  isActive: boolean
  applications: string[] // Array of worker IDs who applied
}

export interface JobApplication {
  id: string
  jobId: string
  workerId: string
  workerName: string
  workerMobile: string
  appliedAt: Date
  status: "pending" | "accepted" | "rejected"
}

export interface User {
  id: string
  mobileNumber: string
  userType: "owner" | "worker"
  profile: Owner | Worker
  createdAt: Date
}

export interface OTPVerification {
  mobileNumber: string
  otp: string
  expiresAt: Date
  isVerified: boolean
}
