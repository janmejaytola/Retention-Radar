export type PlanTier = 'Starter' | 'Growth' | 'Enterprise' | 'Scale';

export type UsageTrend = 'declining' | 'flat' | 'growing';

export type RiskLevel = 'high' | 'medium' | 'low';

export type ConfidenceLevel = 'high' | 'partial';

export type NavigationTab = 'dashboard' | 'accounts' | 'telemetry' | 'playbooks' | 'digest';

export interface CustomerAccount {
  id: string;
  name: string;
  industry: string;
  planTier: PlanTier;
  mrr: number; // Monthly recurring revenue in USD
  contractRenewalDays: number;
  lastLogin: string;
  lastLoginDaysAgo: number;
  supportTicketCount: number;
  urgentTickets: number;
  usageTrend: UsageTrend;
  usageChangePercent: number; // e.g. -45, 0, +22
  activeSeats: number;
  totalSeats: number;
  npsScore?: number;
  riskScore: number; // 0 - 100
  riskCategory: RiskLevel;
  confidence?: ConfidenceLevel;
  missingFields?: string[];
  riskHistory?: number[]; // 6-week historical risk scores
  explanation: string; // 2-sentence plain English explanation of main warning signs
  recommendedAction: string; // One recommended retention action
  keyFactors: string[];
  lastAnalyzedAt?: string;
  analyzing?: boolean;
}

export interface RiskDistributionItem {
  range: string;
  min: number;
  max: number;
  count: number;
  totalMrr: number;
  color: string;
  level: RiskLevel;
}

export interface DashboardStats {
  totalAccounts: number;
  totalMrr: number;
  avgRiskScore: number;
  highRiskCount: number;
  highRiskMrr: number;
  mediumRiskCount: number;
  mediumRiskMrr: number;
  lowRiskCount: number;
  lowRiskMrr: number;
}

export interface PlaybookStep {
  id: number;
  task: string;
  owner: string;
  timeframe: string;
}

export interface PlaybookTemplate {
  id: string;
  title: string;
  category: 'Executive' | 'Product Adoption' | 'Commercial & Renewal' | 'Technical Health';
  riskThreshold: string;
  urgency: 'Critical' | 'High' | 'Medium';
  description: string;
  targetSymptoms: string[];
  steps: PlaybookStep[];
  emailSubjectTemplate: string;
  emailBodyTemplate: string;
  outcomeMetrics: string;
}

export interface TelemetryDataPoint {
  week: string;
  date: string;
  riskScore: number;
  activeSeats: number;
  loginsPerWeek: number;
  supportTickets: number;
  eventVolume: number;
  annotation?: string;
}

export interface AccountTelemetryHistory {
  accountId: string;
  accountName: string;
  planTier: PlanTier;
  currentRiskScore: number;
  trend: UsageTrend;
  dataPoints: TelemetryDataPoint[];
}

export interface AuthUser {
  id: string;
  identifier: string; // email or phone
  type: 'email' | 'phone';
  name: string;
  role: string;
  avatarInitials: string;
  company: string;
  loginTime: string;
}
