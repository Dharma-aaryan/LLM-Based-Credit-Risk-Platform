// server/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5174",
    ],
  })
);

// -------------------------------
// Helpers (single definitions)
// -------------------------------
const toLower = (s) => (s ? String(s).toLowerCase() : "");
const normRisk = (s) => toLower(String(s || "").replace(/\s+/g, "_"));
const isHigh = (s) => ["high", "very_high", "very-high", "very high"].includes(normRisk(s));

/** Latest row per customer for a table keyed by (customer_id, dateCol) */
async function latestByCustomer(conn, table, dateCol, cols = ["*"]) {
  const colList = cols.join(", ");
  const [rows] = await conn.query(
    `
    SELECT t1.${colList}
    FROM ${table} t1
    INNER JOIN (
      SELECT customer_id, MAX(${dateCol}) AS max_dt
      FROM ${table}
      GROUP BY customer_id
    ) t2
      ON t1.customer_id = t2.customer_id AND t1.${dateCol} = t2.max_dt
  `
  );
  return rows;
}

/** Map of latest risk by customer_id */
async function getLatestRiskByCustomer(conn) {
  const rows = await latestByCustomer(conn, "risk_assessments", "assessment_date", [
    "customer_id",
    "risk_category",
    "default_probability",
    "assessment_date",
  ]);
  const map = new Map();
  for (const r of rows) map.set(r.customer_id, r);
  return map;
}

/** Map of latest score by customer_id */
async function getLatestScoreByCustomer(conn) {
  const rows = await latestByCustomer(conn, "credit_scores", "score_date", [
    "customer_id",
    "credit_score",
    "score_date",
  ]);
  const map = new Map();
  for (const r of rows) map.set(r.customer_id, r);
  return map;
}

// -------------------------------
// Health + Root
// -------------------------------
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/", (_req, res) =>
  res.status(200).send("Credit Risk API is running. Try /api/health")
);

// -------------------------------
// Executive KPIs
// -------------------------------
app.get("/api/applications/stats", async (_req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();

    const [[{ total_customers }]] = await conn.query(
      `SELECT COUNT(*) AS total_customers FROM customers`
    );

    const latestRisk = await getLatestRiskByCustomer(conn);
    const [custRows] = await conn.query(`SELECT customer_id FROM customers`);

    let approved = 0,
      rejected = 0,
      pending = 0;

    for (const c of custRows) {
      const r = latestRisk.get(c.customer_id);
      if (!r) {
        pending++;
        continue;
      }
      if (isHigh(r.risk_category)) rejected++;
      else approved++;
    }

    const total = Number(total_customers) || 0;
    const approvalRate = total ? Number(((approved / total) * 100).toFixed(1)) : 0;
    const rejectionRate = total ? Number(((rejected / total) * 100).toFixed(1)) : 0;

    res.json({ total, approved, pending, rejected, approvalRate, rejectionRate });
  } catch (e) {
    console.error("stats error:", e);
    res.status(500).json({ error: "failed_to_compute_stats" });
  } finally {
    conn?.release?.();
  }
});

// -------------------------------
// Applications list (executive table)
// -------------------------------
app.get("/api/applications", async (_req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();

    const [customers] = await conn.query(`
      SELECT c.customer_id, c.first_name, c.last_name, c.email
      FROM customers c
      ORDER BY c.customer_id DESC
      LIMIT 500
    `);

    const latestRisk = await getLatestRiskByCustomer(conn);
    const latestScore = await getLatestScoreByCustomer(conn);

    const [demoRows] = await conn.query(`
      SELECT customer_id, annual_income, employment_status
      FROM customer_demographics
    `);
    const demoMap = new Map(demoRows.map((r) => [r.customer_id, r]));

    const [acctAgg] = await conn.query(`
      SELECT customer_id,
             MAX(COALESCE(credit_limit,0)) AS loan_amount
      FROM credit_accounts
      GROUP BY customer_id
    `);
    const acctMap = new Map(acctAgg.map((r) => [r.customer_id, r.loan_amount || 0]));

    const data = customers.map((c) => {
      const name = [c.first_name, c.last_name].filter(Boolean).join(" ");
      const risk = latestRisk.get(c.customer_id);
      const score = latestScore.get(c.customer_id);
      const demo = demoMap.get(c.customer_id);

      let status = "pending";
      let risk_level = "medium";
      if (!risk) {
        status = "pending";
      } else if (isHigh(risk.risk_category)) {
        status = "rejected";
        risk_level = "high";
      } else {
        status = "approved";
        risk_level = normRisk(risk.risk_category) || "low";
      }

      return {
        id: c.customer_id,
        applicant_name: name || `Customer ${c.customer_id}`,
        email: c.email || "",
        phone: "",
        loan_amount: acctMap.get(c.customer_id) || 0,
        loan_purpose: "",
        credit_score: score?.credit_score ?? null,
        annual_income: demo?.annual_income ?? null,
        employment_status: demo?.employment_status ?? "",
        status,
        risk_level: ["low", "medium", "high"].includes(risk_level) ? risk_level : "medium",
        created_at: risk?.assessment_date || null,
        updated_at: risk?.assessment_date || null,
      };
    });

    res.json(data);
  } catch (e) {
    console.error("list error:", e);
    res.status(500).json({ error: "failed_to_list_applications" });
  } finally {
    conn?.release?.();
  }
});

// -------------------------------
// Analytics endpoints (Risk Analysis page)
// -------------------------------

/** Risk metrics summary */
app.get("/api/analytics/risk-metrics", async (_req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();

    // Count customers (more stable than credit_accounts in small DBs)
    const [[tc]] = await conn.query(`SELECT COUNT(*) AS cnt FROM customers`);
    const totalAccounts = Number(tc.cnt) || 0;

    // Latest risk per customer
    const riskRows = await latestByCustomer(conn, "risk_assessments", "assessment_date", [
      "customer_id",
      "risk_category",
      "default_probability",
    ]);

    // Latest score per customer
    const scoreRows = await latestByCustomer(conn, "credit_scores", "score_date", [
      "customer_id",
      "credit_score",
    ]);
    const scoreMap = new Map(scoreRows.map((r) => [r.customer_id, Number(r.credit_score)]));

    let highRiskCount = 0,
      mediumRiskCount = 0,
      lowRiskCount = 0;
    let sumScore = 0,
      scoreCount = 0;

    for (const r of riskRows) {
      const cat = normRisk(r.risk_category);
      if (isHigh(cat)) highRiskCount++;
      else if (cat === "medium") mediumRiskCount++;
      else lowRiskCount++;

      const s = scoreMap.get(r.customer_id);
      if (Number.isFinite(s)) {
        sumScore += s;
        scoreCount++;
      }
    }

    const averageRiskScore = scoreCount ? Number((sumScore / scoreCount).toFixed(1)) : 0;

    res.json({
      totalAccounts,
      highRiskCount,
      mediumRiskCount,
      lowRiskCount,
      averageRiskScore,
      highRiskPercentage:
        totalAccounts ? Number(((highRiskCount / totalAccounts) * 100).toFixed(1)) : 0,
    });
  } catch (e) {
    console.error("risk-metrics error:", e);
    res.status(500).json({ error: "risk_metrics_failed" });
  } finally {
    conn?.release?.();
  }
});

/** Delinquency snapshot */
app.get("/api/analytics/delinquency", async (_req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();

    // Treat delinquent if days_past_due > 0 OR status in ('late','missed','delinquent')
    const [delq] = await conn.query(`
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
    `);

    const totalDelinquent = delq.filter((r) => Number(r.is_delq) === 1).length;
    const avgDaysPastDue = delq.length
      ? delq.reduce((a, b) => a + Number(b.avg_dpd || 0), 0) / delq.length
      : 0;
    const totalAmountPastDue = delq.reduce((a, b) => a + Number(b.amt_past_due || 0), 0);

    const [[tc]] = await conn.query(`SELECT COUNT(*) AS cnt FROM customers`);
    const totalAccounts = Number(tc.cnt) || 0;
    const delinquencyRate = totalAccounts ? (totalDelinquent / totalAccounts) * 100 : 0;

    res.json({
      delinquencyRate: Number(delinquencyRate.toFixed(2)),
      totalDelinquent,
      averageDaysPastDue: Number(avgDaysPastDue.toFixed(1)),
      totalAmountPastDue: Number(totalAmountPastDue.toFixed(2)),
    });
  } catch (e) {
    console.error("delinquency error:", e);
    res.status(500).json({ error: "delinquency_failed" });
  } finally {
    conn?.release?.();
  }
});

/** Risk distribution + exposure */
app.get("/api/analytics/risk-distribution", async (_req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();

    const latestRisk = await latestByCustomer(conn, "risk_assessments", "assessment_date", [
      "customer_id",
      "risk_category",
    ]);

    const [exposureRows] = await conn.query(`
      SELECT customer_id,
             SUM(COALESCE(current_balance,0)) AS exposure_balance,
             SUM(COALESCE(credit_limit,0)) AS exposure_limit
      FROM credit_accounts
      GROUP BY customer_id
    `);
    const exposureMap = new Map(
      exposureRows.map((r) => [
        r.customer_id,
        Number(r.exposure_balance || r.exposure_limit || 0),
      ])
    );

    const latestScores = await latestByCustomer(conn, "credit_scores", "score_date", [
      "customer_id",
      "credit_score",
    ]);
    const scoreMap = new Map(latestScores.map((r) => [r.customer_id, Number(r.credit_score || 0)]));

    const buckets = {
      Low: { count: 0, total_exposure: 0, score_sum: 0 },
      Medium: { count: 0, total_exposure: 0, score_sum: 0 },
      High: { count: 0, total_exposure: 0, score_sum: 0 },
    };

    for (const r of latestRisk) {
      const cat = normRisk(r.risk_category);
      const key = isHigh(cat) ? "High" : cat === "medium" ? "Medium" : "Low";
      const exp = exposureMap.get(r.customer_id) || 0;
      const score = scoreMap.get(r.customer_id) || 0;

      buckets[key].count += 1;
      buckets[key].total_exposure += exp;
      if (score) buckets[key].score_sum += score;
    }

    const out = Object.entries(buckets).map(([risk_level, v]) => ({
      risk_level,
      count: v.count,
      total_exposure: Number(v.total_exposure.toFixed(2)),
      avg_credit_score: v.count ? Number((v.score_sum / v.count).toFixed(1)) : 0,
    }));

    res.json(out);
  } catch (e) {
    console.error("risk-distribution error:", e);
    res.status(500).json({ error: "risk_distribution_failed" });
  } finally {
    conn?.release?.();
  }
});

// -------------------------------
// Start server
// -------------------------------
const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`✅ API listening on http://localhost:${port}`);
});
