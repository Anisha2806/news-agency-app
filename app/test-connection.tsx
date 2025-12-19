import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Button } from '@/components/ui/Button';
import apiClient from '@/services/api';
import { API_CONFIG } from '@/config/api';

export default function TestConnectionScreen() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  const testConnection = async () => {
    setLoading(true);
    setResult('Testing...');
    try {
      const response = await apiClient.get('/');
      setResult(`✅ Success! Backend is running.\nResponse: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error: any) {
      setResult(`❌ Error: ${error.message}\n\nDetails:\n${JSON.stringify({
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
      }, null, 2)}`);
    } finally {
      setLoading(false);
    }
  };

  const testHealth = async () => {
    setLoading(true);
    setResult('Testing database connection...');
    try {
      const response = await apiClient.get('/health');
      setResult(`✅ Health Check:\n${JSON.stringify(response.data, null, 2)}`);
    } catch (error: any) {
      setResult(`❌ Health Check Failed:\n${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Connection Test</Text>
      <Text style={styles.subtitle}>Backend URL: {API_CONFIG.BASE_URL}</Text>
      
      <View style={styles.buttonContainer}>
        <Button
          title="Test Backend Connection"
          onPress={testConnection}
          loading={loading}
          disabled={loading}
          style={styles.button}
        />
        <Button
          title="Test Database Health"
          onPress={testHealth}
          loading={loading}
          disabled={loading}
          variant="outline"
          style={styles.button}
        />
      </View>

      {result ? (
        <View style={styles.resultContainer}>
          <Text style={styles.resultText}>{result}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 20,
  },
  button: {
    marginBottom: 0,
  },
  resultContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
  },
  resultText: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
});

