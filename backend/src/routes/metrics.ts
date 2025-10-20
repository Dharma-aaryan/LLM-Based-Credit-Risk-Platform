import express from 'express';
import * as metricsController from '../controllers/metricsController';

const router = express.Router();

router.get('/', metricsController.getMetrics);

export default router;