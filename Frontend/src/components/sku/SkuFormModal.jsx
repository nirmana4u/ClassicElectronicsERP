import { useEffect, useState } from 'react';
import Select from 'react-select';
import brandService from '../../services/brandService';
import categoryService from '../../services/categoryService';

const UOM_OPTIONS = ['PCS', 'KG', 'LTR', 'MTR', 'BOX', 'SET', 'PAIR'].map((u) => ({
  value: u,
  label: u,
}));

export default function SkuFormModal({ show, editMode, formData, setFormData, saving, onSave, onClose }) {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingBrands, setLoadingBrands] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    brandService
      .getAll(true)
      .then((data) => setBrands(data.map((b) => ({ value: b.brandCode, label: `${b.brandCode} – ${b.brandName}` }))))
      .catch(() => setBrands([]))
      .finally(() => setLoadingBrands(false));

    categoryService
      .getAll(true)
      .then((data) =>
        setCategories(data.map((c) => ({ value: c.categoryCode, label: `${c.categoryCode} – ${c.categoryName}` })))
      )
      .catch(() => setCategories([]))
      .finally(() => setLoadingCategories(false));
  }, []);

  const onChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const selectedBrand = brands.find((b) => b.value === formData.brandCode) || null;
  const selectedCategory = categories.find((c) => c.value === formData.categoryCode) || null;
  const selectedUom = UOM_OPTIONS.find((u) => u.value === formData.skuUom) || null;

  const isValid =
    formData.skuCode.trim() !== '' &&
    formData.skuDescription.trim() !== '' &&
    formData.brandCode !== '' &&
    formData.categoryCode !== '' &&
    formData.skuUom !== '';

  if (!show) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        {/* Header */}
        <div className="erp-modal-header">
          <h5>
            <i className={`bi ${editMode ? 'bi-pencil-square' : 'bi-plus-circle'}`}></i>
            {editMode ? 'Edit SKU' : 'Create New SKU'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Body */}
        <div className="erp-modal-body">
          {/* ── Basic Information ── */}
          <div className="form-section-title">
            <i className="bi bi-info-circle"></i> Basic Information
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">
                SKU Code <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                maxLength={60}
                value={formData.skuCode}
                onChange={(e) => onChange('skuCode', e.target.value.toUpperCase())}
                disabled={editMode}
                placeholder="e.g. SKU-001"
              />
            </div>
            <div className="col-md-8">
              <label className="form-label">
                Description <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                maxLength={200}
                value={formData.skuDescription}
                onChange={(e) => onChange('skuDescription', e.target.value)}
                placeholder="Product description"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Model</label>
              <input
                type="text"
                className="form-control"
                maxLength={80}
                value={formData.skuModel}
                onChange={(e) => onChange('skuModel', e.target.value)}
                placeholder="Model (optional)"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Colour</label>
              <input
                type="text"
                className="form-control"
                maxLength={40}
                value={formData.skuColour}
                onChange={(e) => onChange('skuColour', e.target.value)}
                placeholder="e.g. Black"
              />
            </div>
          </div>

          {/* ── Classification ── */}
          <div className="form-section-title">
            <i className="bi bi-diagram-3"></i> Classification
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">
                Brand <span className="required">*</span>
              </label>
              <Select
                classNamePrefix="react-select"
                options={brands}
                value={selectedBrand}
                onChange={(opt) => onChange('brandCode', opt?.value || '')}
                isLoading={loadingBrands}
                isClearable
                placeholder="Search brand…"
                noOptionsMessage={() => 'No brands found'}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">
                Category <span className="required">*</span>
              </label>
              <Select
                classNamePrefix="react-select"
                options={categories}
                value={selectedCategory}
                onChange={(opt) => onChange('categoryCode', opt?.value || '')}
                isLoading={loadingCategories}
                isClearable
                placeholder="Search category…"
                noOptionsMessage={() => 'No categories found'}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">
                UOM <span className="required">*</span>
              </label>
              <Select
                classNamePrefix="react-select"
                options={UOM_OPTIONS}
                value={selectedUom}
                onChange={(opt) => onChange('skuUom', opt?.value || '')}
                placeholder="Select UOM…"
              />
            </div>
          </div>

          {/* ── Inventory & Tax ── */}
          <div className="form-section-title">
            <i className="bi bi-calculator"></i> Inventory & Tax
          </div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">VAT Rate (%)</label>
              <input
                type="number"
                className="form-control"
                min={0}
                max={100}
                step={0.01}
                value={formData.vatRate}
                onChange={(e) => onChange('vatRate', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Min Buffer</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={formData.minBuffer}
                onChange={(e) => onChange('minBuffer', parseInt(e.target.value, 10) || 0)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Max Buffer</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={formData.maxBuffer}
                onChange={(e) => onChange('maxBuffer', parseInt(e.target.value, 10) || 0)}
              />
            </div>
          </div>

          {/* ── Flags ── */}
          <div className="form-section-title">
            <i className="bi bi-toggles"></i> Flags
          </div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={formData.isSerialized}
                  onChange={(e) => onChange('isSerialized', e.target.checked)}
                />
                <span className="slider"></span>
                <span className="toggle-label">Serialized</span>
              </label>
            </div>
            <div className="col-md-3">
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => onChange('isActive', e.target.checked)}
                />
                <span className="slider"></span>
                <span className="toggle-label">Active</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          <button className="btn-primary-erp" onClick={onSave} disabled={saving || !isValid}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving…</>
            ) : (
              <><i className="bi bi-check-lg"></i> {editMode ? 'Update SKU' : 'Create SKU'}</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
