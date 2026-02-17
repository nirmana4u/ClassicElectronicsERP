export default function AodViewModal({ show, doc, onClose }) {
  if (!show || !doc) return null;

  const details = Array.isArray(doc.details) ? doc.details : doc.details?.$values || [];
  const totalQty = details.reduce((s, d) => s + (d.qty || 0), 0);

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-file-earmark-text"></i>
            AOD Document — {doc.docNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Direction Banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: doc.direction === 'OUT' ? 'var(--danger-bg)' : 'var(--success-bg)',
            marginBottom: 20,
          }}>
            <span style={{
              fontWeight: 600, fontSize: '0.85rem',
              color: doc.direction === 'OUT' ? 'var(--danger-text)' : 'var(--success-text)',
            }}>
              <i className={doc.direction === 'OUT' ? 'bi bi-box-arrow-up' : 'bi bi-box-arrow-in-down'} style={{ marginRight: 8 }}></i>
              AOD {doc.direction} — {doc.direction === 'OUT' ? 'Stock Dispatched from Warehouse' : 'Stock Received at Showroom'}
            </span>
            <span className={'status-badge ' + (doc.status === 'A' ? 'active' : 'inactive')}>
              <span className="dot"></span>{doc.status === 'A' ? 'Active' : 'Cancelled'}
            </span>
          </div>

          {/* Header Fields */}
          <div className="detail-grid">
            <div className="detail-field">
              <div className="detail-field-label">Doc No</div>
              <div className="detail-field-value"><span className="sku-code-cell">{doc.docNo}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Direction</div>
              <div className="detail-field-value">{doc.direction}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Issue Location</div>
              <div className="detail-field-value">{doc.issueLocationCode ? <span className="sku-code-cell">{doc.issueLocationCode}</span> : '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Receive Location</div>
              <div className="detail-field-value">{doc.receiveLocationCode ? <span className="sku-code-cell">{doc.receiveLocationCode}</span> : '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Reference Type</div>
              <div className="detail-field-value">{doc.referenceType}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Reference No</div>
              <div className="detail-field-value"><span className="sku-code-cell">{doc.referenceNo}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Doc Date</div>
              <div className="detail-field-value">{doc.docDate ? new Date(doc.docDate).toLocaleDateString() : '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Remarks</div>
              <div className="detail-field-value">{doc.remarks || '—'}</div>
            </div>
          </div>

          {/* Details Table */}
          <div style={{ marginTop: 20 }}>
            <div style={{
              fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
            }}>
              <i className="bi bi-list-ol" style={{ marginRight: 6 }}></i>
              Document Lines ({details.length})
            </div>

            <div className="table-card">
              <div className="table-responsive">
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>SKU Code</th>
                      <th style={{ textAlign: 'right' }}>Qty</th>
                      <th>Stock Status</th>
                      <th style={{ textAlign: 'right' }}>Ref Line</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                          No lines
                        </td>
                      </tr>
                    ) : (
                      details.map((line, idx) => (
                        <tr key={line.lineNo || idx}>
                          <td style={{ color: 'var(--text-muted)' }}>{line.lineNo || idx + 1}</td>
                          <td className="sku-code-cell">{line.skuCode}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                            {Number(line.qty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td>{line.stockStatus || 'GOOD'}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                            {line.referenceLineNo ?? '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {details.length > 0 && (
                    <tfoot>
                      <tr style={{ borderTop: '2px solid var(--border)' }}>
                        <td colSpan={2} style={{ textAlign: 'right', fontWeight: 600 }}>Total</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700 }}>
                          {totalQty.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td colSpan={2}></td>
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
