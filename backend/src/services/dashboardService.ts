// backend/src/services/dashboardService.ts
import { executeQuery, getOne } from '../config/database';

interface Application {
  id: number;
  applicant_name: string;
  email: string;
  phone: string;
  loan_amount: number;
  loan_purpose: string;
  credit_score: number | null;
  annual_income: number | null;
  employment_status: string;
  status: 'pending' | 'approved' | 'rejected';
  risk_level: 'low' | 'medium' | 'high';
  created_at: string;
  updated_at: string;
}

interface StatsRow {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

export class DashboardService {
  // New application-specific methods
  async getApplicationStats() {
    try {
      const query = `
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
        FROM applications
      `;
      
      const result = await getOne<StatsRow>(query);
      
      if (!result) {
        return {
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
          approvalRate: 0,
          rejectionRate: 0
        };
      }

      const total = Number(result.total) || 0;
      const approved = Number(result.approved) || 0;
      const rejected = Number(result.rejected) || 0;
      const pending = Number(result.pending) || 0;

      return {
        total,
        approved,
        pending,
        rejected,
        approvalRate: total > 0 ? Number(((approved / total) * 100).toFixed(1)) : 0,
        rejectionRate: total > 0 ? Number(((rejected / total) * 100).toFixed(1)) : 0
      };
    } catch (error) {
      console.error('Error fetching application stats:', error);
      throw error;
    }
  }

  async getAllApplications(): Promise<Application[]> {
    try {
      const query = 'SELECT * FROM applications ORDER BY created_at DESC';
      const results = await executeQuery<Application>(query);
      return results;
    } catch (error) {
      console.error('Error fetching applications:', error);
      throw error;
    }
  }

  async getApplicationById(id: number): Promise<Application | null> {
    try {
      const query = 'SELECT * FROM applications WHERE id = ?';
      const result = await getOne<Application>(query, [id]);
      return result;
    } catch (error) {
      console.error('Error fetching application by ID:', error);
      throw error;
    }
  }

  async createApplication(data: Partial<Application>): Promise<number> {
    try {
      // Calculate risk level based on credit score
      let risk_level: 'low' | 'medium' | 'high' = 'low';
      if (data.credit_score) {
        if (data.credit_score < 650) risk_level = 'high';
        else if (data.credit_score < 700) risk_level = 'medium';
      }

      const query = `
        INSERT INTO applications 
        (applicant_name, email, phone, loan_amount, loan_purpose, credit_score, 
         annual_income, employment_status, risk_level) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const result: any = await executeQuery(query, [
        data.applicant_name,
        data.email,
        data.phone,
        data.loan_amount,
        data.loan_purpose,
        data.credit_score,
        data.annual_income,
        data.employment_status,
        risk_level
      ]);

      return result.insertId;
    } catch (error) {
      console.error('Error creating application:', error);
      throw error;
    }
  }

  async updateApplicationStatus(
    id: number,
    status: 'pending' | 'approved' | 'rejected'
  ): Promise<void> {
    try {
      const query = 'UPDATE applications SET status = ? WHERE id = ?';
      await executeQuery(query, [status, id]);
    } catch (error) {
      console.error('Error updating application status:', error);
      throw error;
    }
  }

  // Keep existing methods for other dashboard features
  async getKPIs() {
    try {
      const query = `
        SELECT 
          SUM(a.credit_limit) as totalExposure,
          COUNT(DISTINCT a.account_id) as activeAccounts,
          AVG(c.credit_score) as avgCreditScore,
          (COUNT(CASE WHEN a.account_status = 'Delinquent' THEN 1 END) / COUNT(*) * 100) as defaultRate
        FROM accounts a
        LEFT JOIN customers c ON a.customer_id = c.customer_id
        WHERE a.account_status IN ('Active', 'Delinquent')
      `;
      
      const result = await getOne(query);
      return result || {
        totalExposure: 0,
        activeAccounts: 0,
        avgCreditScore: 0,
        defaultRate: 0
      };
    } catch (error) {
      console.error('Error fetching KPIs:', error);
      // Return default values if tables don't exist yet
      return {
        totalExposure: 0,
        activeAccounts: 0,
        avgCreditScore: 0,
        defaultRate: 0
      };
    }
  }

  async getRiskDistribution() {
    try {
      const query = `
        SELECT 
          risk_level,
          COUNT(*) as count,
          (COUNT(*) * 100.0 / (SELECT COUNT(*) FROM risk_assessments)) as percentage
        FROM risk_assessments
        WHERE assessment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY risk_level
      `;
      
      const results = await executeQuery<any>(query);
      
      return {
        low: results.find((r: any) => r.risk_level === 'Low')?.count || 0,
        medium: results.find((r: any) => r.risk_level === 'Medium')?.count || 0,
        high: results.find((r: any) => r.risk_level === 'High')?.count || 0,
        critical: results.find((r: any) => r.risk_level === 'Critical')?.count || 0,
      };
    } catch (error) {
      console.error('Error fetching risk distribution:', error);
      // Return default values if table doesn't exist yet
      return {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
      };
    }
  }

  async getCreditScoreTrends() {
    try {
      const query = `
        SELECT 
          DATE_FORMAT(created_at, '%b') as month,
          AVG(credit_score) as avgScore,
          COUNT(*) as accounts
        FROM customers
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        GROUP BY MONTH(created_at), DATE_FORMAT(created_at, '%b')
        ORDER BY MONTH(created_at)
      `;
      
      return await executeQuery(query);
    } catch (error) {
      console.error('Error fetching credit score trends:', error);
      // Return empty array if table doesn't exist yet
      return [];
    }
  }

  async getAllDashboardData() {
    try {
      const [kpis, riskDistribution, trends] = await Promise.all([
        this.getKPIs(),
        this.getRiskDistribution(),
        this.getCreditScoreTrends(),
      ]);

      return {
        kpis,
        riskDistribution,
        trends,
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  }
}

export default new DashboardService();