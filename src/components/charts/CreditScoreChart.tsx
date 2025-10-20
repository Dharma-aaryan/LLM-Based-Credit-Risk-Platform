// components/charts/CreditScoreChart.tsx
import React from "react";
import { Card } from "../ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface CreditScoreChartProps {
  data?: any[];
}

const mockData = [
  { month: "Jan", avgScore: 682, accounts: 1250 },
  { month: "Feb", avgScore: 685, accounts: 1280 },
  { month: "Mar", avgScore: 688, accounts: 1310 },
  { month: "Apr", avgScore: 691, accounts: 1345 },
  { month: "May", avgScore: 695, accounts: 1380 },
  { month: "Jun", avgScore: 698, accounts: 1420 },
];

const CreditScoreChart: React.FC<CreditScoreChartProps> = ({
  data = mockData,
}) => {
  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900">
          Credit Score Trends
        </h3>
        <p className="text-sm text-slate-600">Average credit score over time</p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="month"
            stroke="#64748b"
            style={{ fontSize: "12px" }}
          />
          <YAxis
            stroke="#64748b"
            style={{ fontSize: "12px" }}
            domain={[650, 720]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "12px",
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="avgScore"
            stroke="#3b82f6"
            strokeWidth={3}
            name="Avg Credit Score"
            dot={{ fill: "#3b82f6", r: 5 }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default CreditScoreChart;
