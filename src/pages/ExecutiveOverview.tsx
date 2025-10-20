import { useEffect, useState } from "react";
import { api, ApiError } from "../services/api";
import KPICard from "../components/dashboard/KPICard";

type Stats = {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  approvalRate: number | string;
  rejectionRate: number | string;
};

export default function ExecutiveOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const s = await api.getStats();
        setStats(s);
      } catch (e: any) {
        setErr(e instanceof ApiError ? `Load failed @ ${e.url}` : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pct = (v: number | string | undefined) =>
    typeof v === "number"
      ? `${v.toFixed(1)}%`
      : typeof v === "string" && v.trim() !== ""
      ? `${v}%`
      : "-";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Executive Overview</h2>
        <p className="text-gray-600 dark:text-gray-300">
          Key portfolio metrics from MySQL-backed API.
        </p>
      </div>

      {err && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700 dark:bg-red-950 dark:border-red-900">
          {err}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <KPICard
          label="Total Applications"
          value={loading ? "…" : stats?.total ?? "-"}
        />
        <KPICard
          label="Approved"
          value={loading ? "…" : stats?.approved ?? "-"}
        />
        <KPICard
          label="Pending"
          value={loading ? "…" : stats?.pending ?? "-"}
        />
        <KPICard
          label="Rejected"
          value={loading ? "…" : stats?.rejected ?? "-"}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <KPICard
          label="Approval Rate"
          value={loading ? "…" : pct(stats?.approvalRate)}
        />
        <KPICard
          label="Rejection Rate"
          value={loading ? "…" : pct(stats?.rejectionRate)}
        />
      </div>
    </div>
  );
}
