import axios from 'axios';
import { Vendor, Assessment } from '@/types/tprm';

const API_BASE_URL = 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Longer timeout for AI operations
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

interface AIRiskAnalysis {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  recommendations: string[];
  strengths: string[];
  weaknesses: string[];
  keyFindings: string[];
}

interface AIChatResponse {
  response: string;
  confidence?: number;
  sources?: string[];
  aiEnabled: boolean;
}

interface AIBatchAnalysisResult {
  vendorId: string;
  vendorName: string;
  analysis: AIRiskAnalysis;
}

export const aiApi = {
  // Get AI service status
  getStatus: async (): Promise<{ enabled: boolean; service: string; fallbackMode: boolean }> => {
    const response = await apiClient.get('/ai/status');
    return response.data;
  },

  // Analyze vendor risk with AI
  analyzeVendorRisk: async (vendorId: string, assessmentId: string): Promise<{
    analysis: AIRiskAnalysis;
    aiEnabled: boolean;
  }> => {
    const response = await apiClient.post(`/ai/analyze/${vendorId}/${assessmentId}`);
    return response.data;
  },

  // Chat with AI assistant
  chatWithAI: async (
    message: string,
    context?: {
      includeVendors?: boolean;
      includeAssessments?: boolean;
      includeQuestions?: boolean;
    }
  ): Promise<AIChatResponse> => {
    const response = await apiClient.post('/ai/chat', { message, context });
    return response.data;
  },

  // Generate assessment summary
  generateSummary: async (assessmentId: string, responses: any): Promise<{
    summary: string;
    aiEnabled: boolean;
  }> => {
    const response = await apiClient.post(`/ai/summarize/${assessmentId}`, { responses });
    return response.data;
  },

  // Batch analyze multiple vendors
  batchAnalyze: async (vendorIds: string[]): Promise<{
    results: AIBatchAnalysisResult[];
    aiEnabled: boolean;
    processed: number;
  }> => {
    const response = await apiClient.post('/ai/batch-analyze', { vendorIds });
    return response.data;
  }
};