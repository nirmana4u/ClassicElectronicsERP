const STATUS_MAP = {
  A: { label: 'Active', cls: 'active' },
  I: { label: 'Inactive', cls: 'inactive' },
};

export default function RouteViewModal({ show, route, onClose, onManageShowrooms, onManageSchedules }) {
  if (!route || !show) return null;

  const statusInfo = STATUS_MAP[route.status] || { label: route.status, cls: '' };

  const Field = ({ label, value, wide }) => (
    <div className={'detail-field' + (wide ? ' wide' : '')}>
      <div className="detail-field-label">{label}</div>
      <div className="detail-field-value">{value ?? '—'}</div>
    </div>
  );

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-signpost-2"></i>
            Delivery Route — {route.routeCode}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Status banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: route.status === 'A' ? 'var(--success-bg)' : 'var(--danger-bg)',
            marginBottom: '20px',
          }}>
            <span style={{
              fontWeight: 600, fontSize: '0.85rem',
              color: route.status === 'A' ? 'var(--success-text)' : 'var(--danger-text)',
            }}>
              <i className={`bi ${route.status === 'A' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} style={{ marginRight: 8 }}></i>
              {statusInfo.label} Delivery Route
            </span>
          </div>

          {/* Header fields */}
          <div className="detail-grid">
            <Field label="Route Code" value={<span className="sku-code-cell">{route.routeCode}</span>} />
            <Field label="Route Name" value={route.routeName} />
            <Field label="Delivery Warehouse" value={<span className="sku-code-cell">{route.deliveryWarehouseCode}</span>} />
            <Field label="Status" value={
              <span className={'status-badge ' + statusInfo.cls}><span className="dot"></span>{statusInfo.label}</span>
            } />
            <Field label="Description" value={route.description} wide />
          </div>

          {/* Quick action buttons */}
          {/* <div style={{
            marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap',
          }}>
            <button className="btn-primary-erp" onClick={() => onManageShowrooms(route)}>
              <i className="bi bi-shop"></i> Manage Showrooms
            </button>
            <button className="btn-primary-erp" style={{ background: '#7c3aed' }} onClick={() => onManageSchedules(route)}>
              <i className="bi bi-calendar-event"></i> Manage Schedules
            </button>
          </div> */}

          {/* Audit trail */}
          <div style={{
            marginTop: 20, padding: '14px 16px', borderRadius: '8px',
            background: '#f8fafc', border: '1px solid var(--border-light)',
          }}>
            <div style={{
              fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
            }}>
              <i className="bi bi-clock-history" style={{ marginRight: 6 }}></i>Audit Trail
            </div>
            <div className="row" style={{ fontSize: '0.85rem' }}>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created By: </span>
                <strong>{route.createdBy || '—'}</strong>
              </div>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{route.createdDate ? new Date(route.createdDate).toLocaleString() : '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Updated By: </span>
                <strong>{route.updatedBy || '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Updated: </span>
                <strong>{route.updatedDate ? new Date(route.updatedDate).toLocaleString() : '—'}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose}>
            <i className="bi bi-x"></i> Close
          </button>
        </div>
      </div>
    </>
  );
}
