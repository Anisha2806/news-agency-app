import apiClient from './api';
import { API_CONFIG } from '@/config/api';
import { Platform } from 'react-native';

export interface NewsHeadline {
  id: number;
  heading: string;
  image?: string | null;
  content?: string;
  created_at?: string | null;
  created_by?: string;
}

export interface NewsDetail {
  id?: number;
  heading: string;
  content: string;
  image: string | null;
  created_at?: string | null;
}

export interface PostNewsData {
  heading: string;
  content: string;
  image?: {
    uri: string;
    name: string;
    type: string;
  };
}

export interface PostNewsResponse {
  success: boolean;
  message: string;
  image_path?: string | null;
}

export const newsService = {
  /* ---------------- PUBLIC ---------------- */

  async getNewsList(): Promise<NewsHeadline[]> {
    const response = await apiClient.get<NewsHeadline[]>(
      API_CONFIG.ENDPOINTS.NEWS_LIST
    );
    return response.data;
  },

  async getNewsDetail(id: number): Promise<NewsDetail> {
    const response = await apiClient.get<NewsDetail>(
      API_CONFIG.ENDPOINTS.NEWS_DETAIL(id)
    );
    return response.data;
  },

  /* ---------------- REPORTER ---------------- */

  async postNews(data: PostNewsData): Promise<PostNewsResponse> {
    const formData = new FormData();

    formData.append('heading', data.heading);
    formData.append('content', data.content);

    if (data.image) {
      if (Platform.OS === 'web') {
        // ✅ WEB FIX — convert blob URL → real file
        const response = await fetch(data.image.uri);
        const blob = await response.blob();

        formData.append('image', blob, data.image.name);
      } else {
        // ✅ MOBILE (Android / iOS)
        formData.append(
          'image',
          {
            uri: data.image.uri,
            name: data.image.name,
            type: data.image.type,
          } as any
        );
      }
    }

    const response = await apiClient.post<PostNewsResponse>(
      API_CONFIG.ENDPOINTS.POST_NEWS,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },

  /* ---------------- UTIL ---------------- */

  // newsService.ts
getImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_CONFIG.BASE_URL}/${imagePath}`;
}

};
