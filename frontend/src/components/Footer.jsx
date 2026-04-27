import { Link } from "react-router-dom";
import { ShoppingBag, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="navbar-logo"><span className="gradient-text">🛒 VendorHub</span></div>
            <p className="footer-brand-desc">
              A multi-vendor marketplace connecting buyers with trusted sellers worldwide. Shop smart, sell easy.
            </p>
            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              {/* Social Icons Removed for testing */}
            </div>
          </div>
          <div>
            <div className="footer-heading">Shop</div>
            <div className="footer-links">
              {["All Products", "Electronics", "Fashion", "Home & Living", "Books", "Sports"].map(item => (
                <Link key={item} to="/shop" className="footer-link">{item}</Link>
              ))}
            </div>
          </div>
          <div>
            <div className="footer-heading">Sellers</div>
            <div className="footer-links">
              {["Become a Vendor", "Seller Dashboard", "Vendor Policies", "Payment Info", "Support"].map(item => (
                <Link key={item} to="/vendor/register" className="footer-link">{item}</Link>
              ))}
            </div>
          </div>
          <div>
            <div className="footer-heading">Contact</div>
            <div className="footer-links">
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", fontSize: "14px" }}>
                <Mail size={14} /> support@vendorhub.com
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", fontSize: "14px" }}>
                <Phone size={14} /> +1 (555) 123-4567
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", fontSize: "14px" }}>
                <MapPin size={14} /> San Francisco, CA
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-copy">© 2025 VendorHub. All rights reserved.</p>
          <div style={{ display: "flex", gap: "20px" }}>
            <a href="#" className="footer-link">Privacy Policy</a>
            <a href="#" className="footer-link">Terms of Service</a>
            <a href="#" className="footer-link">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
