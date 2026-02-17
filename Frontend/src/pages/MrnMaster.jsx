import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import mrnService from '../services/mrnService';
import MrnTable from '../components/mrn/MrnTable';
import MrnFormModal from '../components/mrn/MrnFormModal';
import MrnViewModal from '../components/mrn/MrnViewModal';
import MrnApproveModal from '../components/mrn/MrnApproveModal';
import MrnIssueModal from '../components/mrn/MrnIssueModal';

const EMPTY_FORM = {
  requestType: '',
  requestLocationCode: '',
  issueLocationCode: '',
  deliveryDate: '',
  remark: '',
  items: [],
};

export default function MrnMaster() {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [mrns, setMrns] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form modal
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editRequestNo, setEditRequestNo] = useState('');
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  // View modal
  const [showView, setShowView] = useState(false);
  const [viewMrn, setViewMrn] = useState(null);

  // Approve modal
  const [showApprove, setShowApprove] = useState(false);
  const [approveMrn, setApproveMrn] = useState(null);
  const [approving, setApproving] = useState(false);

  // Issue modal
  const [showIssue, setShowIssue] = useState(false);
  const [issueMrn, setIssueMrn] = useState(null);
  const [issuing, setIssuing] = useState(false);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // ── Fetch ──
  const fetchMrns = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await mrnService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setMrns(data);
    } catch (err) {
      toast.error('Failed to load MRNs: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMrns(); }, [fetchMrns]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = mrns.length;
    const pending = mrns.filter((m) => m.requestStatus === 'P').length;
    const approved = mrns.filter((m) => m.requestStatus === 'A').length;
    const cancelled = mrns.filter((m) => m.requestStatus === 'C').length;
    const finished = mrns.filter((m) => m.requestStatus === 'F').length;
    return { total, pending, approved, cancelled, finished };
  }, [mrns]);

  // ── Filter ──
  const filteredMrns = useMemo(() => {
    let filtered = mrns;
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((m) => m.requestStatus === statusFilter);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.requestNo?.toLowerCase().includes(q) ||
          m.requestType?.toLowerCase().includes(q) ||
          m.requestLocationCode?.toLowerCase().includes(q) ||
          (m.issueLocationCode || '').toLowerCase().includes(q) ||
          (m.remark || '').toLowerCase().includes(q) ||
          (m.createdBy || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [mrns, searchText, statusFilter]);

  // ── Handlers ──
  const handleNew = () => {
    setFormData({ ...EMPTY_FORM, requestLocationCode: user?.locationCode || '', items: [] });
    setEditMode(false);
    setEditRequestNo('');
    setShowForm(true);
  };

  const handleEdit = async (mrn) => {
    try {
      const detailed = await mrnService.getByNo(mrn.requestNo);
      const items = Array.isArray(detailed.items) ? detailed.items : detailed.items?.$values || [];
      setFormData({
        requestType: detailed.requestType || '',
        requestLocationCode: detailed.requestLocationCode || '',
        issueLocationCode: detailed.issueLocationCode || '',
        deliveryDate: detailed.deliveryDate ? detailed.deliveryDate.split('T')[0] : '',
        remark: detailed.remark || '',
        items: items.map((i) => ({
          skuCode: i.skuCode,
          requestQty: String(i.requestQty),
        })),
      });
      setEditMode(true);
      setEditRequestNo(detailed.requestNo);
      setShowForm(true);
    } catch (err) {
      toast.error('Failed to load MRN details: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const items = formData.items.map((item, idx) => ({
        ...(editMode ? { lineNo: idx + 1 } : {}),
        skuCode: item.skuCode,
        requestQty: Number(item.requestQty),
      }));

      if (editMode) {
        await mrnService.updatePending(editRequestNo, {
          requestType: formData.requestType,
          requestLocationCode: formData.requestLocationCode,
          issueLocationCode: formData.issueLocationCode || null,
          deliveryDate: formData.deliveryDate || null,
          remark: formData.remark || null,
          modifyBy: userName,
          items,
        });
        toast.success(`MRN ${editRequestNo} updated`);
      } else {
        const created = await mrnService.create({
          requestType: formData.requestType,
          requestLocationCode: formData.requestLocationCode,
          issueLocationCode: formData.issueLocationCode || null,
          deliveryDate: formData.deliveryDate || null,
          remark: formData.remark || null,
          createdBy: userName,
          items,
        });
        toast.success(`MRN ${created.requestNo} created`);
      }
      setShowForm(false);
      fetchMrns();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to save MRN');
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (mrn) => {
    try {
      const detailed = await mrnService.getByNo(mrn.requestNo);
      setViewMrn(detailed);
    } catch {
      setViewMrn(mrn);
    }
    setShowView(true);
  };

  const handleCancel = async (mrn) => {
    if (!window.confirm(`Are you sure you want to cancel MRN "${mrn.requestNo}"?`)) return;
    try {
      await mrnService.cancel(mrn.requestNo, { modifyBy: userName, remark: null });
      toast.success(`MRN ${mrn.requestNo} cancelled`);
      setShowView(false);
      fetchMrns();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to cancel MRN');
    }
  };

  const handleOpenApprove = async (mrn) => {
    try {
      const detailed = await mrnService.getByNo(mrn.requestNo);
      setApproveMrn(detailed);
      setShowApprove(true);
    } catch (err) {
      toast.error('Failed to load MRN: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleApproveSubmit = async (requestNo, dto) => {
    setApproving(true);
    try {
      await mrnService.approve(requestNo, dto);
      toast.success(`MRN ${requestNo} approved`);
      setShowApprove(false);
      setApproveMrn(null);
      fetchMrns();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to approve MRN');
    } finally {
      setApproving(false);
    }
  };

  const handleOpenIssue = async (mrn) => {
    try {
      const detailed = await mrnService.getByNo(mrn.requestNo);
      setIssueMrn(detailed);
      setShowIssue(true);
    } catch (err) {
      toast.error('Failed to load MRN: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleIssueSubmit = async (requestNo, dto) => {
    setIssuing(true);
    try {
      await mrnService.issue(requestNo, dto);
      toast.success(`Stock issued for MRN ${requestNo}`);
      setShowIssue(false);
      setIssueMrn(null);
      fetchMrns();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to issue stock');
    } finally {
      setIssuing(false);
    }
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Material Request Note</h2>
          <p>Manage material request notes — create, approve and track</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNew}>
          <i className="bi bi-plus-lg"></i>
          New Request
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-clipboard-data"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Requests</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon amber"><i className="bi bi-clock"></i></div>
          <div className="stat-card-info">
            <h3>{stats.pending}</h3>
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
          <div className="stat-card-icon purple"><i className="bi bi-flag-fill"></i></div>
          <div className="stat-card-info">
            <h3>{stats.finished}</h3>
            <span>Finished</span>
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
              placeholder="Search by request no, type, location, remark…"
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
            { key: 'P', label: 'Pending', icon: 'bi-clock' },
            { key: 'A', label: 'Approved', icon: 'bi-check' },
            { key: 'F', label: 'Finished', icon: 'bi-flag' },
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
          <button className="btn-secondary-erp" onClick={fetchMrns} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <MrnTable
        mrns={filteredMrns}
        loading={loading}
        onView={handleView}
        onEdit={handleEdit}
        onApprove={handleOpenApprove}
        onCancel={handleCancel}
        onIssue={handleOpenIssue}
      />

      {/* ── Form Modal (Create / Edit) ── */}
      {showForm && (
        <MrnFormModal
          show={showForm}
          editMode={editMode}
          formData={formData}
          setFormData={setFormData}
          saving={saving}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* ── View Modal ── */}
      {showView && viewMrn && (
        <MrnViewModal
          show={showView}
          mrn={viewMrn}
          onClose={() => { setShowView(false); setViewMrn(null); }}
          onEdit={handleEdit}
          onApprove={handleOpenApprove}
          onCancel={handleCancel}
          onIssue={handleOpenIssue}
        />
      )}

      {/* ── Approve Modal ── */}
      {showApprove && approveMrn && (
        <MrnApproveModal
          show={showApprove}
          mrn={approveMrn}
          saving={approving}
          onApprove={handleApproveSubmit}
          onClose={() => { setShowApprove(false); setApproveMrn(null); }}
        />
      )}

      {/* ── Issue Modal ── */}
      {showIssue && issueMrn && (
        <MrnIssueModal
          show={showIssue}
          mrn={issueMrn}
          saving={issuing}
          onIssue={handleIssueSubmit}
          onClose={() => { setShowIssue(false); setIssueMrn(null); }}
        />
      )}
    </>
  );
}
