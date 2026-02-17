const STATUS_MAP = {
  true: { label: 'Active', cls: 'active' },
  false: { label: 'Inactive', cls: 'inactive' },
};

export default function CustomerTable({ customers, loading, onView, onEdit, onToggleStatus }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading customers…</span>
        </div>
      </div>
    );
  }

  if (!customers || customers.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-inbox"></i>
          </div>
          <h4>No Customers Found</h4>
          <p>Click "New Customer" to register a loyalty customer.</p>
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
              <th>Customer Code</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>Email</th>
              <th>Town</th>
              <th>Loyalty Card</th>
              <th>Loyalty Type</th>
              <th style={{ textAlign: 'right' }}>Total Pts</th>
              <th style={{ textAlign: 'right' }}>Available</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ textAlign: 'center', width: 120 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c, idx) => {
              const st = STATUS_MAP[c.isActive] || { label: '—', cls: '' };
              const available = (c.totalPoints || 0) - (c.redeemPoints || 0);
              return (
                <tr key={c.customerCode || idx}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{c.customerCode}</td>
                  <td style={{ fontWeight: 500 }}>{c.customerName}</td>
                  <td style={{ fontSize: '0.85rem' }}>{c.mobileNo || '—'}</td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{c.emailAddress || '—'}</td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{c.town || '—'}</td>
                  <td>
                    {c.loyaltyCardNo ? (
                      <span className="sku-code-cell">{c.loyaltyCardNo}</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.83rem' }}>
                    {c.loyaltyType ? (
                      <span style={{
                        padding: '2px 8px', borderRadius: 10, fontSize: '0.75rem', fontWeight: 600,
                        background: '#faf5ff', color: '#7c3aed',
                      }}>
                        {c.loyaltyType}
                      </span>
                    ) : '—'}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                    {(c.totalPoints || 0).toLocaleString()}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: available > 0 ? 'var(--accent)' : 'var(--text-muted)' }}>
                    {available.toLocaleString()}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + st.cls}>
                      <span className="dot"></span>{st.label}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View details" onClick={() => onView(c)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      <button className="action-btn edit" title="Edit customer" onClick={() => onEdit(c)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className={c.isActive ? 'action-btn delete' : 'action-btn view'}
                        title={c.isActive ? 'Deactivate' : 'Activate'}
                        onClick={() => onToggleStatus(c)}
                      >
                        <i className={c.isActive ? 'bi bi-toggle-on' : 'bi bi-toggle-off'}></i>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>
          Showing <strong>{customers.length}</strong> customer{customers.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
