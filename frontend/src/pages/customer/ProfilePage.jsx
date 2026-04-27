import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { User, Lock, MapPin, Save } from "lucide-react";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, fetchProfile } = useAuthStore();
  const [tab, setTab] = useState("profile");
  const [form, setForm] = useState({
    name: user?.name || "", phone: user?.phone || "",
    street: user?.address?.street || "", city: user?.address?.city || "",
    state: user?.address?.state || "", zipCode: user?.address?.zipCode || "", country: user?.address?.country || "",
  });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await api.put("/auth/profile", {
        name: form.name, phone: form.phone,
        address: { street: form.street, city: form.city, state: form.state, zipCode: form.zipCode, country: form.country },
      });
      await fetchProfile();
      toast.success("Profile updated!");
    } catch (err) { toast.error(err.response?.data?.message || "Error"); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async () => {
    if (passwords.newPassword !== passwords.confirm) { toast.error("Passwords do not match"); return; }
    setSaving(true);
    try {
      await api.put("/auth/change-password", { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success("Password changed!");
      setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) { toast.error(err.response?.data?.message || "Error"); }
    finally { setSaving(false); }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: <User size={15} /> },
    { id: "address", label: "Address", icon: <MapPin size={15} /> },
    { id: "password", label: "Password", icon: <Lock size={15} /> },
  ];

  return (
    <div className="container" style={{ padding: "36px 20px", maxWidth: "800px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px" }}>My Profile</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: "32px" }}>Manage your account information</p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "28px" }}>
        {tabs.map(t => (
          <button key={t.id} className={`btn btn-sm ${tab === t.id ? "btn-primary" : "btn-outline"}`} onClick={() => setTab(t.id)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "28px" }}>
            <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "linear-gradient(135deg, var(--primary), var(--secondary))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", fontWeight: 700 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 700 }}>{user?.name}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "14px" }}>{user?.email}</div>
              <span className="badge badge-primary" style={{ marginTop: "4px" }}>{user?.role}</span>
            </div>
          </div>
          <div className="grid-2" style={{ gap: "16px" }}>
            <div className="input-group"><label>Full Name</label><input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="input-group"><label>Phone</label><input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: "20px" }} onClick={handleProfileSave} disabled={saving}>
            <Save size={15} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}

      {tab === "address" && (
        <div className="card">
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "20px" }}>Shipping Address</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[
              { key: "street", label: "Street Address" }, { key: "city", label: "City" },
              { key: "state", label: "State" }, { key: "zipCode", label: "ZIP Code" }, { key: "country", label: "Country" },
            ].map(f => (
              <div key={f.key} className="input-group">
                <label>{f.label}</label>
                <input className="input" value={form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})} />
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ marginTop: "20px" }} onClick={handleProfileSave} disabled={saving}>
            <Save size={15} /> {saving ? "Saving..." : "Save Address"}
          </button>
        </div>
      )}

      {tab === "password" && (
        <div className="card">
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "20px" }}>Change Password</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[
              { key: "currentPassword", label: "Current Password" },
              { key: "newPassword", label: "New Password" },
              { key: "confirm", label: "Confirm New Password" },
            ].map(f => (
              <div key={f.key} className="input-group">
                <label>{f.label}</label>
                <input className="input" type="password" value={passwords[f.key]} onChange={e => setPasswords({...passwords, [f.key]: e.target.value})} />
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ marginTop: "20px" }} onClick={handlePasswordChange} disabled={saving}>
            <Lock size={15} /> {saving ? "Changing..." : "Change Password"}
          </button>
        </div>
      )}
    </div>
  );
}
