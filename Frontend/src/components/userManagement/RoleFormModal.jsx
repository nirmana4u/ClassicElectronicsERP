import { useState, useEffect } from 'react';

export default function RoleFormModal({ show, onClose, onSave, editMode, role, allMenus, saving }) {
  const [roleName, setRoleName] = useState('');
  const [selectedMenuIds, setSelectedMenuIds] = useState([]);

  useEffect(() => {
    if (show) {
      if (editMode && role) {
        setRoleName(role.roleName || '');
        setSelectedMenuIds(role.menuIds || []);
      } else {
        setRoleName('');
        setSelectedMenuIds([]);
      }
    }
  }, [show, editMode, role]);

  if (!show) return null;

  const toggleMenu = (menuId) => {
    setSelectedMenuIds((prev) =>
      prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId]
    );
  };

  const selectAll = () => setSelectedMenuIds((allMenus || []).map((m) => m.menuId));
  const clearAll = () => setSelectedMenuIds([]);

  const isValid = roleName.trim().length > 0;

  return (
    <div className="erp-modal-backdrop" onClick={onClose}>
      <div className="erp-modal lg" onClick={(e) => e.stopPropagation()}>
        <div className="erp-modal-header">
          <h5>
            <i className={'bi ' + (editMode ? 'bi-pencil-square' : 'bi-shield-plus')} style={{ marginRight: 8 }}></i>
            {editMode ? 'Edit Role' : 'Add New Role'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Role Details */}
          <div className="form-section-title">
            <i className="bi bi-shield-check"></i> Role Details
          </div>
          <div className="row g-3" style={{ marginBottom: 20 }}>
            <div className="col-md-12">
              <label className="form-label">Role Name <span className="required">*</span></label>
              <input className="form-control" value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                placeholder="e.g. ADMIN, CASHIER, WAREHOUSE" />
            </div>
          </div>

          {/* Menu Assignment */}
          <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><i className="bi bi-list-check"></i> Assign Menus ({selectedMenuIds.length}/{(allMenus || []).length})</span>
            <span style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn-secondary-erp" onClick={selectAll}
                style={{ fontSize: '0.73rem', padding: '2px 10px' }}>
                Select All
              </button>
              <button type="button" className="btn-secondary-erp" onClick={clearAll}
                style={{ fontSize: '0.73rem', padding: '2px 10px' }}>
                Clear All
              </button>
            </span>
          </div>

          <div style={{
            border: '1px solid var(--border)', borderRadius: 8,
            padding: 12, maxHeight: 340, overflowY: 'auto'
          }}>
            {(allMenus || []).length === 0 ? (
              <div className="empty-state">
                <i className="bi bi-menu-button-wide"></i>
                <h6>No Menus Available</h6>
                <p>No menus found in the system.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(allMenus || []).map((menu) => {
                  const checked = selectedMenuIds.includes(menu.menuId);
                  return (
                    <label key={menu.menuId} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 12px', borderRadius: 6,
                      border: `1px solid ${checked ? 'var(--accent)' : 'var(--border-light)'}`,
                      background: checked ? 'var(--accent-bg)' : 'transparent',
                      cursor: 'pointer', transition: 'all 0.15s'
                    }}>
                      <input type="checkbox" checked={checked}
                        onChange={() => toggleMenu(menu.menuId)}
                        style={{ width: 15, height: 15 }} />
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{menu.menuName}</span>
                        <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginLeft: 8 }}>
                          {menu.routePath}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-primary-erp" onClick={() => onSave({ roleName, menuIds: selectedMenuIds })}
            disabled={saving || !isValid}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, marginRight: 6 }}></span>Saving…</>
            ) : (
              <><i className="bi bi-check-lg" style={{ marginRight: 6 }}></i>{editMode ? 'Update Role' : 'Create Role'}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
