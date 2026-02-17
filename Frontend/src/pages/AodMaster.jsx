import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import aodService from '../services/aodService';
import AodTable from '../components/aod/AodTable';
import AodViewModal from '../components/aod/AodViewModal';
import AodFormPage from '../components/aod/AodFormPage';

export default function AodMaster() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  // View modal
  const [showView, setShowView] = useState(false);
  const [viewDoc, setViewDoc] = useState(null);

  // Form modal (3-step wizard)
  const [showForm, setShowForm] = useState(false);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [directionFilter, setDirectionFilter] = useState('ALL');

  // ── Fetch ──
  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await aodService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setDocs(data);
    } catch (err) {
      toast.error('Failed to load AOD documents: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = docs.length;
    const outDocs = docs.filter((d) => d.direction === 'OUT').length;
    const inDocs = docs.filter((d) => d.direction === 'IN').length;
    const active = docs.filter((d) => d.status === 'A').length;
    const totalQty = docs.reduce((s, d) => s + (d.totalQty || 0), 0);
    return { total, outDocs, inDocs, active, totalQty };
  }, [docs]);

  // ── Filter ──
  const filteredDocs = useMemo(() => {
    let filtered = docs;
    if (directionFilter !== 'ALL') {
      filtered = filtered.filter((d) => d.direction === directionFilter);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.docNo?.toLowerCase().includes(q) ||
          d.referenceNo?.toLowerCase().includes(q) ||
          (d.issueLocationCode || '').toLowerCase().includes(q) ||
          (d.receiveLocationCode || '').toLowerCase().includes(q) ||
          (d.remarks || '').toLowerCase().includes(q) ||
          (d.createdBy || '').toLowerCase().includes(q) ||
          (d.pairedDocNo || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [docs, searchText, directionFilter]);

  // ── Handlers ──
  const handleView = async (doc) => {
    try {
      const detailed = await aodService.getByDocNo(doc.docNo);
      setViewDoc(detailed);
    } catch {
      setViewDoc(doc);
    }
    setShowView(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    fetchDocs();
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Advice of Dispatch Note</h2>
          <p>Manage AOD documents — issue stock from warehouse against approved material requests</p>
        </div>
        <button className="btn-primary-erp" onClick={() => setShowForm(true)}>
          <i className="bi bi-plus-lg"></i>
          New AOD Issue
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-file-earmark-text"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Documents</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon red"><i className="bi bi-box-arrow-up"></i></div>
          <div className="stat-card-info">
            <h3>{stats.outDocs}</h3>
            <span>AOD OUT</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green"><i className="bi bi-box-arrow-in-down"></i></div>
          <div className="stat-card-info">
            <h3>{stats.inDocs}</h3>
            <span>AOD IN</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon amber"><i className="bi bi-boxes"></i></div>
          <div className="stat-card-info">
            <h3>{stats.totalQty.toLocaleString(undefined, { minimumFractionDigits: 0 })}</h3>
            <span>Total Qty Moved</span>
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
              placeholder="Search by doc no, reference, location, remarks…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText && (
              <button className="search-clear" onClick={() => setSearchText('')}>
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>

          {/* Direction filter chips */}
          {[
            { key: 'ALL', label: 'All', icon: 'bi-funnel' },
            { key: 'OUT', label: 'OUT', icon: 'bi-box-arrow-up' },
            { key: 'IN', label: 'IN', icon: 'bi-box-arrow-in-down' },
          ].map((f) => (
            <label
              key={f.key}
              className={'filter-chip' + (directionFilter === f.key ? ' active' : '')}
              onClick={() => setDirectionFilter(f.key)}
            >
              <i className={`bi ${f.icon}`}></i>
              {f.label}
            </label>
          ))}
        </div>

        <div className="toolbar-right" style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary-erp" onClick={fetchDocs} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <AodTable
        docs={filteredDocs}
        loading={loading}
        onView={handleView}
      />

      {/* ── View Modal ── */}
      {showView && viewDoc && (
        <AodViewModal
          show={showView}
          doc={viewDoc}
          onClose={() => { setShowView(false); setViewDoc(null); }}
        />
      )}

      {/* ── Form Modal (3-step wizard) ── */}
      {showForm && (
        <AodFormPage
          onClose={() => setShowForm(false)}
          onSuccess={handleFormSuccess}
        />
      )}
    </>
  );
}
