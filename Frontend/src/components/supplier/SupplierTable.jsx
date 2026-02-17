export default function SupplierTable({ suppliers, loading, onView, onEdit, onToggleStatus, onManageItems }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading suppliers…</span>
        </div>
      </div>
    );
  }

  if (suppliers.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-truck"></i>
          </div>
          <h4>No Suppliers found</h4>
          <p>Try adjusting your search or filter, or add a new supplier.</p>
        </div>
      </div>
    );
  }

  const typeLabel = (t) => {
    if (t === 'L') return 'Local';
    if (t === 'I') return 'Import';
    return '—';
  };

  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              <th>Code</th>
              <th>Supplier Name</th>
              <th>Town</th>
              <th>Contact</th>
              <th style={{ textAlign: 'center' }}>Type</th>
              <th style={{ textAlign: 'center' }}>Tax</th>
              <th style={{ textAlign: 'right' }}>Credit Days</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ textAlign: 'center', width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s, idx) => (
              <tr key={s.supplierCode}>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                <td className="sku-code-cell">{s.supplierCode}</td>
                <td style={{ fontWeight: 500 }}>{s.supplierName}</td>
                <td>{s.town || '—'}</td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, fontSize: '0.83rem' }}>
                    {s.mobileNo && (
                      <span><i className="bi bi-phone" style={{ marginRight: 4, color: 'var(--text-muted)', fontSize: '0.78rem' }}></i>{s.mobileNo}</span>
                    )}
                    {s.emailAddress && (
                      <span style={{ color: 'var(--text-secondary)' }}><i className="bi bi-envelope" style={{ marginRight: 4, color: 'var(--text-muted)', fontSize: '0.78rem' }}></i>{s.emailAddress}</span>
                    )}
                    {!s.mobileNo && !s.emailAddress && '—'}
                  </div>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span style={{
                    background: s.supplierType === 'I' ? 'var(--info-bg)' : 'var(--border-light)',
                    color: s.supplierType === 'I' ? 'var(--info)' : 'var(--text-secondary)',
                    padding: '2px 10px',
                    borderRadius: '4px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}>
                    {typeLabel(s.supplierType)}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  {s.isTax ? (
                    <i className="bi bi-check-circle-fill" style={{ color: 'var(--success)', fontSize: '1rem' }}></i>
                  ) : (
                    <i className="bi bi-dash" style={{ color: 'var(--text-muted)' }}></i>
                  )}
                </td>
                <td style={{ textAlign: 'right', fontWeight: 500 }}>
                  {s.creditDays != null ? s.creditDays : '—'}
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className={'status-badge ' + (s.isActive ? 'active' : 'inactive')}>
                    <span className="dot"></span>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                    <button className="action-btn view" title="View details" onClick={() => onView(s.supplierCode)}>
                      <i className="bi bi-eye"></i>
                    </button>
                    <button className="action-btn edit" title="Edit" onClick={() => onEdit(s)}>
                      <i className="bi bi-pencil-square"></i>
                    </button>
                    <button
                      className="action-btn"
                      title="Manage Items"
                      onClick={() => onManageItems(s.supplierCode)}
                      style={{ color: 'var(--accent)' }}
                    >
                      <i className="bi bi-box-seam"></i>
                    </button>
                    <button
                      className={'action-btn ' + (s.isActive ? 'toggle-off' : 'toggle-on')}
                      title={s.isActive ? 'Deactivate' : 'Activate'}
                      onClick={() => onToggleStatus(s)}
                    >
                      <i className={'bi ' + (s.isActive ? 'bi-toggle2-on' : 'bi-toggle2-off')}></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>
          Showing <strong>{suppliers.length}</strong> record{suppliers.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
