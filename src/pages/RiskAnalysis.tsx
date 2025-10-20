import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { ChevronDown, ChevronUp } from "lucide-react";

/* ---------- Types ---------- */

interface Application {
  id: number;
  applicant_name: string;
  email: string;
  loan_amount: number;
  loan_purpose: string;
  credit_score: number;
  annual_income: number;
  status: string; // "pending" | "approved" | "rejected"
  risk_level: string; // "low" | "medium" | "high"
  created_at: string;
}

interface RiskMetrics {
  totalApplications: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  avgCreditScore: number;
  totalLoanAmount: number;
  avgLoanAmount: number;
  primePercentage: number; // %
  delinquencyRate: number; // % (from backend metrics)
}

/* ---------- Helpers ---------- */

function getNum(obj: any, ...keys: string[]): number {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && v !== "") {
      const n = Number(v);
      if (!Number.isNaN(n)) return n;
    }
  }
  return 0;
}

function computeFromApplications(
  apps: Application[]
): Omit<RiskMetrics, "delinquencyRate"> {
  const totalApplications = apps.length;
  const highRisk = apps.filter((a) => a.risk_level === "high").length;
  const mediumRisk = apps.filter((a) => a.risk_level === "medium").length;
  const lowRisk = apps.filter((a) => a.risk_level === "low").length;

  const totalLoanAmount = apps.reduce(
    (sum, a) => sum + Number(a.loan_amount || 0),
    0
  );
  const avgLoanAmount = totalApplications
    ? totalLoanAmount / totalApplications
    : 0;

  const totalCreditScore = apps.reduce(
    (sum, a) => sum + Number(a.credit_score || 0),
    0
  );
  const avgCreditScore = totalApplications
    ? totalCreditScore / totalApplications
    : 0;

  const primeCount = apps.filter((a) => (a.credit_score ?? 0) >= 700).length;
  const primePercentage = totalApplications
    ? (primeCount / totalApplications) * 100
    : 0;

  return {
    totalApplications,
    highRisk,
    mediumRisk,
    lowRisk,
    avgCreditScore,
    totalLoanAmount,
    avgLoanAmount,
    primePercentage,
  };
}

/* ---------- Component ---------- */

export default function RiskAnalysis() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [metrics, setMetrics] = useState<RiskMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        // 1) Applications (table + local fallback metrics)
        const appsRes = await fetch("http://localhost:3001/api/applications");
        const appsData: Application[] = await appsRes.json();
        setApplications(appsData);

        // Precompute local metrics (works regardless of server metrics shape)
        const local = computeFromApplications(appsData);

        // 2) Metrics (from backend; may be camelCase or snake_case)
        let merged: RiskMetrics = {
          ...local,
          delinquencyRate: 0, // default until server says otherwise
        };

        try {
          const metRes = await fetch("http://localhost:3001/api/metrics");
          const raw = await metRes.json();

          // Accept snake_case or camelCase
          const serverTotalApps = getNum(
            raw,
            "totalApplications",
            "total_applications"
          );
          const serverHigh = getNum(raw, "highRisk", "high_risk");
          const serverMed = getNum(raw, "mediumRisk", "medium_risk");
          const serverLow = getNum(raw, "lowRisk", "low_risk");
          const serverAvgScore = getNum(
            raw,
            "avgCreditScore",
            "avg_credit_score"
          );
          const serverTotalLoan = getNum(
            raw,
            "totalLoanAmount",
            "total_loan_amount"
          );
          const serverAvgLoan = getNum(raw, "avgLoanAmount", "avg_loan_amount");
          const serverPrimePct = getNum(
            raw,
            "primePercentage",
            "prime_percentage"
          );
          const serverDelqRate = getNum(
            raw,
            "delinquencyRate",
            "delinquency_rate"
          );

          // Merge: prefer server values when they look valid (>0 or non-NaN)
          merged = {
            totalApplications: serverTotalApps || local.totalApplications,
            highRisk: serverHigh || local.highRisk,
            mediumRisk: serverMed || local.mediumRisk,
            lowRisk: serverLow || local.lowRisk,
            avgCreditScore: serverAvgScore || local.avgCreditScore,
            totalLoanAmount: serverTotalLoan || local.totalLoanAmount,
            avgLoanAmount: serverAvgLoan || local.avgLoanAmount,
            primePercentage: serverPrimePct || local.primePercentage,
            delinquencyRate: serverDelqRate || 0, // only server can provide this
          };
        } catch (e) {
          // If metrics fetch fails, keep local + delinquency 0
          // console.warn("Metrics endpoint unavailable; using local metrics only.");
        }

        setMetrics(merged);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load risk analysis data");
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const highRiskPercentage = useMemo(
    () =>
      metrics
        ? (metrics.highRisk / Math.max(metrics.totalApplications, 1)) * 100
        : 0,
    [metrics]
  );
  const mediumRiskPercentage = useMemo(
    () =>
      metrics
        ? (metrics.mediumRisk / Math.max(metrics.totalApplications, 1)) * 100
        : 0,
    [metrics]
  );
  const lowRiskPercentage = useMemo(
    () =>
      metrics
        ? (metrics.lowRisk / Math.max(metrics.totalApplications, 1)) * 100
        : 0,
    [metrics]
  );

  const displayedApplications = useMemo(
    () => (showAll ? applications : applications.slice(0, 10)),
    [applications, showAll]
  );

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center">
          <div className="text-lg">Loading risk analysis...</div>
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
          {error || "Metrics unavailable"}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-background min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Risk Analysis</h1>
        <p className="text-muted-foreground">
          Credit risk assessment based on application and portfolio metrics
        </p>
      </div>

      {/* Overview KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {metrics.totalApplications}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Under assessment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              High Risk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">
              {metrics.highRisk}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {highRiskPercentage.toFixed(1)}% of portfolio
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Medium Risk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              {metrics.mediumRisk}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {mediumRiskPercentage.toFixed(1)}% of portfolio
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Low Risk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {metrics.lowRisk}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {lowRiskPercentage.toFixed(1)}% of portfolio
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Applications Table */}
      <Card>
        <CardHeader>
          <CardTitle>Application Risk Breakdown</CardTitle>
          <CardDescription>
            Detailed view of applications by risk category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                    Applicant
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                    Purpose
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                    Loan Amount
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                    Credit Score
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                    Annual Income
                  </th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">
                    Risk Level
                  </th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedApplications.map((app) => (
                  <tr key={app.id} className="border-b border-border">
                    <td className="py-3 px-4 font-medium">
                      {app.applicant_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {app.loan_purpose}
                    </td>
                    <td className="text-right py-3 px-4">
                      ${Number(app.loan_amount).toLocaleString()}
                    </td>
                    <td className="text-right py-3 px-4">{app.credit_score}</td>
                    <td className="text-right py-3 px-4">
                      ${Number(app.annual_income ?? 0).toLocaleString()}
                    </td>
                    <td className="text-center py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          app.risk_level === "high"
                            ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            : app.risk_level === "medium"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                            : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        }`}
                      >
                        {app.risk_level.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          app.status === "approved"
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : app.status === "rejected"
                            ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {applications.length > 10 && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={() => setShowAll(!showAll)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                {showAll ? (
                  <>
                    Show Less <ChevronUp size={5} />
                  </>
                ) : (
                  <>
                    Show More ({applications.length - 10} more){" "}
                    <ChevronDown size={16} />
                  </>
                )}
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Portfolio Composition */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Portfolio Composition</CardTitle>
          <CardDescription>High-level portfolio metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-blue-500/20 text-center hover:border-blue-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 4h14v16H5zM9 8h6"
                  />
                </svg>
              </div>
              <h4 className="text-blue-700 dark:text-blue-400 font-semibold mb-1">
                Total Applications
              </h4>
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.totalApplications}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Active loan applications
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-blue-500/20 text-center hover:border-blue-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 1v22M3 12h18M4 6h16M4 18h16"
                  />
                </svg>
              </div>
              <h4 className="text-blue-700 dark:text-blue-400 font-semibold mb-1">
                Total Exposure
              </h4>
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                ${Number(metrics.totalLoanAmount).toLocaleString()}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Overall loan value
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-blue-500/20 text-center hover:border-blue-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 12h16M4 12a8 8 0 0116 0 8 8 0 01-16 0z"
                  />
                </svg>
              </div>
              <h4 className="text-blue-700 dark:text-blue-400 font-semibold mb-1">
                Average Loan Size
              </h4>
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                $
                {Number(metrics.avgLoanAmount).toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Per approved application
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Credit Quality */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Credit Quality</CardTitle>
          <CardDescription>
            Score distribution and payment health
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-green-500/20 text-center hover:border-green-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 20V10M8 14h8m-4-4a8 8 0 110 0z"
                  />
                </svg>
              </div>
              <h4 className="text-green-700 dark:text-green-400 font-semibold mb-1">
                Average Credit Score
              </h4>
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.avgCreditScore.toFixed(0)}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                {metrics.avgCreditScore > 700
                  ? "Excellent quality"
                  : metrics.avgCreditScore > 650
                  ? "Good quality"
                  : "Fair quality"}
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-green-500/20 text-center hover:border-green-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 12l3 3 5-6 4 5 6-8"
                  />
                </svg>
              </div>
              <h4 className="text-green-700 dark:text-green-400 font-semibold mb-1">
                Prime Share
              </h4>
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.primePercentage.toFixed(1)}%
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Applicants with score ≥ 700
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-green-500/20 text-center hover:border-green-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h4 className="text-green-700 dark:text-green-400 font-semibold mb-1">
                Delinquency Rate
              </h4>
              <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.delinquencyRate.toFixed(1)}%
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Loans past due &gt; 30 days
              </p>
            </div>

            {highRiskPercentage > 30 && (
              <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-red-500/20 text-center hover:border-red-500/40 transition-all">
                <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-red-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a1 1 0 00.86 1.5h18.64a1 1 0 00.86-1.5L13.71 3.86a1 1 0 00-1.72 0z"
                    />
                  </svg>
                </div>
                <h4 className="text-red-700 dark:text-red-400 font-semibold mb-1">
                  High Risk Alert
                </h4>
                <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                  {highRiskPercentage.toFixed(1)}%
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  Portfolio classified as high risk
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Operational Insights — ALL ORANGE */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Operational Insights</CardTitle>
          <CardDescription>Model governance and controls</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* 1 */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-orange-500/20 text-center hover:border-orange-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                {/* Brain */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.5 3.5a3 3 0 00-3 3V8a3 3 0 00-3 3c0 1.66 1.34 3 3 3v.5a3 3 0 003 3h.5M14.5 3.5a3 3 0 013 3V8a3 3 0 013 3c0 1.66-1.34 3-3 3v.5a3 3 0 01-3 3H14M9.5 7.5v4M14.5 7.5v4M12 10v6"
                  />
                </svg>
              </div>
              <h4 className="text-orange-700 dark:text-orange-400 font-semibold mb-2">
                Adaptive AI Insights
              </h4>
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p>Weekly model refresh with explainable outputs.</p>
              </div>
            </div>

            {/* 2 */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-orange-500/20 text-center hover:border-orange-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                {/* Sliders */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h16M4 12h10M4 17h7"
                  />
                </svg>
              </div>
              <h4 className="text-orange-700 dark:text-orange-400 font-semibold mb-2">
                Decision Thresholds
              </h4>
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p>
                  Policy cutoff: credit score &ge; 650; below &rarr; manual
                  review.
                </p>
              </div>
            </div>

            {/* 3 */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-orange-500/20 text-center hover:border-orange-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                {/* Grid */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"
                  />
                </svg>
              </div>
              <h4 className="text-orange-700 dark:text-orange-400 font-semibold mb-2">
                Portfolio Composition
              </h4>
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p>
                  {metrics.totalApplications} apps · $
                  {Number(metrics.totalLoanAmount).toLocaleString()} exposure ·
                  $
                  {Number(metrics.avgLoanAmount).toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}{" "}
                  avg loan
                </p>
              </div>
            </div>

            {/* 4 */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-orange-500/20 text-center hover:border-orange-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                {/* Check */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 12l3 3 5-6 4 5 6-8"
                  />
                </svg>
              </div>
              <h4 className="text-orange-700 dark:text-orange-400 font-semibold mb-2">
                Credit Quality
              </h4>
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p>
                  Avg score {metrics.avgCreditScore.toFixed(0)} · Prime{" "}
                  {metrics.primePercentage.toFixed(1)}%
                </p>
              </div>
            </div>

            {/* 5 */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-orange-500/20 text-center hover:border-orange-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                {/* Folder */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 7h18M6 7v12a2 2 0 002 2h8a2 2 0 002-2V7"
                  />
                </svg>
              </div>
              <h4 className="text-orange-700 dark:text-orange-400 font-semibold mb-2">
                Data Integrity
              </h4>
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p>
                  Automated checks for nulls, duplicates, and referential
                  integrity.
                </p>
              </div>
            </div>

            {/* 6 */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-orange-500/20 text-center hover:border-orange-500/40 transition-all">
              <div className="mx-auto mb-3 flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600">
                {/* Trend */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 18h16M6 14l4-4 4 4 4-4"
                  />
                </svg>
              </div>
              <h4 className="text-orange-700 dark:text-orange-400 font-semibold mb-2">
                Stress Testing
              </h4>
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p>Scenario-ready: rate and unemployment shocks.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
