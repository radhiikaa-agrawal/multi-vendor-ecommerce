import { useState, useEffect } from "react";
import api from "../../api/axios";
import toast from "react-hot-toast";

const STATUS_COLORS = { pending:"badge-warning", processing:"badge-primary", shipped:"badge-primary", delivered:"badge-success", cancelled:"badge-danger" };
const STATUSES = ["pending","processing","shipped","delivered","cancelled"];

export default function VendorOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/vendors/orders").then(res => setOrders(res.data.orders || [])).finally(() => setLoading(false));
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus: status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: status } : o));
      toast.success("Status updated");
    } catch { toast.error("Failed to update"); }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div style={{ padding: "30px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "28px" }}>Vendor Orders</h1>

      {orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📦</div>
          <h3>No orders yet</h3>
          <p>Orders for your products will appear here</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th>Update</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td style={{ fontWeight: 600, fontSize: "13px" }}>{o.orderNumber}</td>
                  <td>
                    <div style={{ fontSize: "14px", fontWeight: 500 }}>{o.customerId?.name}</div>
                    <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{o.customerId?.email}</div>
                  </td>
                  <td>{o.items?.length} item(s)</td>
                  <td style={{ fontWeight: 600 }}>₹{o.totalAmount?.toLocaleString()}</td>
                  <td><span className={`badge ${STATUS_COLORS[o.paymentStatus]}`}>{o.paymentStatus}</span></td>
                  <td><span className={`badge ${STATUS_COLORS[o.orderStatus]}`}>{o.orderStatus}</span></td>
                  <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select
                      className="input" style={{ padding: "6px 10px", fontSize: "12px", width: "130px" }}
                      value={o.orderStatus}
                      onChange={e => updateStatus(o._id, e.target.value)}
                      disabled={o.orderStatus === "cancelled" || o.orderStatus === "delivered"}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
