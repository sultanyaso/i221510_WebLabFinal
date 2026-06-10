import React, { useEffect, useState, useCallback } from 'react';
import { useDashboard } from '../context/DashboardContext';

const Modal = ({ product, onClose, onSave }) => {
  const [form, setForm] = useState({ title: product?.title || '', category: product?.category || '', price: product?.price || '', stock: product?.stock || '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const method = product?.id ? 'PATCH' : 'POST';
      const url = product?.id ? `https://dummyjson.com/products/${product.id}` : 'https://dummyjson.com/products/add';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      setSaved(true);
      setTimeout(() => { onSave(data); onClose(); }, 800);
    } catch { setSaving(false); }
  };

  return (
    <div style={ms.overlay} onClick={onClose}>
      <div style={ms.modal} onClick={e => e.stopPropagation()}>
        <div style={ms.mHeader}>
          <span style={ms.mTitle}>{product?.id ? 'Edit Product' : 'Add Product'}</span>
          <button onClick={onClose} style={ms.closeBtn}>✕</button>
        </div>
        {saved ? (
          <div style={ms.successMsg}>✓ Saved successfully</div>
        ) : (
          <>
            {['title', 'category', 'price', 'stock'].map(field => (
              <div key={field} style={ms.field}>
                <label style={ms.label}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                <input
                  style={ms.input}
                  value={form[field]}
                  onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  placeholder={`Enter ${field}…`}
                />
              </div>
            ))}
            <div style={ms.mFooter}>
              <button onClick={onClose} style={ms.cancelBtn}>Cancel</button>
              <button onClick={handleSave} style={ms.saveBtn} disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default function Products() {
  const { productsList, setProductsList } = useDashboard();
  const [allProducts, setAllProducts] = useState([]);
  const [displayed, setDisplayed] = useState([]);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  useEffect(() => {
    if (productsList.length > 0) {
      setAllProducts(productsList);
      setDisplayed(productsList);
      setLoading(false);
    } else {
      fetch('https://dummyjson.com/products?limit=30')
        .then(r => r.json())
        .then(d => {
          setAllProducts(d.products);
          setDisplayed(d.products);
          setProductsList(d.products);
          setLoading(false);
        });
    }
  }, [productsList, setProductsList]);

  const handleSearch = useCallback(async (q) => {
    setQuery(q);
    if (!q.trim()) { setDisplayed(allProducts); return; }
    setSearching(true);
    const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setDisplayed(data.products || []);
    setSearching(false);
    setPage(1);
  }, [allProducts]);

  const handleDelete = async (id) => {
    await fetch(`https://dummyjson.com/products/${id}`, { method: 'DELETE' });
    const updated = allProducts.filter(p => p.id !== id);
    setAllProducts(updated);
    setDisplayed(updated);
    setProductsList(updated);
    setDeleteConfirm(null);
  };

  const handleSave = (updated) => {
    const exists = allProducts.find(p => p.id === updated.id);
    const newList = exists ? allProducts.map(p => p.id === updated.id ? { ...p, ...updated } : p) : [updated, ...allProducts];
    setAllProducts(newList);
    setDisplayed(newList);
    setProductsList(newList);
  };

  const paged = displayed.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(displayed.length / PER_PAGE);

  return (
    <div style={s.page}>
      {showModal && (
        <Modal product={editProduct} onClose={() => { setShowModal(false); setEditProduct(null); }} onSave={handleSave} />
      )}
      {deleteConfirm && (
        <div style={ms.overlay}>
          <div style={{ ...ms.modal, maxWidth: 360 }}>
            <div style={ms.mTitle}>Delete Product?</div>
            <p style={{ color: 'var(--text-secondary)', margin: '12px 0 20px', fontSize: 14 }}>
              This action cannot be undone.
            </p>
            <div style={ms.mFooter}>
              <button onClick={() => setDeleteConfirm(null)} style={ms.cancelBtn}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ ...ms.saveBtn, background: '#ef4444' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <div style={s.header}>
        <div>
          <h1 style={s.title}>Products</h1>
          <p style={s.subtitle}>{displayed.length} products found</p>
        </div>
        <button onClick={() => { setEditProduct(null); setShowModal(true); }} style={s.addBtn}>+ Add Product</button>
      </div>

      {/* Search */}
      <div style={s.searchWrap}>
        <span style={s.searchIcon}>⌕</span>
        <input
          style={s.searchInput}
          placeholder="Search products by name, category…"
          value={query}
          onChange={e => handleSearch(e.target.value)}
        />
        {searching && <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Searching…</span>}
      </div>

      {loading ? (
        <div style={s.loadingWrap}>
          <div style={s.spinner} />
          <span>Loading products…</span>
        </div>
      ) : (
        <>
          <div style={s.grid}>
            {paged.map(p => (
              <div key={p.id} style={s.card}>
                <div style={s.imgWrap}>
                  <img src={p.thumbnail} alt={p.title} style={s.img} onError={e => e.target.style.display = 'none'} />
                  <div style={s.imgOverlay}>
                    <span style={s.discountBadge}>{p.discountPercentage ? `-${Math.round(p.discountPercentage)}%` : ''}</span>
                  </div>
                </div>
                <div style={s.info}>
                  <span style={s.cat}>{p.category}</span>
                  <div style={s.name}>{p.title}</div>
                  <div style={s.priceLine}>
                    <span style={s.price}>${p.price}</span>
                    <span style={s.stock}>Stock: {p.stock}</span>
                    <span style={s.ratingBadge}>★ {p.rating}</span>
                  </div>
                </div>
                <div style={s.actions}>
                  <button onClick={() => { setEditProduct(p); setShowModal(true); }} style={s.editBtn}>Edit</button>
                  <button onClick={() => setDeleteConfirm(p.id)} style={s.delBtn}>✕</button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div style={s.pagination}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={s.pageBtn}>← Prev</button>
            <span style={s.pageInfo}>Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={s.pageBtn}>Next →</button>
          </div>
        </>
      )}
    </div>
  );
}

const s = {
  page: { padding: '32px 28px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
  title: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14 },
  addBtn: { padding: '10px 20px', background: 'var(--accent)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  searchWrap: { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 16px', marginBottom: 24 },
  searchIcon: { fontSize: 18, color: 'var(--text-muted)' },
  searchInput: { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 14 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 24 },
  card: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden', transition: 'border-color 0.15s, transform 0.15s' },
  imgWrap: { position: 'relative', height: 160, background: 'var(--bg-card2)', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  imgOverlay: { position: 'absolute', top: 8, right: 8 },
  discountBadge: { background: '#ef4444', color: '#fff', fontSize: 11, fontWeight: 700, padding: '2px 6px', borderRadius: 4 },
  info: { padding: '14px 14px 10px' },
  cat: { fontSize: 11, color: 'var(--accent)', background: 'rgba(79,142,247,0.1)', padding: '2px 8px', borderRadius: 20 },
  name: { fontWeight: 600, fontSize: 14, marginTop: 8, marginBottom: 8, lineHeight: 1.3 },
  priceLine: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  price: { color: '#10b981', fontWeight: 700, fontSize: 15 },
  stock: { fontSize: 11, color: 'var(--text-muted)' },
  ratingBadge: { fontSize: 11, color: '#f59e0b', marginLeft: 'auto' },
  actions: { display: 'flex', gap: 8, padding: '0 14px 14px' },
  editBtn: { flex: 1, padding: '7px 0', background: 'transparent', border: '1px solid var(--accent)', color: 'var(--accent)', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 500 },
  delBtn: { padding: '7px 12px', background: 'transparent', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
  loadingWrap: { display: 'flex', alignItems: 'center', gap: 12, padding: '60px 0', justifyContent: 'center', color: 'var(--text-secondary)' },
  spinner: { width: 24, height: 24, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 },
  pageBtn: { padding: '8px 18px', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
  pageInfo: { color: 'var(--text-secondary)', fontSize: 14 },
};

const ms = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' },
  modal: { background: 'var(--bg-card)', borderRadius: 14, padding: '28px', width: '100%', maxWidth: 440, border: '1px solid var(--border)' },
  mHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  mTitle: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 },
  closeBtn: { background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18, padding: 4 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, letterSpacing: '0.05em' },
  input: { width: '100%', background: 'var(--bg-deep)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none' },
  mFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 },
  cancelBtn: { padding: '9px 20px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
  saveBtn: { padding: '9px 20px', background: 'var(--accent)', border: 'none', color: '#fff', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  successMsg: { color: '#10b981', textAlign: 'center', padding: '32px 0', fontSize: 16, fontWeight: 600 },
};
