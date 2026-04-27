import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, Upload } from "lucide-react";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function VendorRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ storeName: "", storeDescription: "", phone: "", categories: [] });
  const [loading, setLoading] = useState(false);
  const CATS = ["Electronics","Fashion","Home & Living","Books","Sports","Beauty","Toys","Food"];

  const toggleCat = (cat) => {
    setForm(f => ({ ...f, categories: f.categories.includes(cat) ? f.categories.filter(c => c !== cat) : [...f.categories, cat] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.storeName) { toast.error("Store name is required"); return; }
    setLoading(true);
    try {
      await api.post("/vendors/register", form);
      toast.success("Vendor application submitted! Awaiting admin approval.");
      navigate("/vendor/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error submitting application");
    } finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ padding: "40px 20px", maxWidth: "700px" }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <div style={{ width: "70px", height: "70px", borderRadius: "20px", background: "linear-gradient(135deg, var(--primary), var(--secondary))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Store size={32} style={{ color: "white" }} />
        </div>
        <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px" }}>Become a Vendor</h1>
        <p style={{ color: "var(--text-muted)" }}>Set up your store and start selling to thousands of customers</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="input-group">
            <label>Store Name *</label>
            <input className="input" placeholder="My Awesome Store" value={form.storeName} onChange={e => setForm({...form, storeName: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>Store Description</label>
            <textarea className="input" rows={3} placeholder="Tell customers about your store..." value={form.storeDescription} onChange={e => setForm({...form, storeDescription: e.target.value})} style={{ resize: "vertical" }} />
          </div>
          <div className="input-group">
            <label>Contact Phone</label>
            <input className="input" type="tel" placeholder="+91 9876543210" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          </div>
          <div>
            <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-muted)", display: "block", marginBottom: "10px" }}>Product Categories</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {CATS.map(cat => (
                <button
                  key={cat} type="button"
                  className={`btn btn-sm ${form.categories.includes(cat) ? "btn-primary" : "btn-outline"}`}
                  onClick={() => toggleCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.2)" }}>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.7 }}>
              📋 <strong>Note:</strong> Your vendor application will be reviewed by our admin team. Once approved, you'll be able to add products and start selling. This typically takes 1-2 business days.
            </p>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? "Submitting..." : <><Store size={18} /> Submit Application</>}
          </button>
        </form>
      </div>
    </div>
  );
}
