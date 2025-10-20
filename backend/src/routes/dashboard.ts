// backend/src/routes/dashboard.ts
import express from 'express';
import dashboardController from '../controllers/dashboardController';

const router = express.Router();

// Application routes
router.get('/stats', (req, res) => dashboardController.getStats(req, res));
router.get('/', (req, res) => dashboardController.getAllApplications(req, res));
router.get('/:id', (req, res) => dashboardController.getApplicationById(req, res));
router.post('/', (req, res) => dashboardController.createApplication(req, res));
router.patch('/:id/status', (req, res) => dashboardController.updateApplicationStatus(req, res));

// Keep existing routes for backward compatibility
router.get('/kpis', (req, res) => dashboardController.getKPIs(req, res));
router.get('/risk-metrics', (req, res) => dashboardController.getRiskMetrics(req, res));
router.get('/trends', (req, res) => dashboardController.getTrends(req, res));

export default router;