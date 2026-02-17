import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import invoiceService from '../services/invoiceService';
import InvoiceTable from '../components/invoices/InvoiceTable';
import InvoiceViewModal from '../components/invoices/InvoiceViewModal';
import InvoiceFormPage from '../components/invoices/InvoiceFormPage';
import InvoiceCancelModal from '../components/invoices/InvoiceCancelModal';
import InvoicePrintModal from '../components/invoices/InvoicePrintModal';

export default function InvoiceMaster() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  // View modal
  const [showView, setShowView] = useState(false);
  const [viewInvoice, setViewInvoice] = useState(null);

  // Form modal
  const [showForm, setShowForm] = useState(false);

  // Cancel modal
  const [showCancel, setShowCancel] = useState(false);
  const [cancelInvoice, setCancelInvoice] = useState(null);

  // Print modal
  const [showPrint, setShowPrint] = useState(false);
  const [printInvoice, setPrintInvoice] = useState(null);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // ── Fetch ──
  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await invoiceService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setInvoices(data);
    } catch (err) {
      toast.error('Failed to load invoices: ' + (err.message || err.response?.data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = invoices.length;
    const active = invoices.filter((i) => i.invoiceStatus === 'A').length;
    const cancelled = invoices.filter((i) => i.invoiceStatus === 'C').length;
    const totalRevenue = invoices
      .filter((i) => i.invoiceStatus === 'A')
      .reduce((s, i) => s + (i.grandTotal || 0), 0);
    const cashSales = invoices.filter((i) => (i.customerCode || '').toUpperCase() === 'CASH' && i.invoiceStatus === 'A').length;
    const loyaltySales = invoices.filter((i) => (i.customerCode || '').toUpperCase() !== 'CASH' && i.invoiceStatus === 'A').length;
    return { total, active, cancelled, totalRevenue, cashSales, loyaltySales };
  }, [invoices]);

  // ── Filter ──
  const filteredInvoices = useMemo(() => {
    let filtered = invoices;
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((i) => i.invoiceStatus === statusFilter);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.invoiceNo?.toLowerCase().includes(q) ||
          i.customerCode?.toLowerCase().includes(q) ||
          i.customerName?.toLowerCase().includes(q) ||
          i.locationCode?.toLowerCase().includes(q) ||
          (i.mobileNo || '').toLowerCase().includes(q) ||
          (i.doNo || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [invoices, searchText, statusFilter]);

  // ── Handlers ──
  const handleView = async (inv) => {
    try {
      const detailed = await invoiceService.getByNo(inv.invoiceNo);
      setViewInvoice(detailed);
    } catch {
      setViewInvoice(inv);
    }
    setShowView(true);
  };

  const handleCancel = (inv) => {
    setCancelInvoice(inv);
    setShowCancel(true);
  };

  const handlePrint = async (inv) => {
    try {
      const detailed = await invoiceService.getByNo(inv.invoiceNo);
      setPrintInvoice(detailed);
    } catch {
      setPrintInvoice(inv);
    }
    setShowPrint(true);
  };

  const handleFormSuccess = async (createdInvoice) => {
    setShowForm(false);
    fetchInvoices();
    // Auto-show print preview for the newly created invoice
    if (createdInvoice?.invoiceNo) {
      try {
        const detailed = await invoiceService.getByNo(createdInvoice.invoiceNo);
        setPrintInvoice(detailed);
      } catch {
        setPrintInvoice(createdInvoice);
      }
      setShowPrint(true);
    }
  };

  const handleCancelSuccess = () => {
    setShowCancel(false);
    setCancelInvoice(null);
    fetchInvoices();
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Sales Invoices</h2>
          <p>Create and manage sales invoices with loyalty point integration</p>
        </div>
        <button className="btn-primary-erp" onClick={() => setShowForm(true)}>
          <i className="bi bi-plus-lg"></i>
          New Invoice
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-receipt"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Invoices</span>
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
          <div className="stat-card-icon amber"><i className="bi bi-currency-dollar"></i></div>
          <div className="stat-card-info">
            <h3>{stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</h3>
            <span>Revenue (Active)</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon purple"><i className="bi bi-star"></i></div>
          <div className="stat-card-info">
            <h3>{stats.loyaltySales}</h3>
            <span>Loyalty Sales</span>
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
              placeholder="Search by invoice no, customer, location, mobile…"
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
            { key: 'A', label: 'Active', icon: 'bi-check-circle' },
            { key: 'C', label: 'Cancelled', icon: 'bi-x-circle' },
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
        </div>

        <div className="toolbar-right" style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary-erp" onClick={fetchInvoices} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <InvoiceTable
        invoices={filteredInvoices}
        loading={loading}
        onView={handleView}
        onCancel={handleCancel}
        onPrint={handlePrint}
      />

      {/* ── View Modal ── */}
      {showView && viewInvoice && (
        <InvoiceViewModal
          show={showView}
          invoice={viewInvoice}
          onClose={() => { setShowView(false); setViewInvoice(null); }}
        />
      )}

      {/* ── Form Modal (3-step wizard) ── */}
      {showForm && (
        <InvoiceFormPage
          onClose={() => setShowForm(false)}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* ── Cancel Modal ── */}
      {showCancel && cancelInvoice && (
        <InvoiceCancelModal
          show={showCancel}
          invoice={cancelInvoice}
          onClose={() => { setShowCancel(false); setCancelInvoice(null); }}
          onSuccess={handleCancelSuccess}
        />
      )}

      {/* ── Print Modal ── */}
      {showPrint && printInvoice && (
        <InvoicePrintModal
          show={showPrint}
          invoice={printInvoice}
          onClose={() => { setShowPrint(false); setPrintInvoice(null); }}
        />
      )}
    </>
  );
}
