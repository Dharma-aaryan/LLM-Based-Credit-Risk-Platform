// src/controllers/analyticsController.ts
import { Request, Response } from "express";
import { AnalyticsService } from "../services/analyticsService";

export async function getRiskMetrics(_req: Request, res: Response) {
  try {
    const data = await AnalyticsService.getRiskMetrics();
    res.json(data);
  } catch (err) {
    console.error("Error fetching risk metrics:", err);
    res.status(500).json({ error: "failed_to_compute_risk_metrics" });
  }
}

export async function getDelinquency(_req: Request, res: Response) {
  try {
    const data = await AnalyticsService.getDelinquencyMetrics();
    res.json(data);
  } catch (err) {
    console.error("Error fetching delinquency metrics:", err);
    res.status(500).json({ error: "failed_to_compute_delinquency" });
  }
}

export async function getRiskDistribution(_req: Request, res: Response) {
  try {
    const data = await AnalyticsService.getRiskDistribution();
    res.json(data);
  } catch (err) {
    console.error("Error fetching risk distribution:", err);
    res.status(500).json({ error: "failed_to_compute_risk_distribution" });
  }
}
