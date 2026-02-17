import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import customerService from '../services/customerService';
import CustomerTable from '../components/customers/CustomerTable';
import CustomerViewModal from '../components/customers/CustomerViewModal';
import CustomerFormModal from '../components/customers/CustomerFormModal';

export default function CustomerMaster() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // View modal
  const [showView, setShowView] = useState(false);
  const [viewCustomer, setViewCustomer] = useState(null);

  // Form modal
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loyaltyFilter, setLoyaltyFilter] = useState('ALL');

  // ── Fetch ──
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await customerService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setCustomers(data);
    } catch (err) {
      toast.error('Failed to load customers: ' + (err.message || err.response?.data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((c) => c.isActive).length;
    const inactive = customers.filter((c) => !c.isActive).length;
    const withLoyalty = customers.filter((c) => c.loyaltyCardNo).length;
    const totalPoints = customers.reduce((s, c) => s + (c.totalPoints || 0), 0);
    const availablePoints = customers.reduce((s, c) => s + ((c.totalPoints || 0) - (c.redeemPoints || 0)), 0);
    return { total, active, inactive, withLoyalty, totalPoints, availablePoints };
  }, [customers]);

  // ── Filter ──
  const filteredCustomers = useMemo(() => {
    let filtered = customers;
    if (statusFilter === 'ACTIVE') {
      filtered = filtered.filter((c) => c.isActive);
    } else if (statusFilter === 'INACTIVE') {
      filtered = filtered.filter((c) => !c.isActive);
    }
    if (loyaltyFilter === 'LOYALTY') {
      filtered = filtered.filter((c) => c.loyaltyCardNo);
    } else if (loyaltyFilter === 'REGULAR') {
      filtered = filtered.filter((c) => !c.loyaltyCardNo);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.customerCode?.toLowerCase().includes(q) ||
          c.customerName?.toLowerCase().includes(q) ||
          (c.mobileNo || '').toLowerCase().includes(q) ||
          (c.emailAddress || '').toLowerCase().includes(q) ||
          (c.loyaltyCardNo || '').toLowerCase().includes(q) ||
          (c.town || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [customers, searchText, statusFilter, loyaltyFilter]);

  // ── Handlers ──
  const handleView = (customer) => {
    setViewCustomer(customer);
    setShowView(true);
  };

  const handleEdit = (customer) => {
    setEditCustomer(customer);
    setShowForm(true);
  };

  const handleNew = () => {
    setEditCustomer(null);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditCustomer(null);
    fetchCustomers();
  };

  const handleToggleStatus = async (customer) => {
    try {
      await customerService.setStatus(customer.customerCode, !customer.isActive, 'SYSTEM');
      toast.success(`Customer ${customer.customerCode} ${customer.isActive ? 'deactivated' : 'activated'}`);
      fetchCustomers();
    } catch (err) {
      toast.error('Failed to update status: ' + (err.message || err.response?.data));
    }
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Loyalty Registration</h2>
          <p>Register and manage customer loyalty accounts and point balances</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNew}>
          <i className="bi bi-plus-lg"></i>
          New Customer
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-people"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Customers</span>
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
          <div className="stat-card-icon amber"><i className="bi bi-star"></i></div>
          <div className="stat-card-info">
            <h3>{stats.withLoyalty}</h3>
            <span>Loyalty Members</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon purple"><i className="bi bi-gem"></i></div>
          <div className="stat-card-info">
            <h3>{stats.availablePoints.toLocaleString()}</h3>
            <span>Available Points</span>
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
              placeholder="Search by code, name, mobile, card no, town…"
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
          {[
            { key: 'ALL', label: 'All', icon: 'bi-funnel' },
            { key: 'ACTIVE', label: 'Active', icon: 'bi-check-circle' },
            { key: 'INACTIVE', label: 'Inactive', icon: 'bi-x-circle' },
          ].map((f) => (
            <label
              key={f.key}
              className={'filter-chip' + (statusFilter === f.key ? ' active' : '')}
              onClick={() => setStatusFilter(f.key)}
            >
              <i className={`bi ${f.icon}`}></i>
              {f.label}
            </label>
          ))}

          <span style={{ width: 1, height: 24, background: 'var(--border)', margin: '0 4px' }}></span>

          {/* Loyalty filter chips */}
          {[
            { key: 'ALL', label: 'All Types', icon: 'bi-people' },
            { key: 'LOYALTY', label: 'Loyalty', icon: 'bi-star-fill' },
            { key: 'REGULAR', label: 'Regular', icon: 'bi-person' },
          ].map((f) => (
            <label
              key={f.key}
              className={'filter-chip' + (loyaltyFilter === f.key ? ' active' : '')}
              onClick={() => setLoyaltyFilter(f.key)}
            >
              <i className={`bi ${f.icon}`}></i>
              {f.label}
            </label>
          ))}
        </div>

        <div className="toolbar-right" style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary-erp" onClick={fetchCustomers} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <CustomerTable
        customers={filteredCustomers}
        loading={loading}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      {/* ── View Modal ── */}
      {showView && viewCustomer && (
        <CustomerViewModal
          show={showView}
          customer={viewCustomer}
          onClose={() => { setShowView(false); setViewCustomer(null); }}
        />
      )}

      {/* ── Form Modal (Create/Edit) ── */}
      {showForm && (
        <CustomerFormModal
          show={showForm}
          customer={editCustomer}
          onClose={() => { setShowForm(false); setEditCustomer(null); }}
          onSuccess={handleFormSuccess}
        />
      )}
    </>
  );
}
