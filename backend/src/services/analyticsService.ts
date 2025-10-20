// src/services/analyticsService.ts
import { getOne, pool } from "../config/database"; // pool MUST be exported from your database.ts

// Small helper to fetch multiple rows (since database.ts doesn't export getAll)
async function getAll<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

/* =========================
   SQLs aligned to your schema:
   customers, risk_assessments(risk_category, assessment_date, default_probability),
   credit_scores(credit_score, score_date),
   credit_accounts(current_balance, credit_limit),
   payment_history(status, days_past_due, amount_past_due)
   ========================= */

const RISK_SQL = `
WITH latest_risk AS (
  SELECT ra.customer_id, ra.risk_category
  FROM risk_assessments ra
  JOIN (
    SELECT customer_id, MAX(assessment_date) AS max_dt
    FROM risk_assessments
    GROUP BY customer_id
  ) t ON t.customer_id = ra.customer_id AND t.max_dt = ra.assessment_date
),
latest_score AS (
  SELECT cs.customer_id, cs.credit_score
  FROM credit_scores cs
  JOIN (
    SELECT customer_id, MAX(score_date) AS max_dt
    FROM credit_scores
    GROUP BY customer_id
  ) t ON t.customer_id = cs.customer_id AND t.max_dt = cs.score_date
)
SELECT
  (SELECT COUNT(*) FROM customers) AS totalAccounts,
  SUM(CASE
        WHEN LOWER(REPLACE(lr.risk_category,' ','_')) LIKE 'high%' THEN 1
        ELSE 0
      END) AS highRiskCount,
  SUM(CASE
        WHEN LOWER(REPLACE(lr.risk_category,' ','_')) LIKE 'medium%' THEN 1
        ELSE 0
      END) AS mediumRiskCount,
  SUM(CASE
        WHEN LOWER(REPLACE(lr.risk_category,' ','_')) LIKE 'low%' THEN 1
        ELSE 0
      END) AS lowRiskCount,
  AVG(ls.credit_score) AS averageRiskScore
FROM latest_risk lr
LEFT JOIN latest_score ls ON ls.customer_id = lr.customer_id;
`;

const DELINQUENCY_SQL = `
WITH per_cust AS (
  SELECT
    customer_id,
    MAX(
      CASE
        WHEN COALESCE(days_past_due,0) > 0
          OR LOWER(COALESCE(status,'')) IN ('late','missed','delinquent')
        THEN 1 ELSE 0
      END
    ) AS is_delq,
    AVG(COALESCE(days_past_due,0)) AS avg_dpd,
    SUM(COALESCE(amount_past_due,0)) AS amt_past_due
  FROM payment_history
  GROUP BY customer_id
)
SELECT
  SUM(is_delq) AS totalDelinquent,
  AVG(avg_dpd) AS averageDaysPastDue,
  SUM(amt_past_due) AS totalAmountPastDue,
  (SUM(is_delq) * 100.0) / NULLIF((SELECT COUNT(*) FROM customers),0) AS delinquencyRate
FROM per_cust;
`;

const DISTRIBUTION_SQL = `
WITH latest_risk AS (
  SELECT ra.customer_id, ra.risk_category
  FROM risk_assessments ra
  JOIN (
    SELECT customer_id, MAX(assessment_date) AS max_dt
    FROM risk_assessments
    GROUP BY customer_id
  ) t ON t.customer_id = ra.customer_id AND t.max_dt = ra.assessment_date
),
latest_score AS (
  SELECT cs.customer_id, cs.credit_score
  FROM credit_scores cs
  JOIN (
    SELECT customer_id, MAX(score_date) AS max_dt
    FROM credit_scores
    GROUP BY customer_id
  ) t ON t.customer_id = cs.customer_id AND t.max_dt = cs.score_date
),
exposure AS (
  SELECT customer_id,
         SUM(COALESCE(current_balance,0)) AS exposure_balance,
         SUM(COALESCE(credit_limit,0))     AS exposure_limit
  FROM credit_accounts
  GROUP BY customer_id
)
SELECT
  CASE
    WHEN LOWER(REPLACE(lr.risk_category,' ','_')) LIKE 'high%'   THEN 'High'
    WHEN LOWER(REPLACE(lr.risk_category,' ','_')) LIKE 'medium%' THEN 'Medium'
    ELSE 'Low'
  END AS risk_level,
  COUNT(*) AS count,
  COALESCE(SUM(ex.exposure_balance), SUM(ex.exposure_limit), 0) AS total_exposure,
  COALESCE(AVG(ls.credit_score), 0) AS avg_credit_score
FROM latest_risk lr
LEFT JOIN latest_score ls ON ls.customer_id = lr.customer_id
LEFT JOIN exposure    ex ON ex.customer_id = lr.customer_id
GROUP BY risk_level
ORDER BY FIELD(risk_level, 'High','Medium','Low');
`;

export const AnalyticsService = {
  async getRiskMetrics() {
    const row: any = await getOne(RISK_SQL);
    const total = Number(row?.totalAccounts || 0);
    const high = Number(row?.highRiskCount || 0);
    const medium = Number(row?.mediumRiskCount || 0);
    const low = Number(row?.lowRiskCount || 0);

    return {
      totalAccounts: total,
      highRiskCount: high,
      mediumRiskCount: medium,
      lowRiskCount: low,
      averageRiskScore: row?.averageRiskScore ? Number(row.averageRiskScore) : 0,
      highRiskPercentage: total ? Number(((high / total) * 100).toFixed(1)) : 0,
    };
  },

  async getDelinquencyMetrics() {
    const row: any = await getOne(DELINQUENCY_SQL);
    return {
      totalDelinquent: Number(row?.totalDelinquent || 0),
      averageDaysPastDue: row?.averageDaysPastDue ? Number(row.averageDaysPastDue) : 0,
      totalAmountPastDue: row?.totalAmountPastDue ? Number(row.totalAmountPastDue) : 0,
      delinquencyRate: row?.delinquencyRate ? Number(row.delinquencyRate) : 0,
    };
  },

  async getRiskDistribution() {
    const rows = await getAll(DISTRIBUTION_SQL);
    return rows.map((r: any) => ({
      risk_level: r.risk_level || "Low",
      count: Number(r.count || 0),
      total_exposure: Number(r.total_exposure || 0),
      avg_credit_score: r.avg_credit_score ? Number(r.avg_credit_score) : 0,
    }));
  },
};
