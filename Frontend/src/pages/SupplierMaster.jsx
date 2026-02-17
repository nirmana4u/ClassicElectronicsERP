import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import supplierService from '../services/supplierService';
import SupplierTable from '../components/supplier/SupplierTable';
import SupplierFormModal from '../components/supplier/SupplierFormModal';
import SupplierViewModal from '../components/supplier/SupplierViewModal';
import SupplierItemsModal from '../components/supplier/SupplierItemsModal';

const EMPTY_FORM = {
  supplierCode: '',
  supplierName: '',
  address1: '',
  address2: '',
  town: '',
  telephoneNo: '',
  mobileNo: '',
  emailAddress: '',
  isTax: false,
  taxNo: '',
  creditDays: null,
  supplierType: null,
  leadTimeDays: null,
  isActive: true,
  createdBy: '',
};

export default function SupplierMaster() {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeOnly, setActiveOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [viewSupplier, setViewSupplier] = useState(null);
  const [showView, setShowView] = useState(false);
  const [searchText, setSearchText] = useState('');

  // Items modal
  const [showItems, setShowItems] = useState(false);
  const [itemsSupplierCode, setItemsSupplierCode] = useState(null);
  const [itemsCurrent, setItemsCurrent] = useState([]);
  const [savingItems, setSavingItems] = useState(false);

  // ── Fetch ──
  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await supplierService.getAll(activeOnly);
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setSuppliers(data);
    } catch (err) {
      toast.error('Failed to load suppliers: ' + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  }, [activeOnly]);

  useEffect(() => { fetchSuppliers(); }, [fetchSuppliers]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = suppliers.length;
    const active = suppliers.filter((s) => s.isActive).length;
    const inactive = total - active;
    const local = suppliers.filter((s) => s.supplierType === 'L').length;
    const imported = suppliers.filter((s) => s.supplierType === 'I').length;
    return { total, active, inactive, local, imported };
  }, [suppliers]);

  // ── Filter ──
  const filteredSuppliers = useMemo(() => {
    const q = searchText.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.supplierCode.toLowerCase().includes(q) ||
        s.supplierName.toLowerCase().includes(q) ||
        (s.town || '').toLowerCase().includes(q) ||
        (s.emailAddress || '').toLowerCase().includes(q)
    );
  }, [suppliers, searchText]);

  // ── Handlers ──
  const handleNew = () => { setFormData({ ...EMPTY_FORM, createdBy: userName }); setEditMode(false); setShowForm(true); };

  const handleEdit = (supplier) => {
    setFormData({
      supplierCode: supplier.supplierCode,
      supplierName: supplier.supplierName,
      address1: supplier.address1 || '',
      address2: supplier.address2 || '',
      town: supplier.town || '',
      telephoneNo: supplier.telephoneNo || '',
      mobileNo: supplier.mobileNo || '',
      emailAddress: supplier.emailAddress || '',
      isTax: supplier.isTax || false,
      taxNo: supplier.taxNo || '',
      creditDays: supplier.creditDays,
      supplierType: supplier.supplierType || null,
      leadTimeDays: supplier.leadTimeDays,
      isActive: supplier.isActive,
      modifyBy: userName,
    });
    setEditMode(true);
    setShowForm(true);
  };

  const handleView = async (supplierCode) => {
    try {
      const raw = await supplierService.getByCode(supplierCode, false);
      // normalize items if $values wrapper present
      if (raw.items && raw.items.$values) raw.items = raw.items.$values;
      setViewSupplier(raw);
      setShowView(true);
    } catch (err) {
      toast.error('Failed to load supplier details: ' + (err.response?.data || err.message));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editMode) {
        const { supplierCode, ...updateDto } = formData;
        await supplierService.updateByCode(supplierCode, updateDto);
        toast.success(`Supplier ${supplierCode} updated successfully`);
      } else {
        await supplierService.create(formData);
        toast.success(`Supplier ${formData.supplierCode} created successfully`);
      }
      setShowForm(false);
      fetchSuppliers();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (supplier) => {
    const newStatus = !supplier.isActive;
    const action = newStatus ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} supplier "${supplier.supplierCode}"?`)) return;
    try {
      await supplierService.setStatus(supplier.supplierCode, newStatus, userName);
      toast.success(`Supplier ${supplier.supplierCode} ${newStatus ? 'activated' : 'deactivated'}`);
      fetchSuppliers();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  // ── Items management ──
  const handleManageItems = async (supplierCode) => {
    try {
      const raw = await supplierService.getByCode(supplierCode, false);
      const items = raw.items && raw.items.$values ? raw.items.$values : (raw.items || []);
      setItemsSupplierCode(supplierCode);
      setItemsCurrent(items);
      setShowItems(true);
    } catch (err) {
      toast.error('Failed to load supplier items: ' + (err.response?.data || err.message));
    }
  };

  const handleSaveItems = async (skuCodes) => {
    setSavingItems(true);
    try {
      await supplierService.replaceItems(itemsSupplierCode, { skuCodes, modifyBy: userName });
      toast.success(`Items updated for ${itemsSupplierCode}`);
      setShowItems(false);
      fetchSuppliers();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    } finally {
      setSavingItems(false);
    }
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Supplier Master</h2>
          <p>Manage your supplier accounts and linked SKUs</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNew}>
          <i className="bi bi-plus-lg"></i>
          Add New Supplier
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-truck"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Suppliers</span>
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
          <div className="stat-card-icon amber"><i className="bi bi-globe"></i></div>
          <div className="stat-card-info">
            <h3>{stats.local} / {stats.imported}</h3>
            <span>Local / Import</span>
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
              placeholder="Search by code, name, town, email…"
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
          <button className="btn-secondary-erp" onClick={fetchSuppliers} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <SupplierTable
        suppliers={filteredSuppliers}
        loading={loading}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onManageItems={handleManageItems}
      />

      {/* ── Modals ── */}
      {showForm && (
        <SupplierFormModal
          show={showForm}
          editMode={editMode}
          formData={formData}
          setFormData={setFormData}
          saving={saving}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

      {showView && viewSupplier && (
        <SupplierViewModal
          show={showView}
          supplier={viewSupplier}
          onClose={() => setShowView(false)}
        />
      )}

      {showItems && (
        <SupplierItemsModal
          show={showItems}
          supplierCode={itemsSupplierCode}
          currentItems={itemsCurrent}
          saving={savingItems}
          onSave={handleSaveItems}
          onClose={() => setShowItems(false)}
        />
      )}
    </>
  );
}
