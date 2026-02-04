import axios from 'axios';
import {
  ComprehensiveReport,
  ReportFilter,
  ExportRequest,
  CSVImportResult,
  QuestionCSVTemplate
} from '@/types/report';

const API_BASE_URL = 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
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

export const reportApi = {
  // Generate comprehensive report
  generateComprehensiveReport: async (filters?: ReportFilter): Promise<ComprehensiveReport> => {
    const response = await apiClient.post('/reports/comprehensive', { filters });
    return response.data;
  },

  // Export data
  exportData: async (request: ExportRequest): Promise<Blob> => {
    const response = await apiClient.post('/reports/export', request, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Export data and trigger download
  exportAndDownload: async (request: ExportRequest): Promise<void> => {
    try {
      const blob = await reportApi.exportData(request);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Set filename based on type and format
      const timestamp = new Date().toISOString().split('T')[0];
      link.download = `${request.type}_${timestamp}.${request.format}`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  },

  // Import questions from CSV
  importQuestionsFromCSV: async (csvData: QuestionCSVTemplate[]): Promise<CSVImportResult> => {
    const response = await apiClient.post('/reports/import/questions', { csvData });
    return response.data;
  },

  // Download CSV template
  downloadTemplate: async (type: 'questions'): Promise<void> => {
    try {
      const response = await apiClient.get(`/reports/template/${type}`, {
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${type}_template.csv`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Template download failed:', error);
      throw error;
    }
  },

  // Parse CSV file
  parseCSVFile: (file: File): Promise<QuestionCSVTemplate[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n').filter(line => line.trim());
          
          if (lines.length < 2) {
            reject(new Error('CSV file is empty or invalid'));
            return;
          }
          
          // Parse header
          const headers = lines[0].split(',').map(h => h.trim());
          
          // Validate headers
          const requiredHeaders = ['category', 'question', 'type', 'options', 'weight', 'riskImpact'];
          const hasAllHeaders = requiredHeaders.every(h => headers.includes(h));
          
          if (!hasAllHeaders) {
            reject(new Error(`CSV must have headers: ${requiredHeaders.join(', ')}`));
            return;
          }
          
          // Parse rows
          const data: QuestionCSVTemplate[] = [];
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            
            if (values.length !== headers.length) {
              console.warn(`Row ${i + 1} has incorrect number of columns, skipping`);
              continue;
            }
            
            const row: any = {};
            headers.forEach((header, index) => {
              row[header] = values[index];
            });
            
            data.push(row as QuestionCSVTemplate);
          }
          
          resolve(data);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }
};
