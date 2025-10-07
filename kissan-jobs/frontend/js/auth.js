// Authentication JavaScript for Kissan Jobs
const API_BASE_URL = "http://localhost:5000/api"

let selectedUserType = ""
let phoneVerified = false

// Function to get translations
function getTranslation(key) {
  const translations = {
    register_as_owner: "Register as Owner",
    register_as_worker: "Register as Worker",
    enter_phone_number: "Please enter your phone number",
    otp_sent_success: "OTP sent successfully",
    otp_send_failed: "Failed to send OTP",
    network_error: "Network error occurred",
    verify_phone_first: "Please verify your phone number first",
    registration_success: "Registration successful",
    registration_failed: "Registration failed",
    login_success: "Login successful",
    login_failed: "Login failed",
  }
  return translations[key] || key
}

// Select user type for registration
function selectRegistrationType(userType) {
  selectedUserType = userType

  // Show registration form
  document.getElementById("userTypeSelection").style.display = "none"
  document.getElementById("registrationForm").style.display = "block"

  // Show/hide owner specific fields
  const ownerFields = document.getElementById("ownerFields")
  if (userType === "owner") {
    ownerFields.style.display = "block"
  } else {
    ownerFields.style.display = "none"
  }

  // Update form title based on user type
  const title = document.querySelector(".auth-header h1")
  if (userType === "owner") {
    title.textContent = getTranslation("register_as_owner")
  } else {
    title.textContent = getTranslation("register_as_worker")
  }
}

// Send OTP for registration
async function sendRegistrationOTP() {
  const phone = document.getElementById("regPhone").value

  if (!phone) {
    alert(getTranslation("enter_phone_number"))
    return
  }

  try {
    const response = await fetch(`${API_BASE_URL}/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phone }),
    })

    const data = await response.json()

    if (response.ok) {
      document.getElementById("regOtpSection").style.display = "block"
      alert(getTranslation("otp_sent_success"))
    } else {
      alert(data.error || getTranslation("otp_send_failed"))
    }
  } catch (error) {
    console.error("Error sending OTP:", error)
    alert(getTranslation("network_error"))
  }
}

// Verify OTP for registration
async function verifyRegistrationOTP() {
  const phone = document.getElementById("regPhone").value
  const otp = document.getElementById("regOtp").value

  if (!otp) {
    alert(getTranslation("enter_otp"))
    return
  }

  try {
    const response = await fetch(`${API_BASE_URL}/verify-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phone, otp }),
    })

    const data = await response.json()

    if (response.ok) {
      phoneVerified = true
      alert(getTranslation("phone_verified"))
      document.getElementById("regOtpSection").style.display = "none"
    } else {
      alert(data.error || getTranslation("otp_verification_failed"))
    }
  } catch (error) {
    console.error("Error verifying OTP:", error)
    alert(getTranslation("network_error"))
  }
}

// Handle registration form submission
document.addEventListener("DOMContentLoaded", () => {
  const registrationForm = document.getElementById("registrationForm")
  if (registrationForm) {
    registrationForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      if (!phoneVerified) {
        alert(getTranslation("verify_phone_first"))
        return
      }

      const formData = new FormData(registrationForm)
      const userData = {
        user_type: selectedUserType,
        name: formData.get("name"),
        phone: formData.get("phone"),
        address: formData.get("address"),
        location: formData.get("location"),
        language: formData.get("language"),
        land_location_link: formData.get("land_location_link") || "",
      }

      // Handle profile picture
      const profilePicture = document.getElementById("profilePicture").files[0]
      if (profilePicture) {
        userData.profile_picture = await convertToBase64(profilePicture)
      }

      try {
        const response = await fetch(`${API_BASE_URL}/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(userData),
        })

        const data = await response.json()

        if (response.ok) {
          alert(getTranslation("registration_success"))

          // Store user info and redirect
          localStorage.setItem("userType", data.user_type)
          localStorage.setItem("userId", data.user_id)

          if (data.user_type === "owner") {
            window.location.href = "owner-dashboard.html"
          } else {
            window.location.href = "worker-dashboard.html"
          }
        } else {
          alert(data.error || getTranslation("registration_failed"))
        }
      } catch (error) {
        console.error("Error registering:", error)
        alert(getTranslation("network_error"))
      }
    })
  }

  // Handle login form
  const loginForm = document.getElementById("loginForm")
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const phone = document.getElementById("phone").value

      if (!phone) {
        alert(getTranslation("enter_phone_number"))
        return
      }

      try {
        const response = await fetch(`${API_BASE_URL}/send-otp`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone }),
        })

        const data = await response.json()

        if (response.ok) {
          document.getElementById("otpSection").style.display = "block"
          alert(getTranslation("otp_sent_success"))
        } else {
          alert(data.error || getTranslation("otp_send_failed"))
        }
      } catch (error) {
        console.error("Error sending OTP:", error)
        alert(getTranslation("network_error"))
      }
    })
  }
})

// Verify OTP for login
async function verifyOTP() {
  const phone = document.getElementById("phone").value
  const otp = document.getElementById("otp").value

  if (!otp) {
    alert(getTranslation("enter_otp"))
    return
  }

  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ phone, otp }),
    })

    const data = await response.json()

    if (response.ok) {
      alert(getTranslation("login_success"))

      // Store user info and redirect
      localStorage.setItem("userType", data.user_type)
      localStorage.setItem("userId", data.user_id)

      if (data.user_type === "owner") {
        window.location.href = "owner-dashboard.html"
      } else {
        window.location.href = "worker-dashboard.html"
      }
    } else {
      alert(data.error || getTranslation("login_failed"))
    }
  } catch (error) {
    console.error("Error logging in:", error)
    alert(getTranslation("network_error"))
  }
}

// Profile picture preview
function previewProfilePicture(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader()

    reader.onload = (e) => {
      const preview = document.getElementById("profilePreview")
      preview.style.backgroundImage = `url(${e.target.result})`
      preview.innerHTML = ""
    }

    reader.readAsDataURL(input.files[0])
  }
}

// Convert file to base64
function convertToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = (error) => reject(error)
  })
}

// Logout function
async function logout() {
  try {
    await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      credentials: "include",
    })

    localStorage.clear()
    window.location.href = "index.html"
  } catch (error) {
    console.error("Error logging out:", error)
    localStorage.clear()
    window.location.href = "index.html"
  }
}

// Check authentication status
function checkAuth() {
  const userType = localStorage.getItem("userType")
  const userId = localStorage.getItem("userId")

  if (!userType || !userId) {
    window.location.href = "index.html"
    return false
  }

  return { userType, userId }
}
