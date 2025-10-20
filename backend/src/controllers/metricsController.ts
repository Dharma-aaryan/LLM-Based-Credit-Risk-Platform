import { Request, Response } from 'express';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

interface MetricsRow extends RowDataPacket {
  total_applications: number;
  high_risk: number;
  medium_risk: number;
  low_risk: number;
  avg_credit_score: number;
  total_loan_amount: number;
  avg_loan_amount: number;
  prime_count: number;
  total_accounts: number;
  delinquent_accounts: number;
}

export const getMetrics = async (req: Request, res: Response) => {
  try {
    // Get application metrics
    const [appMetrics] = await pool.query<MetricsRow[]>(`
      SELECT 
        COUNT(*) as total_applications,
        SUM(CASE WHEN risk_level = 'high' THEN 1 ELSE 0 END) as high_risk,
        SUM(CASE WHEN risk_level = 'medium' THEN 1 ELSE 0 END) as medium_risk,
        SUM(CASE WHEN risk_level = 'low' THEN 1 ELSE 0 END) as low_risk,
        AVG(credit_score) as avg_credit_score,
        SUM(loan_amount) as total_loan_amount,
        AVG(loan_amount) as avg_loan_amount,
        SUM(CASE WHEN credit_score >= 700 THEN 1 ELSE 0 END) as prime_count
      FROM applications
    `);

    // Get delinquency metrics from accounts table
    const [delinquencyMetrics] = await pool.query<MetricsRow[]>(`
      SELECT 
        COUNT(DISTINCT a.account_id) as total_accounts,
        COUNT(DISTINCT d.account_id) as delinquent_accounts
      FROM accounts a
      LEFT JOIN delinquencies d ON a.account_id = d.account_id AND d.resolved = FALSE
    `);

    const appData = appMetrics[0];
    const delinqData = delinquencyMetrics[0];

    // Calculate delinquency rate
    const delinquencyRate = delinqData.total_accounts > 0
      ? (delinqData.delinquent_accounts / delinqData.total_accounts) * 100
      : 0;

    // Calculate prime percentage
    const primePercentage = appData.total_applications > 0
      ? (appData.prime_count / appData.total_applications) * 100
      : 0;

    // Ensure all values are numbers
    const metrics = {
      totalApplications: Number(appData.total_applications),
      highRisk: Number(appData.high_risk),
      mediumRisk: Number(appData.medium_risk),
      lowRisk: Number(appData.low_risk),
      avgCreditScore: Number(appData.avg_credit_score) || 0,
      totalLoanAmount: Number(appData.total_loan_amount) || 0,
      avgLoanAmount: Number(appData.avg_loan_amount) || 0,
      primePercentage: Number(primePercentage.toFixed(2)),
      delinquencyRate: Number(delinquencyRate.toFixed(2)),
      totalAccounts: Number(delinqData.total_accounts),
      delinquentAccounts: Number(delinqData.delinquent_accounts)
    };

    res.json(metrics);
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
};