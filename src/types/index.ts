// src/types/index.ts

// KPI and Dashboard Types
export interface KPI {
  id: string;
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon?: string;
  trend?: number[];
}

export interface RiskMetric {
  category: string;
  value: number;
  percentage: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface PortfolioData {
  totalAccounts: number;
  totalExposure: number;
  avgCreditScore: number;
  defaultRate: number;
  healthScore: number;
}

// Chart Data Types
export interface CreditScoreTrend {
  month: string;
  avgScore: number;
  accounts: number;
}

export interface RiskDistribution {
  riskLevel: string;
  count: number;
  percentage: number;
  color: string;
}

export interface AccountTypeData {
  accountType: string;
  count: number;
  totalBalance: number;
}

export interface UtilizationData {
  customerId: string;
  utilizationRate: number;
  creditLimit: number;
  balance: number;
}

// Chat Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  sqlQuery?: string;
  data?: any;
  error?: string;
}

export interface QuerySuggestion {
  id: string;
  text: string;
  category: 'risk' | 'portfolio' | 'trends' | 'customer';
  icon?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface DashboardData {
  kpis: KPI[];
  riskMetrics: RiskMetric[];
  portfolio: PortfolioData;
  trends: CreditScoreTrend[];
}

// User and Auth Types (for future use)
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
}

// Query and Filter Types
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface FilterOptions {
  dateRange?: DateRange;
  riskLevel?: string[];
  accountType?: string[];
  minCreditScore?: number;
  maxCreditScore?: number;
}

// Data Explorer Types
export interface QueryResult {
  columns: string[];
  rows: any[];
  rowCount: number;
  executionTime: number;
}

export interface SavedQuery {
  id: string;
  name: string;
  query: string;
  createdAt: Date;
  lastRun?: Date;
}