import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { api, Stats, Application } from "../../services/api";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

export function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsData, appsData] = await Promise.all([
          api.getStats(),
          api.getApplications(),
        ]);
        setStats(statsData);
        setApplications(appsData.slice(0, 5));
        setLoading(false);
      } catch (err) {
        setError("Failed to load data. Make sure the server is running.");
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  // Prepare data for pie chart
  const riskData = [
    {
      name: "Low Risk",
      value: applications.filter((app) => app.risk_level === "low").length,
      color: "#22c55e",
    },
    {
      name: "Medium Risk",
      value: applications.filter((app) => app.risk_level === "medium").length,
      color: "#eab308",
    },
    {
      name: "High Risk",
      value: applications.filter((app) => app.risk_level === "high").length,
      color: "#ef4444",
    },
  ].filter((item) => item.value > 0); // Only show categories with data

  return (
    <div className="p-6 sm:p-8 bg-background min-h-screen">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          Credit Risk Platform
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Executive dashboard with key metrics
        </p>
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-6 sm:mb-8">
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">
              Total Applications
            </CardDescription>
            <CardTitle className="text-sm sm:text-base text-muted-foreground">
              Active loan applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl sm:text-4xl font-bold">
              {stats?.total || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">All time</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">
              Approved
            </CardDescription>
            <CardTitle className="text-sm sm:text-base text-muted-foreground">
              Successfully approved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl sm:text-4xl font-bold text-green-600 dark:text-green-400">
              {stats?.approved || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats?.approvalRate}% approval rate
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">
              Pending Review
            </CardDescription>
            <CardTitle className="text-sm sm:text-base text-muted-foreground">
              Awaiting decision
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl sm:text-4xl font-bold text-yellow-600 dark:text-yellow-400">
              {stats?.pending || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Requires attention
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">
              Rejected
            </CardDescription>
            <CardTitle className="text-sm sm:text-base text-muted-foreground">
              Declined applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl sm:text-4xl font-bold text-red-600 dark:text-red-400">
              {stats?.rejected || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats?.rejectionRate}% rejection rate
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Recent Applications</CardTitle>
            <CardDescription>
              Latest loan applications submitted
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-border pb-3 last:border-0"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm sm:text-base">
                      {app.applicant_name}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      ${app.loan_amount.toLocaleString()} - {app.loan_purpose}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium self-start sm:self-center ${
                      app.status === "approved"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : app.status === "rejected"
                        ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Applications by risk category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {riskData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {riskData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Legend
                      wrapperStyle={{
                        color: "hsl(var(--foreground))",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
