import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

interface Application extends RowDataPacket {
  id: number;
  applicant_name: string;
  email: string;
  loan_amount: number;
  loan_purpose: string;
  credit_score: number;
  annual_income: number;
  status: string;
  risk_level: string;
}

interface Statistics extends RowDataPacket {
  total: number;
  approved: number;
  rejected: number;
  pending: number;
  high_risk: number;
  medium_risk: number;
  low_risk: number;
  avg_credit_score: number;
  total_loan_amount: number;
  avg_loan_amount: number;
}

export class DatabaseQueryService {
  // Get approved loans
  async getApprovedLoans(): Promise<Application[]> {
    const [rows] = await pool.query<Application[]>(
      'SELECT * FROM applications WHERE status = "approved" ORDER BY loan_amount DESC'
    );
    return rows;
  }

  // Get rejected loans
  async getRejectedLoans(): Promise<Application[]> {
    const [rows] = await pool.query<Application[]>(
      'SELECT * FROM applications WHERE status = "rejected" ORDER BY loan_amount DESC'
    );
    return rows;
  }

  // Get pending loans
  async getPendingLoans(): Promise<Application[]> {
    const [rows] = await pool.query<Application[]>(
      'SELECT * FROM applications WHERE status = "pending" ORDER BY loan_amount DESC'
    );
    return rows;
  }

  // Get high risk loans
  async getHighRiskLoans(): Promise<Application[]> {
    const [rows] = await pool.query<Application[]>(
      'SELECT * FROM applications WHERE risk_level = "high" ORDER BY loan_amount DESC'
    );
    return rows;
  }

  // Get loans by risk level
  async getLoansByRiskLevel(riskLevel: string): Promise<Application[]> {
    const [rows] = await pool.query<Application[]>(
      'SELECT * FROM applications WHERE risk_level = ? ORDER BY loan_amount DESC',
      [riskLevel]
    );
    return rows;
  }

  // Get loans above certain amount
  async getLoansAboveAmount(amount: number): Promise<Application[]> {
    const [rows] = await pool.query<Application[]>(
      'SELECT * FROM applications WHERE loan_amount >= ? ORDER BY loan_amount DESC',
      [amount]
    );
    return rows;
  }

  // Get statistics
  async getStatistics(): Promise<Statistics> {
    const [rows] = await pool.query<Statistics[]>(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN risk_level = 'high' THEN 1 ELSE 0 END) as high_risk,
        SUM(CASE WHEN risk_level = 'medium' THEN 1 ELSE 0 END) as medium_risk,
        SUM(CASE WHEN risk_level = 'low' THEN 1 ELSE 0 END) as low_risk,
        AVG(credit_score) as avg_credit_score,
        SUM(loan_amount) as total_loan_amount,
        AVG(loan_amount) as avg_loan_amount
      FROM applications
    `);
    return rows[0];
  }

  // Search applications by name
  async searchByName(name: string): Promise<Application[]> {
    const [rows] = await pool.query<Application[]>(
      'SELECT * FROM applications WHERE applicant_name LIKE ? ORDER BY loan_amount DESC',
      [`%${name}%`]
    );
    return rows;
  }
}

export default new DatabaseQueryService();