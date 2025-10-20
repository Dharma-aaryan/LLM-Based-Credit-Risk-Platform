import { executeQuery, getOne } from '../config/database';

class AnalyticsService {
  async getRiskMetrics() {
    try {
      const query = `
        SELECT 
          COUNT(*) as totalAccounts,
          SUM(CASE WHEN risk_level = 'High' THEN 1 ELSE 0 END) as highRiskCount,
          SUM(CASE WHEN risk_level = 'Medium' THEN 1 ELSE 0 END) as mediumRiskCount,
          SUM(CASE WHEN risk_level = 'Low' THEN 1 ELSE 0 END) as lowRiskCount,
          AVG(risk_score) as averageRiskScore
        FROM risk_assessments
        WHERE assessment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      `;

      const result: any = await getOne(query);
      
      if (!result) {
        return {
          totalAccounts: 0,
          highRiskCount: 0,
          mediumRiskCount: 0,
          lowRiskCount: 0,
          averageRiskScore: 0,
          highRiskPercentage: 0,
        };
      }

      const total = Number(result.totalAccounts) || 0;
      const high = Number(result.highRiskCount) || 0;

      return {
        totalAccounts: total,
        highRiskCount: high,
        mediumRiskCount: Number(result.mediumRiskCount) || 0,
        lowRiskCount: Number(result.lowRiskCount) || 0,
        averageRiskScore: Number(result.averageRiskScore) || 0,
        highRiskPercentage: total > 0 ? (high / total) * 100 : 0,
      };
    } catch (error) {
      console.error('Error fetching risk metrics:', error);
      throw error;
    }
  }

  async getDelinquencyMetrics() {
    try {
      const query = `
        SELECT 
          COUNT(*) as totalDelinquent,
          AVG(days_past_due) as averageDaysPastDue,
          SUM(amount_past_due) as totalAmountPastDue,
          (COUNT(*) * 100.0 / (SELECT COUNT(*) FROM accounts)) as delinquencyRate
        FROM delinquencies
        WHERE resolved = FALSE
      `;

      const result: any = await getOne(query);
      
      return result || {
        totalDelinquent: 0,
        averageDaysPastDue: 0,
        totalAmountPastDue: 0,
        delinquencyRate: 0,
      };
    } catch (error) {
      console.error('Error fetching delinquency metrics:', error);
      throw error;
    }
  }

  async getRiskDistribution() {
    try {
      const query = `
        SELECT 
          ra.risk_level,
          COUNT(DISTINCT ra.customer_id) as count,
          SUM(a.credit_limit) as total_exposure,
          AVG(c.credit_score) as avg_credit_score
        FROM risk_assessments ra
        LEFT JOIN customers c ON ra.customer_id = c.customer_id
        LEFT JOIN accounts a ON c.customer_id = a.customer_id
        WHERE ra.assessment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY ra.risk_level
        ORDER BY 
          CASE ra.risk_level
            WHEN 'High' THEN 1
            WHEN 'Medium' THEN 2
            WHEN 'Low' THEN 3
          END
      `;

      return await executeQuery(query);
    } catch (error) {
      console.error('Error fetching risk distribution:', error);
      throw error;
    }
  }

  async getAccountTypes() {
    try {
      const query = `
        SELECT 
          account_type,
          COUNT(*) as count,
          SUM(credit_limit) as total_limit,
          SUM(current_balance) as total_balance
        FROM accounts
        WHERE account_status = 'Active'
        GROUP BY account_type
      `;

      return await executeQuery(query);
    } catch (error) {
      console.error('Error fetching account types:', error);
      throw error;
    }
  }

  async getUtilization() {
    try {
      const query = `
        SELECT 
          AVG((current_balance / credit_limit) * 100) as avg_utilization,
          COUNT(CASE WHEN (current_balance / credit_limit) > 0.8 THEN 1 END) as high_utilization_count
        FROM accounts
        WHERE account_status = 'Active' AND credit_limit > 0
      `;

      return await getOne(query);
    } catch (error) {
      console.error('Error fetching utilization:', error);
      throw error;
    }
  }
}

export default new AnalyticsService();