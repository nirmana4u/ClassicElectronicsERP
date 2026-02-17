export default function UserFormModal({ show, onClose, onSave, editMode, formData, setFormData, saving }) {
  if (!show) return null;

  const onChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const isValid =
    (formData.userName || '').trim().length > 0 &&
    (formData.displayName || '').trim().length > 0 &&
    (!editMode ? (formData.password || '').length >= 4 : true);

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        {/* Header */}
        <div className="erp-modal-header">
          <h5>
            <i className={`bi ${editMode ? 'bi-pencil-square' : 'bi-person-plus'}`}></i>
            {editMode ? 'Edit User' : 'Create New User'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Body */}
        <div className="erp-modal-body">
          {/* ── Account Information ── */}
          <div className="form-section-title">
            <i className="bi bi-person-badge"></i> Account Information
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">
                Username <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                maxLength={50}
                value={formData.userName || ''}
                onChange={(e) => onChange('userName', e.target.value.toUpperCase())}
                disabled={editMode}
                placeholder="e.g. JOHN"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">
                Display Name <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                maxLength={120}
                value={formData.displayName || ''}
                onChange={(e) => onChange('displayName', e.target.value)}
                placeholder="e.g. John Doe"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">
                {editMode ? 'New Password' : 'Password'} {!editMode && <span className="required">*</span>}
              </label>
              <input
                type="password"
                className="form-control"
                value={editMode ? (formData.newPassword || '') : (formData.password || '')}
                onChange={(e) => onChange(editMode ? 'newPassword' : 'password', e.target.value)}
                placeholder={editMode ? 'Leave blank to keep current' : 'Min 4 characters'}
              />
            </div>
          </div>

          {/* ── Organization ── */}
          <div className="form-section-title">
            <i className="bi bi-building"></i> Organization
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">User Category</label>
              <input
                type="text"
                className="form-control"
                maxLength={50}
                value={formData.userCategory || ''}
                onChange={(e) => onChange('userCategory', e.target.value)}
                placeholder="e.g. ADMIN"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Department</label>
              <input
                type="text"
                className="form-control"
                maxLength={80}
                value={formData.department || ''}
                onChange={(e) => onChange('department', e.target.value)}
                placeholder="e.g. Sales"
              />
            </div>
          </div>

          {/* ── Contact ── */}
          <div className="form-section-title">
            <i className="bi bi-telephone"></i> Contact
          </div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                maxLength={120}
                value={formData.emailAddress || ''}
                onChange={(e) => onChange('emailAddress', e.target.value)}
                placeholder="email@example.com"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Contact Number</label>
              <input
                type="text"
                className="form-control"
                maxLength={30}
                value={formData.contactNumber || ''}
                onChange={(e) => onChange('contactNumber', e.target.value)}
                placeholder="0771234567"
              />
            </div>
          </div>

          {/* ── Flags ── */}
          {!editMode && (
            <>
              <div className="form-section-title">
                <i className="bi bi-toggles"></i> Flags
              </div>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={formData.isActive !== false}
                      onChange={(e) => onChange('isActive', e.target.checked)}
                    />
                    <span className="slider"></span>
                    <span className="toggle-label">Active</span>
                  </label>
                </div>
              </div>
            </>
          )}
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
              <><i className="bi bi-check-lg"></i> {editMode ? 'Update User' : 'Create User'}</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
