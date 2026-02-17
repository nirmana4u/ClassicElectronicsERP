import { useEffect, useState } from 'react';
import Select from 'react-select';

const SUPPLIER_TYPE_OPTIONS = [
  { value: 'L', label: 'Local' },
  { value: 'I', label: 'Import' },
];

export default function SupplierFormModal({ show, editMode, formData, setFormData, saving, onSave, onClose }) {
  const onChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const selectedType = SUPPLIER_TYPE_OPTIONS.find((t) => t.value === formData.supplierType) || null;

  const isValid =
    formData.supplierCode.trim() !== '' &&
    formData.supplierName.trim() !== '' &&
    formData.address1.trim() !== '' &&
    !!formData.supplierType;

  if (!show) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        {/* Header */}
        <div className="erp-modal-header">
          <h5>
            <i className={`bi ${editMode ? 'bi-pencil-square' : 'bi-plus-circle'}`}></i>
            {editMode ? 'Edit Supplier' : 'Create New Supplier'}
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
                Supplier Code <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                maxLength={30}
                value={formData.supplierCode}
                onChange={(e) => onChange('supplierCode', e.target.value.toUpperCase())}
                disabled={editMode}
                placeholder="e.g. SUP-001"
              />
            </div>
            <div className="col-md-8">
              <label className="form-label">
                Supplier Name <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                maxLength={150}
                value={formData.supplierName}
                onChange={(e) => onChange('supplierName', e.target.value)}
                placeholder="Supplier name"
              />
            </div>
          </div>

          {/* ── Address ── */}
          <div className="form-section-title">
            <i className="bi bi-geo-alt"></i> Address
          </div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">
                Address Line 1 <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                maxLength={150}
                value={formData.address1}
                onChange={(e) => onChange('address1', e.target.value)}
                placeholder="Street address"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Address Line 2</label>
              <input
                type="text"
                className="form-control"
                maxLength={150}
                value={formData.address2}
                onChange={(e) => onChange('address2', e.target.value)}
                placeholder="Address line 2 (optional)"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Town / City</label>
              <input
                type="text"
                className="form-control"
                maxLength={80}
                value={formData.town}
                onChange={(e) => onChange('town', e.target.value)}
                placeholder="Town"
              />
            </div>
          </div>

          {/* ── Contact ── */}
          <div className="form-section-title">
            <i className="bi bi-telephone"></i> Contact
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Telephone</label>
              <input
                type="text"
                className="form-control"
                maxLength={20}
                value={formData.telephoneNo}
                onChange={(e) => onChange('telephoneNo', e.target.value)}
                placeholder="Telephone no"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Mobile</label>
              <input
                type="text"
                className="form-control"
                maxLength={20}
                value={formData.mobileNo}
                onChange={(e) => onChange('mobileNo', e.target.value)}
                placeholder="Mobile no"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                maxLength={120}
                value={formData.emailAddress}
                onChange={(e) => onChange('emailAddress', e.target.value)}
                placeholder="email@example.com"
              />
            </div>
          </div>

          {/* ── Supplier Details ── */}
          <div className="form-section-title">
            <i className="bi bi-truck"></i> Supplier Details
          </div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">
                Type <span className="required">*</span>
              </label>
              <Select
                classNamePrefix="react-select"
                options={SUPPLIER_TYPE_OPTIONS}
                value={selectedType}
                onChange={(opt) => onChange('supplierType', opt?.value || null)}
                placeholder="Select type…"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Credit Days</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={formData.creditDays ?? ''}
                onChange={(e) => onChange('creditDays', e.target.value === '' ? null : parseInt(e.target.value, 10))}
                placeholder="0"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Lead Time (Days)</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={formData.leadTimeDays ?? ''}
                onChange={(e) => onChange('leadTimeDays', e.target.value === '' ? null : parseInt(e.target.value, 10))}
                placeholder="0"
              />
            </div>
          </div>

          {/* ── Tax & Flags ── */}
          <div className="form-section-title">
            <i className="bi bi-toggles"></i> Tax & Flags
          </div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={formData.isTax}
                  onChange={(e) => onChange('isTax', e.target.checked)}
                />
                <span className="slider"></span>
                <span className="toggle-label">Tax Registered</span>
              </label>
            </div>
            {formData.isTax && (
              <div className="col-md-4">
                <label className="form-label">Tax No</label>
                <input
                  type="text"
                  className="form-control"
                  maxLength={30}
                  value={formData.taxNo}
                  onChange={(e) => onChange('taxNo', e.target.value)}
                  placeholder="Tax registration no"
                />
              </div>
            )}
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
              <><i className="bi bi-check-lg"></i> {editMode ? 'Update Supplier' : 'Create Supplier'}</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
