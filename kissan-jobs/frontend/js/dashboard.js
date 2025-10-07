// Dashboard JavaScript for Kissan Jobs
document.addEventListener("DOMContentLoaded", () => {
  // Check authentication
  const auth = window.checkAuth() // Assuming checkAuth is a global function
  if (!auth) {
    return
  }

  // Load appropriate dashboard
  if (auth.userType === "owner") {
    window.loadOwnerDashboard() // Assuming loadOwnerDashboard is a global function
  } else {
    window.loadWorkerDashboard() // Assuming loadWorkerDashboard is a global function
  }

  // Load translations
  const savedLanguage = localStorage.getItem("selectedLanguage") || "english"
  window.setLanguage(savedLanguage) // Assuming setLanguage is a global function
})

// Load owner dashboard (defined in job-management.js)
// Load worker dashboard (defined in job-management.js)
