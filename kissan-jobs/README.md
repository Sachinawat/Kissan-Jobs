# Kissan Jobs - Agricultural Job Platform

A comprehensive platform connecting farm owners with agricultural workers, featuring multi-language support and MongoDB integration.

## Features

### 🌍 Multi-Language Support
- **12 Indian Languages**: English, Hindi, Kannada, Tamil, Telugu, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Malayalam
- **Dynamic Language Switching**: Real-time language changes across all pages
- **Persistent Language Preferences**: User language choices saved in localStorage and MongoDB
- **Hydration-Safe Implementation**: Proper SSR/CSR handling to prevent hydration errors
- **Comprehensive Translations**: All UI elements, forms, and messages translated

### 📱 OTP Authentication
- **Real-time OTP**: Secure 6-digit OTP sent to mobile numbers
- **Phone Verification**: Proper phone number validation and verification
- **Session Management**: Secure user sessions with automatic logout
- **Resend Functionality**: OTP resend with cooldown timer

### 📁 File Upload System
- **Profile Pictures**: Users can upload profile pictures
- **Land Images**: Owners can upload multiple land/farm images
- **Image Preview**: Real-time image preview with delete functionality
- **Mobile Support**: Camera integration for mobile devices
- **File Validation**: Secure file type and size validation

### 📍 Location-Based Features
- **Proximity Search**: Find jobs within specified radius using GPS
- **Distance Calculation**: Haversine formula for accurate distance calculation
- **Google Maps Integration**: Land location links and directions
- **Geolocation**: Automatic user location detection
- **Location Filtering**: Filter jobs by distance and location

### 🗄️ MongoDB Integration
- **User Management**: Complete user registration and profile management
- **Job Postings**: Create, manage, and track agricultural job postings
- **Applications**: Worker applications and status tracking
- **Language Preferences**: Store user language preferences in database
- **Activity Logging**: Comprehensive logging of all user activities
- **OTP Management**: Secure OTP storage with expiry and verification
- **File Storage**: Organized file storage with metadata tracking

### 🎨 Modern UI/UX
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Language-Aware Components**: All UI elements adapt to selected language
- **Loading States**: Proper loading indicators during data fetching
- **Error Handling**: Comprehensive error handling and user feedback
- **Step-by-Step Forms**: Multi-step registration with OTP verification
- **Real-time Updates**: Live updates for job applications and status
- **Interactive Maps**: Location-based job discovery and navigation

## Tech Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Shadcn/ui**: Modern component library
- **Lucide React**: Beautiful icons

### Backend
- **Flask**: Python web framework
- **MongoDB**: NoSQL database with PyMongo
- **Flask-CORS**: Cross-origin resource sharing

### Language System
- **React Context**: Global language state management
- **Local Storage**: Client-side language persistence
- **MongoDB**: Server-side language preference storage

## Getting Started

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- MongoDB (local or cloud)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kissan-jobs
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Set up MongoDB**
   - Install MongoDB locally or use MongoDB Atlas
   - Create a database named `kissan_jobs`
   - The application will automatically create required collections

5. **Configure environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

### Running the Application

#### Option 1: Using Command Line

1. **Start the backend server**
   ```bash
   cd backend
   python app.py
   ```
   The Flask server will start on `http://localhost:5000`

2. **Start the frontend development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```
   The Next.js app will start on `http://localhost:3000`

#### Option 2: Using Batch Files (Windows)

1. **Start the backend server**
   - Double-click `start-backend.bat` or run:
   ```cmd
   start-backend.bat
   ```

2. **Start the frontend development server**
   - Double-click `start-frontend.bat` or run:
   ```cmd
   start-frontend.bat
   ```

#### Option 3: PowerShell (Windows)

If you encounter execution policy issues in PowerShell:

1. **Enable script execution** (run PowerShell as Administrator):
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

2. **Then run the commands**:
   ```powershell
   cd backend; python app.py
   ```
   
   In another PowerShell window:
   ```powershell
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:3000` to see the application

## Language Integration

### How It Works

1. **Language Context**: The `LanguageProvider` manages global language state
2. **Hydration Safety**: Proper client-side detection prevents SSR/CSR mismatches
3. **Persistent Storage**: Language preferences saved in localStorage and MongoDB
4. **Dynamic Translation**: All text content dynamically updates based on selected language

### Adding New Languages

1. **Add language to the languages array** in `lib/translations.ts`:
   ```typescript
   export const languages = [
     // ... existing languages
     { code: "new", name: "New Language", nativeName: "Native Name" },
   ]
   ```

2. **Add translations** for the new language:
   ```typescript
   export const translations = {
     // ... existing languages
     new: {
       welcome: "Welcome in New Language",
       // ... add all translation keys
     }
   }
   ```

3. **Update the Language type**:
   ```typescript
   export type Language = "en" | "hi" | "kn" | /* ... */ | "new"
   ```

### Using Translations

```typescript
import { useLanguage } from "@/contexts/language-context"

function MyComponent() {
  const { t } = useLanguage()
  
  return <h1>{t("welcome")}</h1>
}
```

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  phone: String,
  address: String,
  location: String,
  user_type: String, // "owner" or "worker"
  language: String, // Language preference
  profile_picture: String,
  land_location_link: String, // Only for owners
  created_at: Date,
  updated_at: Date
}
```

### Jobs Collection
```javascript
{
  _id: ObjectId,
  owner_id: ObjectId,
  title: String,
  work_purpose: String,
  salary_per_day: Number,
  workers_needed: Number,
  work_days: Number,
  job_start_date: String,
  job_end_date: String,
  work_start_time: String,
  work_end_time: String,
  location: String,
  land_location_link: String,
  benefits: String,
  land_images: Array,
  status: String, // "active", "closed"
  created_at: Date,
  updated_at: Date
}
```

### Applications Collection
```javascript
{
  _id: ObjectId,
  job_id: ObjectId,
  worker_id: ObjectId,
  status: String, // "pending", "accepted", "rejected"
  applied_at: Date,
  updated_at: Date
}
```

## API Endpoints

### Authentication
- `POST /api/send-otp` - Send OTP to phone number
- `POST /api/verify-otp` - Verify OTP
- `POST /api/register` - Register new user
- `POST /api/login` - Login user

### User Management
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile (including language)

### Job Management
- `POST /api/jobs` - Create new job
- `GET /api/jobs` - Get jobs (with filters)
- `POST /api/jobs/:id/apply` - Apply for job

## Project Structure

```
kissan-jobs/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout with language provider
│   ├── page.tsx           # Homepage with language selector
│   ├── register/          # Registration pages
│   └── owner/             # Owner dashboard pages
├── components/            # Reusable components
│   ├── language-selector.tsx
│   ├── language-aware-header.tsx
│   └── ui/               # Shadcn/ui components
├── contexts/             # React contexts
│   └── language-context.tsx
├── lib/                  # Utilities and configurations
│   ├── translations.ts   # Language translations
│   └── database.ts       # Database utilities
├── backend/              # Flask backend
│   ├── app.py           # Main Flask application
│   ├── models.py        # Data models
│   └── requirements.txt # Python dependencies
└── public/              # Static assets
```

## Troubleshooting

### Hydration Errors
If you encounter hydration errors:
1. Ensure all components using `localStorage` are wrapped with proper client-side detection
2. Use the `isLoaded` state from `useLanguage()` to prevent rendering before hydration
3. Add `suppressHydrationWarning` to the html element in layout.tsx

### MongoDB Connection Issues
1. Ensure MongoDB is running and accessible
2. Check connection string in backend/app.py
3. Verify database and collection permissions

### Language Not Persisting
1. Check localStorage in browser dev tools
2. Verify MongoDB connection and user profile updates
3. Ensure language context is properly initialized

### Windows PowerShell Issues
1. **Execution Policy Error**: Run PowerShell as Administrator and execute:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

2. **Command Separator Error**: Use separate commands instead of `&&`:
   ```powershell
   cd backend
   python app.py
   ```

3. **Alternative**: Use the provided batch files (`start-backend.bat`, `start-frontend.bat`)

### Import Errors
1. **LanguageSelector not defined**: Ensure all components are properly imported
2. **Module not found**: Run `npm install` to install dependencies
3. **TypeScript errors**: Check that all imports match the exported names

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
