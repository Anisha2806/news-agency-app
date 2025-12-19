import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authService } from '@/services/authService';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function UserLoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});

  const validateForm = () => {
    const newErrors: { username?: string; password?: string } = {};
    if (!username.trim()) newErrors.username = 'Username is required';
    if (!password.trim()) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    console.log('Login button pressed');
    
    if (!validateForm()) {
      console.log('Validation failed');
      return;
    }
    
    console.log('Starting login process...');
    setLoading(true);
    
    try {
      console.log('Attempting user login:', { username: username.trim() });
      const res = await authService.loginUser({ username: username.trim(), password });
      console.log('Login response:', res);
      
      if (res.success) {
        console.log('Login successful, showing alert');
        Alert.alert('Success', 'Login successful!', [
          { text: 'OK', onPress: () => router.replace('/news-list') },
        ]);
      } else {
        console.log('Login failed - success flag is false');
        Alert.alert('Login Failed', 'Invalid username or password');
      }
    } catch (error: any) {
      console.error('User login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url,
        method: error.config?.method,
        code: error.code,
        stack: error.stack,
      });
      
      let message = 'Login failed. Please try again.';
      if (error.response?.data?.detail) {
        message = error.response.data.detail;
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      
      // Add network error handling
      if (error.code === 'ECONNREFUSED' || error.message?.includes('Network') || error.message?.includes('fetch') || error.message?.includes('Failed to fetch')) {
        const { API_CONFIG } = require('@/config/api');
        message = `Cannot connect to server (${API_CONFIG.BASE_URL}). Please check:\n\n1. Backend is running on port 8000\n2. If using physical device, update BASE_URL in config/api.ts to your computer's IP address\n3. Ensure device and computer are on the same network`;
      }
      
      Alert.alert('Login Failed', message);
    } finally {
      setLoading(false);
      console.log('Login process completed');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps='handled'>
        <View style={styles.header}>
          <Text style={styles.title}>User Login</Text>
          <Text style={styles.subtitle}>Sign in to read news</Text>
        </View>

        <View style={styles.form}>
          <Input
            label='Username'
            value={username}
            onChangeText={(text) => {
              setUsername(text);
              if (errors.username) setErrors({ ...errors, username: undefined });
            }}
            error={errors.username}
            autoCapitalize='none'
            autoCorrect={false}
          />
          <Input
            label='Password'
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors({ ...errors, password: undefined });
            }}
            error={errors.password}
            placeholder='Enter your password'
            secureTextEntry
            autoCapitalize='none'
            autoCorrect={false}
          />

          <Button
            title={loading ? 'Logging in...' : 'Login'}
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.loginButton}
          />

          <Button
            title='Back'
            onPress={() => router.back()}
            variant='outline'
            disabled={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 6,
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    gap: 12,
  },
  loginButton: {
    marginBottom: 12,
  },
});


