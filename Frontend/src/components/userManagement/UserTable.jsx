export default function UserTable({ users, loading, onEdit, onToggleStatus, onAssignRoles, onAssignLocations }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading users…</span>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon"><i className="bi bi-people"></i></div>
          <h4>No Users found</h4>
          <p>Try adjusting your search or filter, or add a new user.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              <th>Username</th>
              <th>Display Name</th>
              <th>Department</th>
              <th>Contact</th>
              <th style={{ textAlign: 'center' }}>Roles</th>
              <th style={{ textAlign: 'center' }}>Locations</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ textAlign: 'center', width: 200 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, idx) => (
              <tr key={u.userId}>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                <td className="sku-code-cell">{u.userName}</td>
                <td style={{ fontWeight: 500 }}>{u.displayName}</td>
                <td>{u.department || '—'}</td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, fontSize: '0.83rem' }}>
                    {u.emailAddress && (
                      <span><i className="bi bi-envelope" style={{ marginRight: 4, color: 'var(--text-muted)', fontSize: '0.78rem' }}></i>{u.emailAddress}</span>
                    )}
                    {u.contactNumber && (
                      <span><i className="bi bi-phone" style={{ marginRight: 4, color: 'var(--text-muted)', fontSize: '0.78rem' }}></i>{u.contactNumber}</span>
                    )}
                    {!u.emailAddress && !u.contactNumber && '—'}
                  </div>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, justifyContent: 'center' }}>
                    {u.roles.length > 0 ? u.roles.map((r, i) => (
                      <span key={i} style={{
                        background: 'var(--info-bg)', color: 'var(--info)',
                        padding: '1px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 600
                      }}>{r}</span>
                    )) : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>None</span>}
                  </div>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, justifyContent: 'center' }}>
                    {u.locations.length > 0 ? u.locations.map((l, i) => (
                      <span key={i} style={{
                        background: 'var(--border-light)', color: 'var(--text-secondary)',
                        padding: '1px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 600
                      }}>{l}</span>
                    )) : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>None</span>}
                  </div>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className={'status-badge ' + (u.isActive ? 'active' : 'inactive')}>
                    <span className="dot"></span>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                    <button className="action-btn" title="Assign Roles" onClick={() => onAssignRoles(u)}
                      style={{ color: 'var(--info)' }}>
                      <i className="bi bi-shield-lock"></i>
                    </button>
                    <button className="action-btn" title="Assign Locations" onClick={() => onAssignLocations(u)}
                      style={{ color: 'var(--accent)' }}>
                      <i className="bi bi-geo-alt"></i>
                    </button>
                    <button className="action-btn edit" title="Edit User" onClick={() => onEdit(u)}>
                      <i className="bi bi-pencil-square"></i>
                    </button>
                    <button
                      className={'action-btn ' + (u.isActive ? 'toggle-off' : 'toggle-on')}
                      title={u.isActive ? 'Deactivate' : 'Activate'}
                      onClick={() => onToggleStatus(u)}
                    >
                      <i className={'bi ' + (u.isActive ? 'bi-toggle2-on' : 'bi-toggle2-off')}></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>Showing <strong>{users.length}</strong> record{users.length !== 1 && 's'}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
