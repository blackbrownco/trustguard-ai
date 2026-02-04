import { RiskLevel } from './tprm';

export interface ReportFilter {
  dateFrom?: string;
  dateTo?: string;
  riskLevels?: RiskLevel[];
  statuses?: string[];
  categories?: string[];
  industries?: string[];
  vendorIds?: string[];
}

export interface VendorReport {
  id: string;
  name: string;
  category: string;
  industry: string;
  status: string;
  riskScore: number;
  riskLevel: RiskLevel;
  assessmentCount: number;
  lastAssessment: string;
  contactEmail: string;
  contactPerson?: string;
}

export interface AssessmentReport {
  id: string;
  vendorId: string;
  vendorName: string;
  status: string;
  overallScore: number;
  riskLevel: RiskLevel;
  createdAt: string;
  submittedAt?: string;
  reviewedAt?: string;
  responseCount: number;
  aiSummary?: string;
}

export interface RiskDistributionReport {
  riskLevel: string;
  count: number;
  percentage: number;
  vendors: { id: string; name: string; score: number }[];
}

export interface TrendReport {
  period: string;
  totalAssessments: number;
  averageRiskScore: number;
  highRiskCount: number;
  completedCount: number;
}

export interface ComprehensiveReport {
  summary: {
    totalVendors: number;
    totalAssessments: number;
    averageRiskScore: number;
    highRiskVendors: number;
    completedThisMonth: number;
  };
  riskDistribution: RiskDistributionReport[];
  trends: TrendReport[];
  vendors: VendorReport[];
  assessments: AssessmentReport[];
  generatedAt: string;
  filters: ReportFilter;
}

export interface CSVImportResult {
  success: number;
  failed: number;
  errors: { row: number; error: string }[];
  imported: any[];
}

export interface QuestionCSVTemplate {
  category: string;
  question: string;
  type: 'single-choice' | 'multiple-choice' | 'text' | 'boolean';
  options?: string;
  weight: number;
  riskImpact: 'low' | 'medium' | 'high';
}

export type ExportFormat = 'csv' | 'json' | 'pdf' | 'excel';

export interface ExportRequest {
  format: ExportFormat;
  type: 'vendors' | 'assessments' | 'questions' | 'comprehensive';
  filters?: ReportFilter;
  includeDetails?: boolean;
}
