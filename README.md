<div align="center">
  <img src="frontend/public/logo512.png" alt="Holland Test Logo" width="120" height="120" />
  
  # Holland Test App
  
  <p>
    <b>Discover your personality type and ideal career path based on the RIASEC model.</b>
  </p>

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)

[![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=white)](https://greensock.com/gsap/)

</div>

<br />

## 📋 Overview

The **Holland Test App** is a modern, interactive web application that helps users identify their personality type using the Holland Codes (RIASEC) model. It features a beautiful glassmorphism UI, smooth animations, and comprehensive analytics for administrators.

## ✨ Key Features

- **Interactive Assessment**: User-friendly interface for answering RIASEC questions.
- **Real-time Results**: Instant calculation of scores with a dynamic Radar Chart.
- **Public Status Page**: View community trends and recent activity (`/status`).
- **Admin Dashboard**: Secure area for managing submissions and viewing analytics (`/admin`).
- **Multi-language Support**: English and French support (configurable default).
- **Privacy Focused**: Option to remain anonymous on public leaderboards.

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd holland-app
```

### 2. Frontend Setup

Navigate to the frontend directory and install dependencies:

```bash
cd frontend
npm install
```

### 3. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd ../backend
npm install
```

### 4. Environment Configuration

The backend uses a local JSON file for storage, so no database configuration is required.

Create a `.env` file in `backend/` for admin credentials:

```env
ADMIN_USER=admin
ADMIN_PASS=admin123
```

Create a `.env` file in `frontend/` for configuration:

```env
REACT_APP_DEFAULT_LANGUAGE=en
```

## 🏃‍♂️ Running the Application

You need to run both the backend and frontend servers.

### 1. Start the Backend Server

```bash
cd backend
npm start
# Or for development with nodemon:
npm run dev
```

The backend will start on `http://localhost:5000`.

### 2. Start the Frontend Development Server

Open a new terminal window:

```bash
cd frontend
npm start
```

The frontend will start on `http://localhost:3000`.

## � Docker Deployment

You can run the entire application (frontend + backend) using Docker.

### 1. Build and Run

```bash
docker-compose -f docker/docker-compose.yaml up --build
```

This command will:

- Build the frontend React application.
- Set up the Node.js backend.
- Serve the frontend from the backend server.
- Automatically create a `holland_data` volume for persistent storage.

### 2. Access the Application

The application will be available at `http://localhost:5000`.

## �📖 Usage

### For Users

1. **Start Assessment**: Enter your name to begin.
2. **Complete Questions**: Answer the activity questions.
3. **View Results**: See your RIASEC profile and top categories.
4. **Share**: Share your results on social media or copy the link.

### For Administrators

1. **Access Admin Dashboard**: Navigate to `/admin`.
2. **Login**: Use credentials configured in `.env`.
3. **Manage**: View analytics and delete submissions.

## 📡 API Endpoints

- `POST /api/submit` - Submit assessment results
- `GET /api/profile/:shareId` - Get user profile by share ID
- `GET /api/status` - Get public status and trends
- `GET /api/admin/analytics` - Get admin analytics (Protected)
- `DELETE /api/admin/submission/:shareId` - Delete submission (Protected)

## 📂 Project Structure

```
holland-app/
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── data/           # Test structure data
│   │   ├── services/       # API services
│   │   ├── contexts/       # React contexts
│   │   └── ...
│   └── public/             # Static assets
├── backend/                # Node.js Backend
│   ├── server.js           # Express server
│   └── ...
└── README.md
```

## 📄 License

This project is licensed under the MIT License.

## Question Management

Questions are managed manually in the frontend code to ensure type safety and easy updates.

### Editing Questions

1.  Navigate to `frontend/src/data/holland_test_en.json` (for English) or `frontend/src/data/holland_test_fr.json` (for French).
2.  These JSON files contain the raw question data.
3.  You can edit the text of existing questions directly in these files.
4.  The application automatically imports these files via `multiLanguageTestStructure.ts`.

### Adding Enhanced Questions

You can add new questions as objects to support different types (Radio, Text, etc.) directly in the JSON files:

```json
// Example of a Radio Question in JSON
{
  "id": "unique_id_1",
  "text": "What is your preferred work style?",
  "type": "radio",
  "options": ["Independent", "Team-based", "Mixed"]
}

// Example of a Text Question in JSON
{
  "id": "unique_id_2",
  "text": "Describe your ideal job.",
  "type": "text"
}
```

Legacy string questions are automatically treated as checkboxes.
