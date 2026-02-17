const STATUS_MAP = {
  A: { label: 'Active', cls: 'active' },
  I: { label: 'Inactive', cls: 'inactive' },
};

export default function RouteTable({ routes, loading, onView, onEdit, onToggleStatus, onManageShowrooms, onManageSchedules }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading delivery routes…</span>
        </div>
      </div>
    );
  }

  if (routes.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-signpost-2"></i>
          </div>
          <h4>No Routes Found</h4>
          <p>Try adjusting your search or filter, or create a new delivery route.</p>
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
              <th>Route Code</th>
              <th>Route Name</th>
              <th>Warehouse</th>
              <th>Description</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th>Created By</th>
              <th style={{ textAlign: 'center', width: 220 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((r, idx) => {
              const statusInfo = STATUS_MAP[r.status] || { label: r.status, cls: '' };
              return (
                <tr key={r.routeCode}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{r.routeCode}</td>
                  <td style={{ fontWeight: 500 }}>{r.routeName}</td>
                  <td className="sku-code-cell">{r.deliveryWarehouseCode}</td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{r.description || '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + statusInfo.cls}>
                      <span className="dot"></span>
                      {statusInfo.label}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{r.createdBy || '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View details" onClick={() => onView(r)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      <button className="action-btn edit" title="Edit route" onClick={() => onEdit(r)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="action-btn view" title="Manage Showrooms" onClick={() => onManageShowrooms(r)} style={{ color: '#0d9488' }}>
                        <i className="bi bi-shop"></i>
                      </button>
                      <button className="action-btn view" title="Manage Schedules" onClick={() => onManageSchedules(r)} style={{ color: '#7c3aed' }}>
                        <i className="bi bi-calendar-event"></i>
                      </button>
                      <button
                        className={'action-btn ' + (r.status === 'A' ? 'toggle-off' : 'toggle-on')}
                        title={r.status === 'A' ? 'Deactivate' : 'Activate'}
                        onClick={() => onToggleStatus(r)}
                      >
                        <i className={'bi ' + (r.status === 'A' ? 'bi-toggle-on' : 'bi-toggle-off')}></i>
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
          Showing <strong>{routes.length}</strong> route{routes.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
