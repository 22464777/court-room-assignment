"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import "./globals.css";

// single key for theme + last menu
const THEME_KEY = "ltu:theme";
const LAST_NAV_KEY = "ltu:lastNav";

export default function RootLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState("light"); // 'light' | 'dark'

  // load theme + last nav once
  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "dark") setTheme("dark");

    const savedNav = localStorage.getItem(LAST_NAV_KEY);
    if (savedNav && savedNav !== pathname) {
      // navigate to the last page the user visited
      router.push(savedNav);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // apply theme to <body>
  useEffect(() => {
    document.body.dataset.theme = theme; // [data-theme="dark"|"light"]
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => (t === "dark" ? "light" : "dark"));

  // store last clicked nav
  const remember = (href) => {
    localStorage.setItem(LAST_NAV_KEY, href);
    setMenuOpen(false);
  };

  const NavLink = ({ href, children }) => (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      onClick={() => remember(href)}
    >
      {children}
    </Link>
  );

  return (
    <html lang="en">
      <body className="app-shell">
        {/* HEADER */}
        <header className="header">
          <div className="brand">
            <strong>Assignment 2</strong>
          </div>
          <div className="spacer" />
          <div className="student">Student No: S22464777</div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="themeBtn"
            aria-label="Toggle dark mode"
            title="Toggle dark mode"
          >
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>

          {/* Hamburger */}
          <button
            type="button"
            className={`hamburger ${menuOpen ? "open" : ""}`}
            aria-label="Menu"
            aria-expanded={menuOpen ? "true" : "false"}
            onClick={() => setMenuOpen(o => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </header>

        {/* NAV */}
        <nav className={`nav ${menuOpen ? "show" : ""}`} aria-label="Main">
          <NavLink href="/">Tabs</NavLink>
          <NavLink href="/pre-lab-questions">Pre-lab Questions</NavLink>
          <NavLink href="/escape-room">Escape Room</NavLink>
          <NavLink href="/coding-races">Coding Races</NavLink>
          <Link href="/court-room">Court Room</Link> 
          <NavLink href="/about">About</NavLink>
        </nav>

        {/* MAIN */}
        <main className="main">{children}</main>

        {/* FOOTER */}
        <footer className="footer">
          © 2025 Jozsef Balint, Student No: S22464777, Date: 20/08/2025
        </footer>
      </body>
    </html>
  );
}
