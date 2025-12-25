import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authService, RegisterPayload } from '@/services/authService';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function RegisterScreen() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterPayload>({
    username: '',
    email: '',
    password: '',
    role: 'user', // Only users can register publicly
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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
    console.log('handleSubmit called, validating...');
    setMessage(null); // Clear any previous messages
    
    if (!validate()) {
      console.log('Validation failed');
      setMessage({ type: 'error', text: 'Please fix the errors above' });
      return;
    }
    
    console.log('Validation passed, starting registration...');
    setLoading(true);
    setMessage(null);
    
    let registrationSuccess = false;
    
    try {
      // Ensure role is always 'user' for public registration
      const registrationData = { 
        username: form.username.trim(), 
        email: form.email.trim(), 
        password: form.password,
        role: 'user' as const 
      };
      
      console.log('Attempting registration with data:', { 
        username: registrationData.username, 
        email: registrationData.email, 
        role: registrationData.role,
        password: '***' 
      });
      
      const response = await authService.register(registrationData);
      console.log('Registration response received:', response);
      
      // Verify we got a successful response
      if (response && response.message) {
        registrationSuccess = true;
        console.log('Registration successful - user stored in database');
        
        // Show success message on page
        setMessage({ type: 'success', text: 'Registration successful! Redirecting to login...' });
        
        // Clear form on success
        setForm({
          username: '',
          email: '',
          password: '',
          role: 'user',
        });
        
        // Show success alert and redirect after a short delay
        setTimeout(() => {
          Alert.alert(
            'Success', 
            'Registered successfully! Please login to continue.', 
            [
              { 
                text: 'OK', 
                onPress: () => router.replace('/user-login') 
              },
            ],
            { cancelable: false }
          );
        }, 500);
      } else {
        throw new Error('Invalid response from server - no message received');
      }
    } catch (error: any) {
      registrationSuccess = false;
      console.error('Register error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url,
        method: error.config?.method,
        code: error.code,
        stack: error.stack,
      });
      
      let errorMessage = 'Registration failed. Please try again.';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Add network error handling
      if (error.code === 'ECONNREFUSED' || error.message?.includes('Network') || error.message?.includes('fetch') || error.message?.includes('Failed to fetch')) {
        const { API_CONFIG } = require('@/config/api');
        errorMessage = `Cannot connect to server (${API_CONFIG.BASE_URL}). Please check:\n\n1. Backend is running on port 8000\n2. If using physical device, update BASE_URL in config/api.ts to your computer's IP address\n3. Ensure device and computer are on the same network\n4. Check firewall settings`;
      }
      
      // Show error message on page
      setMessage({ type: 'error', text: errorMessage });
      
      // Also show alert for important errors
      Alert.alert(
        'Registration Error', 
        errorMessage,
        [{ text: 'OK' }],
        { cancelable: false }
      );
    } finally {
      setLoading(false);
      if (registrationSuccess) {
        console.log('Registration process completed successfully - user is in database');
      } else {
        console.log('Registration process failed - user was NOT stored in database');
      }
    }
  };

  const updateField = (key: keyof RegisterPayload, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps='handled'>
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Register as a User</Text>

      <View style={styles.form}>
        {message && (
          <View style={[styles.messageContainer, message.type === 'success' ? styles.successMessage : styles.errorMessage]}>
            <Text style={[styles.messageText, message.type === 'success' ? styles.successText : styles.errorText]}>
              {message.text}
            </Text>
          </View>
        )}
        <Input
          label='Username'
          value={form.username}
          onChangeText={(text) => updateField('username', text)}
          error={errors.username}
          autoCapitalize='none'
          placeholder='Enter your username'
        />
        <Input
          label='Email'
          value={form.email}
          onChangeText={(text) => updateField('email', text)}
          error={errors.email}
          autoCapitalize='none'
          keyboardType='email-address'
          placeholder='Enter your email'
        />
        <Input
          label='Password'
          value={form.password}
          onChangeText={(text) => updateField('password', text)}
          error={errors.password}
          secureTextEntry
          placeholder='Enter your password (min 6 characters)'
        />

        <Button
          title={loading ? 'Registering...' : 'Register'}
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          style={styles.submit}
        />
        <Button
          title='Back'
           onPress={() => router.replace('/login-selection')}
          variant='outline'
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F5F5F5',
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
  messageContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  successMessage: {
    backgroundColor: '#D4EDDA',
    borderColor: '#C3E6CB',
    borderWidth: 1,
  },
  errorMessage: {
    backgroundColor: '#F8D7DA',
    borderColor: '#F5C6CB',
    borderWidth: 1,
  },
  messageText: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  successText: {
    color: '#155724',
  },
});


