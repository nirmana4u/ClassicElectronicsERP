import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import priceCircularService from '../services/priceCircularService';
import PriceCircularTable from '../components/priceCirculars/PriceCircularTable';
import PriceCircularFormModal from '../components/priceCirculars/PriceCircularFormModal';
import PriceCircularViewModal from '../components/priceCirculars/PriceCircularViewModal';

export default function PriceCircularMaster() {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [showView, setShowView] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [circularNoSearch, setCircularNoSearch] = useState('');

  // ── Fetch ──
  const fetchCirculars = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await priceCircularService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setCirculars(data);
    } catch (err) {
      toast.error('Failed to load price circulars: ' + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCirculars(); }, [fetchCirculars]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = circulars.length;
    const pending = circulars.filter((c) => c.status === 'P').length;
    const active = circulars.filter((c) => c.status === 'A').length;
    const cancelled = circulars.filter((c) => c.status === 'C').length;
    const expired = circulars.filter((c) => c.status === 'E').length;
    return { total, pending, active, cancelled, expired };
  }, [circulars]);

  // ── Filter ──
  const filteredCirculars = useMemo(() => {
    let filtered = circulars;
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.circularNo.toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          (c.createdBy || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [circulars, searchText, statusFilter]);

  // ── Handlers ──
  const handleNew = () => {
    setEditData(null);
    setShowForm(true);
  };

  const handleSave = async (dto) => {
    setSaving(true);
    try {
      if (editData) {
        const result = await priceCircularService.update(editData.circularNo, dto);
        toast.success(`Price Circular ${result.circularNo} updated successfully`);
      } else {
        const result = await priceCircularService.create(dto);
        toast.success(`Price Circular ${result.circularNo} created successfully`);
      }
      setShowForm(false);
      setEditData(null);
      fetchCirculars();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to save circular');
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (pc) => {
    try {
      const detailed = await priceCircularService.getByNo(pc.circularNo);
      setViewItem(detailed);
      setShowView(true);
    } catch {
      setViewItem(pc);
      setShowView(true);
    }
  };

  const handleEdit = async (pc) => {
    try {
      const detailed = await priceCircularService.getByNo(pc.circularNo);
      setEditData(detailed);
      setShowView(false);
      setShowForm(true);
    } catch (err) {
      toast.error('Failed to load circular for editing: ' + (err.response?.data || err.message));
    }
  };

  const handleApprove = async (pc) => {
    if (!window.confirm(`Are you sure you want to approve circular "${pc.circularNo}"?`)) return;
    try {
      await priceCircularService.approve(pc.circularNo, { approvedBy: userName });
      toast.success(`Circular ${pc.circularNo} approved`);
      setShowView(false);
      fetchCirculars();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  const handleCancel = async (pc) => {
    if (!window.confirm(`Are you sure you want to cancel circular "${pc.circularNo}"? This cannot be undone.`)) return;
    try {
      await priceCircularService.cancel(pc.circularNo, { actionBy: userName });
      toast.success(`Circular ${pc.circularNo} cancelled`);
      setShowView(false);
      fetchCirculars();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  const handleExpire = async (pc) => {
    if (!window.confirm(`Are you sure you want to expire circular "${pc.circularNo}"?`)) return;
    try {
      await priceCircularService.expire(pc.circularNo, { actionBy: userName });
      toast.success(`Circular ${pc.circularNo} expired`);
      setShowView(false);
      fetchCirculars();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  const handleSearchByNo = async () => {
    if (!circularNoSearch.trim()) return;
    try {
      const pc = await priceCircularService.getByNo(circularNoSearch.trim());
      setViewItem(pc);
      setShowView(true);
    } catch (err) {
      if (err.response?.status === 404) {
        toast.warning(`Circular "${circularNoSearch}" not found`);
      } else {
        toast.error(err.response?.data || err.message);
      }
    }
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Price Circulars</h2>
          <p>Create and manage price circulars for SKU pricing</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNew}>
          <i className="bi bi-plus-lg"></i>
          New Price Circular
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-tags"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Circulars</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon amber"><i className="bi bi-pencil-square"></i></div>
          <div className="stat-card-info">
            <h3>{stats.pending}</h3>
            <span>Pending</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green"><i className="bi bi-check-circle"></i></div>
          <div className="stat-card-info">
            <h3>{stats.active}</h3>
            <span>Active</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon red"><i className="bi bi-x-circle"></i></div>
          <div className="stat-card-info">
            <h3>{stats.cancelled}</h3>
            <span>Cancelled</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: '#f1f5f9', color: '#64748b' }}><i className="bi bi-clock-history"></i></div>
          <div className="stat-card-info">
            <h3>{stats.expired}</h3>
            <span>Expired</span>
          </div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <i className="bi bi-search search-icon"></i>
            <input
              type="text"
              placeholder="Search by circular no, description, created by…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText && (
              <button className="search-clear" onClick={() => setSearchText('')}>
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>

          {[{ key: 'ALL', label: 'All', icon: 'bi-funnel' },
            { key: 'P', label: 'Pending', icon: 'bi-pencil' },
            { key: 'A', label: 'Active', icon: 'bi-check' },
            { key: 'C', label: 'Cancelled', icon: 'bi-x' },
            { key: 'E', label: 'Expired', icon: 'bi-clock' }].map((st) => (
            <label
              key={st.key}
              className={'filter-chip' + (statusFilter === st.key ? ' active' : '')}
              onClick={() => setStatusFilter(st.key)}
            >
              <i className={`bi ${st.icon}`}></i>
              {st.label}
            </label>
          ))}
        </div>

        <div className="toolbar-right" style={{ display: 'flex', gap: 8 }}>
          <div className="search-box" style={{ maxWidth: 200 }}>
            <i className="bi bi-hash search-icon"></i>
            <input
              type="text"
              placeholder="Circular No…"
              value={circularNoSearch}
              onChange={(e) => setCircularNoSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchByNo()}
            />
          </div>
          <button className="btn-secondary-erp" onClick={handleSearchByNo} title="Lookup by Circular No">
            <i className="bi bi-search"></i>
            Lookup
          </button>
          <button className="btn-secondary-erp" onClick={fetchCirculars} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <PriceCircularTable
        circulars={filteredCirculars}
        loading={loading}
        onView={handleView}
        onApprove={handleApprove}
        onCancel={handleCancel}
        onExpire={handleExpire}
      />

      {/* ── Modals ── */}
      {showForm && (
        <PriceCircularFormModal
          show={showForm}
          saving={saving}
          editData={editData}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditData(null); }}
        />
      )}

      {showView && viewItem && (
        <PriceCircularViewModal
          show={showView}
          circular={viewItem}
          onClose={() => setShowView(false)}
          onApprove={handleApprove}
          onCancel={handleCancel}
          onExpire={handleExpire}
          onEdit={handleEdit}
        />
      )}
    </>
  );
}
