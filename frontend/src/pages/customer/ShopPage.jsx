import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import api from "../../api/axios";
import ProductCard from "../../components/ProductCard";

const CATEGORIES = ["Electronics", "Fashion", "Home & Living", "Books", "Sports", "Beauty", "Toys", "Food"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "popular", label: "Most Popular" },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, sort });
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      const res = await api.get(`/products?${params}`);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page, category, sort]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const clearFilters = () => {
    setCategory(""); setMinPrice(""); setMaxPrice(""); setSort("newest"); setSearch(""); setPage(1);
  };

  return (
    <div className="container" style={{ paddingTop: "36px", paddingBottom: "60px" }}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 800, marginBottom: "8px" }}>
          {category ? `${category}` : "All Products"}
        </h1>
        <p style={{ color: "var(--text-muted)" }}>{pagination.total} products found</p>
      </div>

      {/* Top bar */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "28px", flexWrap: "wrap" }}>
        <form onSubmit={handleSearch} style={{ flex: 1, minWidth: "200px" }}>
          <div className="search-bar">
            <Search size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
            />
            {search && <button type="button" onClick={() => setSearch("")} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}><X size={14} /></button>}
          </div>
        </form>
        <select className="input" style={{ width: "200px" }} value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button className="btn btn-outline" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal size={15} /> Filters
        </button>
      </div>

      {/* Categories quick filter */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        <button
          className={`btn btn-sm ${category === "" ? "btn-primary" : "btn-outline"}`}
          onClick={() => { setCategory(""); setPage(1); }}
        >All</button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`btn btn-sm ${category === cat ? "btn-primary" : "btn-outline"}`}
            onClick={() => { setCategory(cat); setPage(1); }}
          >{cat}</button>
        ))}
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="card" style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-end" }}>
            <div className="input-group" style={{ minWidth: "160px" }}>
              <label>Min Price (₹)</label>
              <input className="input" type="number" value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="0" />
            </div>
            <div className="input-group" style={{ minWidth: "160px" }}>
              <label>Max Price (₹)</label>
              <input className="input" type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="99999" />
            </div>
            <button className="btn btn-primary" onClick={() => { setPage(1); fetchProducts(); }}>Apply</button>
            <button className="btn btn-outline" onClick={clearFilters}>Clear All</button>
          </div>
        </div>
      )}

      {/* Products */}
      {loading ? (
        <div className="page-loader"><div className="spinner" /></div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔍</div>
          <h3 style={{ fontSize: "20px", marginBottom: "8px" }}>No products found</h3>
          <p>Try adjusting your filters or search terms</p>
          <button className="btn btn-primary" style={{ marginTop: "20px" }} onClick={clearFilters}>Clear Filters</button>
        </div>
      ) : (
        <div className="grid-4">
          {products.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${p === page ? "active" : ""}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button className="page-btn" onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}>›</button>
        </div>
      )}
    </div>
  );
}
