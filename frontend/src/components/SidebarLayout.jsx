import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const linksByRole = {
  student: [{ to: "/student", label: "Student Dashboard" }],
  company: [{ to: "/company", label: "Company Dashboard" }],
  admin: [{ to: "/admin", label: "Admin Dashboard" }],
};

function SidebarLayout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h2>Placement Portal</h2>
        <p>{user?.name}</p>
        <p className="muted">{user?.role}</p>
        <nav className="nav">
          {(linksByRole[user?.role] || []).map((item) => (
            <Link key={item.to} to={item.to} className={location.pathname === item.to ? "active" : ""}>
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          Logout
        </button>
      </aside>
      <main className="content">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}

export default SidebarLayout;
