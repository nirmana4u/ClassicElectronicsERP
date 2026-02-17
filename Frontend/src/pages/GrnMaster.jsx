import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import grnService from '../services/grnService';
import purchaseOrderService from '../services/purchaseOrderService';
import GrnTable from '../components/grn/ApprovedPOTable';
import GrnReceiveModal from '../components/grn/GrnReceiveModal';
import GrnViewModal from '../components/grn/GrnViewModal';

export default function GrnMaster() {
  // GRN history list
  const [grns, setGrns] = useState([]);
  const [loading, setLoading] = useState(true);

  // Approved POs for receiving
  const [approvedPos, setApprovedPos] = useState([]);
  const [loadingPos, setLoadingPos] = useState(false);

  // Receive modal
  const [showReceive, setShowReceive] = useState(false);
  const [poDetail, setPoDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);

  // View modal
  const [showView, setShowView] = useState(false);
  const [viewGrn, setViewGrn] = useState(null);

  // Finished PO count
  const [finishedPoCount, setFinishedPoCount] = useState(0);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [grnNumberSearch, setGrnNumberSearch] = useState('');

  // ── Fetch all GRNs ──
  const fetchGrns = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await grnService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setGrns(data);
    } catch (err) {
      toast.error('Failed to load GRN records: ' + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Fetch approved POs ──
  const fetchApprovedPos = useCallback(async () => {
    setLoadingPos(true);
    try {
      const raw = await grnService.getApprovedPos();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setApprovedPos(data);
    } catch { /* silent */ }
    setLoadingPos(false);
  }, []);

  // ── Fetch finished PO count ──
  const fetchFinishedPoCount = useCallback(async () => {
    try {
      const raw = await purchaseOrderService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setFinishedPoCount(data.filter((po) => po.poStatus === 'F').length);
    } catch { /* silent */ }
  }, []);

  useEffect(() => { fetchGrns(); fetchApprovedPos(); fetchFinishedPoCount(); }, [fetchGrns, fetchApprovedPos, fetchFinishedPoCount]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = grns.length;
    const active = grns.filter((g) => g.status === 'A').length;
    const totalQty = grns.reduce((s, g) => s + (g.totalQty || 0), 0);
    return { total, active, totalQty, approvedPos: approvedPos.length, finishedPos: finishedPoCount };
  }, [grns, approvedPos, finishedPoCount]);

  // ── Filter ──
  const filteredGrns = useMemo(() => {
    let filtered = grns;
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((g) => g.status === statusFilter);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (g) =>
          g.docNo?.toLowerCase().includes(q) ||
          g.referenceNo?.toLowerCase().includes(q) ||
          g.receiveLocationCode?.toLowerCase().includes(q) ||
          (g.remarks || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [grns, searchText, statusFilter]);

  // ── Handlers ──
  const handleNewGrn = async () => {
    await fetchApprovedPos();
    if (approvedPos.length === 0) {
      toast.info('No approved POs available for receiving');
    }
    setShowReceive(true);
    setPoDetail(null);
  };

  const handleSelectPO = async (poNumber) => {
    setLoadingDetail(true);
    try {
      const data = await grnService.getApprovedPo(poNumber);
      setPoDetail(data);
    } catch (err) {
      toast.error('Failed to load PO details');
    }
    setLoadingDetail(false);
  };

  const handleSaveGrn = async (dto) => {
    setSaving(true);
    try {
      const result = await grnService.scanSave(dto);
      const grnNo = result.docNo || result.doc?.docNo || 'GRN';
      toast.success(`GRN ${grnNo} created successfully!`);
      setShowReceive(false);
      setPoDetail(null);
      fetchGrns();
      fetchApprovedPos();
      fetchFinishedPoCount();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to save GRN';
      toast.error(typeof msg === 'string' ? msg : 'Failed to save GRN');
    }
    setSaving(false);
  };

  const handleView = async (docNo) => {
    try {
      const data = await grnService.getByGrnNo(docNo);
      setViewGrn(data);
      setShowView(true);
    } catch (err) {
      if (err.response?.status === 404) {
        toast.warn(`GRN "${docNo}" not found`);
      } else {
        toast.error('Failed to retrieve GRN');
      }
    }
  };

  const handleSearchByNumber = async () => {
    if (!grnNumberSearch.trim()) return;
    try {
      const data = await grnService.getByGrnNo(grnNumberSearch.trim());
      setViewGrn(data);
      setShowView(true);
    } catch (err) {
      if (err.response?.status === 404) {
        toast.warn(`GRN "${grnNumberSearch.trim()}" not found`);
      } else {
        toast.error('Failed to retrieve GRN');
      }
    }
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Goods Received Note</h2>
          <p>Receive goods against approved purchase orders</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNewGrn}>
          <i className="bi bi-plus-lg"></i>
          New GRN
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-receipt"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total GRNs</span>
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
          <div className="stat-card-icon red"><i className="bi bi-check2-all"></i></div>
          <div className="stat-card-info">
            <h3>{stats.finishedPos}</h3>
            <span>Finished POs</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon amber"><i className="bi bi-cart-check"></i></div>
          <div className="stat-card-info">
            <h3>{stats.approvedPos}</h3>
            <span>POs Pending Receipt</span>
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
              placeholder="Search by GRN number, PO reference, location…"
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
            { key: 'A', label: 'Active', icon: 'bi-check' },
            { key: 'C', label: 'Cancelled', icon: 'bi-x' },
          ].map((st) => (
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
          {/* Quick GRN lookup */}
          <div className="search-box" style={{ maxWidth: 200 }}>
            <i className="bi bi-hash search-icon"></i>
            <input
              type="text"
              placeholder="GRN Number…"
              value={grnNumberSearch}
              onChange={(e) => setGrnNumberSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchByNumber()}
            />
          </div>
          <button className="btn-secondary-erp" onClick={handleSearchByNumber} title="Lookup by GRN number">
            <i className="bi bi-search"></i>
            Lookup
          </button>
          <button className="btn-secondary-erp" onClick={() => { fetchGrns(); fetchApprovedPos(); fetchFinishedPoCount(); }} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── GRN History Table ── */}
      <GrnTable
        grns={filteredGrns}
        loading={loading}
        onView={handleView}
      />

      {/* ── Receive Modal ── */}
      <GrnReceiveModal
        show={showReceive}
        approvedPos={approvedPos}
        loadingPos={loadingPos}
        poDetail={poDetail}
        loadingDetail={loadingDetail}
        saving={saving}
        onSelectPO={handleSelectPO}
        onSave={handleSaveGrn}
        onBack={() => setPoDetail(null)}
        onClose={() => { setShowReceive(false); setPoDetail(null); }}
      />

      {/* ── View Modal ── */}
      {showView && viewGrn && (
        <GrnViewModal
          show={showView}
          grn={viewGrn}
          onClose={() => { setShowView(false); setViewGrn(null); }}
        />
      )}
    </>
  );
}
