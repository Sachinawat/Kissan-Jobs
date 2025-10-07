// Main JavaScript for Kissan Jobs homepage
let selectedUserType = ""

// Select user type on homepage
function selectUserType(userType) {
  selectedUserType = userType

  // Add visual feedback
  const cards = document.querySelectorAll(".user-type-card")
  cards.forEach((card) => card.classList.remove("selected"))

  event.target.closest(".user-type-card").classList.add("selected")
}

// Show login page
function showLogin() {
  window.location.href = "login.html"
}

// Show register page
function showRegister() {
  if (selectedUserType) {
    localStorage.setItem("selectedUserType", selectedUserType)
  }
  window.location.href = "register.html"
}

// Initialize page
document.addEventListener("DOMContentLoaded", () => {
  // Load saved language preference
  const savedLanguage = localStorage.getItem("selectedLanguage") || "english"
  const languageSelect = document.getElementById("languageSelect")

  if (languageSelect) {
    languageSelect.value = savedLanguage
    setLanguage(savedLanguage)

    // Handle language change
    languageSelect.addEventListener("change", function () {
      const selectedLanguage = this.value
      localStorage.setItem("selectedLanguage", selectedLanguage)
      setLanguage(selectedLanguage)
    })
  }

  // Check if user is already logged in
  const userType = localStorage.getItem("userType")
  if (userType) {
    if (userType === "owner") {
      window.location.href = "owner-dashboard.html"
    } else {
      window.location.href = "worker-dashboard.html"
    }
  }

  // Load pre-selected user type from registration flow
  const preSelectedType = localStorage.getItem("selectedUserType")
  if (preSelectedType) {
    selectUserType(preSelectedType)
    localStorage.removeItem("selectedUserType")
  }
})

// Function to set language
function setLanguage(language) {
  // Implementation to set language
  console.log("Language set to:", language)
}

// Add selected state CSS
const style = document.createElement("style")
style.textContent = `
    .user-type-card.selected {
        border-color: #667eea !important;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
    }
    
    .user-type-card.selected h3,
    .user-type-card.selected p {
        color: white;
    }
`
document.head.appendChild(style)
