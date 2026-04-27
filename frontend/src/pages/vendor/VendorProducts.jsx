import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import api from "../../api/axios";
import toast from "react-hot-toast";

const CATEGORIES = ["Electronics","Fashion","Home & Living","Books","Sports","Beauty","Toys","Food","Other"];
const EMPTY_FORM = { name: "", description: "", price: "", discountPrice: "", category: "", stock: "", images: [""], isFeatured: false };

export default function VendorProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchProducts = () => {
    setLoading(true);
    api.get("/vendors/products").then(res => setProducts(res.data.products || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p._id);
    setForm({ name: p.name, description: p.description, price: p.price, discountPrice: p.discountPrice || "", category: p.category, stock: p.stock, images: p.images?.length ? p.images : [""], isFeatured: p.isFeatured });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category || !form.stock) { toast.error("Fill required fields"); return; }
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock), discountPrice: form.discountPrice ? Number(form.discountPrice) : null, images: form.images.filter(Boolean) };
      if (editing) { await api.put(`/products/${editing}`, payload); toast.success("Product updated"); }
      else { await api.post("/products", payload); toast.success("Product created"); }
      setShowModal(false); fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || "Error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try { await api.delete(`/products/${id}`); toast.success("Deleted"); fetchProducts(); }
    catch (err) { toast.error(err.response?.data?.message || "Error"); }
  };

  return (
    <div style={{ padding: "30px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 800 }}>My Products</h1>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Product</button>
      </div>

      {loading ? <div className="page-loader"><div className="spinner" /></div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <img src={p.images?.[0] || "https://placehold.co/40/1a1a2e/6366f1?text=P"} alt="" style={{ width: "40px", height: "40px", borderRadius: "8px", objectFit: "cover" }} onError={e => { e.target.src = "https://placehold.co/40/1a1a2e/6366f1?text=P"; }} />
                      <div><div style={{ fontWeight: 600, fontSize: "14px" }}>{p.name}</div><div style={{ fontSize: "12px", color: "var(--text-muted)" }}>★ {p.ratings || 0}</div></div>
                    </div>
                  </td>
                  <td><span className="badge badge-gray">{p.category}</span></td>
                  <td>₹{p.price.toLocaleString()}{p.discountPrice && <span style={{ color: "var(--success)", fontSize: "12px", marginLeft: "4px" }}>→ ₹{p.discountPrice}</span>}</td>
                  <td><span style={{ color: p.stock < 10 ? "var(--danger)" : "var(--success)", fontWeight: 600 }}>{p.stock}</span></td>
                  <td>{p.isFeatured ? <span className="badge badge-primary">Featured</span> : <span style={{ color: "var(--text-faint)", fontSize: "13px" }}>No</span>}</td>
                  <td>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}><Edit2 size={13} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>No products yet. Add your first product!</div>}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: 700 }}>{editing ? "Edit Product" : "Add Product"}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="grid-2" style={{ gap: "14px" }}>
                <div className="input-group" style={{ gridColumn: "1/-1" }}><label>Product Name *</label><input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
                <div className="input-group" style={{ gridColumn: "1/-1" }}>
                  <label>Description *</label>
                  <textarea className="input" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: "vertical" }} />
                </div>
                <div className="input-group"><label>Category *</label>
                  <select className="input" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="input-group"><label>Stock *</label><input className="input" type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} /></div>
                <div className="input-group"><label>Price (₹) *</label><input className="input" type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} /></div>
                <div className="input-group"><label>Discount Price (₹)</label><input className="input" type="number" value={form.discountPrice} onChange={e => setForm({...form, discountPrice: e.target.value})} /></div>
                <div className="input-group" style={{ gridColumn: "1/-1" }}><label>Image URL</label><input className="input" value={form.images[0]} onChange={e => setForm({...form, images: [e.target.value]})} placeholder="https://..." /></div>
                <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: "8px" }}>
                  <input type="checkbox" id="featured" checked={form.isFeatured} onChange={e => setForm({...form, isFeatured: e.target.checked})} style={{ accentColor: "var(--primary)", width: "16px", height: "16px" }} />
                  <label htmlFor="featured" style={{ fontSize: "14px", cursor: "pointer" }}>Mark as Featured Product</label>
                </div>
              </div>
              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "8px" }}>
                <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Create"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
