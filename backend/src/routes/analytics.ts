// src/routes/analyticsRoutes.ts
import { Router } from "express";
import {
  getRiskMetrics,
  getDelinquency,
  getRiskDistribution,
} from "../controllers/AnalyticsController";

const router = Router();

// Preferred paths (what your frontend calls)
router.get("/risk-metrics", getRiskMetrics);
router.get("/delinquency", getDelinquency);
router.get("/risk-distribution", getRiskDistribution);

// Backward-compat (if you previously called without /api/analytics)
router.get("/../risk-metrics", getRiskMetrics);
router.get("/../delinquency", getDelinquency);
router.get("/../risk-distribution", getRiskDistribution);

export default router;
