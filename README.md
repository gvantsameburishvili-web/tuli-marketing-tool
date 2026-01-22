# Tuli - Digital Marketing Intelligence Tool

Tuli is an advanced AI-powered digital marketing intelligence tool designed to analyze ad data and provide actionable strategic insights. Built with a modern React frontend and a Node.js/Express backend, it leverages Google's Gemini AI to transform raw campaign metrics into executive-level growth blueprints.

## 🚀 Features

-   **Intelligent Business Profiling**: Captures core business context (Industry, Goals, Budget) to tailor analysis.
-   **Multi-Platform Support**: Ready for Meta Ads, Google Ads, and LinkedIn Ads data.
-   **AI-Driven Analysis**: Uses Gemini AI to generate Executive Summaries, Action Queues (Kill/Fix/Scale), and Strategic Reframing.
-   **Premium UI/UX**: Features a glassmorphic design, smooth animations, and a responsive wizard interface.

## 🛠️ Tech Stack

-   **Frontend**: React, Vite, Framer Motion, Lucide React, Vanilla CSS (Variables & Glassmorphism).
-   **Backend**: Node.js, Express, Multer (File Uploads), Google Generative AI (Gemini).
-   **Data Processing**: XLSX (Excel Parsing).

## 📦 Installation

### Prerequisites
-   Node.js (v18+ recommended)
-   npm

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "digital marketing tool"
```

### 2. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 3. Install Backend Dependencies
```bash
cd ../backend
npm install
```

## ⚙️ Configuration

1.  Navigate to the `backend` directory.
2.  Create a `.env` file (or duplicate `.env.example` if available).
3.  Add your Google Gemini API Key:

```env
GEMINI_API_KEY=your_actual_api_key_here
PORT=3001
```

## 🏃‍♂️ Usage Guide

Start both the frontend and backend servers:

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

Open your browser to `http://localhost:5173`.

### Step 1: Business Profile
Enter your business details, industry, and campaign goals to set the context for the AI.

![Business Form](docs/images/step1_business_form.png)

### Step 2: Platform Selection
Choose the advertising platform required for the current analysis session.

![Platform Selection](docs/images/step2_platform_selection.png)

### Step 3: File Upload
Upload your campaign data export (Excel/CSV). The system parses this data to extract key performance metrics.

![File Upload](docs/images/step3_file_upload.png)

### Step 4: AI Analysis
The dashboard presents a comprehensive report including:
-   **Executive Summary**: High-level health check.
-   **Action Queue**: Categorized recommendations to KILL, FIX, or SCALE specific campaigns.
-   **Growth Blueprint**: Tactical next steps.
