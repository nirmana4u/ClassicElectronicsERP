function fmtCurrency(v) {
  if (v == null) return '—';
  return Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString();
}

function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString();
}

const STATUS_MAP = {
  P: { label: 'Pending', cls: 'draft' },
  A: { label: 'Active', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
  E: { label: 'Expired', cls: 'inactive' },
};

const PRICE_TYPE = { N: 'Normal', P: 'Promotion' };

export default function PriceCircularViewModal({ show, circular, onClose, onApprove, onCancel, onExpire, onEdit }) {
  if (!circular || !show) return null;

  const items = circular.items && circular.items.$values ? circular.items.$values : (circular.items || []);
  const statusInfo = STATUS_MAP[circular.status] || { label: circular.status, cls: '' };

  const statusBg = circular.status === 'A' ? 'var(--success-bg)'
    : circular.status === 'C' ? 'var(--danger-bg)'
    : circular.status === 'E' ? '#f1f5f9'
    : 'var(--warning-bg)';

  const statusColor = circular.status === 'A' ? 'var(--success-text)'
    : circular.status === 'C' ? 'var(--danger-text)'
    : circular.status === 'E' ? 'var(--text-secondary)'
    : 'var(--warning-text)';

  const statusIcon = circular.status === 'A' ? 'bi-check-circle-fill'
    : circular.status === 'C' ? 'bi-x-circle-fill'
    : circular.status === 'E' ? 'bi-clock-history'
    : 'bi-pencil-square';

  const Field = ({ label, value, wide }) => (
    <div className={'detail-field' + (wide ? ' wide' : '')}>
      <div className="detail-field-label">{label}</div>
      <div className="detail-field-value">{value ?? '—'}</div>
    </div>
  );

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-tag"></i>
            Price Circular — {circular.circularNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Status banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: statusBg, marginBottom: '20px',
          }}>
            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: statusColor }}>
              <i className={`bi ${statusIcon}`} style={{ marginRight: 8 }}></i>
              {statusInfo.label} Price Circular
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {circular.status === 'P' && onEdit && (
                <button
                  className="btn-secondary-erp"
                  style={{ padding: '4px 14px', fontSize: '0.78rem' }}
                  onClick={() => onEdit(circular)}
                >
                  <i className="bi bi-pencil"></i> Edit
                </button>
              )}
              {circular.status === 'P' && onApprove && (
                <button
                  className="btn-primary-erp"
                  style={{ padding: '4px 14px', fontSize: '0.78rem' }}
                  onClick={() => onApprove(circular)}
                >
                  <i className="bi bi-check-circle"></i> Approve
                </button>
              )}
              {circular.status === 'P' && onCancel && (
                <button
                  className="btn-secondary-erp"
                  style={{ padding: '4px 14px', fontSize: '0.78rem', color: 'var(--danger)' }}
                  onClick={() => onCancel(circular)}
                >
                  <i className="bi bi-x-circle"></i> Cancel
                </button>
              )}
              {circular.status === 'A' && onExpire && (
                <button
                  className="btn-secondary-erp"
                  style={{ padding: '4px 14px', fontSize: '0.78rem', color: 'var(--warning-text)' }}
                  onClick={() => onExpire(circular)}
                >
                  <i className="bi bi-clock-history"></i> Expire
                </button>
              )}
            </div>
          </div>

          {/* Header fields */}
          <div className="detail-grid">
            <Field label="Circular No" value={<span className="sku-code-cell">{circular.circularNo}</span>} />
            <Field label="Price Type" value={
              <span style={{
                background: circular.priceType === 'P' ? '#fef3c7' : '#eef2ff',
                color: circular.priceType === 'P' ? '#92400e' : 'var(--accent)',
                padding: '2px 10px', borderRadius: '4px',
                fontSize: '0.82rem', fontWeight: 600,
              }}>
                {PRICE_TYPE[circular.priceType] || circular.priceType}
              </span>
            } />
            <Field label="Effective From" value={fmtDate(circular.effectiveFrom)} />
            <Field label="Effective To" value={fmtDate(circular.effectiveTo)} />
            <Field label="Description" value={circular.description} wide />
          </div>

          {/* Line items */}
          <div style={{ marginTop: 20 }}>
            <div style={{
              fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
            }}>
              <i className="bi bi-list-ol" style={{ marginRight: 6 }}></i>
              Price Items ({items.length})
            </div>
            <div className="table-card">
              <div className="table-responsive">
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>SKU Code</th>
                      <th style={{ textAlign: 'right' }}>From Qty</th>
                      <th style={{ textAlign: 'right' }}>To Qty</th>
                      <th style={{ textAlign: 'right' }}>Item Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.itemLine}>
                        <td style={{ color: 'var(--text-muted)' }}>{item.itemLine}</td>
                        <td className="sku-code-cell">{item.skuCode}</td>
                        <td style={{ textAlign: 'right' }}>{item.fromQty}</td>
                        <td style={{ textAlign: 'right' }}>{item.toQty}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                          {fmtCurrency(item.itemPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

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
                <strong>{circular.createdBy || '—'}</strong>
              </div>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{fmtDateTime(circular.createdDate)}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Updated By: </span>
                <strong>{circular.updatedBy || '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Updated: </span>
                <strong>{fmtDateTime(circular.updatedDate)}</strong>
              </div>
              {circular.approvedBy && (
                <>
                  <div className="col-6" style={{ marginTop: 4 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Approved By: </span>
                    <strong>{circular.approvedBy}</strong>
                  </div>
                  <div className="col-6" style={{ marginTop: 4 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Approved: </span>
                    <strong>{fmtDateTime(circular.approvedDate)}</strong>
                  </div>
                </>
              )}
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
