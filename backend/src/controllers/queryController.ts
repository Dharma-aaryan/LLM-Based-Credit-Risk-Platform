// backend/src/controllers/queryController.ts
import { Request, Response } from 'express';
import queryService from '../services/queryService';

export class QueryController {
  async executeQuery(req: Request, res: Response) {
    try {
      const { query } = req.body;

      if (!query) {
        return res.status(400).json({
          success: false,
          error: 'Query is required',
        });
      }

      const result = await queryService.executeCustomQuery(query);
      
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('Query execution controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to execute query',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getCustomers(req: Request, res: Response) {
    try {
      const { minCreditScore, maxCreditScore, limit } = req.query;

      const filters = {
        minCreditScore: minCreditScore ? Number(minCreditScore) : undefined,
        maxCreditScore: maxCreditScore ? Number(maxCreditScore) : undefined,
        limit: limit ? Number(limit) : undefined,
      };

      const data = await queryService.getCustomers(filters);
      
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('Get customers controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch customers',
      });
    }
  }
}

export default new QueryController();