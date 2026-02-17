import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import skuService from '../services/skuService';
import SkuTable from '../components/sku/SkuTable';
import SkuFormModal from '../components/sku/SkuFormModal';
import SkuViewModal from '../components/sku/SkuViewModal';

const EMPTY_FORM = {
  skuCode: '',
  skuDescription: '',
  skuModel: '',
  brandCode: '',
  categoryCode: '',
  skuColour: '',
  isSerialized: false,
  skuUom: 'PCS',
  vatRate: 0,
  minBuffer: 0,
  maxBuffer: 0,
  isActive: true,
  createdBy: '',
};

export default function SkuMaster() {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [skus, setSkus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeOnly, setActiveOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [viewSku, setViewSku] = useState(null);
  const [showView, setShowView] = useState(false);
  const [searchText, setSearchText] = useState('');

  // ── Fetch ──
  const fetchSkus = useCallback(async () => {
    setLoading(true);
    try {
      const data = await skuService.getAll(activeOnly);
      setSkus(data);
    } catch (err) {
      toast.error('Failed to load SKUs: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [activeOnly]);

  useEffect(() => { fetchSkus(); }, [fetchSkus]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = skus.length;
    const active = skus.filter((s) => s.isActive).length;
    const inactive = total - active;
    const serialized = skus.filter((s) => s.isSerialized).length;
    return { total, active, inactive, serialized };
  }, [skus]);

  // ── Filter ──
  const filteredSkus = useMemo(() => {
    const q = searchText.toLowerCase();
    return skus.filter(
      (s) =>
        s.skuCode.toLowerCase().includes(q) ||
        s.skuDescription.toLowerCase().includes(q) ||
        (s.brandName || '').toLowerCase().includes(q) ||
        (s.categoryName || '').toLowerCase().includes(q)
    );
  }, [skus, searchText]);

  const handleNew = () => { setFormData({ ...EMPTY_FORM, createdBy: userName }); setEditMode(false); setShowForm(true); };

  const handleEdit = (sku) => {
    setFormData({
      skuCode: sku.skuCode,
      skuDescription: sku.skuDescription,
      skuModel: sku.skuModel || '',
      brandCode: sku.brandCode,
      categoryCode: sku.categoryCode,
      skuColour: sku.skuColour || '',
      isSerialized: sku.isSerialized,
      skuUom: sku.skuUom,
      vatRate: sku.vatRate,
      minBuffer: sku.minBuffer,
      maxBuffer: sku.maxBuffer,
      isActive: sku.isActive,
      modifyBy: userName,
    });
    setEditMode(true);
    setShowForm(true);
  };

  const handleView = async (skuCode) => {
    try {
      const data = await skuService.getByCode(skuCode);
      setViewSku(data);
      setShowView(true);
    } catch (err) {
      toast.error('Failed to load SKU details: ' + err.message);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editMode) {
        const { skuCode, ...updateDto } = formData;
        await skuService.updateByCode(skuCode, updateDto);
        toast.success(`SKU ${skuCode} updated successfully`);
      } else {
        await skuService.create(formData);
        toast.success(`SKU ${formData.skuCode} created successfully`);
      }
      setShowForm(false);
      fetchSkus();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (sku) => {
    const newStatus = !sku.isActive;
    const action = newStatus ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} SKU "${sku.skuCode}"?`)) return;
    try {
      await skuService.setStatus(sku.skuCode, newStatus, 'Admin');
      toast.success(`SKU ${sku.skuCode} ${newStatus ? 'activated' : 'deactivated'}`);
      fetchSkus();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>SKU Master</h2>
          <p>Manage your product stock keeping units</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNew}>
          <i className="bi bi-plus-lg"></i>
          Add New SKU
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-box-seam"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total SKUs</span>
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
            <h3>{stats.inactive}</h3>
            <span>Inactive</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon amber"><i className="bi bi-upc-scan"></i></div>
          <div className="stat-card-info">
            <h3>{stats.serialized}</h3>
            <span>Serialized</span>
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
              placeholder="Search by code, description, brand…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText && (
              <button className="search-clear" onClick={() => setSearchText('')}>
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
          <label
            className={'filter-chip' + (activeOnly ? ' active' : '')}
            onClick={() => setActiveOnly(!activeOnly)}
          >
            <i className="bi bi-funnel"></i>
            Active Only
          </label>
        </div>
        <div className="toolbar-right">
          <button className="btn-secondary-erp" onClick={fetchSkus} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <SkuTable
        skus={filteredSkus}
        loading={loading}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      {/* ── Modals ── */}
      {showForm && (
        <SkuFormModal
          show={showForm}
          editMode={editMode}
          formData={formData}
          setFormData={setFormData}
          saving={saving}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

      {showView && viewSku && (
        <SkuViewModal
          show={showView}
          sku={viewSku}
          onClose={() => setShowView(false)}
        />
      )}
    </>
  );
}
