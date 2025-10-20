// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { Dashboard } from "./components/dashboard/dashboard";
import RiskAnalysis from "./pages/RiskAnalysis";
import ChatPage from "./pages/ChatPage";
import DataExplorer from "./pages/DataExplorer";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="/risk-analysis" element={<RiskAnalysis />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/explorer" element={<DataExplorer />} />

          {/* Redirect old executive route to home */}
          <Route path="/executive" element={<Navigate to="/" replace />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
