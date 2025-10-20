import { Link, useLocation } from "react-router-dom";
const nav = [
  { to: "/", label: "Home" },
  { to: "/executive", label: "Executive" },
  { to: "/risk-analysis", label: "Risk Analysis" }, // <-- match route
  { to: "/chat", label: "Chat" },
  { to: "/explorer", label: "Data Explorer" },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  return (
    <aside className="w-56 border-r min-h-[calc(100vh-3.25rem)] p-4">
      <ul className="space-y-2">
        {nav.map((i) => (
          <li key={i.to}>
            <Link
              to={i.to}
              className={`block rounded-lg px-3 py-2 hover:bg-muted ${
                pathname === i.to ? "bg-muted font-medium" : ""
              }`}
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
