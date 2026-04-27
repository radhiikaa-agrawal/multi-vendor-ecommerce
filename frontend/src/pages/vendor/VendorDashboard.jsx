import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, ShoppingBag, DollarSign, Star, TrendingUp, Eye } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import api from "../../api/axios";

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function VendorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/vendors/dashboard").then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const chartData = data?.monthlyRevenue?.map(m => ({
    name: MONTH_NAMES[m._id.month - 1],
    revenue: m.revenue,
  })) || [];

  const stats = [
    { label: "Total Products", value: data?.stats?.totalProducts || 0, icon: "📦", color: "#6366f1" },
    { label: "Total Orders", value: data?.stats?.totalOrders || 0, icon: "🛍️", color: "#ec4899" },
    { label: "Revenue", value: `₹${(data?.stats?.totalRevenue || 0).toLocaleString()}`, icon: "💰", color: "#10b981" },
    { label: "Rating", value: `${data?.stats?.rating?.toFixed(1) || "N/A"} ⭐`, icon: "⭐", color: "#f59e0b" },
  ];

  return (
    <div style={{ padding: "30px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <div>
          <h1 style={{ fontSize: "26px", fontWeight: 800 }}>Vendor Dashboard</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>Welcome back! Here's your store overview.</p>
        </div>
        <Link to="/vendor/products" className="btn btn-primary">+ Add Product</Link>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: "28px" }}>
        {stats.map((s, i) => (
          <div key={i} className="card" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: s.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 800 }}>{s.value}</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="card" style={{ marginBottom: "28px" }}>
        <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "20px" }}>Revenue (Last 6 Months)</h3>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
              <YAxis stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#colorRevenue)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>No revenue data yet</div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700 }}>Recent Orders</h3>
          <Link to="/vendor/orders" className="btn btn-outline btn-sm">View All</Link>
        </div>
        {data?.recentOrders?.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {data.recentOrders.map(o => (
                  <tr key={o._id}>
                    <td style={{ fontWeight: 600, fontSize: "13px" }}>{o.orderNumber}</td>
                    <td>{o.customerId?.name}</td>
                    <td>₹{o.totalAmount?.toLocaleString()}</td>
                    <td><span className={`badge badge-${o.orderStatus === "delivered" ? "success" : o.orderStatus === "cancelled" ? "danger" : "warning"}`}>{o.orderStatus}</span></td>
                    <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "30px" }}>No orders yet</p>
        )}
      </div>
    </div>
  );
}
