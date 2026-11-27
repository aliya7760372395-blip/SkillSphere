import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const { data } = await api.post("/auth/register", form);
      saveSession(data); navigate("/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Unable to register."); }
    finally { setBusy(false); }
  };

  return <div className="auth-page"><div className="auth-glow"/><div className="auth-card">
    <div className="brand auth-brand"><span className="brand-mark"><GraduationCap/></span><span>Skill<span className="purple">Sphere</span></span></div>
    <p className="eyebrow">START LEARNING TODAY</p><h1>Create your account.</h1><p className="muted">Join a community built around growth.</p>
    <form onSubmit={submit}>
      <label>Full name</label><input required maxLength="80" placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <label>Email address</label><input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <label>Password</label><input type="password" required minLength="8" placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      {error && <div className="error">{error}</div>}
      <button className="primary-button full" disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
    </form>
    <p className="auth-foot">Already registered? <Link to="/login">Sign in</Link></p>
  </div></div>;
}
