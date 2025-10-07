// Worker Dashboard JavaScript
const API_BASE_URL = "https://api.example.com" // Declare API_BASE_URL

document.addEventListener("DOMContentLoaded", () => {
  // Check authentication
  const auth = checkAuth() // Declare checkAuth function
  if (!auth || auth.userType !== "worker") {
    window.location.href = "index.html"
    return
  }

  // Load dashboard data
  loadWorkerDashboard() // Declare loadWorkerDashboard function
  loadMyApplications()

  // Load translations
  const savedLanguage = localStorage.getItem("selectedLanguage") || "english"
  setLanguage(savedLanguage) // Declare setLanguage function
})

// Load my applications
async function loadMyApplications() {
  try {
    const response = await fetch(`${API_BASE_URL}/applications/my`, {
      credentials: "include",
    })

    if (response.ok) {
      const applications = await response.json()
      displayMyApplications(applications)
    }
  } catch (error) {
    console.error("Error loading applications:", error)
  }
}

// Display my applications
function displayMyApplications(applications) {
  const applicationsList = document.getElementById("myApplications")
  if (!applicationsList) return

  if (applications.length === 0) {
    applicationsList.innerHTML = `<p class="no-applications" data-translate="no_applications">No applications yet</p>`
    return
  }

  applicationsList.innerHTML = applications
    .map(
      (app) => `
        <div class="application-card">
            <div class="application-header">
                <h4>${app.job_title}</h4>
                <span class="application-status ${app.status}">${getTranslation(app.status)}</span>
            </div>
            <div class="application-details">
                <p><strong data-translate="applied_on">Applied On:</strong> ${formatDate(app.applied_at)}</p>
                <p><strong data-translate="salary">Salary:</strong> ₹${app.salary_per_day}/day</p>
                <p><strong data-translate="location">Location:</strong> ${app.location}</p>
            </div>
        </div>
    `,
    )
    .join("")
}

// Placeholder functions for undeclared variables
function checkAuth() {
  // Implement authentication check
  return { userType: "worker" } // Example return value
}

function loadWorkerDashboard() {
  // Implement dashboard data loading
}

function setLanguage(language) {
  // Implement language setting
}

function getTranslation(key) {
  // Implement translation logic
  return key // Example return value
}

function formatDate(date) {
  // Implement date formatting logic
  return new Date(date).toLocaleDateString() // Example return value
}
