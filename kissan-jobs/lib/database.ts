// Mock database implementation (can be replaced with MongoDB later)
import type { JobPosting, JobApplication, User, OTPVerification } from "./types"

// In-memory storage (replace with MongoDB in production)
const users: User[] = []
const jobPostings: JobPosting[] = []
const jobApplications: JobApplication[] = []
let otpVerifications: OTPVerification[] = []

// User operations
export const createUser = async (userData: Omit<User, "id" | "createdAt">): Promise<User> => {
  const user: User = {
    ...userData,
    id: generateId(),
    createdAt: new Date(),
  }
  users.push(user)
  return user
}

export const getUserByMobile = async (mobileNumber: string): Promise<User | null> => {
  return users.find((user) => user.mobileNumber === mobileNumber) || null
}

export const getUserById = async (id: string): Promise<User | null> => {
  return users.find((user) => user.id === id) || null
}

// Job posting operations
export const createJobPosting = async (
  jobData: Omit<JobPosting, "id" | "createdAt" | "applications">,
): Promise<JobPosting> => {
  const job: JobPosting = {
    ...jobData,
    id: generateId(),
    createdAt: new Date(),
    applications: [],
  }
  jobPostings.push(job)
  return job
}

export const getJobPostings = async (filters?: {
  location?: string
  workPurpose?: string
  isActive?: boolean
}): Promise<JobPosting[]> => {
  let filtered = jobPostings

  if (filters?.location) {
    filtered = filtered.filter((job) => job.location.toLowerCase().includes(filters.location!.toLowerCase()))
  }

  if (filters?.workPurpose) {
    filtered = filtered.filter((job) => job.workPurpose === filters.workPurpose)
  }

  if (filters?.isActive !== undefined) {
    filtered = filtered.filter((job) => job.isActive === filters.isActive)
  }

  return filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
}

export const getJobPostingById = async (id: string): Promise<JobPosting | null> => {
  return jobPostings.find((job) => job.id === id) || null
}

export const getJobPostingsByOwner = async (ownerId: string): Promise<JobPosting[]> => {
  return jobPostings.filter((job) => job.ownerId === ownerId)
}

// Job application operations
export const createJobApplication = async (
  applicationData: Omit<JobApplication, "id" | "appliedAt">,
): Promise<JobApplication> => {
  const application: JobApplication = {
    ...applicationData,
    id: generateId(),
    appliedAt: new Date(),
  }

  jobApplications.push(application)

  // Add worker ID to job's applications array
  const job = await getJobPostingById(applicationData.jobId)
  if (job && !job.applications.includes(applicationData.workerId)) {
    job.applications.push(applicationData.workerId)
  }

  return application
}

export const getApplicationsByWorker = async (workerId: string): Promise<JobApplication[]> => {
  return jobApplications.filter((app) => app.workerId === workerId)
}

export const getApplicationsByJob = async (jobId: string): Promise<JobApplication[]> => {
  return jobApplications.filter((app) => app.jobId === jobId)
}

export const hasWorkerApplied = async (jobId: string, workerId: string): Promise<boolean> => {
  return jobApplications.some((app) => app.jobId === jobId && app.workerId === workerId)
}

// OTP operations
export const createOTPVerification = async (mobileNumber: string): Promise<string> => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  // Remove existing OTP for this number
  otpVerifications = otpVerifications.filter((otpData) => otpData.mobileNumber !== mobileNumber)

  const otpVerification: OTPVerification = {
    mobileNumber,
    otp,
    expiresAt,
    isVerified: false,
  }

  otpVerifications.push(otpVerification)

  // In production, send OTP via SMS service
  console.log(`OTP for ${mobileNumber}: ${otp}`)

  return otp
}

export const verifyOTP = async (mobileNumber: string, otp: string): Promise<boolean> => {
  const otpData = otpVerifications.find(
    (data) => data.mobileNumber === mobileNumber && data.otp === otp && !data.isVerified,
  )

  if (!otpData || otpData.expiresAt < new Date()) {
    return false
  }

  otpData.isVerified = true
  return true
}

// Utility functions
const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
}

// Distance calculation utility (using Haversine formula)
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
