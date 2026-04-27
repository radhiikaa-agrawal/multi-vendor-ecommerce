import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(form);
    if (res.success) { toast.success("Welcome back!"); navigate("/"); }
    else toast.error(res.message);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span style={{ fontSize: "28px" }}>🛒</span>
          <h2 style={{ fontSize: "22px", fontWeight: 800 }} className="gradient-text">VendorHub</h2>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to your account to continue</p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="input-group">
            <label>Email Address</label>
            <div className="search-bar" style={{ padding: "0" }}>
              <span style={{ padding: "10px 14px", color: "var(--text-muted)", flexShrink: 0 }}><Mail size={16} /></span>
              <input
                type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                style={{ background: "none", border: "none", outline: "none", flex: 1, color: "var(--text)", fontSize: "14px", padding: "10px 14px 10px 0" }}
                required
              />
            </div>
          </div>
          <div className="input-group">
            <label>Password</label>
            <div className="search-bar" style={{ padding: "0" }}>
              <span style={{ padding: "10px 14px", color: "var(--text-muted)", flexShrink: 0 }}><Lock size={16} /></span>
              <input
                type={showPass ? "text" : "password"} placeholder="••••••••"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                style={{ background: "none", border: "none", outline: "none", flex: 1, color: "var(--text)", fontSize: "14px", padding: "10px 0" }}
                required
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{ padding: "10px 14px", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={isLoading} style={{ marginTop: "8px" }}>
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Demo accounts */}
        <div style={{ marginTop: "20px", padding: "14px", background: "var(--bg-input)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "8px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>Demo Accounts</p>
          {[
            { role: "Admin", email: "admin@demo.com", pass: "admin123" },
            { role: "Vendor", email: "vendor@demo.com", pass: "vendor123" },
            { role: "Customer", email: "customer@demo.com", pass: "customer123" },
          ].map(d => (
            <button key={d.role} onClick={() => setForm({ email: d.email, password: d.pass })}
              style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", color: "var(--primary-light)", fontSize: "12px", cursor: "pointer", padding: "3px 0" }}>
              {d.role}: {d.email} / {d.pass}
            </button>
          ))}
        </div>

        <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--text-muted)" }}>
          Don't have an account? <Link to="/signup" style={{ color: "var(--primary)", fontWeight: 600 }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
