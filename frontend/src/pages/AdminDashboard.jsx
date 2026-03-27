import { useState } from "react";
import SidebarLayout from "../components/SidebarLayout";
import { useAuth } from "../context/useAuth";
import { apiRequest, getApiBase } from "../services/api";
import RoleBadge from "../components/RoleBadge";
import ActionBadge from "../components/ActionBadge";

function AdminDashboard() {
  const { token } = useAuth();
  const [message, setMessage] = useState("");
  const [pendingUsers, setPendingUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [logs, setLogs] = useState([]);

  const loadPending = async () => {
    try {
      const data = await apiRequest("/auth/pending", { token });
      setPendingUsers(data.users);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const approve = async (id) => {
    try {
      await apiRequest(`/auth/approve/${id}`, { method: "PATCH", token });
      loadPending();
    } catch (e) {
      setMessage(e.message);
    }
  };

  const loadAnalytics = async () => {
    try {
      const data = await apiRequest("/admin/analytics", { token });
      setAnalytics(data.analytics);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const loadLogs = async () => {
    try {
      const data = await apiRequest("/admin/activity-logs", { token });
      setLogs(data.logs);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const downloadCsv = async (path, filename) => {
    const res = await fetch(`${getApiBase()}${path}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return setMessage("Failed to download report");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SidebarLayout title="Admin Dashboard">
      {message ? <p className="info">{message}</p> : null}
      <div className="grid two">
        <section className="card">
          <h3>User Approvals</h3>
          <button onClick={loadPending}>Load Pending</button>
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingUsers.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.role}</td>
                    <td>{u.email}</td>
                    <td>
                      <button onClick={() => approve(u._id)}>Approve</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h3>Analytics & Exports</h3>
          <button onClick={loadAnalytics}>Load Analytics</button>
          <div className="row">
            <button onClick={() => downloadCsv("/admin/export/applications.csv", "applications-report.csv")}>Applications CSV</button>
            <button onClick={() => downloadCsv("/admin/export/activity-logs.csv", "activity-logs-report.csv")}>Logs CSV</button>
          </div>
          {analytics ? (
            <div className="stats-grid" style={{ marginTop: 10 }}>
              <div>
                <p style={{ margin: 0, opacity: 0.8 }}>Students</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{analytics.students}</p>
              </div>
              <div>
                <p style={{ margin: 0, opacity: 0.8 }}>Companies</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{analytics.companies}</p>
              </div>
              <div>
                <p style={{ margin: 0, opacity: 0.8 }}>Open Jobs</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{analytics.openJobs}</p>
              </div>
              <div>
                <p style={{ margin: 0, opacity: 0.8 }}>Applications</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{analytics.totalApplications}</p>
              </div>
              <div>
                <p style={{ margin: 0, opacity: 0.8 }}>Selected</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{analytics.selected}</p>
              </div>
              <div>
                <p style={{ margin: 0, opacity: 0.8 }}>Placement Rate</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{analytics.placementRate}%</p>
              </div>
            </div>
          ) : null}
        </section>
      </div>
      <section className="card">
        <h3>Activity Logs</h3>
        <button onClick={loadLogs}>Load Activity Logs</button>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>Action</th><th>Actor</th><th>Details</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l._id}>
                  <td>{new Date(l.createdAt).toLocaleString()}</td>
                  <td>
                    <ActionBadge action={l.action} />
                  </td>
                  <td>
                    <div style={{ fontWeight: 800 }}>{l.actorId?.name || "Unknown"}</div>
                    <div style={{ marginTop: 4 }}>
                      <RoleBadge role={l.actorId?.role} />
                    </div>
                  </td>
                  <td>{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </SidebarLayout>
  );
}

export default AdminDashboard;
