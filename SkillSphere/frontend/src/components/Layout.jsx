
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  GraduationCap
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === "admin";

  const leave = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <span className="brand-mark">
            <GraduationCap size={22} />
          </span>

          <span>
            Skill<span className="purple">Sphere</span>
          </span>
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav>
          <NavLink to="/dashboard">
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink to="/courses">
            <BookOpen size={18} />
            Courses
          </NavLink>

          <NavLink to="/enrollments">
            <GraduationCap size={18} />
            My Enrollments
          </NavLink>

          <NavLink to="/certificates">
            <GraduationCap size={20} />
            Certificates
          </NavLink>

          {isAdmin && (
            <NavLink to="/admin">
              <ShieldCheck size={18} />
              Admin Panel
            </NavLink>
          )}
        </nav>

        {/* User Details */}
        <div className="sidebar-bottom">

          <div className="avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="user-mini">
            <strong>{user?.name}</strong>
            <small>{user?.role}</small>
          </div>

          <button
            className="icon-button"
            onClick={leave}
            title="Log out"
          >
            <LogOut size={18} />
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="main-area">

        <header className="topbar">
          <span className="muted">
            Learning workspace
          </span>

          <span className="top-user">
            {user?.name}
          </span>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
