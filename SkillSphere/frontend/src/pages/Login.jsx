import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const { data } = await api.post("/auth/login", form);
      saveSession(data);
      navigate(data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Unable to log in."); }
    finally { setBusy(false); }
  };

  return <div className="auth-page"><div className="auth-glow"/><div className="auth-card">
    <div className="brand auth-brand"><span className="brand-mark"><GraduationCap/></span><span>Skill<span className="purple">Sphere</span></span></div>
    <p className="eyebrow">WELCOME BACK</p><h1>Sign in to learn.</h1><p className="muted">Continue your learning journey.</p>
    <form onSubmit={submit}>
      <label>Email address</label><input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <label>Password</label><input type="password" required minLength="8" placeholder="Enter your password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <p className="forgot-password">
  <Link to="/forgot-password">Forgot Password?</Link>
</p>
      {error && <div className="error">{error}</div>}
      <button className="primary-button full" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
    </form>
    <p className="auth-foot">New to SkillSphere? <Link to="/register">Create an account</Link></p>
  </div></div>;
}
