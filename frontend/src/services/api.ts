import axios from 'axios';
import { TestAnswers, RIASECScores } from '../types';

// Dynamic API base URL based on current host
const getApiBaseUrl = () => {
  const host = window.location.hostname;
  const port = '5000'; // Backend port
  return `http://${host}:${port}/api`;
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface SubmitResultData {
  name: string;
  email: string;
  scores: RIASECScores;
  answers: TestAnswers;
  consent: boolean;
}

export interface SubmitResultResponse {
  success: boolean;
  shareId: string;
  shareUrl: string;
  user: {
    id: string;
    name: string;
    email: string;
    share_id: string;
    scores: RIASECScores;
    answers: TestAnswers;
    consent: boolean;
    submitted_at: string;
  };
}

export interface ProfileResponse {
  success: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    share_id: string;
    scores: RIASECScores;
    answers: TestAnswers;
    submitted_at: string;
  };
}

export interface AnalyticsResponse {
  success: boolean;
  analytics: {
    totalUsers: number;
    averageScores: RIASECScores;
    topCategories: { [key: string]: number };
    recentSubmissions: Array<{
      name: string;
      email: string;
      share_id: string;
      submitted_at: string;
      scores: RIASECScores;
      topCategory: string;
      consent: boolean;
    }>;
  };
}

export interface StatusResponse {
  success: boolean;
  stats: {
    totalUsers: number;
    recentSubmissions: Array<{
      name: string;
      isAnonymous: boolean;
      submittedAt: string;
      topCategory: string;
    }>;
    typeDistribution: RIASECScores;
    commonPairs: Array<{ pair: string; count: number }>;
    dailyActivity: Array<{ date: string; count: string }>;
  };
}

export const apiService = {
  // Admin Login
  login: async (username: string, password: string): Promise<{ success: boolean; token: string }> => {
    const response = await api.post('/admin/login', { username, password });
    return response.data;
  },

  // Submit assessment results
  submitResults: async (data: SubmitResultData): Promise<SubmitResultResponse> => {
    const response = await api.post('/submit', data);
    return response.data;
  },

  // Get profile by share ID
  getProfile: async (shareId: string): Promise<ProfileResponse> => {
    const response = await api.get(`/profile/${shareId}`);
    return response.data;
  },

  // Get public status (trends)
  getStatus: async (): Promise<StatusResponse> => {
    const response = await api.get('/status');
    return response.data;
  },

  // Get admin analytics
  getAnalytics: async (): Promise<AnalyticsResponse> => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },

  // Delete submission
  deleteSubmission: async (shareId: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/admin/submission/${shareId}`);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};
