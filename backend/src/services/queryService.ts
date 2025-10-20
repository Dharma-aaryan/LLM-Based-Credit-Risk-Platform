// backend/src/services/queryService.ts
import { executeQuery } from '../config/database';

export class QueryService {
  validateQuery(query: string): { valid: boolean; error?: string } {
    const dangerousKeywords = [
      'DROP', 'DELETE', 'TRUNCATE', 'ALTER', 
      'CREATE', 'INSERT', 'UPDATE', 'GRANT', 
      'REVOKE', 'EXEC', 'EXECUTE'
    ];

    const upperQuery = query.toUpperCase();
    
    for (const keyword of dangerousKeywords) {
      if (upperQuery.includes(keyword)) {
        return {
          valid: false,
          error: `Query contains forbidden keyword: ${keyword}. Only SELECT queries are allowed.`
        };
      }
    }

    if (!upperQuery.trim().startsWith('SELECT')) {
      return {
        valid: false,
        error: 'Only SELECT queries are allowed.'
      };
    }

    return { valid: true };
  }

  async executeCustomQuery(query: string) {
    try {
      const validation = this.validateQuery(query);
      
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const startTime = Date.now();
      const results = await executeQuery(query);
      const executionTime = Date.now() - startTime;

      return {
        results,
        rowCount: results.length,
        executionTime,
      };
    } catch (error) {
      console.error('Error executing custom query:', error);
      throw error;
    }
  }

  async getCustomers(filters?: {
    minCreditScore?: number;
    maxCreditScore?: number;
    limit?: number;
  }) {
    try {
      let query = `
        SELECT 
          c.*,
          COUNT(a.account_id) as accountCount,
          SUM(a.current_balance) as totalBalance
        FROM customers c
        LEFT JOIN accounts a ON c.customer_id = a.customer_id
        WHERE 1=1
      `;

      const params: any[] = [];

      if (filters?.minCreditScore) {
        query += ` AND c.credit_score >= ?`;
        params.push(filters.minCreditScore);
      }

      if (filters?.maxCreditScore) {
        query += ` AND c.credit_score <= ?`;
        params.push(filters.maxCreditScore);
      }

      query += ` GROUP BY c.customer_id`;
      query += ` LIMIT ${filters?.limit || 100}`;

      return await executeQuery(query, params);
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw error;
    }
  }
}

export default new QueryService();