import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { newsService } from '@/services/newsService';

export default function PostNewsScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading, logout } = useAuth();

  const [heading, setHeading] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ heading?: string; content?: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /* -------------------- Auth Guard -------------------- */
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/reporter-login');
    }
  }, [isAuthenticated, isLoading, router]);

  /* -------------------- Helpers -------------------- */
  const validateForm = () => {
    const newErrors: { heading?: string; content?: string } = {};
    if (!heading.trim()) newErrors.heading = 'Heading is required';
    if (!content.trim()) newErrors.content = 'Content is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const parseApiError = (detail: any): string => {
    if (Array.isArray(detail)) {
      return detail.map((e) => e.msg).join(', ');
    }
    if (typeof detail === 'string') {
      return detail;
    }
    return 'Failed to publish news. Please try again.';
  };

  /* -------------------- Image Picker -------------------- */
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setErrorMessage('Permission required to access images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0]);
    }
  };

  const removeImage = () => setImage(null);

  /* -------------------- Submit -------------------- */
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await newsService.postNews({
        heading: heading.trim(),
        content: content.trim(),
        image: image
          ? {
              uri: image.uri,
              name: image.fileName ?? `news_${Date.now()}.jpg`,
              type: image.mimeType ?? 'image/jpeg',
            }
          : undefined,
      });

      setSuccessMessage('News published successfully ✅');
      setHeading('');
      setContent('');
      setImage(null);
      setErrors({});
    } catch (error: any) {
      setErrorMessage(parseApiError(error.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  /* -------------------- Logout -------------------- */
  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  if (isLoading || !isAuthenticated) return null;

  /* -------------------- UI -------------------- */
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Publish News</Text>
          <View style={styles.headerButtons}>
            <Button
              title="Logout"
              variant="outline"
              onPress={handleLogout}
            />
          </View>
        </View>

        <View style={styles.form}>
          <Input
            label="Heading"
            value={heading}
            onChangeText={(t) => {
              setHeading(t);
              if (errors.heading) setErrors({ ...errors, heading: undefined });
            }}
            error={errors.heading}
            placeholder="Enter news heading"
          />

          <Input
            label="Content"
            value={content}
            onChangeText={(t) => {
              setContent(t);
              if (errors.content) setErrors({ ...errors, content: undefined });
            }}
            error={errors.content}
            placeholder="Enter news content"
            multiline
            numberOfLines={6}
            style={styles.textArea}
          />

          <Text style={styles.label}>Image (Optional)</Text>
          {image ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: image.uri }} style={styles.imagePreview} />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={removeImage}
              >
                <Ionicons name="close-circle" size={28} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
              <Ionicons name="image" size={40} color="#007AFF" />
              <Text style={styles.imagePickerText}>Select image</Text>
            </TouchableOpacity>
          )}

          {successMessage && <Text style={styles.successText}>{successMessage}</Text>}
          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

          <Button
            title="Publish News"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* -------------------- Styles -------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  content: { flexGrow: 1, padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 8,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  headerButtons: { flexDirection: 'row', gap: 8 },
  form: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  textArea: { height: 120, textAlignVertical: 'top' },
  imagePicker: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#DDD',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  imagePickerText: { marginTop: 8, color: '#666' },
  imageContainer: { position: 'relative', marginBottom: 16 },
  imagePreview: { width: '100%', height: 200, borderRadius: 12 },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFF',
    borderRadius: 20,
  },
  submitButton: { marginTop: 8 },
  successText: {
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
  },
  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
    marginBottom: 8,
  },
});
