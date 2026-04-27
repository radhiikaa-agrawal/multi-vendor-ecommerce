import { useState, useEffect } from "react";
import api from "../../api/axios";
import toast from "react-hot-toast";

const STATUS_COLORS = { pending:"badge-warning", processing:"badge-primary", shipped:"badge-primary", delivered:"badge-success", cancelled:"badge-danger" };
const STATUSES = ["pending","processing","shipped","delivered","cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");

  const fetchOrders = () => {
    setLoading(true);
    const q = filterStatus ? `?status=${filterStatus}` : "";
    api.get(`/admin/orders${q}`).then(res => setOrders(res.data.orders || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filterStatus]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { orderStatus: status });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, orderStatus: status } : o));
      toast.success("Order status updated");
    } catch { toast.error("Failed to update"); }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "24px" }}>All Orders</h1>

      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        <button className={`btn btn-sm ${filterStatus === "" ? "btn-primary" : "btn-outline"}`} onClick={() => setFilterStatus("")}>All</button>
        {STATUSES.map(s => (
          <button key={s} className={`btn btn-sm ${filterStatus === s ? "btn-primary" : "btn-outline"}`} onClick={() => setFilterStatus(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th>Update Status</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px" }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : orders.map(o => (
              <tr key={o._id}>
                <td style={{ fontWeight: 600, fontSize: "13px" }}>{o.orderNumber}</td>
                <td>
                  <div style={{ fontSize: "13px" }}>{o.customerId?.name}</div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{o.customerId?.email}</div>
                </td>
                <td style={{ fontSize: "13px" }}>{o.items?.length} item(s)</td>
                <td style={{ fontWeight: 600 }}>₹{o.totalAmount?.toLocaleString()}</td>
                <td>
                  <div><span className={`badge ${STATUS_COLORS[o.paymentStatus]}`}>{o.paymentStatus}</span></div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>{o.paymentMethod}</div>
                </td>
                <td><span className={`badge ${STATUS_COLORS[o.orderStatus]}`}>{o.orderStatus}</span></td>
                <td style={{ color: "var(--text-muted)", fontSize: "12px" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>
                  <select
                    className="input" style={{ padding: "5px 8px", fontSize: "12px", width: "130px" }}
                    value={o.orderStatus}
                    onChange={e => updateStatus(o._id, e.target.value)}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && orders.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>No orders found</div>
        )}
      </div>
    </div>
  );
}
