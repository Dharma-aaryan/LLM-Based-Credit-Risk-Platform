// components/dashboard/RiskGauge.tsx
import React from "react";
import { Card } from "../ui/card";

interface RiskGaugeProps {
  score: number;
  title?: string;
  subtitle?: string;
}

const RiskGauge: React.FC<RiskGaugeProps> = ({
  score,
  title = "Risk Score",
  subtitle = "Portfolio Risk Assessment",
}) => {
  const getColorClass = (value: number) => {
    if (value >= 80) return "text-green-600";
    if (value >= 60) return "text-blue-600";
    if (value >= 40) return "text-amber-600";
    return "text-red-600";
  };

  const getStrokeColor = (value: number) => {
    if (value >= 80) return "#10b981";
    if (value >= 60) return "#3b82f6";
    if (value >= 40) return "#f59e0b";
    return "#ef4444";
  };

  const getRiskLevel = (value: number) => {
    if (value >= 80) return "Low Risk";
    if (value >= 60) return "Moderate Risk";
    if (value >= 40) return "Elevated Risk";
    return "High Risk";
  };

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-600 mb-6">{subtitle}</p>

      <div className="flex flex-col items-center">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke="#e2e8f0"
              strokeWidth="16"
              fill="none"
            />
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke={getStrokeColor(score)}
              strokeWidth="16"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000 ease-out"
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-5xl font-bold ${getColorClass(score)}`}>
              {score}
            </span>
            <span className="text-sm text-slate-600 mt-1">/ 100</span>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className={`text-lg font-semibold ${getColorClass(score)}`}>
            {getRiskLevel(score)}
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Based on portfolio metrics
          </p>
        </div>
      </div>
    </Card>
  );
};

export default RiskGauge;
