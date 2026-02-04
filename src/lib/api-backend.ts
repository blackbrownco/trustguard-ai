import axios from 'axios';
import { Vendor, Assessment, Question, DashboardStats } from '@/types/tprm';

const API_BASE_URL = 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Vendor API
export const vendorApi = {
  getAll: async (): Promise<Vendor[]> => {
    const response = await apiClient.get('/vendors');
    return response.data;
  },

  getById: async (id: string): Promise<Vendor> => {
    const response = await apiClient.get(`/vendors/${id}`);
    return response.data;
  },

  create: async (vendorData: Omit<Vendor, 'id' | 'lastAssessment' | 'riskScore' | 'riskLevel'>): Promise<Vendor> => {
    const response = await apiClient.post('/vendors', vendorData);
    return response.data;
  },

  update: async (id: string, updates: Partial<Vendor>): Promise<Vendor> => {
    const response = await apiClient.put(`/vendors/${id}`, updates);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/vendors/${id}`);
  },
};

// Assessment API
export const assessmentApi = {
  getAll: async (): Promise<Assessment[]> => {
    const response = await apiClient.get('/assessments');
    return response.data;
  },

  getById: async (id: string): Promise<Assessment> => {
    const response = await apiClient.get(`/assessments/${id}`);
    return response.data;
  },

  getByVendorId: async (vendorId: string): Promise<Assessment[]> => {
    const response = await apiClient.get(`/assessments/vendor/${vendorId}`);
    return response.data;
  },

  create: async (assessmentData: Omit<Assessment, 'id' | 'createdAt' | 'overallScore' | 'riskLevel'>): Promise<Assessment> => {
    const response = await apiClient.post('/assessments', assessmentData);
    return response.data;
  },

  update: async (id: string, updates: Partial<Assessment>): Promise<Assessment> => {
    const response = await apiClient.put(`/assessments/${id}`, updates);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/assessments/${id}`);
  },
};

// Question API
export const questionApi = {
  getAll: async (): Promise<Question[]> => {
    const response = await apiClient.get('/questions');
    return response.data;
  },

  getById: async (id: string): Promise<Question> => {
    const response = await apiClient.get(`/questions/${id}`);
    return response.data;
  },

  create: async (questionData: Omit<Question, 'id'>): Promise<Question> => {
    const response = await apiClient.post('/questions', questionData);
    return response.data;
  },

  update: async (id: string, updates: Partial<Question>): Promise<Question> => {
    const response = await apiClient.put(`/questions/${id}`, updates);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/questions/${id}`);
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  },
};

// Error handling interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    throw error;
  }
);