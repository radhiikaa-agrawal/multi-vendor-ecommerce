import { Link } from "react-router-dom";
import { ShoppingCart, Star, Heart } from "lucide-react";
import { useCartStore } from "../store/cartStore";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product);
    toast.success("Added to cart!");
  };

  return (
    <Link to={`/product/${product._id}`} style={{ textDecoration: "none" }}>
      <div className="product-card">
        {discount > 0 && <div className="product-badge">-{discount}%</div>}
        <img
          src={product.images?.[0] || "https://placehold.co/400x300/1a1a2e/6366f1?text=Product"}
          alt={product.name}
          className="product-card-img"
          onError={(e) => { e.target.src = "https://placehold.co/400x300/1a1a2e/6366f1?text=No+Image"; }}
        />
        <div className="product-card-body">
          <div className="product-card-vendor">
            {product.vendorId?.storeName || "VendorHub"}
          </div>
          <div className="product-card-name">{product.name}</div>
          <div className="stars" style={{ marginBottom: "10px" }}>
            {[1,2,3,4,5].map(s => (
              <Star key={s} size={12} className={s <= Math.round(product.ratings) ? "star-filled" : "star-empty"} fill={s <= Math.round(product.ratings) ? "currentColor" : "none"} />
            ))}
            <span style={{ fontSize: "11px", color: "var(--text-muted)", marginLeft: "4px" }}>
              ({product.numReviews || 0})
            </span>
          </div>
          <div className="product-card-price" style={{ justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="product-card-price-main">
                ₹{(product.discountPrice || product.price).toLocaleString()}
              </span>
              {product.discountPrice && (
                <span className="product-card-price-original">₹{product.price.toLocaleString()}</span>
              )}
            </div>
            <button className="btn btn-primary btn-sm" onClick={handleAddToCart} disabled={product.stock === 0}>
              <ShoppingCart size={13} />
              {product.stock === 0 ? "Out" : "Add"}
            </button>
          </div>
          {product.stock < 10 && product.stock > 0 && (
            <p style={{ fontSize: "11px", color: "var(--danger)", marginTop: "6px" }}>
              Only {product.stock} left!
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
