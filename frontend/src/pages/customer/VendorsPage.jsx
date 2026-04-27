import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Store, Star, Package } from "lucide-react";
import api from "../../api/axios";

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/vendors").then(res => setVendors(res.data.vendors || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="container" style={{ padding: "36px 20px" }}>
      <h1 style={{ fontSize: "32px", fontWeight: 800, marginBottom: "8px" }}>Our <span className="gradient-text">Vendors</span></h1>
      <p style={{ color: "var(--text-muted)", marginBottom: "36px" }}>Discover trusted sellers on VendorHub</p>

      {vendors.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-muted)" }}>
          <Store size={48} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
          <p>No vendors yet</p>
        </div>
      ) : (
        <div className="grid-3">
          {vendors.map(vendor => (
            <Link key={vendor._id} to={`/shop?vendorId=${vendor._id}`} style={{ textDecoration: "none" }}>
              <div className="card" style={{ textAlign: "center", padding: "32px 20px", cursor: "pointer" }}>
                <div style={{
                  width: "72px", height: "72px", borderRadius: "50%",
                  background: vendor.logo ? `url(${vendor.logo}) center/cover` : "linear-gradient(135deg, var(--primary), var(--secondary))",
                  margin: "0 auto 16px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "28px", fontWeight: 700, color: "white"
                }}>
                  {!vendor.logo && vendor.storeName?.[0]}
                </div>
                <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "6px" }}>{vendor.storeName}</h3>
                <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "14px", lineHeight: 1.5 }}>
                  {vendor.storeDescription?.slice(0, 80) || "Quality products from a trusted seller"}
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "16px", fontSize: "13px", color: "var(--text-muted)" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Star size={13} style={{ color: "var(--accent)" }} /> {vendor.rating?.toFixed(1) || "New"}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Package size={13} /> {vendor.totalProducts} products
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
