const STATUS_MAP = {
  P: { label: 'Pending', cls: 'draft' },
  A: { label: 'Active', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
  E: { label: 'Expired', cls: 'inactive' },
};

const PRICE_TYPE = { N: 'Normal', P: 'Promotion' };

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString();
}

export default function PriceCircularTable({ circulars, loading, onView, onApprove, onCancel, onExpire }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading price circulars…</span>
        </div>
      </div>
    );
  }

  if (circulars.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-tag-fill"></i>
          </div>
          <h4>No Price Circulars found</h4>
          <p>Try adjusting your search or filter, or create a new price circular.</p>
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
              <th>Circular No</th>
              <th style={{ textAlign: 'center' }}>Price Type</th>
              <th>Description</th>
              <th>Effective From</th>
              <th>Effective To</th>
              <th style={{ textAlign: 'center' }}>Items</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th>Created By</th>
              <th style={{ textAlign: 'center', width: 150 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {circulars.map((pc, idx) => {
              const statusInfo = STATUS_MAP[pc.status] || { label: pc.status, cls: '' };
              return (
                <tr key={pc.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{pc.circularNo}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      background: pc.priceType === 'P' ? '#fef3c7' : '#eef2ff',
                      color: pc.priceType === 'P' ? '#92400e' : 'var(--accent)',
                      padding: '2px 10px', borderRadius: '4px',
                      fontSize: '0.78rem', fontWeight: 600,
                    }}>
                      {PRICE_TYPE[pc.priceType] || pc.priceType}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {pc.description || '—'}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{fmtDate(pc.effectiveFrom)}</td>
                  <td style={{ fontSize: '0.85rem' }}>{fmtDate(pc.effectiveTo)}</td>
                  <td style={{ textAlign: 'center', fontWeight: 500 }}>{pc.itemCount}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + statusInfo.cls}>
                      <span className="dot"></span>
                      {statusInfo.label}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                    {pc.createdBy || '—'}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View details" onClick={() => onView(pc)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      {pc.status === 'P' && (
                        <>
                          <button className="action-btn toggle-on" title="Approve" onClick={() => onApprove(pc)}>
                            <i className="bi bi-check-circle"></i>
                          </button>
                          <button className="action-btn toggle-off" title="Cancel" onClick={() => onCancel(pc)}>
                            <i className="bi bi-x-circle"></i>
                          </button>
                        </>
                      )}
                      {pc.status === 'A' && (
                        <button className="action-btn delete" title="Expire" onClick={() => onExpire(pc)}>
                          <i className="bi bi-clock-history"></i>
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
          Showing <strong>{circulars.length}</strong> circular{circulars.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
