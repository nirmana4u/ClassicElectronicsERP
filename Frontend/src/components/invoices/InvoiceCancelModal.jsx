import { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import invoiceService from '../../services/invoiceService';

export default function InvoiceCancelModal({ show, invoice, onClose, onSuccess }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [reason, setReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  if (!show || !invoice) return null;

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await invoiceService.cancel(invoice.invoiceNo, {
        cancelBy: userName,
        reason: reason || null,
      });
      toast.success(`Invoice ${invoice.invoiceNo} cancelled successfully`);
      onSuccess();
    } catch (err) {
      const msg = err.message || err.response?.data || 'Failed to cancel invoice';
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal" style={{ maxWidth: 520 }}>
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-x-circle"></i>
            Cancel Invoice
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          <div style={{
            padding: '14px 16px', borderRadius: 8,
            background: 'var(--danger-bg)', border: '1px solid #fecaca',
            marginBottom: 20,
          }}>
            <div style={{ fontWeight: 600, color: 'var(--danger-text)', fontSize: '0.9rem', marginBottom: 4 }}>
              <i className="bi bi-exclamation-triangle-fill" style={{ marginRight: 6 }}></i>
              Are you sure you want to cancel this invoice?
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--danger-text)', opacity: 0.85 }}>
              This will reverse all stock movements and loyalty point changes. This action cannot be undone.
            </div>
          </div>

          <div className="detail-grid" style={{ marginBottom: 16 }}>
            <div className="detail-field">
              <div className="detail-field-label">Invoice No</div>
              <div className="detail-field-value"><span className="sku-code-cell">{invoice.invoiceNo}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Customer</div>
              <div className="detail-field-value">{invoice.customerName} ({invoice.customerCode})</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Grand Total</div>
              <div className="detail-field-value" style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                {Number(invoice.grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Date</div>
              <div className="detail-field-value">
                {invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString() : '—'}
              </div>
            </div>
          </div>

          <div>
            <label className="form-label">Cancellation Reason</label>
            <textarea
              className="form-control"
              rows={3}
              maxLength={250}
              placeholder="Enter reason for cancellation…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose}>
            <i className="bi bi-arrow-left"></i> Go Back
          </button>
          <button className="btn-primary-erp" onClick={handleCancel} disabled={cancelling}
            style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }}>
            {cancelling ? (
              <><div className="spinner" style={{ width: 16, height: 16, marginRight: 6 }}></div>Cancelling…</>
            ) : (
              <><i className="bi bi-x-circle"></i> Cancel Invoice</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
