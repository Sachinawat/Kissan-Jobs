// Authentication utilities
import type { User } from "./types"
import { getUserByMobile, createOTPVerification, verifyOTP } from "./database"

export interface AuthSession {
  user: User
  token: string
}

// Mock session storage (replace with proper session management in production)
const sessions: Map<string, AuthSession> = new Map()

export const sendOTP = async (mobileNumber: string): Promise<{ success: boolean; message: string }> => {
  try {
    // Validate mobile number format
    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      return { success: false, message: "Invalid mobile number format" }
    }

    await createOTPVerification(mobileNumber)
    return { success: true, message: "OTP sent successfully" }
  } catch (error) {
    return { success: false, message: "Failed to send OTP" }
  }
}

export const verifyOTPAndLogin = async (
  mobileNumber: string,
  otp: string,
): Promise<{ success: boolean; user?: User; token?: string; message: string }> => {
  try {
    const isValid = await verifyOTP(mobileNumber, otp)

    if (!isValid) {
      return { success: false, message: "Invalid or expired OTP" }
    }

    const user = await getUserByMobile(mobileNumber)

    if (!user) {
      return { success: false, message: "User not found. Please register first." }
    }

    const token = generateToken()
    sessions.set(token, { user, token })

    return { success: true, user, token, message: "Login successful" }
  } catch (error) {
    return { success: false, message: "Login failed" }
  }
}

export const getSession = (token: string): AuthSession | null => {
  return sessions.get(token) || null
}

export const logout = (token: string): void => {
  sessions.delete(token)
}

const generateToken = (): string => {
  return Math.random().toString(36).substr(2) + Date.now().toString(36)
}
