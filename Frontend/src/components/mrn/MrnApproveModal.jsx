import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function MrnApproveModal({ show, mrn, saving, onApprove, onClose }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [lines, setLines] = useState([]);

  useEffect(() => {
    if (!show || !mrn) return;
    const items = Array.isArray(mrn.items) ? mrn.items : mrn.items?.$values || [];
    setLines(items.map((item) => ({
      lineNo: item.lineNo,
      skuCode: item.skuCode,
      requestQty: item.requestQty,
      approveQty: String(item.requestQty), // default to full request qty
    })));
  }, [show, mrn]);

  const handleQtyChange = (idx, value) => {
    setLines((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], approveQty: value };
      return updated;
    });
  };

  const allValid = lines.length > 0 && lines.every((l) => {
    const aq = Number(l.approveQty);
    return aq >= 0 && aq <= l.requestQty;
  });

  const handleSubmit = () => {
    const dto = {
      approvedBy: userName,
      items: lines.map((l) => ({
        lineNo: l.lineNo,
        approveQty: Number(l.approveQty),
      })),
    };
    onApprove(mrn.requestNo, dto);
  };

  if (!show || !mrn) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-check-circle"></i>
            Approve MRN — {mrn.requestNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Info Banner */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 16px', borderRadius: '8px',
            background: 'var(--success-bg)', marginBottom: 20,
          }}>
            <i className="bi bi-info-circle-fill" style={{ color: 'var(--success)', fontSize: '1.1rem' }}></i>
            <span style={{ fontSize: '0.85rem', color: 'var(--success-text)' }}>
              Set the approved quantity for each item. You may approve less than requested. Approved Qty of 0 means the item is rejected.
            </span>
          </div>

          {/* MRN header info */}
          <div className="detail-grid" style={{ marginBottom: 16 }}>
            <div className="detail-field">
              <div className="detail-field-label">Request No</div>
              <div className="detail-field-value"><span className="sku-code-cell">{mrn.requestNo}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Request Location</div>
              <div className="detail-field-value"><span className="sku-code-cell">{mrn.requestLocationCode}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Request Type</div>
              <div className="detail-field-value">{mrn.requestType}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Delivery Date</div>
              <div className="detail-field-value">{mrn.deliveryDate ? new Date(mrn.deliveryDate).toLocaleDateString() : '—'}</div>
            </div>
          </div>

          {/* Items table with approve qty inputs */}
          <div className="table-card">
            <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 50 }}>#</th>
                  <th>SKU Code</th>
                  <th style={{ textAlign: 'right', width: 140 }}>Request Qty</th>
                  <th style={{ width: 160 }}>Approve Qty</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, idx) => {
                  const aq = Number(line.approveQty);
                  const overMax = aq > line.requestQty;
                  const negative = aq < 0;
                  const hasError = overMax || negative;
                  return (
                    <tr key={line.lineNo}>
                      <td>{line.lineNo}</td>
                      <td><span className="sku-code-cell">{line.skuCode}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        {Number(line.requestQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control form-control-sm"
                          min="0"
                          max={line.requestQty}
                          step="any"
                          value={line.approveQty}
                          onChange={(e) => handleQtyChange(idx, e.target.value)}
                          style={hasError ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 2px rgba(239,68,68,0.15)' } : {}}
                        />
                        {overMax && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: 2 }}>
                            Cannot exceed request qty
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          <button
            className="btn-primary-erp"
            onClick={handleSubmit}
            disabled={saving || !allValid}
          >
            {saving ? (
              <><div className="spinner" style={{ width: 16, height: 16, marginRight: 6 }}></div>Approving…</>
            ) : (
              <><i className="bi bi-check-circle"></i> Approve MRN</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
