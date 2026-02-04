export interface EmailConfig {
  id: string;
  service: string;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  from_name: string;
  from_email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailConfigInput {
  service: string;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from_name: string;
  from_email: string;
}

export interface EmailStatus {
  configured: boolean;
  active: boolean;
  service: string | null;
  from_email: string | null;
}

export interface TestEmailRequest {
  test_email: string;
}

export interface SendQuestionnaireRequest {
  senderName?: string;
}

export interface BulkEmailRequest {
  vendorIds: string[];
  senderName?: string;
}

export interface BulkEmailResult {
  vendorId: string;
  vendorName?: string;
  vendorEmail?: string;
  assessmentId?: string;
  status: 'sent' | 'failed';
  error?: string;
}

export interface BulkEmailResponse {
  message: string;
  results: BulkEmailResult[];
  summary: {
    total: number;
    sent: number;
    failed: number;
  };
}