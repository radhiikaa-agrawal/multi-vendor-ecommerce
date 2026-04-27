import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShoppingCart, Star, Store, Package, Truck, Shield, ChevronLeft } from "lucide-react";
import api from "../../api/axios";
import { useCartStore } from "../../store/cartStore";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addItem = useCartStore(s => s.addItem);
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    api.get(`/products/${id}`).then(res => {
      setProduct(res.data.product);
      setReviews(res.data.reviews || []);
    }).catch(() => navigate("/shop")).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!product) return null;

  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

  return (
    <div className="container" style={{ padding: "36px 20px" }}>
      <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: "24px" }}>
        <ChevronLeft size={16} /> Back
      </button>

      <div className="grid-2" style={{ gap: "40px", alignItems: "start" }}>
        <div>
          <div style={{ borderRadius: "var(--radius)", overflow: "hidden", marginBottom: "12px", background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <img
              src={product.images?.[selectedImg] || "https://placehold.co/600x500/1a1a2e/6366f1?text=Product"}
              alt={product.name}
              style={{ width: "100%", height: "400px", objectFit: "contain" }}
              onError={(e) => { e.target.src = "https://placehold.co/600x500/1a1a2e/6366f1?text=No+Image"; }}
            />
          </div>
        </div>

        <div>
          <div className="badge badge-primary" style={{ marginBottom: "12px" }}>{product.category}</div>
          <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "12px" }}>{product.name}</h1>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
            <div className="stars">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={16} className={s <= Math.round(product.ratings) ? "star-filled" : "star-empty"} fill={s <= Math.round(product.ratings) ? "currentColor" : "none"} />
              ))}
            </div>
            <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>({product.numReviews} reviews)</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "24px" }}>
            <span style={{ fontSize: "36px", fontWeight: 800 }}>
              ₹{(product.discountPrice || product.price).toLocaleString()}
            </span>
            {product.discountPrice && (
              <>
                <span style={{ fontSize: "20px", color: "var(--text-faint)", textDecoration: "line-through" }}>₹{product.price.toLocaleString()}</span>
                <span className="badge badge-success">-{discount}% OFF</span>
              </>
            )}
          </div>

          <p style={{ color: "var(--text-muted)", lineHeight: 1.7, marginBottom: "24px" }}>{product.description}</p>

          <div className="card" style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px" }}>
            <Store size={20} style={{ color: "var(--primary)" }} />
            <div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>Sold by</div>
              <div style={{ fontWeight: 600 }}>{product.vendorId?.storeName || "VendorHub"}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
              <button style={{ padding: "10px 16px", background: "none", border: "none", color: "var(--text)", cursor: "pointer", fontSize: "18px" }} onClick={() => setQty(q => Math.max(1, q - 1))}>-</button>
              <span style={{ padding: "10px 20px", fontWeight: 600, background: "var(--bg-input)" }}>{qty}</span>
              <button style={{ padding: "10px 16px", background: "none", border: "none", color: "var(--text)", cursor: "pointer", fontSize: "18px" }} onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
            </div>
            <span style={{ fontSize: "13px", color: product.stock > 0 ? "var(--success)" : "var(--danger)" }}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>

          <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              disabled={product.stock === 0}
              onClick={() => { addItem(product, qty); toast.success("Added to cart!"); }}
            >
              <ShoppingCart size={18} /> Add to Cart
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => { addItem(product, qty); navigate("/checkout"); }}>
              Buy Now
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: "60px" }}>
        <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "24px" }}>Reviews ({product.numReviews})</h2>
        {reviews.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
            No reviews yet. Be the first to review!
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {reviews.map(r => (
              <div key={r._id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                  <div style={{ fontWeight: 600 }}>{r.customerId?.name || "Anonymous"}</div>
                  <div className="stars">
                    {[1,2,3,4,5].map(s => <Star key={s} size={13} className={s <= r.rating ? "star-filled" : "star-empty"} fill={s <= r.rating ? "currentColor" : "none"} />)}
                  </div>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
