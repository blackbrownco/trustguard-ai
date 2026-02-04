import axios from 'axios';
import {
  EmailConfig,
  EmailConfigInput,
  EmailStatus,
  TestEmailRequest,
  SendQuestionnaireRequest,
  BulkEmailRequest,
  BulkEmailResponse
} from '@/types/email';

const API_BASE_URL = 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const emailApi = {
  // Get email configuration
  getConfig: async (): Promise<EmailConfig> => {
    const response = await apiClient.get('/email/config');
    return response.data;
  },

  // Update email configuration
  updateConfig: async (config: EmailConfigInput): Promise<{ message: string; config: EmailConfig }> => {
    const response = await apiClient.post('/email/config', config);
    return response.data;
  },

  // Test email configuration
  testConfig: async (testEmail: string): Promise<{ message: string; recipient: string }> => {
    const response = await apiClient.post('/email/test', { test_email: testEmail } as TestEmailRequest);
    return response.data;
  },

  // Get email service status
  getStatus: async (): Promise<EmailStatus> => {
    const response = await apiClient.get('/email/status');
    return response.data;
  },

  // Send questionnaire to vendor
  sendQuestionnaire: async (
    vendorId: string,
    senderName?: string
  ): Promise<{ message: string; assessmentId: string; vendorEmail: string }> => {
    const response = await apiClient.post(`/email/send/${vendorId}`, { senderName } as SendQuestionnaireRequest);
    return response.data;
  },

  // Send bulk questionnaires
  sendBulkQuestionnaires: async (
    vendorIds: string[],
    senderName?: string
  ): Promise<BulkEmailResponse> => {
    const response = await apiClient.post('/email/send-bulk', { vendorIds, senderName } as BulkEmailRequest);
    return response.data;
  }
};