import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Store } from "lucide-react";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function AdminVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchVendors = () => {
    setLoading(true);
    const q = filter === "all" ? "" : `?approved=${filter === "approved"}`;
    api.get(`/admin/vendors${q}`).then(res => setVendors(res.data.vendors || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchVendors(); }, [filter]);

  const approve = async (id) => {
    try {
      await api.put(`/admin/vendors/${id}/approve`);
      toast.success("Vendor approved!");
      setVendors(prev => prev.map(v => v._id === id ? { ...v, isApproved: true } : v));
    } catch { toast.error("Failed"); }
  };

  const reject = async (id) => {
    if (!confirm("Reject this vendor?")) return;
    try {
      await api.put(`/admin/vendors/${id}/reject`);
      toast.success("Vendor rejected");
      setVendors(prev => prev.filter(v => v._id !== id));
    } catch { toast.error("Failed"); }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "24px" }}>Vendor Management</h1>

      <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
        {[
          { val: "all", label: "All Vendors" },
          { val: "pending", label: "Pending Approval" },
          { val: "approved", label: "Approved" },
        ].map(f => (
          <button key={f.val} className={`btn btn-sm ${filter === f.val ? "btn-primary" : "btn-outline"}`} onClick={() => setFilter(f.val)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Store</th><th>Owner</th><th>Categories</th><th>Products</th><th>Rating</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: "40px" }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : vendors.map(v => (
              <tr key={v._id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: v.logo ? `url(${v.logo}) center/cover` : "linear-gradient(135deg, var(--primary), var(--secondary))", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "white", fontSize: "16px", flexShrink: 0 }}>
                      {!v.logo && v.storeName?.[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "14px" }}>{v.storeName}</div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{new Date(v.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ fontSize: "13px" }}>{v.userId?.name}</div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{v.userId?.email}</div>
                </td>
                <td style={{ fontSize: "12px", color: "var(--text-muted)" }}>{v.categories?.join(", ") || "—"}</td>
                <td>{v.totalProducts || 0}</td>
                <td>{v.rating?.toFixed(1) || "—"}</td>
                <td>
                  <span className={`badge ${v.isApproved ? "badge-success" : "badge-warning"}`}>
                    {v.isApproved ? "Approved" : "Pending"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {!v.isApproved && (
                      <button className="btn btn-sm btn-outline" style={{ color: "var(--success)", borderColor: "var(--success)" }} onClick={() => approve(v._id)}>
                        <CheckCircle size={13} /> Approve
                      </button>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => reject(v._id)}>
                      <XCircle size={13} /> Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && vendors.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
            <Store size={32} style={{ margin: "0 auto 12px", opacity: 0.3 }} />
            <p>No vendors found</p>
          </div>
        )}
      </div>
    </div>
  );
}
