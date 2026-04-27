import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Package, ChevronLeft, MapPin, CreditCard, X } from "lucide-react";
import api from "../../api/axios";
import toast from "react-hot-toast";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];
const STATUS_COLORS = {
  pending: "badge-warning", processing: "badge-primary",
  shipped: "badge-primary", delivered: "badge-success", cancelled: "badge-danger"
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`).then(res => setOrder(res.data.order)).finally(() => setLoading(false));
  }, [id]);

  const cancelOrder = async () => {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    setCancelling(true);
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success("Order cancelled");
      setOrder(prev => ({ ...prev, orderStatus: "cancelled" }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Cannot cancel");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!order) return null;

  const stepIdx = STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="container" style={{ padding: "36px 20px" }}>
      <button onClick={() => navigate("/orders")} className="btn btn-outline btn-sm" style={{ marginBottom: "24px" }}>
        <ChevronLeft size={16} /> My Orders
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 800 }}>{order.orderNumber}</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>{new Date(order.createdAt).toLocaleString("en-IN")}</p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <span className={`badge ${STATUS_COLORS[order.orderStatus]}`} style={{ padding: "6px 14px" }}>{order.orderStatus}</span>
          <span className={`badge ${STATUS_COLORS[order.paymentStatus]}`} style={{ padding: "6px 14px" }}>{order.paymentStatus}</span>
          {["pending", "processing"].includes(order.orderStatus) && (
            <button className="btn btn-danger btn-sm" onClick={cancelOrder} disabled={cancelling}>
              <X size={13} /> Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      {order.orderStatus !== "cancelled" && (
        <div className="card" style={{ marginBottom: "24px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "20px" }}>Order Status</h3>
          <div style={{ display: "flex", gap: "0", position: "relative" }}>
            {STATUS_STEPS.map((step, i) => (
              <div key={step} style={{ flex: 1, textAlign: "center", position: "relative" }}>
                {i < STATUS_STEPS.length - 1 && (
                  <div style={{ position: "absolute", top: "15px", left: "50%", right: "-50%", height: "2px", background: i < stepIdx ? "var(--success)" : "var(--border)", zIndex: 0 }} />
                )}
                <div style={{
                  width: "32px", height: "32px", borderRadius: "50%", background: i <= stepIdx ? "var(--success)" : "var(--bg-card2)",
                  border: `2px solid ${i <= stepIdx ? "var(--success)" : "var(--border)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px",
                  position: "relative", zIndex: 1, fontSize: "14px", fontWeight: 700, color: i <= stepIdx ? "white" : "var(--text-muted)",
                }}>
                  {i <= stepIdx ? "✓" : i + 1}
                </div>
                <div style={{ fontSize: "12px", fontWeight: 500, color: i <= stepIdx ? "var(--text)" : "var(--text-muted)", textTransform: "capitalize" }}>{step}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid-2" style={{ gap: "20px" }}>
        {/* Items */}
        <div className="card">
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "16px" }}>Order Items</h3>
          {order.items.map((item, i) => (
            <div key={i} style={{ display: "flex", gap: "12px", marginBottom: "14px", paddingBottom: "14px", borderBottom: i < order.items.length - 1 ? "1px solid var(--border)" : "none" }}>
              <img
                src={item.image || "https://placehold.co/64/1a1a2e/6366f1?text=P"}
                alt={item.name}
                style={{ width: "64px", height: "64px", objectFit: "cover", borderRadius: "8px" }}
                onError={(e) => { e.target.src = "https://placehold.co/64/1a1a2e/6366f1?text=P"; }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, marginBottom: "4px" }}>{item.name}</div>
                <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>Qty: {item.quantity} × ₹{item.price.toLocaleString()}</div>
                <span className={`badge ${STATUS_COLORS[item.status]}`} style={{ marginTop: "4px" }}>{item.status}</span>
              </div>
              <div style={{ fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString()}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Shipping */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <MapPin size={16} style={{ color: "var(--primary)" }} />
              <h3 style={{ fontSize: "16px", fontWeight: 700 }}>Shipping Address</h3>
            </div>
            <div style={{ fontSize: "14px", lineHeight: 1.8, color: "var(--text-muted)" }}>
              <div style={{ fontWeight: 600, color: "var(--text)" }}>{order.shippingAddress.name}</div>
              <div>{order.shippingAddress.street}</div>
              <div>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</div>
              <div>{order.shippingAddress.country}</div>
              {order.shippingAddress.phone && <div>📞 {order.shippingAddress.phone}</div>}
            </div>
          </div>

          {/* Payment Summary */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <CreditCard size={16} style={{ color: "var(--primary)" }} />
              <h3 style={{ fontSize: "16px", fontWeight: 700 }}>Payment</h3>
            </div>
            {[
              { label: "Subtotal", value: `₹${order.subtotal?.toLocaleString()}` },
              ...(order.discount > 0 ? [{ label: "Discount", value: `-₹${order.discount?.toLocaleString()}` }] : []),
              { label: "Shipping", value: order.shippingCost === 0 ? "FREE" : `₹${order.shippingCost}` },
              { label: "Total", value: `₹${order.totalAmount?.toLocaleString()}`, bold: true },
              { label: "Method", value: order.paymentMethod?.toUpperCase() },
            ].map((row, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "14px", fontWeight: row.bold ? 700 : 400 }}>
                <span style={{ color: row.bold ? "var(--text)" : "var(--text-muted)" }}>{row.label}</span>
                <span>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
