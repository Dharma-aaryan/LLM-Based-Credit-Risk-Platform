// backend/src/controllers/dashboardController.ts
import { Request, Response } from 'express';
import dashboardService from '../services/dashboardService';

export class DashboardController {
  // New application-specific methods
  async getStats(req: Request, res: Response) {
    try {
      const stats = await dashboardService.getApplicationStats();
      res.json(stats);
    } catch (error) {
      console.error('Stats controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch statistics',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getAllApplications(req: Request, res: Response) {
    try {
      const applications = await dashboardService.getAllApplications();
      res.json(applications);
    } catch (error) {
      console.error('Applications controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch applications',
      });
    }
  }

  async getApplicationById(req: Request, res: Response) {
    try {
      const application = await dashboardService.getApplicationById(parseInt(req.params.id));
      if (!application) {
        return res.status(404).json({
          success: false,
          error: 'Application not found',
        });
      }
      res.json(application);
    } catch (error) {
      console.error('Application by ID controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch application',
      });
    }
  }

  async createApplication(req: Request, res: Response) {
    try {
      const id = await dashboardService.createApplication(req.body);
      res.status(201).json({
        success: true,
        id,
        message: 'Application created successfully',
      });
    } catch (error) {
      console.error('Create application controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create application',
      });
    }
  }

  async updateApplicationStatus(req: Request, res: Response) {
    try {
      await dashboardService.updateApplicationStatus(parseInt(req.params.id), req.body.status);
      res.json({
        success: true,
        message: 'Status updated successfully',
      });
    } catch (error) {
      console.error('Update status controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update status',
      });
    }
  }

  // Keep existing methods
  async getDashboard(req: Request, res: Response) {
    try {
      const data = await dashboardService.getAllDashboardData();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('Dashboard controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch dashboard data',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getKPIs(req: Request, res: Response) {
    try {
      const data = await dashboardService.getKPIs();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('KPIs controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch KPIs',
      });
    }
  }

  async getRiskMetrics(req: Request, res: Response) {
    try {
      const data = await dashboardService.getRiskDistribution();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('Risk metrics controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch risk metrics',
      });
    }
  }

  async getTrends(req: Request, res: Response) {
    try {
      const data = await dashboardService.getCreditScoreTrends();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('Trends controller error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch trends',
      });
    }
  }
}

export default new DashboardController();