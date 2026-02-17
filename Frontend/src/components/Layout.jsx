import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/logo.png';

/* Full nav tree — items will be filtered by allowed menus */
const allNavItems = [
  { section: 'Home', items: [
    { to: '/home', label: 'Home', icon: 'bi-house-door-fill' },
  ]},
  { section: 'Master Data', items: [
    { to: '/skus', label: 'SKU Master', icon: 'bi-box-seam' },
    { to: '/suppliers', label: 'Supplier Master', icon: 'bi-truck' },
  ]},
  { section: 'Procurement', items: [
    { to: '/purchase-orders', label: 'Purchase Orders', icon: 'bi-cart' },
    { to: '/grn', label: 'Goods Received Note', icon: 'bi-box-arrow-in-down' },
  ]},
  { section: 'Distribution', items: [
    { to: '/routes', label: 'Delivery Routes', icon: 'bi-signpost-2' },
    { to: '/mrns', label: 'Material Requests', icon: 'bi-clipboard-plus' },
    { to: '/aod', label: 'AOD Issue', icon: 'bi-box-arrow-up' },
  ]},
  { section: 'Pricing', items: [
    { to: '/price-circulars', label: 'Price Circulars', icon: 'bi-tags' },
  ]},
  { section: 'Sales', items: [
    { to: '/customers', label: 'Loyalty Registration', icon: 'bi-people' },
    { to: '/invoices', label: 'Sales Invoices', icon: 'bi-receipt' },
  ]},
  { section: 'Reports', items: [
    { to: '/reports', label: 'Reports', icon: 'bi-bar-chart-line' },
  ]},
  { section: 'Administration', items: [
    { to: '/user-management', label: 'User Management', icon: 'bi-person-gear' },
  ]},
];

const pageTitle = {
  '/home': 'Home',
  '/skus': 'SKU Master',
  '/suppliers': 'Supplier Master',
  '/purchase-orders': 'Purchase Orders',
  '/grn': 'Goods Received Note',
  '/routes': 'Delivery Routes',
  '/mrns': 'Material Request Note',
  '/aod': 'Advice of Dispatch Note',
  '/customers': 'Loyalty Registration',
  '/invoices': 'Sales Invoices',
  '/price-circulars': 'Price Circulars',
  '/reports': 'Reports',
  '/user-management': 'User Management',
};

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, allowedRoutes } = useAuth();
  const title = pageTitle[location.pathname] || 'Dashboard';

  /* Filter nav items — only show sections/items the user has menu access to */
  /* /home is always visible */
  const navItems = allNavItems
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.to === '/home' || allowedRoutes.includes(item.to)),
    }))
    .filter((group) => group.items.length > 0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.displayName || user?.userName || 'User';
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <div style={{ display: 'flex' }}>
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img src={logoImg} alt="Classic Electronics" className="sidebar-brand-logo" />
          <div className="sidebar-brand-text">
            <span className="brand-name">Classic ERP</span>
            <span className="brand-sub">Electronics</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((group) => (
            <div key={group.section}>
              <div className="sidebar-section-label">{group.section}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                >
                  <i className={`bi ${item.icon}`}></i>
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textAlign: 'center' }}>
              <i className="bi bi-geo-alt-fill" style={{ marginRight: 4 }}></i>
              {user.locationCode}
            </div>
          )}
          © 2026 Classic Electronics System
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <div className="breadcrumb-area">
              <span className="bc-home" onClick={() => navigate('/home')} style={{ cursor: 'pointer' }}><i className="bi bi-house-door"></i></span>
              <span className="bc-sep"><i className="bi bi-chevron-right"></i></span>
              <span className="bc-current">{title}</span>
            </div>
          </div>
          <div className="topbar-right">
            {user && (
              <div className="topbar-user-info" style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  <i className="bi bi-geo-alt-fill" style={{ color: 'var(--accent)', marginRight: 3 }}></i>
                  {user.locationCode}
                </span>
                <span style={{ color: 'var(--border)', fontSize: '0.7rem' }}>|</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                  {displayName}
                </span>
              </div>
            )}
            <button className="topbar-icon-btn" title="Notifications">
              <i className="bi bi-bell"></i>
            </button>
            <button className="topbar-icon-btn" title="Logout" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i>
            </button>
            <div className="topbar-avatar" title={displayName}>{initials}</div>
          </div>
        </header>
        <div className="page-body">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
