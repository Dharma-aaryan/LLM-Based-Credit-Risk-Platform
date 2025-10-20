// components/dashboard/PortfolioHealth.tsx
import React from "react";
import { Card } from "../ui/card";
import { CheckCircle, AlertCircle, XCircle, TrendingUp } from "lucide-react";

interface HealthMetric {
  label: string;
  value: number;
  status: "good" | "warning" | "critical";
  description: string;
}

interface PortfolioHealthProps {
  metrics?: HealthMetric[];
}

const defaultMetrics: HealthMetric[] = [
  {
    label: "On-Time Payments",
    value: 94.2,
    status: "good",
    description: "94.2% of accounts paying on time",
  },
  {
    label: "Credit Utilization",
    value: 68.5,
    status: "warning",
    description: "Average utilization at 68.5%",
  },
  {
    label: "Default Rate",
    value: 2.1,
    status: "good",
    description: "Only 2.1% default rate",
  },
  {
    label: "Portfolio Growth",
    value: 12.8,
    status: "good",
    description: "12.8% growth this quarter",
  },
];

const PortfolioHealth: React.FC<PortfolioHealthProps> = ({
  metrics = defaultMetrics,
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "good":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "warning":
        return <AlertCircle className="w-5 h-5 text-amber-600" />;
      case "critical":
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "good":
        return "bg-green-50 border-green-200";
      case "warning":
        return "bg-amber-50 border-amber-200";
      case "critical":
        return "bg-red-50 border-red-200";
      default:
        return "bg-slate-50 border-slate-200";
    }
  };

  const overallHealth = Math.round(
    (metrics.reduce((acc, m) => {
      const weight =
        m.status === "good" ? 1 : m.status === "warning" ? 0.7 : 0.4;
      return acc + weight;
    }, 0) /
      metrics.length) *
      100
  );

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Portfolio Health
          </h3>
          <p className="text-sm text-slate-600">Key performance indicators</p>
        </div>
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <span className="text-2xl font-bold text-slate-900">
            {overallHealth}%
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border ${getStatusColor(
              metric.status
            )} transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  {getStatusIcon(metric.status)}
                  <h4 className="text-sm font-semibold text-slate-900">
                    {metric.label}
                  </h4>
                </div>
                <p className="text-xs text-slate-600">{metric.description}</p>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-slate-900">
                  {metric.value}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default PortfolioHealth;
