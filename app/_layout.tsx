import { Stack } from 'expo-router';
import { AuthProvider } from '@/contexts/AuthContext';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
      screenOptions={{
          headerShown: true,
          headerBackVisible: true,       // ✅ FORCE back arrow
           // cleaner UI
        }}
        >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="news-list"
          options={{
            title: 'News',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="admin/news-detail"
          options={{
            title: 'Review',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="news-detail"
          options={{
            title: 'Article',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="reporter-login"
          options={{
            title: 'Reporter Login',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="post-news"
          options={{
            title: 'Post News',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="register"
          options={{
            title: 'Register',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="register-reporter"
          options={{
            title: 'Register Reporter',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="login-selection"
          options={{
            title: 'Choose Login',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="user-login"
          options={{
            title: 'User Login',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </AuthProvider>
  );
}
