import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Store } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import toast from "react-hot-toast";

export default function SignupPage() {
  const { signup, isLoading } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    const res = await signup(form);
    if (res.success) { toast.success("Account created!"); navigate("/"); }
    else toast.error(res.message);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span style={{ fontSize: "28px" }}>🛒</span>
          <h2 style={{ fontSize: "22px", fontWeight: 800 }} className="gradient-text">VendorHub</h2>
        </div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join thousands of buyers and sellers</p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="input-group">
            <label>Full Name</label>
            <input className="input" type="text" placeholder="John Doe" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>Email Address</label>
            <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input className="input" type="password" placeholder="Min 6 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>I want to</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {[
                { value: "customer", label: "🛍️ Buy Products" },
                { value: "vendor", label: "🏪 Sell Products" },
              ].map(opt => (
                <div
                  key={opt.value}
                  onClick={() => setForm({...form, role: opt.value})}
                  style={{
                    padding: "12px", borderRadius: "var(--radius-sm)", cursor: "pointer", textAlign: "center",
                    border: `1.5px solid ${form.role === opt.value ? "var(--primary)" : "var(--border)"}`,
                    background: form.role === opt.value ? "rgba(99,102,241,0.08)" : "transparent",
                    fontSize: "13px", fontWeight: 500, transition: "all 0.2s",
                  }}
                >
                  {opt.label}
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={isLoading} style={{ marginTop: "8px" }}>
            {isLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--text-muted)" }}>
          Already have an account? <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
