import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService, RegisterPayload } from '@/services/authService';
import { useAuth } from '@/contexts/AuthContext';

export default function RegisterReporterScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [form, setForm] = useState<RegisterPayload>({
    username: '',
    email: '',
    password: '',
    role: 'reporter',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/reporter-login');
    }
  }, [isAuthenticated, isLoading, router]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.username.trim()) newErrors.username = 'Username is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    if (!form.password.trim()) newErrors.password = 'Password is required';
    if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.email.trim() && !emailRegex.test(form.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      // Register reporter (requires JWT authentication)
      const registrationData = { 
        username: form.username.trim(), 
        email: form.email.trim(), 
        password: form.password,
        role: 'reporter' as const 
      };
      
      console.log('Attempting reporter registration with data:', { 
        username: registrationData.username, 
        email: registrationData.email, 
        role: registrationData.role,
        password: '***' 
      });
      
      const response = await authService.registerReporter(registrationData);
      console.log('Reporter registration successful:', response);
      
      // Clear form on success
      setForm({
        username: '',
        email: '',
        password: '',
        role: 'reporter',
      });
      
      Alert.alert('Success', 'Reporter registered successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      console.error('Reporter registration error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url,
        method: error.config?.method,
      });
      
      let message = 'Registration failed. Please try again.';
      if (error.response?.data?.detail) {
        message = error.response.data.detail;
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      
      // Add network error handling
      if (error.code === 'ECONNREFUSED' || error.message?.includes('Network') || error.message?.includes('fetch')) {
        message = 'Cannot connect to server. Please check if the backend is running.';
      }
      
      // Handle authentication errors
      if (error.response?.status === 401) {
        message = 'Authentication failed. Please login again.';
        router.replace('/reporter-login');
      }
      
      Alert.alert('Registration Error', message);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (key: keyof RegisterPayload, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  };

  if (isLoading || !isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps='handled'>
        <Text style={styles.title}>Register New Reporter</Text>
        <Text style={styles.subtitle}>Create a new reporter account</Text>

        <View style={styles.form}>
          <Input
            label='Username'
            value={form.username}
            onChangeText={(text) => updateField('username', text)}
            error={errors.username}
            autoCapitalize='none'
            placeholder='Enter username'
          />
          <Input
            label='Email'
            value={form.email}
            onChangeText={(text) => updateField('email', text)}
            error={errors.email}
            autoCapitalize='none'
            keyboardType='email-address'
            placeholder='Enter email'
          />
          <Input
            label='Password'
            value={form.password}
            onChangeText={(text) => updateField('password', text)}
            error={errors.password}
            secureTextEntry
            placeholder='Enter password (min 6 characters)'
          />

          <Button
            title='Register Reporter'
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.submit}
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
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginVertical: 8,
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    marginTop: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  submit: {
    marginTop: 8,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 13,
  },
});

