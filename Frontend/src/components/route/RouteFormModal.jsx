import { useState, useEffect } from 'react';
import Select from 'react-select';
import locationService from '../../services/locationService';

export default function RouteFormModal({ show, editMode, formData, setFormData, saving, onSave, onClose }) {
  const [locationOpts, setLocationOpts] = useState([]);
  const [loadingLocs, setLoadingLocs] = useState(true);

  useEffect(() => {
    if (!show) return;
    (async () => {
      setLoadingLocs(true);
      try {
        const raw = await locationService.getAll();
        const locs = Array.isArray(raw) ? raw : raw.$values || [];
        setLocationOpts(locs
          .filter((l) => l.locationTypeCode === 'WH')
          .map((l) => ({
            value: l.locationCode,
            label: l.locationCode + ' — ' + l.locationDescription,
          })));
      } catch { /* silent */ }
      setLoadingLocs(false);
    })();
  }, [show]);

  const onChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const isValid =
    formData.routeCode?.trim() &&
    formData.routeName?.trim() &&
    formData.deliveryWarehouseCode?.trim();

  if (!show) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg" style={{ minHeight: '60vh' }}>
        <div className="erp-modal-header">
          <h5>
            <i className={`bi ${editMode ? 'bi-pencil-square' : 'bi-plus-circle'}`}></i>
            {editMode ? 'Edit Route' : 'Create New Route'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          <div className="form-section-title"><i className="bi bi-info-circle"></i> Route Information</div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Route Code <span className="required">*</span></label>
              <input
                type="text"
                className="form-control"
                maxLength={20}
                value={formData.routeCode || ''}
                onChange={(e) => onChange('routeCode', e.target.value.toUpperCase())}
                disabled={editMode}
                placeholder="e.g. RT-001"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Route Name <span className="required">*</span></label>
              <input
                type="text"
                className="form-control"
                maxLength={100}
                value={formData.routeName || ''}
                onChange={(e) => onChange('routeName', e.target.value)}
                placeholder="e.g. Colombo North Route"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Delivery Warehouse <span className="required">*</span></label>
              <Select
                classNamePrefix="react-select"
                isLoading={loadingLocs}
                options={locationOpts}
                value={locationOpts.find((o) => o.value === formData.deliveryWarehouseCode) || null}
                onChange={(opt) => onChange('deliveryWarehouseCode', opt?.value || '')}
                isClearable
                placeholder="Select warehouse…"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Description</label>
              <input
                type="text"
                className="form-control"
                maxLength={200}
                value={formData.description || ''}
                onChange={(e) => onChange('description', e.target.value)}
                placeholder="Optional description…"
              />
            </div>
          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          <button className="btn-primary-erp" onClick={onSave} disabled={saving || !isValid}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving…</>
            ) : (
              <><i className="bi bi-check-lg"></i> {editMode ? 'Update' : 'Create'} Route</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
