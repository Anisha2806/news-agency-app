import apiClient from './api';
import { API_CONFIG } from '@/config/api';

export interface NewsHeadline {
  id: number;
  heading: string;
  created_at?: string | null;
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
  /**
   * Fetch all news headlines (public endpoint)
   */
  async getNewsList(): Promise<NewsHeadline[]> {
    const response = await apiClient.get<NewsHeadline[]>(API_CONFIG.ENDPOINTS.NEWS_LIST);
    return response.data;
  },

  /**
   * Fetch full news details by ID (public endpoint)
   */
  async getNewsDetail(id: number): Promise<NewsDetail> {
    const response = await apiClient.get<NewsDetail>(API_CONFIG.ENDPOINTS.NEWS_DETAIL(id));
    return response.data;
  },

  /**
   * Post new news (requires JWT - reporter only)
   */
  async postNews(data: PostNewsData): Promise<PostNewsResponse> {
    const formData = new FormData();
    formData.append('heading', data.heading);
    formData.append('content', data.content);

    if (data.image) {
      // @ts-ignore - FormData accepts this format in React Native
      formData.append('image', {
        uri: data.image.uri,
        name: data.image.name,
        type: data.image.type,
      });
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

  /**
   * Get full URL for image
   */
  getImageUrl(imagePath: string | null): string | null {
    if (!imagePath) return null;
    // If it's already a full URL, return it
    if (imagePath.startsWith('http')) return imagePath;
    // Otherwise, construct full URL
    return `${API_CONFIG.BASE_URL}/${imagePath}`.replace(/([^:]\/)\/+/g, '$1');
  },
};

