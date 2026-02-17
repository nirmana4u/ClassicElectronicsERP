const STATUS_MAP = {
  P: { label: 'Pending', cls: 'draft' },
  A: { label: 'Approved', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
};

const typeLabel = (t) => (t === 'I' ? 'Import' : 'Local');

function fmtCurrency(v) {
  if (v == null) return '—';
  return Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function POTable({ orders, loading, onView, onApprove, onCancel }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading purchase orders…</span>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-cart-x"></i>
          </div>
          <h4>No Purchase Orders found</h4>
          <p>Try adjusting your search or filter, or create a new purchase order.</p>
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
              <th>PO Number</th>
              <th>Date</th>
              <th>Supplier</th>
              <th style={{ textAlign: 'center' }}>Type</th>
              <th style={{ textAlign: 'center' }}>Items</th>
              <th style={{ textAlign: 'right' }}>Total Value</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th>Reference</th>
              <th style={{ textAlign: 'center', width: 140 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((po, idx) => {
              const items = po.items && po.items.$values ? po.items.$values : (po.items || []);
              const totalValue = items.reduce((s, i) => s + (i.lineAmount || 0), 0);
              const statusInfo = STATUS_MAP[po.poStatus] || { label: po.poStatus, cls: '' };
              return (
                <tr key={po.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{po.poNumber}</td>
                  <td style={{ fontSize: '0.85rem' }}>{new Date(po.poDate).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 500 }}>{po.supplierCode}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      background: po.poType === 'I' ? 'var(--info-bg)' : 'var(--border-light)',
                      color: po.poType === 'I' ? 'var(--info)' : 'var(--text-secondary)',
                      padding: '2px 10px',
                      borderRadius: '4px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                    }}>
                      {typeLabel(po.poType)}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 500 }}>{items.length}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.88rem' }}>
                    {po.currency} {fmtCurrency(totalValue)}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + statusInfo.cls}>
                      <span className="dot"></span>
                      {statusInfo.label}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                    {po.poReference || '—'}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View details" onClick={() => onView(po)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      {po.poStatus === 'P' && (
                        <>
                          <button
                            className="action-btn toggle-on"
                            title="Approve PO"
                            onClick={() => onApprove(po)}
                          >
                            <i className="bi bi-check-circle"></i>
                          </button>
                          <button
                            className="action-btn toggle-off"
                            title="Cancel PO"
                            onClick={() => onCancel(po)}
                          >
                            <i className="bi bi-x-circle"></i>
                          </button>
                        </>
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
          Showing <strong>{orders.length}</strong> order{orders.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
