export default function SkuTable({ skus, loading, onView, onEdit, onToggleStatus }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading SKUs…</span>
        </div>
      </div>
    );
  }

  if (skus.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-inbox"></i>
          </div>
          <h4>No SKUs found</h4>
          <p>Try adjusting your search or filter, or add a new SKU.</p>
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
              <th>SKU Code</th>
              <th>Description</th>
              <th>Brand</th>
              <th>Category</th>
              <th>UOM</th>
              <th style={{ textAlign: 'center' }}>Serialized</th>
              <th style={{ textAlign: 'right' }}>VAT %</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ textAlign: 'center', width: 130 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {skus.map((s, idx) => (
              <tr key={s.skuCode}>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                <td className="sku-code-cell">{s.skuCode}</td>
                <td>{s.skuDescription}</td>
                <td>{s.brandName}</td>
                <td>{s.categoryName}</td>
                <td>
                  <span style={{
                    background: 'var(--border-light)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                  }}>
                    {s.skuUom}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  {s.isSerialized ? (
                    <i className="bi bi-check-circle-fill" style={{ color: 'var(--success)', fontSize: '1rem' }}></i>
                  ) : (
                    <i className="bi bi-dash" style={{ color: 'var(--text-muted)' }}></i>
                  )}
                </td>
                <td style={{ textAlign: 'right', fontWeight: 500 }}>
                  {Number(s.vatRate).toFixed(2)}%
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className={'status-badge ' + (s.isActive ? 'active' : 'inactive')}>
                    <span className="dot"></span>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                    <button
                      className="action-btn view"
                      title="View details"
                      onClick={() => onView(s.skuCode)}
                    >
                      <i className="bi bi-eye"></i>
                    </button>
                    <button
                      className="action-btn edit"
                      title="Edit"
                      onClick={() => onEdit(s)}
                    >
                      <i className="bi bi-pencil-square"></i>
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
          Showing <strong>{skus.length}</strong> record{skus.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
