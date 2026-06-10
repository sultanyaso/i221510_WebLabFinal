import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useDashboard } from '../context/DashboardContext';

const TIME_OPTIONS = ['24 hours', '7 days', '30 days', '12 months'];

const analyticsData = {
  '24 hours': [
    { label: '00:00', visitors: 120, revenue: 450, pageviews: 980 },
    { label: '04:00', visitors: 60, revenue: 210, pageviews: 430 },
    { label: '08:00', visitors: 340, revenue: 1200, pageviews: 2100 },
    { label: '12:00', visitors: 680, revenue: 2400, pageviews: 4300 },
    { label: '16:00', visitors: 520, revenue: 1900, pageviews: 3200 },
    { label: '20:00', visitors: 390, revenue: 1400, pageviews: 2500 },
  ],
  '7 days': [
    { label: 'Mon', visitors: 1200, revenue: 4500, pageviews: 9800 },
    { label: 'Tue', visitors: 1850, revenue: 6700, pageviews: 14200 },
    { label: 'Wed', visitors: 1600, revenue: 5800, pageviews: 11900 },
    { label: 'Thu', visitors: 2100, revenue: 7800, pageviews: 16400 },
    { label: 'Fri', visitors: 2400, revenue: 9200, pageviews: 19800 },
    { label: 'Sat', visitors: 1900, revenue: 7100, pageviews: 15600 },
    { label: 'Sun', visitors: 1400, revenue: 5200, pageviews: 11200 },
  ],
  '30 days': Array.from({ length: 10 }, (_, i) => ({
    label: `Day ${i * 3 + 1}`,
    visitors: 1000 + Math.floor(Math.random() * 2000),
    revenue: 3000 + Math.floor(Math.random() * 8000),
    pageviews: 8000 + Math.floor(Math.random() * 20000),
  })),
  '12 months': [
    { label: 'Jan', visitors: 32000, revenue: 120000, pageviews: 280000 },
    { label: 'Feb', visitors: 28000, revenue: 105000, pageviews: 240000 },
    { label: 'Mar', visitors: 38000, revenue: 145000, pageviews: 320000 },
    { label: 'Apr', visitors: 42000, revenue: 160000, pageviews: 360000 },
    { label: 'May', visitors: 46000, revenue: 178000, pageviews: 400000 },
    { label: 'Jun', visitors: 51000, revenue: 195000, pageviews: 445000 },
    { label: 'Jul', visitors: 48000, revenue: 182000, pageviews: 420000 },
    { label: 'Aug', visitors: 54000, revenue: 210000, pageviews: 468000 },
    { label: 'Sep', visitors: 58000, revenue: 228000, pageviews: 502000 },
    { label: 'Oct', visitors: 62000, revenue: 245000, pageviews: 540000 },
    { label: 'Nov', visitors: 71000, revenue: 285000, pageviews: 618000 },
    { label: 'Dec', visitors: 68000, revenue: 268000, pageviews: 592000 },
  ],
};

const kpiConfig = [
  { label: 'Unique Visitors', key: 'visitors', format: v => v.toLocaleString(), color: '#4f8ef7', icon: '◈', change: '+12.4%' },
  { label: 'Total Pageviews', key: 'pageviews', format: v => v.toLocaleString(), color: '#7c3aed', icon: '◎', change: '+8.7%' },
  { label: 'Bounce Rate', value: '34.2%', color: '#10b981', icon: '⊞', change: '-2.1%' },
  { label: 'Visit Duration', value: '4m 32s', color: '#f59e0b', icon: '⊳', change: '+0.8%' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8, padding: '10px 14px' }}>
        <div style={{ color: '#8b9ab5', fontSize: 12, marginBottom: 6 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontSize: 13, fontWeight: 500 }}>
            {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const { timeRange, setTimeRange, setProductsList } = useDashboard();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const chartData = analyticsData[timeRange] || analyticsData['30 days'];

  useEffect(() => {
    setLoading(true);
    fetch('https://dummyjson.com/products?limit=7')
      .then(r => r.json())
      .then(data => {
        setOrders(data.products || []);
        setProductsList(data.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [setProductsList]);

  const totalVisitors = chartData.reduce((s, d) => s + d.visitors, 0);
  const totalPageviews = chartData.reduce((s, d) => s + d.pageviews, 0);

  const kpis = kpiConfig.map(k => ({
    ...k,
    displayValue: k.value || (k.key === 'visitors' ? totalVisitors.toLocaleString() : totalPageviews.toLocaleString()),
  }));

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Analytics Dashboard</h1>
          <p style={s.subtitle}>Real-time performance overview</p>
        </div>
        <div style={s.timeFilters}>
          {TIME_OPTIONS.map(opt => (
            <button
              key={opt}
              onClick={() => setTimeRange(opt)}
              style={{ ...s.timeBtn, ...(timeRange === opt ? s.timeBtnActive : {}) }}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div style={s.kpiGrid}>
        {kpis.map((kpi, i) => (
          <div key={i} style={{ ...s.kpiCard, borderTop: `3px solid ${kpi.color}` }}>
            <div style={s.kpiTop}>
              <span style={{ ...s.kpiIcon, color: kpi.color }}>{kpi.icon}</span>
              <span style={{ ...s.kpiChange, color: kpi.change.startsWith('-') ? '#ef4444' : '#10b981' }}>
                {kpi.change}
              </span>
            </div>
            <div style={s.kpiValue}>{kpi.displayValue}</div>
            <div style={s.kpiLabel}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={s.chartsRow}>
        <div style={{ ...s.card, flex: 2 }}>
          <div style={s.cardHeader}>
            <span style={s.cardTitle}>Revenue & Visitors</span>
            <span style={s.cardBadge}>Live</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
              <XAxis dataKey="label" tick={{ fill: '#8b9ab5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b9ab5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#8b9ab5' }} />
              <Line type="monotone" dataKey="revenue" stroke="#4f8ef7" strokeWidth={2.5} dot={false} name="Revenue ($)" />
              <Line type="monotone" dataKey="visitors" stroke="#7c3aed" strokeWidth={2.5} dot={false} name="Visitors" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ ...s.card, flex: 1 }}>
          <div style={s.cardHeader}>
            <span style={s.cardTitle}>Active Users Line</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
              <XAxis dataKey="label" tick={{ fill: '#8b9ab5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b9ab5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="visitors" fill="#10b981" radius={[4, 4, 0, 0]} name="Active Users" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div style={s.card}>
        <div style={s.cardHeader}>
          <span style={s.cardTitle}>Recent Orders</span>
          <span style={s.cardSub}>Initial 7 items from API</span>
        </div>
        {loading ? (
          <div style={s.loading}>
            <div style={s.spinner} />
            <span>Fetching orders from API…</span>
          </div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>
                {['ID', 'Product', 'Category', 'Price', 'Stock', 'Rating', 'Action'].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(p => (
                <tr
                  key={p.id}
                  style={s.tr}
                  onMouseEnter={e => e.currentTarget.style.background = '#1f2d45'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={s.td}><span style={s.idBadge}>#{p.id}</span></td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={p.thumbnail} alt="" style={s.thumb} onError={e => e.target.style.display = 'none'} />
                      <span style={{ fontWeight: 500, fontSize: 13 }}>{p.title?.substring(0, 28)}{p.title?.length > 28 ? '…' : ''}</span>
                    </div>
                  </td>
                  <td style={s.td}><span style={s.catBadge}>{p.category}</span></td>
                  <td style={s.td}><span style={{ color: '#10b981', fontWeight: 600 }}>${p.price}</span></td>
                  <td style={s.td}>{p.stock}</td>
                  <td style={s.td}>
                    <span style={{ ...s.rating, color: p.rating >= 4.5 ? '#f59e0b' : p.rating >= 4 ? '#10b981' : '#8b9ab5' }}>
                      ★ {p.rating}
                    </span>
                  </td>
                  <td style={s.td}>
                    <button onClick={() => navigate('/products', { state: { highlight: p.id } })} style={s.viewBtn}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { padding: '32px 28px', minHeight: '100vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 },
  title: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14 },
  timeFilters: { display: 'flex', gap: 6, background: 'var(--bg-card)', padding: 4, borderRadius: 10, border: '1px solid var(--border)' },
  timeBtn: { padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', background: 'transparent', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500, transition: 'all 0.15s' },
  timeBtnActive: { background: 'var(--accent)', color: '#fff' },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 },
  kpiCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: '20px 22px', border: '1px solid var(--border)' },
  kpiTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  kpiIcon: { fontSize: 20 },
  kpiChange: { fontSize: 12, fontWeight: 600 },
  kpiValue: { fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  kpiLabel: { color: 'var(--text-secondary)', fontSize: 13 },
  chartsRow: { display: 'flex', gap: 16, marginBottom: 20 },
  card: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: '22px 24px', border: '1px solid var(--border)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  cardTitle: { fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16 },
  cardBadge: { fontSize: 11, fontWeight: 600, color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '3px 8px', borderRadius: 20, letterSpacing: '0.05em' },
  cardSub: { fontSize: 12, color: 'var(--text-muted)' },
  loading: { display: 'flex', alignItems: 'center', gap: 12, padding: '40px 0', justifyContent: 'center', color: 'var(--text-secondary)' },
  spinner: { width: 20, height: 20, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '10px 14px', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', borderBottom: '1px solid var(--border)' },
  tr: { transition: 'background 0.1s', cursor: 'pointer' },
  td: { padding: '12px 14px', fontSize: 13, borderBottom: '1px solid rgba(30,45,69,0.5)', color: 'var(--text-primary)' },
  idBadge: { color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 12 },
  thumb: { width: 36, height: 36, objectFit: 'cover', borderRadius: 6, background: 'var(--bg-card2)' },
  catBadge: { fontSize: 11, background: 'rgba(79,142,247,0.1)', color: 'var(--accent)', padding: '3px 8px', borderRadius: 20 },
  rating: { fontWeight: 600, fontSize: 13 },
  viewBtn: { padding: '5px 12px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--accent)', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 500 },
};
