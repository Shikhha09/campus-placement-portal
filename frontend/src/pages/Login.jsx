import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../services/api";

const demoAccounts = {
  admin: { email: "admin@campus.local", password: "Password@123" },
  company: { email: "hr@technova.com", password: "Password@123" },
  student: { email: "aarav@student.edu", password: "Password@123" },
};

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest("/auth/login", { method: "POST", body: form });
      login(data.token, data.user);
      navigate(`/${data.user.role}`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="auth-page">
      <form className="card" onSubmit={submit}>
        <h2>Login</h2>
        {message ? <p className="error">{message}</p> : null}
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button type="submit">Login</button>
        <div className="row">
          <button type="button" onClick={() => setForm(demoAccounts.admin)}>
            Demo Admin
          </button>
          <button type="button" onClick={() => setForm(demoAccounts.company)}>
            Demo Company
          </button>
          <button type="button" onClick={() => setForm(demoAccounts.student)}>
            Demo Student
          </button>
        </div>
        <p>
          New user? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
