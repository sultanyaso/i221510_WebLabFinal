import React, { useState, useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';

const SHIPMENTS = [
  { id: 'SHP-001', product: 'iPhone 15 Pro', carrier: 'FedEx', status: 'delivered', origin: 'New York', destination: 'Los Angeles', date: '2025-01-08', weight: '0.5 kg', tracking: 'FX9821345670' },
  { id: 'SHP-002', product: 'MacBook Air M2', carrier: 'UPS', status: 'in_transit', origin: 'Chicago', destination: 'Houston', date: '2025-01-09', weight: '1.4 kg', tracking: 'UPS7723456123' },
  { id: 'SHP-003', product: 'Samsung 4K TV', carrier: 'DHL', status: 'delayed', origin: 'Miami', destination: 'Seattle', date: '2025-01-07', weight: '15.2 kg', tracking: 'DHL4412309876' },
  { id: 'SHP-004', product: 'Nike Air Max', carrier: 'USPS', status: 'delivered', origin: 'Atlanta', destination: 'Boston', date: '2025-01-10', weight: '0.9 kg', tracking: 'USPS9934561234' },
  { id: 'SHP-005', product: 'Sony WH-1000XM5', carrier: 'FedEx', status: 'in_transit', origin: 'Denver', destination: 'Phoenix', date: '2025-01-09', weight: '0.3 kg', tracking: 'FX8891237654' },
  { id: 'SHP-006', product: 'Dyson V15 Vacuum', carrier: 'UPS', status: 'delayed', origin: 'Portland', destination: 'Nashville', date: '2025-01-06', weight: '3.8 kg', tracking: 'UPS6612347890' },
  { id: 'SHP-007', product: 'iPad Pro 12.9"', carrier: 'DHL', status: 'delivered', origin: 'San Francisco', destination: 'Dallas', date: '2025-01-10', weight: '0.7 kg', tracking: 'DHL2291234560' },
  { id: 'SHP-008', product: 'LG OLED Monitor', carrier: 'FedEx', status: 'in_transit', origin: 'Detroit', destination: 'Minneapolis', date: '2025-01-09', weight: '6.5 kg', tracking: 'FX7712389012' },
  { id: 'SHP-009', product: 'Bose SoundBar 700', carrier: 'USPS', status: 'delayed', origin: 'Baltimore', destination: 'Salt Lake City', date: '2025-01-05', weight: '2.2 kg', tracking: 'USPS8823451234' },
  { id: 'SHP-010', product: 'Canon EOS R6', carrier: 'UPS', status: 'delivered', origin: 'Las Vegas', destination: 'Orlando', date: '2025-01-10', weight: '1.1 kg', tracking: 'UPS5534562345' },
  { id: 'SHP-011', product: 'Dell XPS 15', carrier: 'DHL', status: 'in_transit', origin: 'Columbus', destination: 'Raleigh', date: '2025-01-08', weight: '1.9 kg', tracking: 'DHL7712345098' },
  { id: 'SHP-012', product: 'GoPro HERO 12', carrier: 'FedEx', status: 'delayed', origin: 'Austin', destination: 'Tucson', date: '2025-01-07', weight: '0.2 kg', tracking: 'FX3321098765' },
];

const STATUS_CONFIG = {
  delivered: { label: 'Delivered', color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: '✓' },
  in_transit: { label: 'In Transit', color: '#4f8ef7', bg: 'rgba(79,142,247,0.1)', icon: '→' },
  delayed: { label: 'Delayed', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: '⚠' },
};

export default function Logistics() {
  const { logisticFilters, setLogisticFilters } = useDashboard();
  const [statusFilter, setStatusFilter] = useState('all');
  const [carrierFilter, setCarrierFilter] = useState('all');

  const counts = useMemo(() => ({
    all: SHIPMENTS.length,
    delivered: SHIPMENTS.filter(s => s.status === 'delivered').length,
    in_transit: SHIPMENTS.filter(s => s.status === 'in_transit').length,
    delayed: SHIPMENTS.filter(s => s.status === 'delayed').length,
  }), []);

  const carriers = ['all', ...new Set(SHIPMENTS.map(s => s.carrier))];

  const filtered = useMemo(() => SHIPMENTS.filter(s => {
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchCarrier = carrierFilter === 'all' || s.carrier === carrierFilter;
    return matchStatus && matchCarrier;
  }), [statusFilter, carrierFilter]);

  const handleDelayedClick = () => {
    setStatusFilter('delayed');
    setLogisticFilters({ ...logisticFilters, status: 'delayed' });
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Logistics</h1>
          <p style={s.subtitle}>Shipment tracking matrix — handcoded JSON data</p>
        </div>
      </div>

      {/* Summary Boxes */}
      <div style={s.summaryGrid}>
        {[
          { key: 'all', label: 'All Shipments', icon: '⊞', color: '#8b9ab5' },
          { key: 'delivered', label: 'Delivered', icon: '✓', color: '#10b981' },
          { key: 'in_transit', label: 'In Transit', icon: '→', color: '#4f8ef7' },
          { key: 'delayed', label: 'Delayed', icon: '⚠', color: '#ef4444' },
        ].map(item => (
          <div
            key={item.key}
            onClick={item.key === 'delayed' ? handleDelayedClick : () => setStatusFilter(item.key)}
            style={{
              ...s.summaryCard,
              border: `1px solid ${statusFilter === item.key ? item.color : 'var(--border)'}`,
              cursor: 'pointer',
              borderTop: `3px solid ${item.color}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 18, color: item.color }}>{item.icon}</span>
              {item.key === 'delayed' && (
                <span style={s.filterHint}>Click to filter</span>
              )}
            </div>
            <div style={{ ...s.summaryCount, color: item.color }}>{counts[item.key]}</div>
            <div style={s.summaryLabel}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filtersRow}>
        <div style={s.filterGroup}>
          <span style={s.filterLabel}>STATUS</span>
          <div style={s.filterBtns}>
            {['all', 'delivered', 'in_transit', 'delayed'].map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                style={{
                  ...s.filterBtn,
                  ...(statusFilter === st ? {
                    background: STATUS_CONFIG[st]?.color || 'var(--accent)',
                    color: '#fff',
                    borderColor: STATUS_CONFIG[st]?.color || 'var(--accent)',
                  } : {}),
                }}
              >
                {st === 'all' ? 'All' : STATUS_CONFIG[st].label}
              </button>
            ))}
          </div>
        </div>
        <div style={s.filterGroup}>
          <span style={s.filterLabel}>CARRIER</span>
          <div style={s.filterBtns}>
            {carriers.map(c => (
              <button
                key={c}
                onClick={() => setCarrierFilter(c)}
                style={{ ...s.filterBtn, ...(carrierFilter === c ? { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' } : {}) }}
              >
                {c === 'all' ? 'All Carriers' : c}
              </button>
            ))}
          </div>
        </div>
        <div style={s.resultCount}>
          Showing <strong>{filtered.length}</strong> of {SHIPMENTS.length} shipments
        </div>
      </div>

      {/* Table */}
      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>
              {['Shipment ID', 'Product', 'Carrier', 'Status', 'Origin → Destination', 'Date', 'Weight', 'Tracking'].map(h => (
                <th key={h} style={s.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(shipment => {
              const st = STATUS_CONFIG[shipment.status];
              return (
                <tr key={shipment.id} style={s.tr}
                  onMouseEnter={e => e.currentTarget.style.background = '#1f2d45'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={s.td}><span style={s.idBadge}>{shipment.id}</span></td>
                  <td style={s.td}><span style={{ fontWeight: 500, fontSize: 13 }}>{shipment.product}</span></td>
                  <td style={s.td}>
                    <span style={s.carrierBadge}>{shipment.carrier}</span>
                  </td>
                  <td style={s.td}>
                    <span style={{ ...s.statusBadge, color: st.color, background: st.bg }}>
                      {st.icon} {st.label}
                    </span>
                  </td>
                  <td style={s.td}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                      {shipment.origin} <span style={{ color: 'var(--accent)' }}>→</span> {shipment.destination}
                    </span>
                  </td>
                  <td style={s.td}><span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{shipment.date}</span></td>
                  <td style={s.td}>{shipment.weight}</td>
                  <td style={s.td}><code style={s.trackCode}>{shipment.tracking}</code></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={s.emptyState}>No shipments match the current filters.</div>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { padding: '32px 28px' },
  header: { marginBottom: 24 },
  title: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14 },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 },
  summaryCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: '20px 22px', transition: 'all 0.15s' },
  filterHint: { fontSize: 10, color: '#ef4444', letterSpacing: '0.05em', background: 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: 20 },
  summaryCount: { fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 4 },
  summaryLabel: { color: 'var(--text-secondary)', fontSize: 13 },
  filtersRow: { display: 'flex', gap: 24, alignItems: 'center', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 20px', marginBottom: 20, flexWrap: 'wrap' },
  filterGroup: { display: 'flex', alignItems: 'center', gap: 10 },
  filterLabel: { fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', whiteSpace: 'nowrap' },
  filterBtns: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  filterBtn: { padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 500, transition: 'all 0.15s', whiteSpace: 'nowrap' },
  resultCount: { marginLeft: 'auto', fontSize: 13, color: 'var(--text-secondary)' },
  card: { background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 900 },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' },
  tr: { transition: 'background 0.1s' },
  td: { padding: '13px 16px', fontSize: 13, borderBottom: '1px solid rgba(30,45,69,0.5)', color: 'var(--text-primary)', whiteSpace: 'nowrap' },
  idBadge: { fontFamily: 'monospace', fontSize: 12, color: 'var(--accent)', fontWeight: 600 },
  carrierBadge: { fontSize: 11, background: 'rgba(124,58,237,0.1)', color: '#7c3aed', padding: '3px 8px', borderRadius: 20 },
  statusBadge: { fontSize: 12, padding: '4px 10px', borderRadius: 20, fontWeight: 600 },
  trackCode: { fontSize: 11, fontFamily: 'monospace', color: 'var(--text-muted)', background: 'var(--bg-deep)', padding: '3px 7px', borderRadius: 4 },
  emptyState: { textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' },
};
