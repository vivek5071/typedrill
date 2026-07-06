import { NavLink, Outlet } from "react-router-dom";
import { lessons } from "../content/typescript";

const navItems = [
  { to: "/", label: "Today", end: true },
  { to: `/learn/${lessons[0]?.id ?? ""}`, label: "Learn", end: false },
  { to: "/review", label: "Review", end: false },
  { to: "/drill", label: "Drills", end: false },
  { to: "/progress", label: "Progress", end: false },
];

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="brand" to="/" aria-label="TypeDrill home">
          <span className="brand__mark" aria-hidden="true">
            TD
          </span>
          <span>
            <strong>TypeDrill</strong>
            <small>Practice that sticks</small>
          </span>
        </NavLink>

        <nav className="site-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "is-active" : undefined)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="site-main">
        <Outlet />
      </main>
    </div>
  );
}
