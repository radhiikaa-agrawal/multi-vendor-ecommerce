import { useState, useEffect } from "react";
import { Users, Store, Package, DollarSign, TrendingUp, ShoppingBag } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import api from "../../api/axios";

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/dashboard").then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const chartData = data?.monthlyRevenue?.map(m => ({
    name: MONTH_NAMES[m._id.month - 1],
    revenue: Math.round(m.revenue),
    orders: m.orders,
  })) || [];

  const stats = [
    { label: "Total Customers", value: data?.stats?.totalUsers || 0, icon: <Users size={22} />, color: "#6366f1" },
    { label: "Active Vendors", value: data?.stats?.totalVendors || 0, icon: <Store size={22} />, color: "#ec4899" },
    { label: "Pending Vendors", value: data?.stats?.pendingVendors || 0, icon: <Store size={22} />, color: "#f59e0b" },
    { label: "Total Products", value: data?.stats?.totalProducts || 0, icon: <Package size={22} />, color: "#10b981" },
    { label: "Total Orders", value: data?.stats?.totalOrders || 0, icon: <ShoppingBag size={22} />, color: "#3b82f6" },
    { label: "Total Revenue", value: `₹${(data?.stats?.totalRevenue || 0).toLocaleString()}`, icon: <DollarSign size={22} />, color: "#8b5cf6" },
  ];

  return (
    <div style={{ padding: "30px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 800, marginBottom: "6px" }}>Admin Dashboard</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: "28px" }}>Platform overview and analytics</p>

      {/* Stats Grid */}
      <div className="grid-3" style={{ marginBottom: "28px" }}>
        {stats.map((s, i) => (
          <div key={i} className="card" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: s.color + "22", color: s.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: "24px", fontWeight: 800 }}>{s.value}</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: "28px" }}>
        <div className="card">
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "20px" }}>Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#adminRevGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "20px" }}>Monthly Orders</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
              <Bar dataKey="orders" fill="#ec4899" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products + Recent Orders */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "16px" }}>Top Selling Products</h3>
          {data?.topProducts?.map((p, i) => (
            <div key={p._id} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
              <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--bg-input)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, flexShrink: 0 }}>{i+1}</span>
              <img src={p.images?.[0] || "https://placehold.co/36/1a1a2e/6366f1?text=P"} alt="" style={{ width: "36px", height: "36px", borderRadius: "8px", objectFit: "cover" }} onError={e => { e.target.src = "https://placehold.co/36/1a1a2e/6366f1?text=P"; }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "13px", fontWeight: 600 }}>{p.name}</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{p.vendorId?.storeName}</div>
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{p.soldCount} sold</div>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "16px" }}>Recent Orders</h3>
          {data?.recentOrders?.slice(0, 5).map(o => (
            <div key={o._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 600 }}>{o.orderNumber}</div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{o.customerId?.name}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "13px", fontWeight: 700 }}>₹{o.totalAmount?.toLocaleString()}</div>
                <span className={`badge badge-${o.orderStatus === "delivered" ? "success" : o.orderStatus === "cancelled" ? "danger" : "warning"}`}>{o.orderStatus}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
