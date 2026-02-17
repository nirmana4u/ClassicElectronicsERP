const STATUS_MAP = {
  A: { label: 'Active', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
};

export default function GrnTable({ grns, loading, onView }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading GRN records…</span>
        </div>
      </div>
    );
  }

  if (grns.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-inbox"></i>
          </div>
          <h4>No GRN Records Found</h4>
          <p>Try adjusting your search or filter, or create a new goods receipt.</p>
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
              <th>GRN Number</th>
              <th>Date</th>
              <th>Reference PO</th>
              <th>Location</th>
              <th style={{ textAlign: 'center' }}>Items</th>
              <th style={{ textAlign: 'right' }}>Total Qty</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th>Created By</th>
              <th style={{ textAlign: 'center', width: 100 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {grns.map((g, idx) => {
              const statusInfo = STATUS_MAP[g.status] || { label: g.status, cls: '' };
              return (
                <tr key={g.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{g.docNo}</td>
                  <td style={{ fontSize: '0.85rem' }}>{new Date(g.docDate).toLocaleDateString()}</td>
                  <td className="sku-code-cell">{g.referenceNo}</td>
                  <td style={{ fontWeight: 500 }}>{g.receiveLocationCode || '—'}</td>
                  <td style={{ textAlign: 'center', fontWeight: 500 }}>{g.lineCount}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.88rem' }}>
                    {Number(g.totalQty || 0).toLocaleString()}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + statusInfo.cls}>
                      <span className="dot"></span>
                      {statusInfo.label}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{g.createdBy || '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View GRN details" onClick={() => onView(g.docNo)}>
                        <i className="bi bi-eye"></i>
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
          Showing <strong>{grns.length}</strong> record{grns.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
