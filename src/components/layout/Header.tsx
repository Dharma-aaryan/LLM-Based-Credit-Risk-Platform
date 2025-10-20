import { Link, useLocation } from "react-router-dom";
import ThemeToggle from "../ui/themeToggle";

const links = [
  { to: "/executive", label: "Executive" },
  { to: "/risk-analysis", label: "Risk Analysis" }, // <-- match route
  { to: "/chat", label: "Chat" },
  { to: "/explorer", label: "Data Explorer" },
];

export default function Header() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center">
        <h1 className="text-lg font-semibold">Credit Risk Platform</h1>
        <nav className="ml-auto flex items-center gap-3">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-3 py-1.5 rounded-lg hover:bg-muted ${
                pathname === l.to ? "bg-primary text-primary-foreground" : ""
              }`}
            >
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
