// components/charts/AccountTypeBar.tsx
import React from "react";
import { Card } from "../ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface AccountTypeBarProps {
  data?: any[];
}

const mockData = [
  { type: "Credit Card", count: 3200, balance: 8500000 },
  { type: "Personal Loan", count: 1850, balance: 12300000 },
  { type: "Auto Loan", count: 2100, balance: 15700000 },
  { type: "Mortgage", count: 980, balance: 45200000 },
  { type: "Business Loan", count: 450, balance: 8900000 },
];

const AccountTypeBar: React.FC<AccountTypeBarProps> = ({ data = mockData }) => {
  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900">
          Account Type Distribution
        </h3>
        <p className="text-sm text-slate-600">Number of accounts by type</p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="type"
            stroke="#64748b"
            style={{ fontSize: "11px" }}
            angle={-15}
            textAnchor="end"
            height={70}
          />
          <YAxis stroke="#64748b" style={{ fontSize: "12px" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "12px",
            }}
            formatter={(value: number) => value.toLocaleString()}
          />
          <Legend />
          <Bar
            dataKey="count"
            fill="#3b82f6"
            name="Account Count"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default AccountTypeBar;
