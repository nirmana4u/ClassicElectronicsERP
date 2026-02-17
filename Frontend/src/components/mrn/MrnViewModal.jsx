const STATUS_MAP = {
  P: { label: 'Pending', cls: 'draft', bg: 'var(--warning-bg)', color: 'var(--warning-text)', icon: 'bi-pencil-square' },
  A: { label: 'Approved', cls: 'active', bg: 'var(--success-bg)', color: 'var(--success-text)', icon: 'bi-check-circle-fill' },
  C: { label: 'Cancelled', cls: 'inactive', bg: 'var(--danger-bg)', color: 'var(--danger-text)', icon: 'bi-x-circle-fill' },
  F: { label: 'Finished', cls: 'finished', bg: '#eef2ff', color: '#4f46e5', icon: 'bi-flag-fill' },
};

export default function MrnViewModal({ show, mrn, onClose, onEdit, onApprove, onCancel, onIssue }) {
  if (!show || !mrn) return null;

  const st = STATUS_MAP[mrn.requestStatus] || { label: mrn.requestStatus, cls: '', bg: '#f9fafb', color: '#6b7280', icon: 'bi-question-circle' };
  const items = Array.isArray(mrn.items) ? mrn.items : mrn.items?.$values || [];

  const Field = ({ label, value, wide }) => (
    <div className={'detail-field' + (wide ? ' wide' : '')}>
      <div className="detail-field-label">{label}</div>
      <div className="detail-field-value">{value ?? '—'}</div>
    </div>
  );

  const totalReqQty = items.reduce((s, i) => s + (i.requestQty || 0), 0);
  const totalAppQty = items.reduce((s, i) => s + (i.approveQty || 0), 0);
  const totalBalQty = items.reduce((s, i) => s + (i.balanceQty || 0), 0);

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-clipboard-check"></i>
            Material Request — {mrn.requestNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Status Banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: st.bg, marginBottom: 20,
          }}>
            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: st.color }}>
              <i className={`bi ${st.icon}`} style={{ marginRight: 8 }}></i>
              {st.label} Material Request
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {mrn.requestStatus === 'P' && (
                <>
                  <button className="btn-secondary-erp" style={{ fontSize: '0.78rem', padding: '4px 12px' }}
                    onClick={() => { onClose(); onEdit(mrn); }}>
                    <i className="bi bi-pencil"></i> Edit
                  </button>
                  <button className="btn-primary-erp" style={{ fontSize: '0.78rem', padding: '4px 12px' }}
                    onClick={() => { onClose(); onApprove(mrn); }}>
                    <i className="bi bi-check-circle"></i> Approve
                  </button>
                  <button className="btn-secondary-erp" style={{ fontSize: '0.78rem', padding: '4px 12px', color: 'var(--danger)' }}
                    onClick={() => onCancel(mrn)}>
                    <i className="bi bi-x-circle"></i> Cancel
                  </button>
                </>
              )}
              {mrn.requestStatus === 'A' && (
                <>
                  <button className="btn-secondary-erp" style={{ fontSize: '0.78rem', padding: '4px 12px', color: 'var(--danger)' }}
                    onClick={() => onCancel(mrn)}>
                    <i className="bi bi-x-circle"></i> Cancel
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Header Fields */}
          <div className="detail-grid">
            <Field label="Request No" value={<span className="sku-code-cell">{mrn.requestNo}</span>} />
            <Field label="Request Type" value={mrn.requestType} />
            <Field label="Request Location" value={<span className="sku-code-cell">{mrn.requestLocationCode}</span>} />
            <Field label="Issue Warehouse" value={mrn.issueLocationCode ? <span className="sku-code-cell">{mrn.issueLocationCode}</span> : '—'} />
            <Field label="Request Date" value={mrn.requestDate ? new Date(mrn.requestDate).toLocaleDateString() : '—'} />
            <Field label="Delivery Date" value={mrn.deliveryDate ? new Date(mrn.deliveryDate).toLocaleDateString() : '—'} />
            <Field label="Status" value={
              <span className={'status-badge ' + st.cls}><span className="dot"></span>{st.label}</span>
            } />
            <Field label="Remark" value={mrn.remark} />
          </div>

          {/* Items Table */}
          <div style={{ marginTop: 20 }}>
            <div style={{
              fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
            }}>
              <i className="bi bi-list-ol" style={{ marginRight: 6 }}></i>
              Request Items ({items.length})
            </div>

            <div className="table-card">
              <div className="table-responsive">
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>SKU Code</th>
                      <th style={{ textAlign: 'right' }}>Request Qty</th>
                      <th style={{ textAlign: 'right' }}>Approve Qty</th>
                      <th style={{ textAlign: 'right' }}>Balance Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                          No items
                        </td>
                      </tr>
                    ) : (
                      items.map((item, idx) => (
                        <tr key={item.lineNo || idx}>
                          <td style={{ color: 'var(--text-muted)' }}>{item.lineNo || idx + 1}</td>
                          <td className="sku-code-cell">{item.skuCode}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{Number(item.requestQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{Number(item.approveQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: item.balanceQty > 0 ? 600 : 400, color: item.balanceQty > 0 ? 'var(--accent)' : 'inherit' }}>
                            {Number(item.balanceQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {items.length > 0 && (
                    <tfoot>
                      <tr style={{ borderTop: '2px solid var(--border)' }}>
                        <td colSpan={2} style={{ textAlign: 'right', fontWeight: 600 }}>Totals</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{totalReqQty.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{totalAppQty.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: totalBalQty > 0 ? 'var(--accent)' : 'inherit' }}>
                          {totalBalQty.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>

          {/* Audit Trail */}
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
                <strong>{mrn.createdBy || '—'}</strong>
              </div>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{mrn.createdDate ? new Date(mrn.createdDate).toLocaleString() : '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Approved By: </span>
                <strong>{mrn.approvedBy || '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Approved: </span>
                <strong>{mrn.approvedDate ? new Date(mrn.approvedDate).toLocaleString() : '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Modified By: </span>
                <strong>{mrn.modifyBy || '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Modified: </span>
                <strong>{mrn.modifiedDate ? new Date(mrn.modifiedDate).toLocaleString() : '—'}</strong>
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
