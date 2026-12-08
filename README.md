
## Overview

**News Agency App** is a cross-platform news publishing system built with Expo and React Native. It connects to a FastAPI backend and MySQL database to support three roles:

- **Users** — register, log in, and browse approved news.
- **Reporters** — submit news articles and optional images for approval.
- **Administrators** — approve or reject submissions, manage reporters, and monitor publishing activity.

The mobile and web interface supports Android, and web platforms.

---

## Main Features

### Public News Reader
- View approved news articles
- Open full article details
- Refresh the news list
- View article images
- Browse articles without authentication

### User Accounts
- Register using username, email, and password
- Log in as a regular user
- Browse public content

### Reporter Accounts
- Log in using JWT authentication
- Submit headlines and article content
- Upload images from the device
- Submit articles for administrator approval
- Receive success and validation feedback

### Administrator Dashboard
- Log in as an administrator
- View pending, approved, and rejected articles
- Approve or reject reporter submissions
- Register new reporters
- Activate or deactivate reporters
- View publishing statistics
- Open complete submission details

---

## Technology Stack

| Area | Technology |
|---|---|
| Mobile framework | Expo, React Native |
| Frontend language | TypeScript |
| Navigation | Expo Router |
| HTTP client | Axios |
| Authentication | JWT |
| Secure storage | Expo Secure Store |
| Image selection | Expo Image Picker |
| Styling | React Native StyleSheet |
| Backend | Python, FastAPI |
| Database | MySQL with PyMySQL |
| Password hashing | bcrypt |
| Static image hosting | FastAPI StaticFiles |

---

## Project Structure

```text
news-agency-app/
├── app/
│   ├── (tabs)/                 # Tab navigation
│   ├── admin/                  # Administrator screens
│   ├── _layout.tsx             # Root navigation and authentication provider
│   ├── login-selection.tsx     # Login role selection
│   ├── user-login.tsx          # Normal user login
│   ├── register.tsx            # Normal user registration
│   ├── reporter-login.tsx      # Reporter login
│   ├── register-reporter.tsx   # Reporter registration
│   ├── post-news.tsx           # Reporter article submission
│   ├── news-list.tsx           # Public news list
│   └── news-detail.tsx         # Public article details
├── backend/
│   ├── main.py                 # FastAPI application and endpoints
│   ├── seed_admin.py           # Create an initial administrator
│   ├── reset_admin.py          # Reset administrator credentials
│   ├── check_schema.py         # Database schema diagnostic
│   ├── test_admin_flow.py      # Administrator workflow testing
│   └── uploads/news_images/    # Uploaded news images
├── components/
│   ├── ui/                     # Buttons, inputs, and reusable UI elements
│   ├── NewsCard.tsx            # News list item
│   └── themed-*               # Theme components
├── contexts/
│   └── AuthContext.tsx         # Authentication state and provider
├── services/
│   ├── api.ts                  # Axios client and JWT handling
│   ├── authService.ts          # Authentication API requests
│   ├── newsService.ts          # News API requests
│   └── adminService.ts         # Administrator API requests
├── config/
│   └── api.ts                  # API URL and endpoint configuration
├── constants/
│   └── theme.ts                # Shared colors, spacing, and shadows
├── assets/                     # Images and Expo assets
├── app.json                    # Expo application configuration
├── package.json                # Frontend dependencies and scripts
├── tsconfig.json               # TypeScript configuration
└── NEWS_APP_README.md          # Existing detailed mobile documentation
```

---

## How the Application Works

1. A reader selects **Browse News**.
2. The application requests approved articles from `GET /news`.
3. When an article is selected, the application requests `GET /news/{id}`.
4. A reporter logs in through `POST /login/reporter`.
5. The backend verifies credentials and returns a JWT.
6. Expo stores the JWT securely on the device or in web local storage.
7. The reporter submits a multipart article through `POST /reporter/news`.
8. The article is stored with `pending` status.
9. An administrator reviews the submission.
10. Approving it makes the article visible through the public `/news` endpoints.

---

# Installation

## Prerequisites

Install the following:

- Node.js 18 or newer
- npm
- Expo CLI
- Android Emulator, iOS Simulator, or Expo Go
- Python 3.10 or newer
- MySQL Server
- A supported MySQL database client

---

# Frontend Setup

## 1. Clone the Repository

```bash
git clone https://github.com/Anisha2806/news-agency-app.git
cd news-agency-app
```

## 2. Install Frontend Dependencies

```bash
npm install
```

---

# Frontend Dependencies

## Core Framework

```json
{
  "expo": "~54.0.29",
  "react": "19.1.0",
  "react-native": "0.81.5",
  "expo-router": "~6.0.20"
}
```

## Navigation

```json
{
  "@react-navigation/native": "~7.1.25",
  "@react-navigation/native-stack": "~7.1.25",
  "@react-navigation/bottom-tabs": "~7.4.0",
  "@react-navigation/elements": "~2.6.3"
}
```

## Network and Storage

```json
{
  "axios": "~1.13.2",
  "expo-secure-store": "~15.0.8",
  "@react-native-async-storage/async-storage": "2.2.0"
}
```

## Media and UI

```json
{
  "expo-image": "~3.0.11",
  "expo-image-picker": "~17.0.10",
  "@expo/vector-icons": "~15.0.3",
  "expo-haptics": "~15.0.8",
  "expo-symbols": "~1.0.8",
  "expo-system-ui": "~6.0.9",
  "expo-font": "~14.0.10",
  "expo-status-bar": "~3.0.9",
  "expo-splash-screen": "~31.0.12",
  "expo-web-browser": "~15.0.10"
}
```

## Animation

```json
{
  "react-native-reanimated": "~4.1.1",
  "react-native-gesture-handler": "~2.28.0",
  "react-native-worklets": "0.5.1",
  "react-native-screens": "~4.16.0",
  "react-native-safe-area-context": "~5.6.0"
}
```

## Web Support

```json
{
  "react-dom": "19.1.0",
  "react-native-web": "~0.21.0"
}
```

## Development Dependencies

```json
{
  "@types/react": "~19.1.0",
  "typescript": "~5.9.2",
  "eslint": "~9.25.0",
  "eslint-config-expo": "~10.0.0"
}
```

---

# Backend Setup

## 1. Create a Python Environment

```bash
cd backend
python -m venv venv
```

Activate it:

### Windows

```bash
venv\Scripts\activate
```

### macOS/Linux

```bash
source venv/bin/activate
```

## 2. Install Backend Dependencies

```bash
pip install fastapi uvicorn python-multipart pymysql bcrypt python-jose
```

### Backend Packages

| Package | Purpose |
|---|---|
| `fastapi` | REST API framework |
| `uvicorn` | ASGI development server |
| `python-multipart` | Multipart image and form support |
| `pymysql` | MySQL database connection |
| `bcrypt` | Password hashing |
| `python-jose` | JWT creation and validation |

---

# Database Setup

Create the database:

```sql
CREATE DATABASE news_agency_db;
USE news_agency_db;
```

Create the required tables.

## Users Table

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'reporter', 'admin') NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Reporter News Table

```sql
CREATE TABLE reporter_news (
    id INT AUTO_INCREMENT PRIMARY KEY,
    heading VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    image VARCHAR(255),
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_by VARCHAR(100),
    approved_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL
);
```

Configure database credentials in `backend/main.py`:

```python
pymysql.connect(
    host="localhost",
    user="root",
    password="YOUR_MYSQL_PASSWORD",
    database="news_agency_db",
)
```

For security, replace the hardcoded database password and JWT secret with environment variables before deployment.

---

# Seed an Administrator

From the `backend` directory:

```bash
python seed_admin.py
```

Use `reset_admin.py` to reset the seeded administrator account:

```bash
python reset_admin.py
```

---

# Running the Project

## Start the Backend

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend documentation will be available at:

```text
http://localhost:8000/docs
```

## Start the Expo Application

From the repository root:

```bash
npm start
```

Or run directly:

```bash
npm run android
npm run ios
npm run web
```

---

# API Configuration

The API URL is resolved automatically in `config/api.ts`.

- **Web:** `http://localhost:8000`
- **iOS:** `http://localhost:8000`
- **Android emulator:** `http://10.0.2.2:8000`
- **Physical device:** Host address detected through Expo

For a physical device, both the device and backend computer must be on the same network.

---

# Backend Endpoints

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/register` | Register a normal user |
| `POST` | `/login/user` | Log in a normal user |
| `POST` | `/login/reporter` | Log in a reporter |
| `POST` | `/login/admin` | Log in an administrator |
| `POST` | `/admin/register-reporter` | Register a reporter |

## News

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/news` | List approved articles |
| `GET` | `/news/{news_id}` | Read an approved article |
| `POST` | `/reporter/news` | Submit a reporter article |
| `GET` | `/admin/news?status=pending` | View articles by status |
| `GET` | `/admin/news/{news_id}` | View article details |
| `POST` | `/admin/news/{news_id}/{action}` | Approve or reject an article |
| `DELETE` | `/admin/news/{news_id}` | Delete an approved article |

## Reporter Management

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/admin/reporters` | List reporters |
| `POST` | `/admin/reporters/{reporter_id}/toggle` | Activate or deactivate a reporter |

---

# Authentication Behavior

- JWT tokens expire after 60 minutes.
- Mobile devices store tokens through Expo Secure Store.
- Web browsers store tokens in `localStorage`.
- The Axios interceptor adds bearer tokens to protected requests.
- A `401` response on a protected request removes the stored token.

---

# Security Recommendations

The current implementation contains local development credentials and should not be deployed unchanged.

Before production:

- Move database credentials to environment variables.
- Replace `SECRET_KEY` with a strong secret.
- Add password validation and email verification.
- Restrict CORS origins.
- Enable HTTPS.
- Store uploads outside the repository.
- Add rate limiting and request size limits.
- Add automated tests.
- Replace the `localStorage` web token strategy if stronger web security is required.

---

# Troubleshooting

### Cannot connect to the backend

Check that:

- FastAPI is running on port `8000`.
- MySQL is running.
- The mobile device is on the same network.
- `config/api.ts` has the correct address.

### Android emulator cannot reach FastAPI

Use:

```text
http://10.0.2.2:8000
```

### Physical device cannot reach FastAPI

Replace the API host with the computer's local IP address.

### Authentication fails

Confirm that:

- The username exists in MySQL.
- The account role is correct.
- The password was generated with bcrypt.
- The reporter account is active.

### Images do not display

Ensure:

- The backend is serving `/uploads`.
- Image paths returned by the API are valid.
- `backend/uploads/news_images/` exists.

---

