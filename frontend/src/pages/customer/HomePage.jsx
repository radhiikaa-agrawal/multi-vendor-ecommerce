import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, Store, Shield, TrendingUp, Star, Zap, Users, Package } from "lucide-react";
import api from "../../api/axios";
import ProductCard from "../../components/ProductCard";

const CATEGORIES = [
  { name: "Electronics", icon: "💻", color: "#6366f1" },
  { name: "Fashion", icon: "👗", color: "#ec4899" },
  { name: "Home & Living", icon: "🏠", color: "#10b981" },
  { name: "Books", icon: "📚", color: "#f59e0b" },
  { name: "Sports", icon: "⚽", color: "#3b82f6" },
  { name: "Beauty", icon: "💄", color: "#8b5cf6" },
  { name: "Toys", icon: "🧸", color: "#ef4444" },
  { name: "Food", icon: "🍎", color: "#84cc16" },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/products/featured").then(res => {
      setFeatured(res.data.products || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-tag"><Zap size={14} /> New arrivals every week</div>
            <h1 className="hero-title">
              Shop from <span className="gradient-text">Thousands</span><br />of Trusted Vendors
            </h1>
            <p className="hero-subtitle">
              Discover unique products from verified sellers worldwide. Safe payments, fast delivery, easy returns.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => navigate("/shop")}>
                <ShoppingBag size={18} /> Browse Products <ArrowRight size={16} />
              </button>
              <button className="btn btn-outline btn-lg" onClick={() => navigate("/vendor/register")}>
                <Store size={18} /> Become a Vendor
              </button>
            </div>
          </div>

          <div className="stats-row">
            {[
              { value: "10K+", label: "Happy Customers", icon: <Users size={22} />, color: "#6366f1" },
              { value: "500+", label: "Verified Vendors", icon: <Store size={22} />, color: "#ec4899" },
              { value: "50K+", label: "Products Listed", icon: <Package size={22} />, color: "#10b981" },
              { value: "4.8★", label: "Average Rating", icon: <Star size={22} />, color: "#f59e0b" },
            ].map((stat, i) => (
              <div key={i} className="stat-card">
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: stat.color + "22", color: stat.color, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                  {stat.icon}
                </div>
                <div className="stat-value gradient-text">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Shop by <span className="gradient-text">Category</span></h2>
          <p className="section-subtitle">Find exactly what you're looking for</p>
          <div className="grid-4">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="category-card"
                onClick={() => navigate(`/shop?category=${cat.name}`)}
                style={{ borderTop: `2px solid ${cat.color}33` }}
              >
                <div className="category-icon">{cat.icon}</div>
                <div className="category-name">{cat.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section" style={{ background: "var(--bg-card)", paddingTop: "60px", paddingBottom: "60px" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px" }}>
            <div>
              <h2 className="section-title">Featured <span className="gradient-text">Products</span></h2>
              <p style={{ color: "var(--text-muted)" }}>Handpicked for you by our editors</p>
            </div>
            <Link to="/shop" className="btn btn-outline">View All <ArrowRight size={14} /></Link>
          </div>
          {loading ? (
            <div className="page-loader"><div className="spinner" /></div>
          ) : featured.length > 0 ? (
            <div className="grid-4">
              {featured.slice(0, 8).map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
              <Package size={48} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
              <p>No featured products yet. Check back soon!</p>
              <Link to="/shop" className="btn btn-primary" style={{ marginTop: "16px", display: "inline-flex" }}>Browse All Products</Link>
            </div>
          )}
        </div>
      </section>

      {/* Why choose us */}
      <section className="section">
        <div className="container">
          <h2 className="section-title" style={{ textAlign: "center" }}>Why Choose <span className="gradient-text">VendorHub</span></h2>
          <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: "48px" }}>The smart way to shop and sell</p>
          <div className="grid-3">
            {[
              { icon: <Shield size={32} />, title: "Secure Payments", desc: "All transactions are protected with bank-level encryption and Stripe." },
              { icon: <TrendingUp size={32} />, title: "Verified Vendors", desc: "Every seller goes through our strict verification process before approval." },
              { icon: <Star size={32} />, title: "Quality Assured", desc: "Real reviews from real buyers so you always know what you're getting." },
            ].map((item, i) => (
              <div key={i} className="card" style={{ textAlign: "center", padding: "36px 28px" }}>
                <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(236,72,153,0.15))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "var(--primary)" }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "10px" }}>{item.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "14px", lineHeight: 1.7 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ background: "linear-gradient(135deg, var(--primary-dark), var(--secondary-dark))", padding: "60px 0" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <h2 style={{ fontSize: "36px", fontWeight: 800, marginBottom: "16px" }}>Ready to Start Selling?</h2>
          <p style={{ fontSize: "16px", marginBottom: "32px", opacity: 0.85 }}>
            Join 500+ verified vendors and reach thousands of customers daily.
          </p>
          <Link to="/vendor/register" className="btn btn-lg" style={{ background: "white", color: "var(--primary-dark)", fontWeight: 700 }}>
            <Store size={18} /> Start Your Store Today
          </Link>
        </div>
      </section>
    </div>
  );
}
