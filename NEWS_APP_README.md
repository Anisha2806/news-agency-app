# News App - Mobile Client

A React Native mobile application built with Expo for reading and publishing news articles. This app connects to a FastAPI backend and provides two distinct user experiences:

- **Readers**: Browse and read news articles without authentication
- **Reporters**: Login and publish news articles with images

## 🏗️ Architecture

### Key Features

- **Role-Based UI**: Separate flows for readers and reporters
- **JWT Authentication**: Secure token-based authentication for reporters
- **Image Upload**: Reporters can attach images to news articles
- **Offline Token Storage**: Secure token storage using `expo-secure-store`
- **Clean Architecture**: Separation of concerns with services, contexts, and UI components

### Tech Stack

- **Framework**: Expo (React Native)
- **Language**: TypeScript
- **Navigation**: Expo Router
- **HTTP Client**: Axios
- **Image Picker**: expo-image-picker
- **Secure Storage**: expo-secure-store

## 📁 Project Structure

```
newsApp/
├── app/                          # App screens (Expo Router)
│   ├── (tabs)/                   # Tab navigation
│   │   ├── index.tsx            # Home screen (role selection)
│   │   └── explore.tsx          # Explore screen
│   ├── news-list.tsx            # News list screen (readers)
│   ├── news-detail.tsx          # News detail screen (readers)
│   ├── reporter-login.tsx       # Reporter login screen
│   ├── post-news.tsx            # Post news screen (reporters)
│   └── _layout.tsx              # Root layout with AuthProvider
├── components/                   # Reusable components
│   ├── ui/                      # UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Card.tsx
│   └── NewsCard.tsx             # News card component
├── contexts/                     # React contexts
│   └── AuthContext.tsx          # Authentication context
├── services/                     # API services
│   ├── api.ts                   # Axios instance & token service
│   ├── authService.ts           # Authentication API calls
│   └── newsService.ts           # News API calls
├── config/                       # Configuration files
│   └── api.ts                   # API configuration & endpoints
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator
- Running FastAPI backend

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Configure API endpoint**:

Edit `config/api.ts` and update the `BASE_URL`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://YOUR_BACKEND_URL:8000',
  // ...
};
```

**Important**: Use the correct URL based on your environment:
- **Android Emulator**: `http://10.0.2.2:8000`
- **iOS Simulator**: `http://localhost:8000`
- **Physical Device**: `http://YOUR_COMPUTER_IP:8000` (replace with your computer's local IP)

To find your computer's IP address:
- **Windows**: Run `ipconfig` in Command Prompt
- **Mac/Linux**: Run `ifconfig` or `ip addr` in Terminal

### Running the App

1. **Start the Expo development server**:
```bash
npm start
```

2. **Run on a specific platform**:
```bash
# iOS
npm run ios

# Android
npm run android

# Web (limited functionality)
npm run web
```

3. **Scan QR code** with Expo Go app (on physical device)

## 📱 App Features & User Flows

### 🏠 Home Screen

The landing page where users choose their role:
- **Browse News**: Opens the news list for readers
- **Reporter Login**: Opens login for reporters

### 👤 Reader Flow (No Authentication Required)

#### 1. News List Screen
- Displays all news headlines in a scrollable list
- Shows publication date for each article
- Pull-to-refresh to update the list
- Tap any headline to view full article

#### 2. News Detail Screen
- Shows full article with:
  - Heading
  - Publication date and time
  - Image (if available)
  - Full content
- Responsive image loading

### 🧑‍💼 Reporter Flow (Authentication Required)

#### 1. Reporter Login Screen
- Username and password fields
- Form validation
- Error handling for failed login attempts
- JWT token stored securely on device

#### 2. Post News Screen (Protected)
- **Heading**: Required text input
- **Content**: Required multi-line text input
- **Image**: Optional image picker
  - Select from device gallery
  - Preview selected image
  - Remove selected image
- Form validation before submission
- Success/error feedback
- Form reset after successful publication
- Logout option

## 🔐 Authentication & Security

### JWT Token Management

The app uses JWT tokens for reporter authentication:

1. **Login**: Reporter credentials are sent to `/login` endpoint
2. **Token Storage**: JWT is stored securely using `expo-secure-store`
3. **Auto-Injection**: Token is automatically added to all authenticated requests
4. **Token Expiry**: Expired tokens are detected and cleared automatically
5. **Logout**: Token is removed from secure storage

### Protected Routes

The `post-news` screen is protected:
- Redirects to login if not authenticated
- Token checked on component mount
- Automatic logout on token expiry

## 🌐 API Integration

### Backend Endpoints

The app expects the following FastAPI endpoints:

#### Public Endpoints
- `GET /news` - Get all news headlines
- `GET /news/{id}` - Get news detail by ID
- `GET /static/{filename}` - Serve static images

#### Protected Endpoints (JWT Required)
- `POST /login` - Reporter login (returns JWT)
- `POST /news` - Create news article (multipart/form-data)

### Request/Response Format

#### Login Request
```json
Content-Type: application/x-www-form-urlencoded

username=reporter&password=secret
```

#### Login Response
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhb...",
  "token_type": "bearer"
}
```

#### Post News Request
```
Content-Type: multipart/form-data

heading: "Breaking News"
content: "Full article content..."
image: [binary file data]
```

### Error Handling

The app handles common errors:
- Network errors
- 401 Unauthorized (token expired)
- 400 Bad Request (validation errors)
- 500 Server errors

Error messages are displayed to users via alerts.

## 🎨 UI/UX Design

### Design Principles

1. **Role-Based UI**: Clear separation between reader and reporter experiences
2. **Minimal Authentication**: Readers never see login screens
3. **Responsive Design**: Works on various screen sizes
4. **Feedback**: Loading states, success/error messages
5. **Modern UI**: Clean, iOS-inspired design with shadows and rounded corners

### Color Scheme

- **Primary**: `#007AFF` (iOS Blue)
- **Secondary**: `#5856D6` (Purple)
- **Error**: `#FF3B30` (Red)
- **Background**: `#F5F5F5` (Light Gray)
- **Text**: `#333` (Dark Gray)

## 🧪 Testing the App

### 1. Test Reader Flow

1. Open app → Tap "Browse News"
2. Verify news list loads
3. Tap any news item
4. Verify full article displays with image

### 2. Test Reporter Flow

1. Open app → Tap "Reporter Login"
2. Enter reporter credentials
3. Verify successful login
4. Add heading and content
5. Select an image (optional)
6. Tap "Publish News"
7. Verify success message
8. Return to news list to see new article

### 3. Test Authentication

1. Close and reopen app after login
2. Navigate to post news
3. Verify still authenticated (token persists)
4. Logout and verify redirect to login

## 🔧 Configuration Options

### API Configuration (`config/api.ts`)

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:8000',  // Your backend URL
  TIMEOUT: 10000,                      // Request timeout (ms)
  // ...endpoints
};
```

### Image Picker Settings (`app/post-news.tsx`)

```typescript
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: 'images',      // Only images
  allowsEditing: true,       // Enable cropping
  aspect: [16, 9],          // Aspect ratio
  quality: 0.8,             // Image quality (0-1)
});
```

## 🐛 Troubleshooting

### Issue: Cannot connect to backend

**Solution**: 
- Verify backend is running
- Check `BASE_URL` in `config/api.ts`
- Use correct URL for your platform (see Getting Started)
- Ensure device/emulator can reach backend (same network for physical devices)

### Issue: Images not displaying

**Solution**:
- Verify backend serves images at `/static/` endpoint
- Check image URLs in network inspector
- Ensure backend CORS allows your app's origin

### Issue: Login fails

**Solution**:
- Verify credentials are correct
- Check backend logs for errors
- Ensure backend `/login` endpoint matches expected format
- Verify backend returns `access_token` and `token_type`

### Issue: Token expired error

**Solution**:
- Token lifetime is controlled by backend
- App automatically clears expired tokens
- User needs to login again

## 📝 Development Tips

### Adding New Screens

1. Create file in `app/` directory
2. Add screen to `app/_layout.tsx`:
```typescript
<Stack.Screen name="new-screen" options={{ title: 'New Screen' }} />
```

### Adding New API Endpoints

1. Add endpoint to `config/api.ts`
2. Create service function in appropriate service file
3. Use axios client from `services/api.ts`

### Debugging

Use React Native debugging tools:
```bash
# Open developer menu
# iOS: Cmd + D
# Android: Cmd/Ctrl + M

# View console logs
npm run start
# Then press 'j' to open debugger
```

## 🚀 Production Deployment

### Building for Production

```bash
# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

### Environment Variables

For production, consider using environment variables:

```bash
# Install expo-constants
npm install expo-constants

# Create app.config.js
module.exports = {
  extra: {
    apiUrl: process.env.API_URL,
  },
};

# Use in code
import Constants from 'expo-constants';
const API_URL = Constants.expoConfig.extra.apiUrl;
```

## 📄 License

This project is part of the News App system. Refer to your project's license file.

## 🤝 Support

For issues related to:
- **Mobile app**: Check this README and troubleshooting section
- **Backend API**: Refer to FastAPI backend documentation
- **Expo**: Visit [Expo documentation](https://docs.expo.dev/)

---

**Happy coding! 📱✨**

