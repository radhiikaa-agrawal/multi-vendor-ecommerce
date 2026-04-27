import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, User, Store, LayoutDashboard, LogOut, Menu, X, Shield } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const getCount = useCartStore((s) => s.getCount);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const isActive = (path) => location.pathname === path ? "active" : "";

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <Link to="/" className="navbar-logo">
            <span className="gradient-text">🛒 VendorHub</span>
          </Link>

          <div className="navbar-links">
            <Link to="/" className={`navbar-link ${isActive("/")}`}>Home</Link>
            <Link to="/shop" className={`navbar-link ${isActive("/shop")}`}>Shop</Link>
            <Link to="/vendors" className={`navbar-link ${isActive("/vendors")}`}>Vendors</Link>
            {user?.role === "vendor" && (
              <Link to="/vendor/dashboard" className={`navbar-link ${isActive("/vendor/dashboard")}`}>My Store</Link>
            )}
            {user?.role === "admin" && (
              <Link to="/admin/dashboard" className={`navbar-link ${isActive("/admin/dashboard")}`}>Admin</Link>
            )}
          </div>

          <div className="navbar-actions">
            <Link to="/cart" className="btn btn-outline btn-sm cart-btn" style={{ position: "relative" }}>
              <ShoppingCart size={16} />
              <span>Cart</span>
              {getCount() > 0 && <span className="cart-count">{getCount()}</span>}
            </Link>

            {user ? (
              <div style={{ position: "relative" }}>
                <button className="btn btn-primary btn-sm" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                  <User size={16} /> {user.name.split(" ")[0]}
                </button>
                {userMenuOpen && (
                  <div style={{
                    position: "absolute", right: 0, top: "calc(100% + 8px)",
                    background: "var(--bg-card)", border: "1px solid var(--border)",
                    borderRadius: "var(--radius)", padding: "8px", minWidth: "180px",
                    zIndex: 1000, boxShadow: "var(--shadow)",
                  }}>
                    <Link to="/profile" className="sidebar-item" onClick={() => setUserMenuOpen(false)}>
                      <User size={15} /> Profile
                    </Link>
                    <Link to="/orders" className="sidebar-item" onClick={() => setUserMenuOpen(false)}>
                      <Store size={15} /> My Orders
                    </Link>
                    {user.role === "customer" && (
                      <Link to="/vendor/register" className="sidebar-item" onClick={() => setUserMenuOpen(false)}>
                        <Store size={15} /> Become Vendor
                      </Link>
                    )}
                    {user.role === "vendor" && (
                      <Link to="/vendor/dashboard" className="sidebar-item" onClick={() => setUserMenuOpen(false)}>
                        <LayoutDashboard size={15} /> Vendor Dashboard
                      </Link>
                    )}
                    {user.role === "admin" && (
                      <Link to="/admin/dashboard" className="sidebar-item" onClick={() => setUserMenuOpen(false)}>
                        <Shield size={15} /> Admin Dashboard
                      </Link>
                    )}
                    <div className="divider" style={{ margin: "6px 0" }} />
                    <button className="sidebar-item" style={{ width: "100%", border: "none", background: "none", color: "var(--danger)", cursor: "pointer" }} onClick={handleLogout}>
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
