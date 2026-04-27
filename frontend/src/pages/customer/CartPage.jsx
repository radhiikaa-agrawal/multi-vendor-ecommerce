import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, Tag, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "../../store/cartStore";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getTotal } = useCartStore();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(null);
  const [applying, setApplying] = useState(false);

  const subtotal = getTotal();
  const shipping = subtotal > 500 ? 0 : 50;
  const total = subtotal - discount + shipping;

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    setApplying(true);
    try {
      const res = await api.post("/coupons/validate", { code: coupon, cartTotal: subtotal });
      setDiscount(res.data.coupon.discount);
      setCouponApplied(res.data.coupon);
      toast.success(`Coupon applied! You save ₹${res.data.coupon.discount}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid coupon");
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div style={{ minHeight: "70vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px" }}>
        <div style={{ fontSize: "64px", marginBottom: "20px" }}>🛒</div>
        <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>Your cart is empty</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>Add some products to get started!</p>
        <Link to="/shop" className="btn btn-primary btn-lg"><ShoppingBag size={18} /> Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "36px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 800 }}>Shopping Cart ({items.length} items)</h1>
        <button className="btn btn-outline btn-sm" onClick={() => { clearCart(); toast.success("Cart cleared"); }}>
          <Trash2 size={14} /> Clear Cart
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "28px", alignItems: "start" }}>
        {/* Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {items.map(item => (
            <div key={item.productId} className="card" style={{ display: "flex", gap: "16px" }}>
              <img
                src={item.image || "https://placehold.co/100/1a1a2e/6366f1?text=P"}
                alt={item.name}
                style={{ width: "100px", height: "100px", objectFit: "cover", borderRadius: "10px", background: "var(--bg-card2)", flexShrink: 0 }}
                onError={(e) => { e.target.src = "https://placehold.co/100/1a1a2e/6366f1?text=P"; }}
              />
              <div style={{ flex: 1 }}>
                <Link to={`/product/${item.productId}`} style={{ fontWeight: 600, fontSize: "15px", display: "block", marginBottom: "6px" }}>{item.name}</Link>
                <div style={{ fontSize: "20px", fontWeight: 700, marginBottom: "12px" }}>₹{item.price.toLocaleString()}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "6px", overflow: "hidden" }}>
                    <button style={{ padding: "6px 12px", background: "none", border: "none", color: "var(--text)", cursor: "pointer" }} onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                      <Minus size={13} />
                    </button>
                    <span style={{ padding: "6px 16px", fontWeight: 600, background: "var(--bg-input)" }}>{item.quantity}</span>
                    <button style={{ padding: "6px 12px", background: "none", border: "none", color: "var(--text)", cursor: "pointer" }} onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                      <Plus size={13} />
                    </button>
                  </div>
                  <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                    Subtotal: <strong>₹{(item.price * item.quantity).toLocaleString()}</strong>
                  </span>
                </div>
              </div>
              <button onClick={() => { removeItem(item.productId); toast.success("Removed from cart"); }} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", padding: "4px" }}>
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card" style={{ position: "sticky", top: "90px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "20px" }}>Order Summary</h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
              <span style={{ color: "var(--text-muted)" }}>Subtotal</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "var(--success)" }}>
                <span>Coupon Discount</span>
                <span>-₹{discount.toLocaleString()}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
              <span style={{ color: "var(--text-muted)" }}>Shipping</span>
              <span style={{ color: shipping === 0 ? "var(--success)" : undefined }}>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
            </div>
            {shipping > 0 && <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Add ₹{500 - subtotal} more for free shipping</p>}
            <div className="divider" />
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "18px" }}>
              <span>Total</span>
              <span className="gradient-text">₹{total.toLocaleString()}</span>
            </div>
          </div>

          {/* Coupon */}
          {!couponApplied ? (
            <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
              <div className="input-group" style={{ flex: 1 }}>
                <input className="input" placeholder="Coupon code" value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} />
              </div>
              <button className="btn btn-outline btn-sm" onClick={applyCoupon} disabled={applying} style={{ alignSelf: "flex-end" }}>
                <Tag size={13} /> Apply
              </button>
            </div>
          ) : (
            <div className="badge badge-success" style={{ marginBottom: "16px", width: "100%", justifyContent: "center", padding: "8px" }}>
              ✓ {couponApplied.code} applied
            </div>
          )}

          <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate("/checkout", { state: { discount, couponCode: couponApplied?.code } })}>
            Proceed to Checkout <ArrowRight size={16} />
          </button>
          <Link to="/shop" className="btn btn-outline btn-full" style={{ marginTop: "10px" }}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
