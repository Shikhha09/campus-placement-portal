import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    cgpa: "",
    skills: "",
    resumeText: "",
  });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: {
          ...form,
          cgpa: Number(form.cgpa || 0),
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      setMessage("Registered successfully. Ask admin to approve, then login.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="auth-page">
      <form className="card" onSubmit={submit}>
        <h2>Register</h2>
        {message ? <p className="info">{message}</p> : null}
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="student">Student</option>
          <option value="company">Company</option>
          <option value="admin">Admin</option>
        </select>
        <input placeholder="CGPA (student)" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
        <input
          placeholder="Skills comma-separated"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
        />
        <textarea
          placeholder="Resume text (optional)"
          value={form.resumeText}
          onChange={(e) => setForm({ ...form, resumeText: e.target.value })}
        />
        <button type="submit">Register</button>
        <p>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
