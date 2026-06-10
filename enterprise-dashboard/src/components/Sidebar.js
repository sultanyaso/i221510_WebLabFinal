import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Analytics', icon: '◈' },
  { path: '/products', label: 'Products', icon: '⊞' },
  { path: '/add-product', label: 'Add Product', icon: '⊕' },
  { path: '/ecommerce', label: 'E-Commerce', icon: '◎' },
  { path: '/logistics', label: 'Logistics', icon: '⊳' },
];

export default function Sidebar() {
  const location = useLocation();
  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={styles.logoIcon}>⬡</span>
        <div>
          <div style={styles.logoText}>NexAdmin</div>
          <div style={styles.logoSub}>Enterprise Suite</div>
        </div>
      </div>
      <nav style={styles.nav}>
        <div style={styles.navLabel}>MAIN NAVIGATION</div>
        {navItems.map(item => {
          const active = location.pathname === item.path;
          return (
            <NavLink key={item.path} to={item.path} style={{ textDecoration: 'none' }}>
              <div style={{ ...styles.navItem, ...(active ? styles.navActive : {}) }}>
                {active && <div style={styles.activeBar} />}
                <span style={{ ...styles.navIcon, ...(active ? styles.navIconActive : {}) }}>
                  {item.icon}
                </span>
                <span style={{ ...styles.navLabel2, ...(active ? styles.navLabelActive : {}) }}>
                  {item.label}
                </span>
                {active && <div style={styles.activeDot} />}
              </div>
            </NavLink>
          );
        })}
      </nav>
      <div style={styles.sidebarFooter}>
        <div style={styles.avatar}>AD</div>
        <div>
          <div style={styles.adminName}>Admin User</div>
          <div style={styles.adminRole}>Super Admin</div>
        </div>
        <div style={styles.statusDot} />
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 240,
    minHeight: '100vh',
    background: 'var(--bg-card)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 100,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '28px 24px 24px',
    borderBottom: '1px solid var(--border)',
  },
  logoIcon: {
    fontSize: 28,
    color: 'var(--accent)',
    lineHeight: 1,
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 18,
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  logoSub: {
    fontSize: 11,
    color: 'var(--text-muted)',
    letterSpacing: '0.05em',
  },
  nav: {
    flex: 1,
    padding: '20px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  navLabel: {
    fontSize: 10,
    color: 'var(--text-muted)',
    letterSpacing: '0.1em',
    padding: '0 12px',
    marginBottom: 8,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '11px 12px',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    position: 'relative',
    transition: 'background 0.15s',
    color: 'var(--text-secondary)',
  },
  navActive: {
    background: 'rgba(79,142,247,0.1)',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: '20%',
    bottom: '20%',
    width: 3,
    background: 'var(--accent)',
    borderRadius: '0 2px 2px 0',
  },
  navIcon: {
    fontSize: 16,
    width: 20,
    textAlign: 'center',
  },
  navIconActive: {
    color: 'var(--accent)',
  },
  navLabel2: {
    fontSize: 14,
    fontWeight: 500,
    flex: 1,
  },
  navLabelActive: {
    color: 'var(--accent)',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: 'var(--accent)',
  },
  sidebarFooter: {
    padding: '16px 20px',
    borderTop: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 700,
    color: '#fff',
  },
  adminName: {
    fontSize: 13,
    fontWeight: 600,
  },
  adminRole: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'var(--accent3)',
    marginLeft: 'auto',
    boxShadow: '0 0 6px var(--accent3)',
  },
};
