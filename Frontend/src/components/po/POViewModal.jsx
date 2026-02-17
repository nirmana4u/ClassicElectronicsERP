function fmtCurrency(v) {
  if (v == null) return '—';
  return Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const STATUS_MAP = {
  P: { label: 'Pending', cls: 'draft' },
  A: { label: 'Approved', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
  O: { label: 'Open', cls: 'draft' },
};

const typeLabel = (t) => (t === 'I' ? 'Import' : 'Local');

export default function POViewModal({ show, po, onClose, onApprove, onCancel }) {
  if (!po || !show) return null;

  const items = po.items && po.items.$values ? po.items.$values : (po.items || []);
  const grandTotal = items.reduce((s, i) => s + (i.lineAmount || 0), 0);
  const grandTax = items.reduce((s, i) => s + (i.lineTaxValue || 0), 0);
  const grandLineValue = items.reduce((s, i) => s + (i.lineValue || 0), 0);
  const statusInfo = STATUS_MAP[po.poStatus] || { label: po.poStatus, cls: '' };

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
            Purchase Order — {po.poNumber}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Status banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: po.poStatus === 'A' ? 'var(--success-bg)'
              : po.poStatus === 'C' ? 'var(--danger-bg)'
              : 'var(--warning-bg)',
            marginBottom: '20px',
          }}>
            <span style={{
              fontWeight: 600, fontSize: '0.85rem',
              color: po.poStatus === 'A' ? 'var(--success-text)'
                : po.poStatus === 'C' ? 'var(--danger-text)'
                : 'var(--warning-text)',
            }}>
              <i className={`bi ${po.poStatus === 'A' ? 'bi-check-circle-fill' : po.poStatus === 'C' ? 'bi-x-circle-fill' : 'bi-pencil-square'}`} style={{ marginRight: 8 }}></i>
              {statusInfo.label} Purchase Order
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {po.poStatus === 'P' && onApprove && (
                <button
                  className="btn-primary-erp"
                  style={{ padding: '4px 14px', fontSize: '0.78rem' }}
                  onClick={() => onApprove(po)}
                >
                  <i className="bi bi-check-circle"></i> Approve
                </button>
              )}
              {po.poStatus === 'P' && onCancel && (
                <button
                  className="btn-secondary-erp"
                  style={{ padding: '4px 14px', fontSize: '0.78rem', color: 'var(--danger)' }}
                  onClick={() => onCancel(po)}
                >
                  <i className="bi bi-x-circle"></i> Cancel
                </button>
              )}
            </div>
          </div>

          {/* Header fields */}
          <div className="detail-grid">
            <Field label="PO Number" value={<span className="sku-code-cell">{po.poNumber}</span>} />
            <Field label="PO Date" value={new Date(po.poDate).toLocaleDateString()} />
            <Field label="PO Type" value={typeLabel(po.poType)} />
            <Field label="Supplier" value={po.supplierCode} />
            <Field label="Currency" value={po.currency} />
            <Field label="Delivery Date" value={new Date(po.deliveryDate).toLocaleDateString()} />
            <Field label="Reference" value={po.poReference} />
            <Field label="Remark" value={po.remark} />
          </div>

          {/* Line items */}
          <div style={{ marginTop: 20 }}>
            <div style={{
              fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
            }}>
              <i className="bi bi-list-ol" style={{ marginRight: 6 }}></i>
              Line Items ({items.length})
            </div>
            <div className="table-card">
              <div className="table-responsive">
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>SKU Code</th>
                      <th style={{ textAlign: 'right' }}>Qty</th>
                      <th style={{ textAlign: 'right' }}>Unit Price</th>
                      <th style={{ textAlign: 'right' }}>Line Value</th>
                      <th style={{ textAlign: 'right' }}>Tax %</th>
                      <th style={{ textAlign: 'right' }}>Tax Value</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                      <th style={{ textAlign: 'right' }}>GRN Bal.</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => {
                      const lineSt = STATUS_MAP[item.lineStatus] || { label: item.lineStatus, cls: '' };
                      return (
                        <tr key={item.itemLineNo}>
                          <td style={{ color: 'var(--text-muted)' }}>{item.itemLineNo}</td>
                          <td className="sku-code-cell">{item.skuCode}</td>
                          <td style={{ textAlign: 'right' }}>{item.poQty}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{fmtCurrency(item.unitPrice)}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{fmtCurrency(item.lineValue)}</td>
                          <td style={{ textAlign: 'right', fontSize: '0.82rem', color: item.vatRate > 0 ? 'var(--accent)' : 'var(--text-muted)' }}>
                            {item.vatRate != null ? Number(item.vatRate).toFixed(2) + '%' : '0%'}
                          </td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{fmtCurrency(item.lineTaxValue)}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(item.lineAmount)}</td>
                          <td style={{ textAlign: 'right' }}>{item.grnBalance}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={'status-badge ' + lineSt.cls}>
                              <span className="dot"></span>
                              {lineSt.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{ borderTop: '2px solid var(--border)' }}>
                      <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600 }}>Totals</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(grandLineValue)}</td>
                      <td></td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(grandTax)}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)', fontSize: '0.95rem' }}>
                        {po.currency} {fmtCurrency(grandTotal)}
                      </td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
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
                <strong>{po.createdBy || '—'}</strong>
              </div>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{po.createdDate ? new Date(po.createdDate).toLocaleString() : '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Updated By: </span>
                <strong>{po.updatedBy || '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Updated: </span>
                <strong>{po.updatedDate ? new Date(po.updatedDate).toLocaleString() : '—'}</strong>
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
