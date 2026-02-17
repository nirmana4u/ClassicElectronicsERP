import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import purchaseOrderService from '../services/purchaseOrderService';
import POTable from '../components/po/POTable';
import POFormModal from '../components/po/POFormModal';
import POViewModal from '../components/po/POViewModal';

export default function PurchaseOrderMaster() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewPo, setViewPo] = useState(null);
  const [showView, setShowView] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, DRAFT, APPROVED, CANCELLED
  const [poNumberSearch, setPoNumberSearch] = useState('');

  // ── Fetch ──
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await purchaseOrderService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setOrders(data);
    } catch (err) {
      toast.error('Failed to load purchase orders: ' + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = orders.length;
    const draft = orders.filter((o) => o.poStatus === 'P').length;
    const approved = orders.filter((o) => o.poStatus === 'A').length;
    const cancelled = orders.filter((o) => o.poStatus === 'C').length;
    const items = orders.reduce((s, o) => {
      const lineItems = o.items && o.items.$values ? o.items.$values : (o.items || []);
      return s + lineItems.length;
    }, 0);
    return { total, draft, approved, cancelled, items };
  }, [orders]);

  // ── Filter ──
  const filteredOrders = useMemo(() => {
    let filtered = orders;
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((o) => o.poStatus === statusFilter);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.poNumber.toLowerCase().includes(q) ||
          o.supplierCode.toLowerCase().includes(q) ||
          (o.poReference || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [orders, searchText, statusFilter]);

  // ── Handlers ──
  const handleNew = () => setShowForm(true);

  const handleSave = async (dto) => {
    setSaving(true);
    try {
      const created = await purchaseOrderService.create(dto);
      toast.success(`Purchase Order ${created.poNumber} created successfully`);
      setShowForm(false);
      fetchOrders();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to create PO');
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (po) => {
    try {
      // Fetch full detail with line items
      const detailed = await purchaseOrderService.getByNumber(po.poNumber);
      setViewPo(detailed);
      setShowView(true);
    } catch {
      // Fallback to what we have
      setViewPo(po);
      setShowView(true);
    }
  };

  const handleApprove = async (po) => {
    if (!window.confirm(`Are you sure you want to approve PO "${po.poNumber}"?`)) return;
    try {
      await purchaseOrderService.approve(po.id);
      toast.success(`PO ${po.poNumber} approved`);
      setShowView(false);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  const handleCancel = async (po) => {
    if (!window.confirm(`Are you sure you want to cancel PO "${po.poNumber}"? This cannot be undone.`)) return;
    try {
      await purchaseOrderService.cancel(po.id);
      toast.success(`PO ${po.poNumber} cancelled`);
      setShowView(false);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  const handleSearchByNumber = async () => {
    if (!poNumberSearch.trim()) return;
    try {
      const po = await purchaseOrderService.getByNumber(poNumberSearch.trim());
      setViewPo(po);
      setShowView(true);
    } catch (err) {
      if (err.response?.status === 404) {
        toast.warning(`PO "${poNumberSearch}" not found`);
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
          <h2>Purchase Orders</h2>
          <p>Create and manage purchase orders for suppliers</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNew}>
          <i className="bi bi-plus-lg"></i>
          New Purchase Order
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-cart"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Orders</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon amber"><i className="bi bi-pencil-square"></i></div>
          <div className="stat-card-info">
            <h3>{stats.draft}</h3>
            <span>Pending</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green"><i className="bi bi-check-circle"></i></div>
          <div className="stat-card-info">
            <h3>{stats.approved}</h3>
            <span>Approved</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon red"><i className="bi bi-x-circle"></i></div>
          <div className="stat-card-info">
            <h3>{stats.cancelled}</h3>
            <span>Cancelled</span>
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
              placeholder="Search by PO number, supplier, reference…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText && (
              <button className="search-clear" onClick={() => setSearchText('')}>
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>

          {/* Status filter chips */}
          {[{ key: 'ALL', label: 'All', icon: 'bi-funnel' }, { key: 'P', label: 'Pending', icon: 'bi-pencil' }, { key: 'A', label: 'Approved', icon: 'bi-check' }, { key: 'C', label: 'Cancelled', icon: 'bi-x' }].map((st) => (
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
          {/* Quick PO lookup */}
          <div className="search-box" style={{ maxWidth: 200 }}>
            <i className="bi bi-hash search-icon"></i>
            <input
              type="text"
              placeholder="PO Number…"
              value={poNumberSearch}
              onChange={(e) => setPoNumberSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchByNumber()}
            />
          </div>
          <button className="btn-secondary-erp" onClick={handleSearchByNumber} title="Lookup by PO number">
            <i className="bi bi-search"></i>
            Lookup
          </button>
          <button className="btn-secondary-erp" onClick={fetchOrders} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <POTable
        orders={filteredOrders}
        loading={loading}
        onView={handleView}
        onApprove={handleApprove}
        onCancel={handleCancel}
      />

      {/* ── Modals ── */}
      {showForm && (
        <POFormModal
          show={showForm}
          saving={saving}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

      {showView && viewPo && (
        <POViewModal
          show={showView}
          po={viewPo}
          onClose={() => setShowView(false)}
          onApprove={handleApprove}
          onCancel={handleCancel}
        />
      )}
    </>
  );
}
