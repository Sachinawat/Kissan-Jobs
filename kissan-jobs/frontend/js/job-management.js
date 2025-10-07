// Job Management JavaScript for Kissan Jobs
const API_BASE_URL = "http://localhost:5000/api"

const uploadedImages = []

// Declare variables before using them
function checkAuth() {
  // Placeholder for authentication check
  return { userType: "owner" }
}

function setLanguage(language) {
  // Placeholder for setting language
  console.log(`Language set to: ${language}`)
}

function getTranslation(key) {
  // Placeholder for translation retrieval
  const translations = {
    minimum_images_required: "Minimum 4 images required",
    job_posted_success: "Job posted successfully",
    job_posting_failed: "Failed to post job",
    network_error: "Network error occurred",
    max_images_limit: "Maximum 10 images allowed",
    no_jobs_posted: "No jobs posted yet",
    work_purpose: "Work Purpose",
    salary: "Salary",
    workers_needed: "Workers Needed",
    location: "Location",
    dates: "Dates",
    view_applications: "View Applications",
    edit: "Edit",
    no_jobs_available: "No jobs available",
    duration: "Duration",
    timing: "Timing",
    benefits: "Benefits",
    call_owner: "Call Owner",
    application_submitted: "Application submitted successfully",
    application_failed: "Failed to submit application",
    location_feature_coming_soon: "Location feature coming soon",
    location_access_denied: "Location access denied",
    location_not_supported: "Location not supported",
  }
  return translations[key] || key
}

// Initialize job posting form
document.addEventListener("DOMContentLoaded", () => {
  // Check authentication
  const auth = checkAuth()
  if (!auth || auth.userType !== "owner") {
    window.location.href = "index.html"
    return
  }

  // Set minimum date to today
  const today = new Date().toISOString().split("T")[0]
  document.getElementById("jobStartDate").min = today
  document.getElementById("jobEndDate").min = today

  // Handle date validation
  document.getElementById("jobStartDate").addEventListener("change", function () {
    const startDate = this.value
    document.getElementById("jobEndDate").min = startDate
  })

  // Handle form submission
  const jobForm = document.getElementById("jobPostingForm")
  if (jobForm) {
    jobForm.addEventListener("submit", handleJobSubmission)
  }

  // Load translations
  const savedLanguage = localStorage.getItem("selectedLanguage") || "english"
  setLanguage(savedLanguage)
})

// Handle job form submission
async function handleJobSubmission(e) {
  e.preventDefault()

  const formData = new FormData(e.target)
  const jobData = {
    title: formData.get("title"),
    work_purpose: formData.get("work_purpose"),
    salary_per_day: Number.parseFloat(formData.get("salary_per_day")),
    workers_needed: Number.parseInt(formData.get("workers_needed")),
    work_days: Number.parseInt(formData.get("work_days")),
    job_start_date: formData.get("job_start_date"),
    job_end_date: formData.get("job_end_date"),
    work_start_time: formData.get("work_start_time"),
    work_end_time: formData.get("work_end_time"),
    location: formData.get("location"),
    land_location_link: formData.get("land_location_link"),
    benefits: formData.get("benefits"),
    land_images: uploadedImages,
  }

  // Validate required images
  if (uploadedImages.length < 4) {
    alert(getTranslation("minimum_images_required"))
    return
  }

  try {
    const response = await fetch(`${API_BASE_URL}/jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(jobData),
    })

    const result = await response.json()

    if (response.ok) {
      alert(getTranslation("job_posted_success"))
      window.location.href = "owner-dashboard.html"
    } else {
      alert(result.error || getTranslation("job_posting_failed"))
    }
  } catch (error) {
    console.error("Error posting job:", error)
    alert(getTranslation("network_error"))
  }
}

// Trigger image upload
function triggerImageUpload() {
  document.getElementById("landImages").click()
}

// Handle image upload
function handleImageUpload(input) {
  const files = Array.from(input.files)

  files.forEach((file) => {
    if (uploadedImages.length >= 10) {
      alert(getTranslation("max_images_limit"))
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      uploadedImages.push(e.target.result)
      updateImageGrid()
    }
    reader.readAsDataURL(file)
  })

  // Clear input
  input.value = ""
}

// Update image grid display
function updateImageGrid() {
  const grid = document.getElementById("imageUploadGrid")
  grid.innerHTML = ""

  // Add uploaded images
  uploadedImages.forEach((image, index) => {
    const imageSlot = document.createElement("div")
    imageSlot.className = "image-upload-slot uploaded"
    imageSlot.innerHTML = `
            <img src="${image}" alt="Land image ${index + 1}">
            <button type="button" class="remove-image" onclick="removeImage(${index})">×</button>
        `
    grid.appendChild(imageSlot)
  })

  // Add upload slot if less than 10 images
  if (uploadedImages.length < 10) {
    const uploadSlot = document.createElement("div")
    uploadSlot.className = "image-upload-slot"
    uploadSlot.onclick = triggerImageUpload
    uploadSlot.innerHTML = `<span data-translate="add_image">+ Add Image</span>`
    grid.appendChild(uploadSlot)
  }
}

// Remove image
function removeImage(index) {
  uploadedImages.splice(index, 1)
  updateImageGrid()
}

// Load owner dashboard data
async function loadOwnerDashboard() {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs?owner=true`, {
      credentials: "include",
    })

    if (response.ok) {
      const jobs = await response.json()
      displayOwnerJobs(jobs)
      updateOwnerStats(jobs)
    }
  } catch (error) {
    console.error("Error loading dashboard:", error)
  }
}

// Display owner jobs
function displayOwnerJobs(jobs) {
  const jobsList = document.getElementById("jobsList")
  if (!jobsList) return

  if (jobs.length === 0) {
    jobsList.innerHTML = `<p class="no-jobs" data-translate="no_jobs_posted">No jobs posted yet</p>`
    return
  }

  jobsList.innerHTML = jobs
    .map(
      (job) => `
        <div class="job-card">
            <div class="job-header">
                <h3>${job.title}</h3>
                <span class="job-status ${job.status}">${job.status}</span>
            </div>
            <div class="job-details">
                <p><strong data-translate="work_purpose">Work Purpose:</strong> ${getTranslation(job.work_purpose)}</p>
                <p><strong data-translate="salary">Salary:</strong> ₹${job.salary_per_day}/day</p>
                <p><strong data-translate="workers_needed">Workers Needed:</strong> ${job.workers_needed}</p>
                <p><strong data-translate="location">Location:</strong> ${job.location}</p>
                <p><strong data-translate="dates">Dates:</strong> ${formatDate(job.job_start_date)} - ${formatDate(job.job_end_date)}</p>
            </div>
            <div class="job-actions">
                <button class="btn btn-secondary" onclick="viewJobApplications('${job._id}')" data-translate="view_applications">View Applications</button>
                <button class="btn btn-primary" onclick="editJob('${job._id}')" data-translate="edit">Edit</button>
            </div>
        </div>
    `,
    )
    .join("")
}

// Update owner stats
function updateOwnerStats(jobs) {
  const activeJobs = jobs.filter((job) => job.status === "active").length
  document.getElementById("activeJobsCount").textContent = activeJobs

  // These would be calculated from applications data
  document.getElementById("applicationsCount").textContent = "0"
  document.getElementById("hiredWorkersCount").textContent = "0"
}

// Load worker dashboard data
async function loadWorkerDashboard() {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs`, {
      credentials: "include",
    })

    if (response.ok) {
      const jobs = await response.json()
      displayAvailableJobs(jobs)
    }
  } catch (error) {
    console.error("Error loading jobs:", error)
  }
}

// Display available jobs for workers
function displayAvailableJobs(jobs) {
  const jobsList = document.getElementById("availableJobs")
  if (!jobsList) return

  if (jobs.length === 0) {
    jobsList.innerHTML = `<p class="no-jobs" data-translate="no_jobs_available">No jobs available</p>`
    return
  }

  jobsList.innerHTML = jobs
    .map(
      (job) => `
        <div class="job-card">
            <div class="job-header">
                <h3>${job.title}</h3>
                <span class="job-salary">₹${job.salary_per_day}/day</span>
            </div>
            <div class="job-details">
                <p><strong data-translate="work_purpose">Work Purpose:</strong> ${getTranslation(job.work_purpose)}</p>
                <p><strong data-translate="workers_needed">Workers Needed:</strong> ${job.workers_needed}</p>
                <p><strong data-translate="location">Location:</strong> ${job.location}</p>
                <p><strong data-translate="duration">Duration:</strong> ${job.work_days} days</p>
                <p><strong data-translate="dates">Dates:</strong> ${formatDate(job.job_start_date)} - ${formatDate(job.job_end_date)}</p>
                <p><strong data-translate="timing">Timing:</strong> ${job.work_start_time} - ${job.work_end_time}</p>
                ${job.benefits ? `<p><strong data-translate="benefits">Benefits:</strong> ${job.benefits}</p>` : ""}
            </div>
            <div class="job-actions">
                <button class="btn btn-secondary" onclick="viewJobDetails('${job._id}')" data-translate="view_details">View Details</button>
                <button class="btn btn-primary" onclick="applyForJob('${job._id}')" data-translate="apply_now">Apply Now</button>
                ${job.owner_phone ? `<button class="btn btn-secondary" onclick="callOwner('${job.owner_phone}')" data-translate="call_owner">Call Owner</button>` : ""}
            </div>
        </div>
    `,
    )
    .join("")
}

// Apply for job
async function applyForJob(jobId) {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/apply`, {
      method: "POST",
      credentials: "include",
    })

    const result = await response.json()

    if (response.ok) {
      alert(getTranslation("application_submitted"))
      loadWorkerDashboard() // Refresh the job list
    } else {
      alert(result.error || getTranslation("application_failed"))
    }
  } catch (error) {
    console.error("Error applying for job:", error)
    alert(getTranslation("network_error"))
  }
}

// Call owner
function callOwner(phoneNumber) {
  window.location.href = `tel:${phoneNumber}`
}

// Search jobs
async function searchJobs() {
  const location = document.getElementById("searchLocation").value
  const workPurpose = document.getElementById("workPurpose").value

  const params = new URLSearchParams()
  if (location) params.append("location", location)
  if (workPurpose) params.append("work_purpose", workPurpose)

  try {
    const response = await fetch(`${API_BASE_URL}/jobs?${params.toString()}`, {
      credentials: "include",
    })

    if (response.ok) {
      const jobs = await response.json()
      displayAvailableJobs(jobs)
    }
  } catch (error) {
    console.error("Error searching jobs:", error)
  }
}

// Format date for display
function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-IN")
}

// View job details
function viewJobDetails(jobId) {
  window.location.href = `job-details.html?id=${jobId}`
}

// Edit job
function editJob(jobId) {
  window.location.href = `edit-job.html?id=${jobId}`
}

// View job applications
function viewJobApplications(jobId) {
  window.location.href = `job-applications.html?id=${jobId}`
}

// Find nearby jobs (placeholder for location integration)
function findNearbyJobs() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        // This would integrate with the location service
        console.log("User location:", latitude, longitude)
        alert(getTranslation("location_feature_coming_soon"))
      },
      (error) => {
        alert(getTranslation("location_access_denied"))
      },
    )
  } else {
    alert(getTranslation("location_not_supported"))
  }
}
