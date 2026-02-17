export default function SupplierViewModal({ show, supplier, onClose }) {
  if (!supplier || !show) return null;

  const Field = ({ label, value }) => (
    <div className="detail-field">
      <div className="detail-field-label">{label}</div>
      <div className="detail-field-value">{value ?? '—'}</div>
    </div>
  );

  const typeLabel = (t) => {
    if (t === 'L') return 'Local';
    if (t === 'I') return 'Import';
    return '—';
  };

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-info-circle"></i>
            Supplier Details — {supplier.supplierCode}
          </h5>
          <button className="erp-modal-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="erp-modal-body">
          {/* Status banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: supplier.isActive ? 'var(--success-bg)' : 'var(--danger-bg)',
            marginBottom: '20px',
          }}>
            <span style={{
              fontWeight: 600, fontSize: '0.85rem',
              color: supplier.isActive ? 'var(--success-text)' : 'var(--danger-text)',
            }}>
              <i className={`bi ${supplier.isActive ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} style={{ marginRight: 8 }}></i>
              {supplier.isActive ? 'Active Supplier' : 'Inactive Supplier'}
            </span>
            <span style={{
              fontSize: '0.78rem', opacity: 0.8,
              color: supplier.isActive ? 'var(--success-text)' : 'var(--danger-text)',
            }}>
              {supplier.supplierCode}
            </span>
          </div>

          <div className="detail-grid">
            <Field label="Supplier Code" value={supplier.supplierCode} />
            <Field label="Supplier Name" value={supplier.supplierName} />
            <Field label="Address 1" value={supplier.address1} />
            <Field label="Address 2" value={supplier.address2} />
            <Field label="Town / City" value={supplier.town} />
            <Field label="Telephone" value={supplier.telephoneNo} />
            <Field label="Mobile" value={supplier.mobileNo} />
            <Field label="Email" value={supplier.emailAddress} />
            <Field label="Supplier Type" value={typeLabel(supplier.supplierType)} />
            <Field label="Credit Days" value={supplier.creditDays} />
            <Field label="Lead Time (Days)" value={supplier.leadTimeDays} />
            <Field label="Tax Registered" value={
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                color: supplier.isTax ? 'var(--success)' : 'var(--text-muted)',
              }}>
                <i className={`bi ${supplier.isTax ? 'bi-check-circle-fill' : 'bi-dash-circle'}`}></i>
                {supplier.isTax ? 'Yes' : 'No'}
              </span>
            } />
            {supplier.isTax && <Field label="Tax No" value={supplier.taxNo} />}
          </div>

          {/* Items */}
          {supplier.items && supplier.items.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{
                fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
                letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
              }}>
                <i className="bi bi-box-seam" style={{ marginRight: 6 }}></i>
                Linked SKUs ({supplier.items.length})
              </div>
              <div className="table-card">
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>SKU Code</th>
                      <th>Description</th>
                      <th>Model</th>
                      <th style={{ textAlign: 'center' }}>Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {supplier.items.map((item, i) => (
                      <tr key={item.skuCode}>
                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                        <td className="sku-code-cell">{item.skuCode}</td>
                        <td>{item.skuDescription}</td>
                        <td>{item.skuModel || '—'}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={'status-badge ' + (item.isActive ? 'active' : 'inactive')}>
                            <span className="dot"></span>
                            {item.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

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
                <strong>{supplier.createdBy || '—'}</strong>
              </div>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{supplier.createdDate ? new Date(supplier.createdDate).toLocaleString() : '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Modified By: </span>
                <strong>{supplier.modifyBy || '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Modified: </span>
                <strong>{supplier.modifyDate ? new Date(supplier.modifyDate).toLocaleString() : '—'}</strong>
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
