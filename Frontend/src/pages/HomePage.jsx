import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';

/* ── Quick-access cards config ── */
const quickLinks = [
  { to: '/invoices',        label: 'New Invoice',       icon: 'bi-receipt',             color: '#6366f1' },
  { to: '/purchase-orders', label: 'Purchase Orders',   icon: 'bi-cart',                color: '#0ea5e9' },
  { to: '/grn',             label: 'Goods Received Note',     icon: 'bi-box-arrow-in-down',   color: '#10b981' },
  { to: '/mrns',            label: 'Material Requests', icon: 'bi-clipboard-plus',      color: '#f59e0b' },
  { to: '/reports',         label: 'Reports',           icon: 'bi-bar-chart-line',      color: '#ec4899' },
  { to: '/skus',            label: 'SKU Master',        icon: 'bi-box-seam',            color: '#8b5cf6' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getDateString() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

export default function HomePage() {
  const { user, allowedRoutes } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.displayName || user?.userName || 'User';
  const firstName = displayName.split(' ')[0];
  const locationCode = user?.locationCode || '—';

  // filter quick links to only show allowed routes
  const visibleLinks = quickLinks.filter((l) => allowedRoutes.includes(l.to));

  return (
    <div className="home-page">

      {/* ── Hero Banner ── */}
      <div className="home-hero">
        <div className="home-hero-bg"></div>
        <div className="home-hero-content">
          <div className="home-hero-left">
            <img src={logoImg} alt="Classic Electronics" className="home-hero-logo" />
            <div>
              <h1 className="home-hero-greeting">{getGreeting()}, {firstName}!</h1>
              <p className="home-hero-sub">Welcome to <strong>Classic Electronics System</strong></p>
              <div className="home-hero-meta">
                <span><i className="bi bi-geo-alt-fill"></i> {locationCode}</span>
                <span><i className="bi bi-calendar3"></i> {getDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

          <div className="home-body">
            <br></br>
    <br></br>
        <br></br>
          </div>

      {/* ── Footer ── */}
      <div className="home-footer">
        <img src={logoImg} alt="Classic Electronics" className="home-footer-logo" />
        <span>Classic Electronics System v1.0</span>
        <span className="home-footer-dot">•</span>
        <span>© 2026 All rights reserved</span>
      </div>
    </div>
  );
}
