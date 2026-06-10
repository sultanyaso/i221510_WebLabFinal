import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { useDashboard } from '../context/DashboardContext';

const DEVICE_DATA = [
  { name: 'Desktop', value: 52, color: '#4f8ef7' },
  { name: 'Mobile', value: 35, color: '#7c3aed' },
  { name: 'Tablet', value: 13, color: '#10b981' },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8, padding: '10px 14px' }}>
        <div style={{ color: payload[0].payload.color || '#4f8ef7', fontWeight: 600, fontSize: 13 }}>
          {payload[0].name}: {payload[0].value}
        </div>
      </div>
    );
  }
  return null;
};

export default function Ecommerce() {
  const { timeRange, productsList } = useDashboard();

  const categoryStats = useMemo(() => {
    if (!productsList.length) return [];
    const map = {};
    productsList.forEach(p => {
      if (!map[p.category]) map[p.category] = { category: p.category, totalValue: 0, stock: 0, count: 0 };
      map[p.category].totalValue += p.price * (p.stock || 0);
      map[p.category].stock += p.stock || 0;
      map[p.category].count += 1;
    });
    return Object.values(map).sort((a, b) => b.totalValue - a.totalValue).slice(0, 8);
  }, [productsList]);

  const statsCards = [
    { label: 'Total Products', value: productsList.length, color: '#4f8ef7', icon: '⊞' },
    { label: 'Total Stock Value', value: `$${productsList.reduce((s, p) => s + p.price * (p.stock || 0), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: '#10b981', icon: '◈' },
    { label: 'Categories', value: new Set(productsList.map(p => p.category)).size, color: '#7c3aed', icon: '◎' },
    { label: 'Avg Price', value: productsList.length ? `$${(productsList.reduce((s, p) => s + p.price, 0) / productsList.length).toFixed(2)}` : '$0', color: '#f59e0b', icon: '⊳' },
  ];

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>E-Commerce Insights</h1>
          <p style={s.subtitle}>Analytics powered by your global product state</p>
        </div>
      </div>

      {/* Context Banner */}
      {timeRange === '7 days' && (
        <div style={s.banner}>
          <span style={s.bannerIcon}>◈</span>
          <span>Displaying insights optimized for the last 7 days</span>
        </div>
      )}
      {timeRange !== '7 days' && (
        <div style={s.infoBanner}>
          <span style={s.bannerIcon}>◎</span>
          <span>Currently viewing: <strong style={{ color: 'var(--accent)' }}>{timeRange}</strong> — Change on Analytics page to adjust context</span>
        </div>
      )}

      {/* Stat Cards */}
      <div style={s.statsGrid}>
        {statsCards.map((c, i) => (
          <div key={i} style={{ ...s.statCard, borderTop: `3px solid ${c.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: 18, color: c.color }}>{c.icon}</span>
              <span style={s.contextTag}>{timeRange}</span>
            </div>
            <div style={{ ...s.statValue, color: c.color }}>{c.value}</div>
            <div style={s.statLabel}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={s.chartsRow}>
        {/* Device Segmentation */}
        <div style={s.card}>
          <div style={s.cardTitle}>Sessions by Device</div>
          <p style={s.cardSub}>Doughnut / Pie chart segmentation</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
            <PieChart width={260} height={260}>
              <Pie
                data={DEVICE_DATA}
                cx={130}
                cy={120}
                innerRadius={65}
                outerRadius={110}
                paddingAngle={3}
                dataKey="value"
              >
                {DEVICE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </div>
          <div style={s.legend}>
            {DEVICE_DATA.map(d => (
              <div key={d.name} style={s.legendItem}>
                <div style={{ ...s.legendDot, background: d.color }} />
                <span style={s.legendLabel}>{d.name}</span>
                <span style={s.legendVal}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Performance */}
        <div style={{ ...s.card, flex: 2 }}>
          <div style={s.cardTitle}>Category Performance</div>
          <p style={s.cardSub}>Stock value by category — sourced from global productsList context</p>
          {categoryStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryStats} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
                <XAxis dataKey="category" tick={{ fill: '#8b9ab5', fontSize: 10 }} angle={-35} textAnchor="end" axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8b9ab5', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="totalValue" fill="#4f8ef7" radius={[4, 4, 0, 0]} name="Stock Value ($)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>⊞</div>
              <div>No product data in context yet.</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Visit the Analytics page to load products first.</div>
            </div>
          )}
        </div>
      </div>

      {/* Top Products Table */}
      {productsList.length > 0 && (
        <div style={s.card}>
          <div style={s.cardTitle}>Top Products by Stock Value</div>
          <table style={s.table}>
            <thead>
              <tr>
                {['Product', 'Category', 'Price', 'Stock', 'Total Value', 'Rating'].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...productsList].sort((a, b) => (b.price * b.stock) - (a.price * a.stock)).slice(0, 6).map(p => (
                <tr key={p.id} style={s.tr}
                  onMouseEnter={e => e.currentTarget.style.background = '#1f2d45'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={s.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={p.thumbnail} alt="" style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                      <span style={{ fontWeight: 500, fontSize: 13 }}>{p.title?.substring(0, 24)}{p.title?.length > 24 ? '…' : ''}</span>
                    </div>
                  </td>
                  <td style={s.td}><span style={s.catBadge}>{p.category}</span></td>
                  <td style={s.td}>${p.price}</td>
                  <td style={s.td}>{p.stock}</td>
                  <td style={s.td}><span style={{ color: '#10b981', fontWeight: 600 }}>${(p.price * p.stock).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></td>
                  <td style={s.td}><span style={{ color: '#f59e0b' }}>★ {p.rating}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { padding: '32px 28px' },
  header: { marginBottom: 20 },
  title: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14 },
  banner: { background: 'rgba(79,142,247,0.12)', border: '1px solid rgba(79,142,247,0.3)', borderRadius: 10, padding: '12px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 500, color: 'var(--accent)' },
  infoBanner: { background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 10, padding: '12px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#f59e0b' },
  bannerIcon: { fontSize: 16 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 },
  statCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: '20px 22px', border: '1px solid var(--border)' },
  statValue: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  statLabel: { color: 'var(--text-secondary)', fontSize: 13 },
  contextTag: { fontSize: 10, background: 'rgba(79,142,247,0.1)', color: 'var(--accent)', padding: '2px 7px', borderRadius: 20, letterSpacing: '0.05em' },
  chartsRow: { display: 'flex', gap: 16, marginBottom: 20 },
  card: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: '22px 24px', border: '1px solid var(--border)', flex: 1 },
  cardTitle: { fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16, marginBottom: 4 },
  cardSub: { color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 },
  legend: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: '50%' },
  legendLabel: { flex: 1, fontSize: 13, color: 'var(--text-secondary)' },
  legendVal: { fontSize: 13, fontWeight: 600 },
  emptyState: { textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)', fontSize: 14 },
  emptyIcon: { fontSize: 32, marginBottom: 12, color: 'var(--text-muted)' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: 16 },
  th: { textAlign: 'left', padding: '10px 14px', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', borderBottom: '1px solid var(--border)' },
  tr: { transition: 'background 0.1s', cursor: 'default' },
  td: { padding: '12px 14px', fontSize: 13, borderBottom: '1px solid rgba(30,45,69,0.5)', color: 'var(--text-primary)' },
  catBadge: { fontSize: 11, background: 'rgba(124,58,237,0.1)', color: '#7c3aed', padding: '3px 8px', borderRadius: 20 },
};
