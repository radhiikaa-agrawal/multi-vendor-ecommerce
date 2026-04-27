import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, ChevronRight } from "lucide-react";
import api from "../../api/axios";

const STATUS_COLORS = {
  pending: "badge-warning", processing: "badge-primary",
  shipped: "badge-primary", delivered: "badge-success", cancelled: "badge-danger"
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/my-orders").then(res => setOrders(res.data.orders || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="container" style={{ padding: "36px 20px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "32px" }}>My Orders</h1>
      {orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-muted)" }}>
          <Package size={48} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
          <h3>No orders yet</h3>
          <p style={{ marginBottom: "20px" }}>Start shopping to see your orders here</p>
          <Link to="/shop" className="btn btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {orders.map(order => (
            <Link key={order._id} to={`/orders/${order._id}`} style={{ textDecoration: "none" }}>
              <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: "4px" }}>{order.orderNumber}</div>
                  <div style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "8px" }}>
                    {new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                    {" · "}{order.items.length} item(s)
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <span className={`badge ${STATUS_COLORS[order.orderStatus]}`}>{order.orderStatus}</span>
                    <span className={`badge ${STATUS_COLORS[order.paymentStatus]}`}>{order.paymentStatus}</span>
                  </div>
                </div>
                <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: "12px" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "18px" }}>₹{order.totalAmount.toLocaleString()}</div>
                    <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{order.paymentMethod.toUpperCase()}</div>
                  </div>
                  <ChevronRight size={18} style={{ color: "var(--text-muted)" }} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
