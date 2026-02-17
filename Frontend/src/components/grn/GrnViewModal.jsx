function fmtCurrency(v) {
  if (v == null) return '—';
  return Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const STATUS_MAP = {
  A: { label: 'Active', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
};

export default function GrnViewModal({ show, grn, onClose }) {
  if (!grn || !show) return null;

  const doc = grn.doc || grn;
  const details = doc.details && doc.details.$values ? doc.details.$values : (doc.details || []);
  const totalQty = details.reduce((s, d) => s + (d.qty || 0), 0);
  const statusInfo = STATUS_MAP[doc.status] || STATUS_MAP['A'];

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
            <i className="bi bi-receipt"></i>
            Goods Received Note — {doc.docNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Status banner — same pattern as POViewModal */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: doc.status === 'C' ? 'var(--danger-bg)' : 'var(--success-bg)',
            marginBottom: '20px',
          }}>
            <span style={{
              fontWeight: 600, fontSize: '0.85rem',
              color: doc.status === 'C' ? 'var(--danger-text)' : 'var(--success-text)',
            }}>
              <i className={`bi ${doc.status === 'C' ? 'bi-x-circle-fill' : 'bi-check-circle-fill'}`} style={{ marginRight: 8 }}></i>
              {statusInfo.label} Goods Received Note
            </span>
            <span style={{
              fontSize: '0.78rem', padding: '2px 10px', borderRadius: '4px',
              background: 'rgba(255,255,255,0.6)',
              color: doc.status === 'C' ? 'var(--danger-text)' : 'var(--success-text)',
              fontWeight: 600,
            }}>
              {doc.docType} / {doc.direction}
            </span>
          </div>

          {/* Header fields — matches detail-grid pattern */}
          <div className="detail-grid">
            <Field label="GRN Number" value={<span className="sku-code-cell">{doc.docNo}</span>} />
            <Field label="Document Date" value={doc.docDate ? new Date(doc.docDate).toLocaleDateString() : null} />
            <Field label="Document Type" value={doc.docType} />
            <Field label="Direction" value={doc.direction} />
            <Field label="Reference Type" value={doc.referenceType} />
            <Field label="Reference No" value={<span className="sku-code-cell">{doc.referenceNo}</span>} />
            <Field label="Receive Location" value={doc.receiveLocationCode} />
            <Field label="Issue Location" value={doc.issueLocationCode || '—'} />
            <Field label="Remarks" value={doc.remarks} wide />
          </div>

          {/* Line items — matches PO table pattern */}
          {details.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{
                fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
                letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
              }}>
                <i className="bi bi-list-ol" style={{ marginRight: 6 }}></i>
                Received Items ({details.length})
              </div>
              <div className="table-card">
                <div className="table-responsive">
                  <table className="table" style={{ fontSize: '0.85rem' }}>
                    <thead>
                      <tr>
                        <th style={{ width: 40 }}>#</th>
                        <th>SKU Code</th>
                        <th style={{ textAlign: 'right' }}>Quantity</th>
                        <th style={{ textAlign: 'center' }}>Stock Status</th>
                        <th style={{ textAlign: 'right' }}>PO Line Ref</th>
                      </tr>
                    </thead>
                    <tbody>
                      {details.map((d, i) => (
                        <tr key={i}>
                          <td style={{ color: 'var(--text-muted)' }}>{d.lineNo}</td>
                          <td className="sku-code-cell">{d.skuCode}</td>
                          <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'monospace' }}>{d.qty}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={'status-badge ' + (d.stockStatus === 'GOOD' ? 'active' : 'draft')}>
                              <span className="dot"></span>
                              {d.stockStatus}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                            {d.referenceLineNo ?? '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr style={{ borderTop: '2px solid var(--border)' }}>
                        <td colSpan={2} style={{ textAlign: 'right', fontWeight: 600 }}>Total Qty</td>
                        <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent)', fontSize: '0.95rem' }}>
                          {totalQty}
                        </td>
                        <td colSpan={2}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Audit trail — matches POViewModal */}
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
                <strong>{doc.createdBy || '—'}</strong>
              </div>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{doc.createdDate ? new Date(doc.createdDate).toLocaleString() : '—'}</strong>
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
