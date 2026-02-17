import { useState, useEffect } from 'react';

export default function AssignRolesModal({ show, onClose, onSave, user, allRoles, saving }) {
  const [selectedRoleIds, setSelectedRoleIds] = useState([]);

  useEffect(() => {
    if (show && user) {
      const currentRoleNames = user.roles || [];
      const currentIds = (allRoles || [])
        .filter((r) => currentRoleNames.includes(r.roleName))
        .map((r) => r.roleId);
      setSelectedRoleIds(currentIds);
    }
  }, [show, user, allRoles]);

  if (!show || !user) return null;

  const toggleRole = (roleId) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const activeRoles = (allRoles || []).filter((r) => r.isActive);

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal md">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-shield-lock"></i>
            Assign Roles — {user.userName}
          </h5>
          <button className="erp-modal-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="erp-modal-body">
          <div className="form-section-title">
            <i className="bi bi-shield-check"></i> Available Roles ({selectedRoleIds.length} selected)
          </div>

          {activeRoles.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <div className="empty-state-icon">
                <i className="bi bi-shield-x"></i>
              </div>
              <h4>No roles available</h4>
              <p>Create a role first before assigning.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '50vh', overflowY: 'auto' }}>
              {activeRoles.map((role) => {
                const checked = selectedRoleIds.includes(role.roleId);
                return (
                  <label key={role.roleId} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 14px', borderRadius: 8,
                    border: `1.5px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
                    background: checked ? 'var(--accent-bg)' : 'var(--surface)',
                    cursor: 'pointer', transition: 'all 0.15s'
                  }}>
                    <input type="checkbox" checked={checked}
                      onChange={() => toggleRole(role.roleId)}
                      style={{ width: 16, height: 16, accentColor: 'var(--accent)' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{role.roleName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {role.menuIds.length} menu{role.menuIds.length !== 1 && 's'} assigned
                        &bull; {role.userCount} user{role.userCount !== 1 && 's'}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          <button className="btn-primary-erp" onClick={() => onSave(selectedRoleIds)} disabled={saving}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving…</>
            ) : (
              <><i className="bi bi-check-lg"></i> Save Roles</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
