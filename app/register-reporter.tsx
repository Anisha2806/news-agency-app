import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/contexts/AuthContext';
import { adminService } from '@/services/adminService';
import { authService, RegisterPayload } from '@/services/authService';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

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

  // ✅ UI feedback states
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /* ---------------- Verify admin token on mount ---------------- */
  useEffect(() => {
    const verify = async () => {
      if (isLoading) return;
      try {
        await adminService.getReporters();
        // ok, admin token present
      } catch {
        router.replace('/admin/login');
      }
    };
    verify();
  }, [isLoading, router]);

  /* ---------------- Validation ---------------- */
  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.username.trim()) newErrors.username = 'Username is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    if (!form.password.trim()) newErrors.password = 'Password is required';
    if (form.password.length < 6)
      newErrors.password = 'Password must be at least 6 characters';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.email && !emailRegex.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ---------------- Submit ---------------- */
  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await authService.registerReporter({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: 'reporter',
      });

      // ✅ Clear form
      setForm({
        username: '',
        email: '',
        password: '',
        role: 'reporter',
      });

      // ✅ Show success in UI
      setSuccessMessage('Reporter registered successfully 🎉');

    } catch (error: any) {
      let message = 'Registration failed. Please try again.';

      if (error.response?.data?.detail) {
        message = error.response.data.detail;
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      }

      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (key: keyof RegisterPayload, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((e) => ({ ...e, [key]: '' }));
    }
  };

  if (isLoading || !isAuthenticated) return null;

  /* ---------------- UI ---------------- */
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Register New Reporter</Text>
        <Text style={styles.subtitle}>Create a new reporter account</Text>

        <View style={styles.form}>
          <Input
            label="Username"
            value={form.username}
            onChangeText={(text) => updateField('username', text)}
            error={errors.username}
            autoCapitalize="none"
            placeholder="Enter username"
          />

          <Input
            label="Email"
            value={form.email}
            onChangeText={(text) => updateField('email', text)}
            error={errors.email}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Enter email"
          />

          <Input
            label="Password"
            value={form.password}
            onChangeText={(text) => updateField('password', text)}
            error={errors.password}
            secureTextEntry
            placeholder="Enter password (min 6 characters)"
          />

          {/* ✅ Success message */}
          {successMessage && (
            <Text style={styles.successText}>{successMessage}</Text>
          )}

          {/* ❌ Error message */}
          {errorMessage && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          <Button
            title="Register Reporter"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.submit}
          />

          <Button
            title="Back"
            onPress={() => router.back()}
            variant="outline"
            disabled={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ---------------- Styles ---------------- */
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
  successText: {
    color: '#2E7D32',
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 8,
    fontWeight: '600',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 8,
  },
});
