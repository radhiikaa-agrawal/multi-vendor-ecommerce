import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MapPin, CreditCard, CheckCircle } from "lucide-react";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const { items, getTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { discount = 0, couponCode } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    name: user?.name || "",
    street: user?.address?.street || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    zipCode: user?.address?.zipCode || "",
    country: user?.address?.country || "India",
    phone: user?.phone || "",
  });
  const [paymentMethod, setPaymentMethod] = useState("stripe");

  const subtotal = getTotal();
  const shipping = subtotal > 500 ? 0 : 50;
  const total = subtotal - discount + shipping;

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const handleOrder = async () => {
    const required = ["name", "street", "city", "state", "zipCode", "country"];
    if (required.some(f => !address[f])) {
      toast.error("Please fill all required address fields"); return;
    }
    if (items.length === 0) { toast.error("Cart is empty"); return; }

    setLoading(true);
    try {
      const orderData = {
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: address,
        paymentMethod,
        couponCode,
      };
      const orderRes = await api.post("/orders", orderData);
      const order = orderRes.data.order;

      if (paymentMethod === "stripe") {
        const stripeRes = await api.post("/orders/stripe/session", { orderId: order._id });
        clearCart();
        window.location.href = stripeRes.data.url;
      } else {
        clearCart();
        toast.success("Order placed successfully!");
        navigate(`/orders/${order._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: "36px 20px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "32px" }}>Checkout</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "28px", alignItems: "start" }}>
        <div>
          {/* Shipping */}
          <div className="card" style={{ marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
              <MapPin size={20} style={{ color: "var(--primary)" }} />
              <h3 style={{ fontSize: "16px", fontWeight: 700 }}>Shipping Address</h3>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[
                { name: "name", label: "Full Name *", placeholder: "John Doe" },
                { name: "phone", label: "Phone", placeholder: "+91 9876543210" },
                { name: "street", label: "Street Address *", placeholder: "123 Main St", full: true },
                { name: "city", label: "City *", placeholder: "Mumbai" },
                { name: "state", label: "State *", placeholder: "Maharashtra" },
                { name: "zipCode", label: "ZIP Code *", placeholder: "400001" },
                { name: "country", label: "Country *", placeholder: "India" },
              ].map(field => (
                <div key={field.name} className="input-group" style={field.full ? { gridColumn: "1/-1" } : {}}>
                  <label>{field.label}</label>
                  <input className="input" name={field.name} value={address[field.name]} onChange={handleChange} placeholder={field.placeholder} />
                </div>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
              <CreditCard size={20} style={{ color: "var(--primary)" }} />
              <h3 style={{ fontSize: "16px", fontWeight: 700 }}>Payment Method</h3>
            </div>
            {[
              { value: "stripe", label: "💳 Pay with Card (Stripe)", desc: "Secure online payment via Stripe" },
              { value: "cod", label: "💵 Cash on Delivery", desc: "Pay when you receive your order" },
            ].map(method => (
              <div
                key={method.value}
                onClick={() => setPaymentMethod(method.value)}
                style={{
                  border: `1.5px solid ${paymentMethod === method.value ? "var(--primary)" : "var(--border)"}`,
                  borderRadius: "var(--radius-sm)", padding: "14px 16px", cursor: "pointer",
                  marginBottom: "10px", background: paymentMethod === method.value ? "rgba(99,102,241,0.05)" : "transparent",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: "2px" }}>{method.label}</div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{method.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="card" style={{ position: "sticky", top: "90px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "20px" }}>Order Summary</h3>
          <div style={{ maxHeight: "200px", overflowY: "auto", marginBottom: "16px" }}>
            {items.map(item => (
              <div key={item.productId} style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "13px" }}>
                <span style={{ color: "var(--text-muted)" }}>{item.name} × {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="divider" />
          {[
            { label: "Subtotal", value: `₹${subtotal.toLocaleString()}` },
            ...(discount > 0 ? [{ label: "Coupon Discount", value: `-₹${discount.toLocaleString()}`, color: "var(--success)" }] : []),
            { label: "Shipping", value: shipping === 0 ? "FREE" : `₹${shipping}`, color: shipping === 0 ? "var(--success)" : undefined },
          ].map((row, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "14px" }}>
              <span style={{ color: "var(--text-muted)" }}>{row.label}</span>
              <span style={{ color: row.color }}>{row.value}</span>
            </div>
          ))}
          <div className="divider" />
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "20px", marginBottom: "24px" }}>
            <span>Total</span>
            <span className="gradient-text">₹{total.toLocaleString()}</span>
          </div>
          <button className="btn btn-primary btn-full btn-lg" onClick={handleOrder} disabled={loading}>
            {loading ? "Processing..." : <><CheckCircle size={18} /> Place Order</>}
          </button>
        </div>
      </div>
    </div>
  );
}
