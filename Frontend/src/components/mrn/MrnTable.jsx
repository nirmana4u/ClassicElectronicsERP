const STATUS_MAP = {
  P: { label: 'Pending', cls: 'draft' },
  A: { label: 'Approved', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
  F: { label: 'Finished', cls: 'finished' },
};

export default function MrnTable({ mrns, loading, onView, onEdit, onApprove, onCancel, onIssue }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading material requests…</span>
        </div>
      </div>
    );
  }

  if (!mrns || mrns.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-clipboard-x"></i>
          </div>
          <h4>No Material Requests Found</h4>
          <p>Try adjusting your search or filter, or create a new material request.</p>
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
              <th>Request No</th>
              <th>Type</th>
              <th>Request Location</th>
              <th>Issue Location</th>
              <th>Request Date</th>
              <th>Delivery Date</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th>Created By</th>
              <th style={{ textAlign: 'center', width: 180 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mrns.map((m, idx) => {
              const st = STATUS_MAP[m.requestStatus] || { label: m.requestStatus, cls: '' };
              return (
                <tr key={m.requestNo || idx}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{m.requestNo}</td>
                  <td style={{ fontWeight: 500 }}>{m.requestType}</td>
                  <td className="sku-code-cell">{m.requestLocationCode}</td>
                  <td>{m.issueLocationCode ? <span className="sku-code-cell">{m.issueLocationCode}</span> : '—'}</td>
                  <td style={{ fontSize: '0.85rem' }}>{m.requestDate ? new Date(m.requestDate).toLocaleDateString() : '—'}</td>
                  <td style={{ fontSize: '0.85rem' }}>{m.deliveryDate ? new Date(m.deliveryDate).toLocaleDateString() : '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + st.cls}>
                      <span className="dot"></span>{st.label}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{m.createdBy || '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View details" onClick={() => onView(m)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      {m.requestStatus === 'P' && (
                        <>
                          <button className="action-btn edit" title="Edit" onClick={() => onEdit(m)}>
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="action-btn toggle-on" title="Approve" onClick={() => onApprove(m)}>
                            <i className="bi bi-check-circle"></i>
                          </button>
                        </>
                      )}
                      {(m.requestStatus === 'P' || m.requestStatus === 'A') && (
                        <button className="action-btn toggle-off" title="Cancel" onClick={() => onCancel(m)}>
                          <i className="bi bi-x-circle"></i>
                        </button>
                      )}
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
          Showing <strong>{mrns.length}</strong> request{mrns.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
