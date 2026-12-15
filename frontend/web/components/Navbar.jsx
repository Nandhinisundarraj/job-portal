import Link from "next/link";
import "./Navbar.css";

const DASHBOARD_URL =
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:5173";

function Navbar() {
  return (
    <header className="public-navbar">
      <div className="navbar-container">
        <Link href="/" className="navbar-logo">
          <span className="logo-icon">C</span>
          CareerHub
        </Link>

        <nav className="navbar-links">
          <Link href="/">Home</Link>
          <Link href="/jobs">Find Jobs</Link>
        </nav>

        <div className="navbar-actions">
          <Link href={`${DASHBOARD_URL}/login`} className="login-btn">
            Login
          </Link>

          <Link href={`${DASHBOARD_URL}/register`} className="signup-btn">
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;