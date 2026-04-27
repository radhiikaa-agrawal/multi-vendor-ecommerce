import { useState, useEffect } from "react";
import { Search, UserCheck, UserX } from "lucide-react";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchUsers = () => {
    setLoading(true);
    const q = search ? `?search=${search}` : "";
    api.get(`/admin/users${q}`).then(res => setUsers(res.data.users || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleStatus = async (id) => {
    try {
      const res = await api.put(`/admin/users/${id}/toggle-status`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: res.data.user.isActive } : u));
      toast.success(res.data.message);
    } catch (err) { toast.error(err.response?.data?.message || "Error"); }
  };

  const ROLE_COLORS = { admin: "badge-danger", vendor: "badge-primary", customer: "badge-gray" };

  return (
    <div style={{ padding: "30px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "24px" }}>User Management</h1>
      <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
        <div className="search-bar" style={{ flex: 1 }}>
          <Search size={15} style={{ color: "var(--text-muted)" }} />
          <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && fetchUsers()} />
        </div>
        <button className="btn btn-outline" onClick={fetchUsers}>Search</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>User</th><th>Role</th><th>Joined</th><th>Last Login</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: "40px" }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : users.map(u => (
              <tr key={u._id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, var(--primary), var(--secondary))", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "14px", flexShrink: 0 }}>
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "14px" }}>{u.name}</div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td><span className={`badge ${ROLE_COLORS[u.role]}`}>{u.role}</span></td>
                <td style={{ fontSize: "13px", color: "var(--text-muted)" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td style={{ fontSize: "13px", color: "var(--text-muted)" }}>{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : "Never"}</td>
                <td>
                  <span className={`badge ${u.isActive ? "badge-success" : "badge-danger"}`}>{u.isActive ? "Active" : "Banned"}</span>
                </td>
                <td>
                  {u.role !== "admin" && (
                    <button
                      className={`btn btn-sm ${u.isActive ? "btn-danger" : "btn-outline"}`}
                      onClick={() => toggleStatus(u._id)}
                    >
                      {u.isActive ? <><UserX size={13} /> Ban</> : <><UserCheck size={13} /> Activate</>}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && users.length === 0 && <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>No users found</div>}
      </div>
    </div>
  );
}
