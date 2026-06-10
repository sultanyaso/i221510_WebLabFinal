import React, { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';

const CATEGORIES = ['smartphones', 'laptops', 'fragrances', 'skincare', 'groceries', 'home-decoration', 'furniture', 'tops', 'womens-dresses', 'womens-shoes', 'mens-shirts', 'mens-shoes', 'mens-watches', 'womens-watches', 'womens-bags', 'womens-jewellery', 'sunglasses', 'automotive', 'motorcycle', 'lighting'];

const Field = ({ label, name, value, onChange, type = 'text', placeholder, required }) => (
  <div style={s.field}>
    <label style={s.label}>
      {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
    </label>
    <input
      style={s.input}
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  </div>
);

export default function AddProduct() {
  const { setProductsList, productsList } = useDashboard();
  const [form, setForm] = useState({ title: '', description: '', price: '', stock: '', brand: '', category: '', discountPercentage: '' });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.title) e.title = 'Title is required';
    if (!form.price || isNaN(form.price)) e.price = 'Valid price is required';
    if (!form.stock || isNaN(form.stock)) e.stock = 'Valid stock is required';
    if (!form.category) e.category = 'Category is required';
    return e;
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: '' }));
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('https://dummyjson.com/products/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) }),
      });
      const data = await res.json();
      setProductsList([data, ...productsList]);
      setStatus({ type: 'success', msg: `Product "${data.title}" created with ID #${data.id}` });
      setForm({ title: '', description: '', price: '', stock: '', brand: '', category: '', discountPercentage: '' });
    } catch {
      setStatus({ type: 'error', msg: 'Failed to create product. Please try again.' });
    }
    setSubmitting(false);
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.title}>Add Product</h1>
        <p style={s.subtitle}>POST to https://dummyjson.com/products/add</p>
      </div>

      <div style={s.layout}>
        {/* Form */}
        <div style={s.formCard}>
          <div style={s.sectionTitle}>Product Information</div>

          {status && (
            <div style={{ ...s.alert, ...(status.type === 'success' ? s.alertSuccess : s.alertError) }}>
              {status.type === 'success' ? '✓' : '✕'} {status.msg}
            </div>
          )}

          <div style={s.fieldGrid}>
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Product Title" name="title" value={form.title} onChange={handleChange} placeholder="e.g. iPhone 15 Pro Max" required />
              {errors.title && <div style={s.err}>{errors.title}</div>}
            </div>

            <div>
              <Field label="Price ($)" name="price" value={form.price} onChange={handleChange} placeholder="0.00" type="number" required />
              {errors.price && <div style={s.err}>{errors.price}</div>}
            </div>

            <div>
              <Field label="Stock Quantity" name="stock" value={form.stock} onChange={handleChange} placeholder="0" type="number" required />
              {errors.stock && <div style={s.err}>{errors.stock}</div>}
            </div>

            <div>
              <Field label="Brand" name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Apple" />
            </div>

            <div>
              <Field label="Discount (%)" name="discountPercentage" value={form.discountPercentage} onChange={handleChange} placeholder="0" type="number" />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={s.label}>Category <span style={{ color: '#ef4444' }}>*</span></label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                style={{ ...s.input, cursor: 'pointer' }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              >
                <option value="">Select category…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <div style={s.err}>{errors.category}</div>}
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={s.label}>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Product description…"
                style={{ ...s.input, minHeight: 100, resize: 'vertical', fontFamily: 'inherit' }}
              />
            </div>
          </div>

          <div style={s.formFooter}>
            <button onClick={() => setForm({ title: '', description: '', price: '', stock: '', brand: '', category: '', discountPercentage: '' })} style={s.resetBtn}>Reset</button>
            <button onClick={handleSubmit} disabled={submitting} style={s.submitBtn}>
              {submitting ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={s.spinner} /> Creating…
                </span>
              ) : '+ Create Product'}
            </button>
          </div>
        </div>

        {/* Side Panel */}
        <div>
          <div style={s.infoCard}>
            <div style={s.sectionTitle}>API Endpoint</div>
            <div style={s.apiBox}>
              <span style={s.methodBadge}>POST</span>
              <code style={s.apiUrl}>dummyjson.com/products/add</code>
            </div>
            <div style={s.apiInfo}>
              Sends a POST request with form data. DummyJSON will respond with the created product including a new ID.
            </div>
          </div>

          <div style={{ ...s.infoCard, marginTop: 16 }}>
            <div style={s.sectionTitle}>Tips</div>
            <ul style={s.tipsList}>
              {['Price must be a positive number', 'Stock must be a whole number', 'Category is required for filtering', 'Discount is optional (0–100)'].map(t => (
                <li key={t} style={s.tip}>
                  <span style={s.tipDot}>◦</span>{t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { padding: '32px 28px' },
  header: { marginBottom: 28 },
  title: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  subtitle: { color: 'var(--text-muted)', fontSize: 13, fontFamily: 'monospace' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' },
  formCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: '28px', border: '1px solid var(--border)' },
  sectionTitle: { fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, marginBottom: 20, color: 'var(--text-secondary)', letterSpacing: '0.02em' },
  fieldGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  field: { marginBottom: 0 },
  label: { display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, letterSpacing: '0.05em' },
  input: { width: '100%', background: 'var(--bg-deep)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', transition: 'border-color 0.15s', fontFamily: 'inherit' },
  err: { color: '#ef4444', fontSize: 11, marginTop: 4 },
  alert: { borderRadius: 8, padding: '12px 16px', marginBottom: 20, fontSize: 14, fontWeight: 500 },
  alertSuccess: { background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' },
  alertError: { background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' },
  formFooter: { display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 },
  resetBtn: { padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
  submitBtn: { padding: '10px 24px', background: 'var(--accent)', border: 'none', color: '#fff', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 },
  spinner: { width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' },
  infoCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: '22px', border: '1px solid var(--border)' },
  apiBox: { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-deep)', borderRadius: 8, padding: '10px 14px', marginBottom: 12 },
  methodBadge: { fontSize: 11, fontWeight: 700, color: '#fff', background: '#10b981', padding: '2px 7px', borderRadius: 4, letterSpacing: '0.05em' },
  apiUrl: { fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'monospace', wordBreak: 'break-all' },
  apiInfo: { fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 },
  tipsList: { listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 },
  tip: { display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: 'var(--text-secondary)' },
  tipDot: { color: 'var(--accent)', fontSize: 16, lineHeight: 1 },
};
