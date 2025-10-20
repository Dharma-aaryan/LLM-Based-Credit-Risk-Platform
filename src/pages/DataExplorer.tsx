import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { api, Application } from "../services/api";
import { Download, ChevronDown, ChevronUp, ArrowUpDown } from "lucide-react";

type SortField =
  | "id"
  | "applicant_name"
  | "loan_amount"
  | "credit_score"
  | "status"
  | "risk_level";
type SortOrder = "asc" | "desc";

export default function DataExplorer() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApps, setFilteredApps] = useState<Application[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [showSortMenu, setShowSortMenu] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await api.getApplications();
        setApplications(data);
        setFilteredApps(data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = applications.filter(
      (app) =>
        app.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.id.toString().includes(searchTerm)
    );

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      // let aVal: any = a[sortField];
      // let bVal: any = b[sortField];
      let aVal: string | number = a[sortField] as string | number;
      let bVal: string | number = b[sortField] as string | number;

      // Handle numeric fields
      if (
        sortField === "id" ||
        sortField === "loan_amount" ||
        sortField === "credit_score"
      ) {
        aVal = Number(aVal);
        bVal = Number(bVal);
      } else {
        // Handle string fields
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }

      if (sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    setFilteredApps(filtered);
  }, [searchTerm, applications, sortField, sortOrder]);

  const exportToCSV = () => {
    const headers = [
      "ID",
      "Name",
      "Email",
      "Status",
      "Risk",
      "Loan Amount",
      "Credit Score",
      "Annual Income",
    ];
    const csvContent = [
      headers.join(","),
      ...filteredApps.map((app) =>
        [
          app.id,
          `"${app.applicant_name}"`,
          app.email,
          app.status,
          app.risk_level,
          app.loan_amount,
          app.credit_score,
          app.annual_income,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `credit_risk_data_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setShowSortMenu(false);
  };

  if (loading) {
    return <div className="p-8 bg-background">Loading...</div>;
  }

  const displayedApps = showAll ? filteredApps : filteredApps.slice(0, 10);

  return (
    <div className="p-6 sm:p-8 bg-background min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Data Explorer</h1>
        <p className="text-muted-foreground">
          Search and explore application data
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Applications Database</CardTitle>
          <div className="flex gap-2">
            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowSortMenu(!showSortMenu)}
                className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm font-medium"
              >
                <ArrowUpDown size={16} />
                Sort by:{" "}
                {sortField.charAt(0).toUpperCase() +
                  sortField.slice(1).replace("_", " ")}
              </button>

              {showSortMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-10">
                  <div className="py-1">
                    <button
                      onClick={() => handleSort("id")}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-accent ${
                        sortField === "id" ? "bg-accent" : ""
                      }`}
                    >
                      ID{" "}
                      {sortField === "id" && (sortOrder === "asc" ? "↑" : "↓")}
                    </button>
                    <button
                      onClick={() => handleSort("applicant_name")}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-accent ${
                        sortField === "applicant_name" ? "bg-accent" : ""
                      }`}
                    >
                      Name{" "}
                      {sortField === "applicant_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </button>
                    <button
                      onClick={() => handleSort("loan_amount")}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-accent ${
                        sortField === "loan_amount" ? "bg-accent" : ""
                      }`}
                    >
                      Loan Amount{" "}
                      {sortField === "loan_amount" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </button>
                    <button
                      onClick={() => handleSort("credit_score")}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-accent ${
                        sortField === "credit_score" ? "bg-accent" : ""
                      }`}
                    >
                      Credit Score{" "}
                      {sortField === "credit_score" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </button>
                    <button
                      onClick={() => handleSort("status")}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-accent ${
                        sortField === "status" ? "bg-accent" : ""
                      }`}
                    >
                      Status{" "}
                      {sortField === "status" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </button>
                    <button
                      onClick={() => handleSort("risk_level")}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-accent ${
                        sortField === "risk_level" ? "bg-accent" : ""
                      }`}
                    >
                      Risk Level{" "}
                      {sortField === "risk_level" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search name, email, id, status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-background text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">
                    ID
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">
                    Risk
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-sm text-muted-foreground">
                    Loan
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-sm text-muted-foreground">
                    Score
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-sm text-muted-foreground">
                    Income
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedApps.map((app) => (
                  <tr key={app.id} className="border-b border-border">
                    <td className="py-3 px-4 text-sm">{app.id}</td>
                    <td className="py-3 px-4 font-medium text-sm">
                      {app.applicant_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {app.email}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          app.status === "approved"
                            ? "bg-green-500/10 text-green-600 dark:text-green-400"
                            : app.status === "rejected"
                            ? "bg-red-500/10 text-red-600 dark:text-red-400"
                            : "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                          app.risk_level === "low"
                            ? "bg-green-500/10 text-green-600 dark:text-green-400"
                            : app.risk_level === "medium"
                            ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                            : "bg-red-500/10 text-red-600 dark:text-red-400"
                        }`}
                      >
                        {app.risk_level}
                      </span>
                    </td>
                    <td className="text-right py-3 px-4 text-sm">
                      ${app.loan_amount.toLocaleString()}
                    </td>
                    <td className="text-right py-3 px-4 text-sm">
                      {app.credit_score}
                    </td>
                    <td className="text-right py-3 px-4 text-sm">
                      ${app.annual_income?.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Show More/Less Button */}
          {filteredApps.length > 10 && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={() => setShowAll(!showAll)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                {showAll ? (
                  <>
                    Show Less <ChevronUp size={16} />
                  </>
                ) : (
                  <>
                    Show More ({filteredApps.length - 10} more){" "}
                    <ChevronDown size={16} />
                  </>
                )}
              </button>
            </div>
          )}

          {filteredApps.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No applications found matching your search.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
