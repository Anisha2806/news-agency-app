import apiClient from './api';

/* -------------------- Types -------------------- */
export type NewsStatus = 'pending' | 'approved' | 'rejected';

export interface AdminNewsItem {
  id: number;
  heading: string;
  content: string;
  created_by: string;
  status: NewsStatus;
  created_at: string;
  approved_at?: string;
  image?: string;
}

export interface Reporter {
  id: number;
  username: string;
  email: string;
  status: 'active' | 'inactive';
  created_at: string;
}

/* -------------------- Admin Service -------------------- */
export const adminService = {
  /**
   * Get news by status (pending / approved / rejected)
   */
  async getNewsByStatus(status: NewsStatus): Promise<AdminNewsItem[]> {
    const response = await apiClient.get(`/admin/news`, {
      params: { status },
    });
    return response.data;
  },

  /**
   * Approve a news item
   */
  async approveNews(newsId: number): Promise<void> {
    await apiClient.post(`/admin/news/${newsId}/approve`);
  },

  /**
   * Reject a news item
   */
  async rejectNews(newsId: number): Promise<void> {
    await apiClient.post(`/admin/news/${newsId}/reject`);
  },

  /**
   * Get a single news item by ID (any status)
   */
  async getNewsDetail(newsId: number): Promise<AdminNewsItem> {
    const response = await apiClient.get(`/admin/news/${newsId}`);
    return response.data;
  },
  
  /**
   * Delete an approved news item
   */
  async deleteNews(newsId: number): Promise<{ message: string }> {
    const response = await apiClient.delete(`/admin/news/${newsId}`);
    return response.data;
  },

  /**
   * Get all reporters
   */
  async getReporters(): Promise<Reporter[]> {
    const response = await apiClient.get('/admin/reporters');
    return response.data;
  },

  /**
   * Toggle reporter status
   */
  async toggleReporterStatus(reporterId: number): Promise<{ message: string; new_status: 'active' | 'inactive' }> {
    const response = await apiClient.post(`/admin/reporters/${reporterId}/toggle`);
    return response.data;
  },
};
