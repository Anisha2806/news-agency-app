import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { newsService } from '@/services/newsService';
import { Ionicons } from '@expo/vector-icons';

export default function PostNewsScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading, logout } = useAuth();
  const [heading, setHeading] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ heading?: string; content?: string }>({});

  // Redirect if not authenticated (after loading completes)
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/reporter-login');
    }
  }, [isAuthenticated, isLoading, router]);

  const validateForm = () => {
    const newErrors: { heading?: string; content?: string } = {};

    if (!heading.trim()) {
      newErrors.heading = 'Heading is required';
    }

    if (!content.trim()) {
      newErrors.content = 'Content is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant permission to access your photo library'
      );
      return;
    }

    // Pick image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0]);
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const imageData = image
        ? {
            uri: image.uri,
            name: image.fileName || 'image.jpg',
            type: image.mimeType || 'image/jpeg',
          }
        : undefined;

      await newsService.postNews({
        heading: heading.trim(),
        content: content.trim(),
        image: imageData,
      });

      Alert.alert('Success', 'News published successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setHeading('');
            setContent('');
            setImage(null);
            setErrors({});
          },
        },
      ]);
    } catch (error: any) {
      console.error('Post news error:', error);
      const errorMessage =
        error.response?.data?.detail || 'Failed to publish news. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/');
        },
      },
    ]);
  };

  // Show nothing while checking auth status or if not authenticated
  if (isLoading || !isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Publish News</Text>
          <View style={styles.headerButtons}>
            <Button
              title="Register Reporter"
              onPress={() => router.push('/register-reporter')}
              variant="outline"
              style={styles.registerButton}
            />
            <Button
              title="Logout"
              onPress={handleLogout}
              variant="outline"
              style={styles.logoutButton}
            />
          </View>
        </View>

        <View style={styles.form}>
          <Input
            label="Heading"
            value={heading}
            onChangeText={(text) => {
              setHeading(text);
              if (errors.heading) setErrors({ ...errors, heading: undefined });
            }}
            error={errors.heading}
            placeholder="Enter news heading"
            autoCorrect={false}
          />

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Content</Text>
            <Input
              value={content}
              onChangeText={(text) => {
                setContent(text);
                if (errors.content) setErrors({ ...errors, content: undefined });
              }}
              error={errors.content}
              placeholder="Enter news content"
              multiline
              numberOfLines={8}
              style={styles.textArea}
              containerStyle={{ marginBottom: 0 }}
            />
          </View>

          <View style={styles.imageSection}>
            <Text style={styles.label}>Image (Optional)</Text>
            {image ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: image.uri }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={removeImage}
                >
                  <Ionicons name="close-circle" size={32} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                <Ionicons name="image" size={48} color="#007AFF" />
                <Text style={styles.imagePickerText}>Tap to select image</Text>
              </TouchableOpacity>
            )}
          </View>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  registerButton: {
    minWidth: 120,
  },
  logoutButton: {
    minWidth: 100,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  imageSection: {
    marginBottom: 24,
  },
  imagePicker: {
    borderWidth: 2,
    borderColor: '#DDD',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9F9F9',
  },
  imagePickerText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  imageContainer: {
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
  },
  submitButton: {
    marginTop: 8,
  },
});

