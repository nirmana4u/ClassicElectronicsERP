export default function InvoiceViewModal({ show, invoice, onClose }) {
  if (!show || !invoice) return null;

  const items = Array.isArray(invoice.items) ? invoice.items : invoice.items?.$values || [];
  const paymodes = Array.isArray(invoice.paymodes) ? invoice.paymodes : invoice.paymodes?.$values || [];

  const isCash = (invoice.customerCode || '').toUpperCase() === 'CASH';
  const hasLoyalty = !isCash && (invoice.earnedPoints > 0 || invoice.redeemedPoints > 0);

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl" style={{ maxWidth: 1000 }}>
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-receipt"></i>
            Invoice — {invoice.invoiceNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Status Banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: invoice.invoiceStatus === 'A' ? 'var(--success-bg)' : 'var(--danger-bg)',
            marginBottom: 20,
          }}>
            <span style={{
              fontWeight: 600, fontSize: '0.85rem',
              color: invoice.invoiceStatus === 'A' ? 'var(--success-text)' : 'var(--danger-text)',
            }}>
              <i className={invoice.invoiceStatus === 'A' ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill'} style={{ marginRight: 8 }}></i>
              {invoice.invoiceStatus === 'A' ? 'Active Invoice' : 'Cancelled Invoice'}
            </span>
            <span className={'status-badge ' + (invoice.invoiceStatus === 'A' ? 'active' : 'inactive')}>
              <span className="dot"></span>{invoice.invoiceStatus === 'A' ? 'Active' : 'Cancelled'}
            </span>
          </div>

          {/* Header Fields */}
          <div className="detail-grid">
            <div className="detail-field">
              <div className="detail-field-label">Invoice No</div>
              <div className="detail-field-value"><span className="sku-code-cell">{invoice.invoiceNo}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">DO No</div>
              <div className="detail-field-value"><span className="sku-code-cell">{invoice.doNo}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Invoice Date</div>
              <div className="detail-field-value">
                {invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString() : '—'}
              </div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Location</div>
              <div className="detail-field-value"><span className="sku-code-cell">{invoice.locationCode}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Customer</div>
              <div className="detail-field-value">
                <span className="sku-code-cell">{invoice.customerCode}</span>
                <span style={{ marginLeft: 8, fontWeight: 500 }}>{invoice.customerName}</span>
              </div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Mobile</div>
              <div className="detail-field-value">{invoice.mobileNo || '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Price Type</div>
              <div className="detail-field-value">
                <span style={{
                  padding: '2px 10px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 600,
                  background: invoice.priceType === 'P' ? '#fef3c7' : '#f1f5f9',
                  color: invoice.priceType === 'P' ? 'var(--warning-text)' : 'var(--text-secondary)',
                }}>
                  {invoice.priceType === 'N' ? 'Normal' : 'Promotion'}
                </span>
              </div>
            </div>
          </div>

          {/* Loyalty Points Section */}
          {hasLoyalty && (
            <div style={{
              display: 'flex', gap: 12, marginTop: 16, marginBottom: 8,
            }}>
              <div style={{
                flex: 1, padding: '10px 14px', borderRadius: 8,
                background: '#eef2ff', border: '1px solid #c7d2fe', textAlign: 'center',
              }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)' }}>
                  {invoice.availablePointsAtSale}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Available Points</div>
              </div>
              <div style={{
                flex: 1, padding: '10px 14px', borderRadius: 8,
                background: 'var(--danger-bg)', border: '1px solid #fecaca', textAlign: 'center',
              }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--danger)' }}>
                  {invoice.redeemedPoints}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Redeemed Points</div>
              </div>
              <div style={{
                flex: 1, padding: '10px 14px', borderRadius: 8,
                background: 'var(--success-bg)', border: '1px solid #bbf7d0', textAlign: 'center',
              }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)' }}>
                  {invoice.earnedPoints}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Earned Points</div>
              </div>
            </div>
          )}

          {/* Invoice Items Table */}
          <div style={{ marginTop: 20 }}>
            <div className="form-section-title" style={{ marginBottom: 10 }}>
              <i className="bi bi-list-ul" style={{ marginRight: 6 }}></i>
              Invoice Items ({items.length})
            </div>
            <div className="table-card">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>SKU Code</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Qty</th>
                      <th style={{ textAlign: 'right' }}>Unit Rate</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                      <th style={{ textAlign: 'right' }}>Tax</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                      <th>Warranty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.itemLine}>
                        <td style={{ color: 'var(--text-muted)' }}>{item.itemLine}</td>
                        <td className="sku-code-cell">{item.skuCode}</td>
                        <td>
                          <span style={{
                            fontSize: '0.75rem', padding: '2px 8px', borderRadius: 10,
                            background: item.itemStatus === 'GOOD' ? 'var(--success-bg)' : '#fef3c7',
                            color: item.itemStatus === 'GOOD' ? 'var(--success-text)' : 'var(--warning-text)',
                          }}>
                            {item.itemStatus}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {Number(item.invoiceQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {Number(item.unitRate).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {Number(item.unitAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                          {Number(item.taxAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                          {Number(item.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {item.warrantyPeriod ? `${item.warrantyPeriod} months` : '—'}
                          {item.warrantyRemark && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.warrantyRemark}</div>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: '#f8fafc' }}>
                      <td colSpan={5} style={{ textAlign: 'right', fontWeight: 600 }}>Totals</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                        {Number(invoice.subTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-muted)' }}>
                        {Number(invoice.taxTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, fontSize: '0.95rem', color: 'var(--accent)' }}>
                        {Number(invoice.grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* Paymodes Table */}
          <div style={{ marginTop: 20 }}>
            <div className="form-section-title" style={{ marginBottom: 10 }}>
              <i className="bi bi-credit-card" style={{ marginRight: 6 }}></i>
              Payment Modes ({paymodes.length})
            </div>
            <div className="table-card">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>Payment Type</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                      <th>Reference</th>
                      <th style={{ textAlign: 'right' }}>Redeem Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymodes.map((pm) => (
                      <tr key={pm.paymentLineNo}>
                        <td style={{ color: 'var(--text-muted)' }}>{pm.paymentLineNo}</td>
                        <td>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: 4,
                            padding: '2px 10px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 600,
                            background: pm.paymentType === 'CASH' ? '#ecfdf5' : pm.paymentType === 'CARD' ? '#eef2ff' : '#faf5ff',
                            color: pm.paymentType === 'CASH' ? 'var(--success-text)' : pm.paymentType === 'CARD' ? 'var(--accent)' : '#7c3aed',
                          }}>
                            <i className={`bi ${pm.paymentType === 'CASH' ? 'bi-cash' : pm.paymentType === 'CARD' ? 'bi-credit-card' : 'bi-star-fill'}`}
                              style={{ fontSize: '0.7rem' }}></i>
                            {pm.paymentType}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                          {Number(pm.settleAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{pm.referenceNo || '—'}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', color: '#7c3aed' }}>
                          {pm.redeemPoints || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
