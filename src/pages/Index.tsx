import { Link } from "react-router-dom";

export default function Index() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Welcome</h2>
      <p className="text-muted-foreground">
        Use the sidebar or top navigation to explore the dashboard. Start with
        the{" "}
        <Link to="/executive" className="underline">
          Executive
        </Link>{" "}
        tab to see live KPIs.
      </p>
      <ul className="list-disc pl-6 text-sm text-muted-foreground">
        <li>Dark mode toggle is in the top-right.</li>
        <li>
          KPIs load from <code>/api/applications/stats</code>.
        </li>
      </ul>
    </div>
  );
}
