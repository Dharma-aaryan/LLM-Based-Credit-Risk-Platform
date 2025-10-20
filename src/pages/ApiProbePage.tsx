import { useEffect, useState } from "react";
import { api, ApiError } from "../services/api";

export default function ApiProbePage() {
  const [msg, setMsg] = useState("Loading…");

  useEffect(() => {
    (async () => {
      try {
        const stats = await api.getStats();
        setMsg(
          `✅ OK: total=${stats.total}, approvalRate=${stats.approvalRate}`
        );
      } catch (e: any) {
        if (e instanceof ApiError) {
          setMsg(`❌ ERR: ${e.message}\nURL: ${e.url}\n${e.body ?? ""}`);
        } else {
          setMsg(`❌ ERR: ${String(e)}`);
        }
      }
    })();
  }, []);

  return (
    <div style={{ padding: "2rem" }}>
      <h1>API Probe Test</h1>
      <p>
        This page checks if the frontend can connect to the backend (
        <code>/api/applications/stats</code>).
      </p>
      <pre
        style={{
          background: "#f5f5f5",
          padding: "1rem",
          borderRadius: "8px",
          whiteSpace: "pre-wrap",
        }}
      >
        {msg}
      </pre>
    </div>
  );
}
