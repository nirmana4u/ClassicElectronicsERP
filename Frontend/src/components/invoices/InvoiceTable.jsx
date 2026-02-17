const STATUS_MAP = {
  A: { label: 'Active', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
};

const PRICE_TYPE = { N: 'Normal', P: 'Promotion' };

export default function InvoiceTable({ invoices, loading, onView, onCancel, onPrint }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading invoices…</span>
        </div>
      </div>
    );
  }

  if (!invoices || invoices.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-inbox"></i>
          </div>
          <h4>No Invoices Found</h4>
          <p>Click "New Invoice" to create a sales invoice.</p>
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
              <th>Invoice No</th>
              <th>Date</th>
              <th>Location</th>
              <th>Customer</th>
              <th>Mobile</th>
              <th style={{ textAlign: 'center' }}>Price Type</th>
              <th style={{ textAlign: 'right' }}>Items</th>
              <th style={{ textAlign: 'right' }}>Sub Total</th>
              <th style={{ textAlign: 'right' }}>Tax</th>
              <th style={{ textAlign: 'right' }}>Grand Total</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ textAlign: 'center', width: 100 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv, idx) => {
              const st = STATUS_MAP[inv.invoiceStatus] || { label: inv.invoiceStatus, cls: '' };
              return (
                <tr key={inv.invoiceNo || idx}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{inv.invoiceNo}</td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {inv.invoiceDate ? new Date(inv.invoiceDate).toLocaleDateString() : '—'}
                  </td>
                  <td><span className="sku-code-cell">{inv.locationCode}</span></td>
                  <td>
                    <div style={{ fontWeight: 500, fontSize: '0.85rem' }}>{inv.customerName}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{inv.customerCode}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{inv.mobileNo || '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '2px 10px', borderRadius: 10, fontSize: '0.78rem', fontWeight: 600,
                      background: inv.priceType === 'P' ? '#fef3c7' : '#f1f5f9',
                      color: inv.priceType === 'P' ? 'var(--warning-text)' : 'var(--text-secondary)',
                    }}>
                      {inv.priceType === 'P' && <i className="bi bi-tag-fill" style={{ fontSize: '0.7rem' }}></i>}
                      {PRICE_TYPE[inv.priceType] || inv.priceType}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{inv.itemCount}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                    {Number(inv.subTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {Number(inv.taxTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, fontSize: '0.9rem' }}>
                    {Number(inv.grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + st.cls}>
                      <span className="dot"></span>{st.label}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View details" onClick={() => onView(inv)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      <button className="action-btn info" title="Print invoice" onClick={() => onPrint(inv)}>
                        <i className="bi bi-printer"></i>
                      </button>
                      {inv.invoiceStatus === 'A' && (
                        <button className="action-btn delete" title="Cancel invoice" onClick={() => onCancel(inv)}>
                          <i className="bi bi-x-circle"></i>
                        </button>
                      )}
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
          Showing <strong>{invoices.length}</strong> invoice{invoices.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
