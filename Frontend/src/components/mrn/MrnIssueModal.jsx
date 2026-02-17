import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function MrnIssueModal({ show, mrn, saving, onIssue, onClose }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [lines, setLines] = useState([]);

  useEffect(() => {
    if (!show || !mrn) return;
    const items = Array.isArray(mrn.items) ? mrn.items : mrn.items?.$values || [];
    // Only show lines with remaining balance
    setLines(items.filter((i) => i.balanceQty > 0).map((item) => ({
      lineNo: item.lineNo,
      skuCode: item.skuCode,
      approveQty: item.approveQty,
      balanceQty: item.balanceQty,
      issueQty: '',
    })));
  }, [show, mrn]);

  const handleQtyChange = (idx, value) => {
    setLines((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], issueQty: value };
      return updated;
    });
  };

  const fillAll = () => {
    setLines((prev) => prev.map((l) => ({ ...l, issueQty: String(l.balanceQty) })));
  };

  // At least one line must have issueQty > 0 and no line can exceed balance
  const hasIssue = lines.some((l) => Number(l.issueQty) > 0);
  const allValid = lines.every((l) => {
    const iq = Number(l.issueQty);
    return l.issueQty === '' || (iq >= 0 && iq <= l.balanceQty);
  });

  const handleSubmit = () => {
    const issuedItems = lines
      .filter((l) => Number(l.issueQty) > 0)
      .map((l) => ({
        lineNo: l.lineNo,
        issueQty: Number(l.issueQty),
      }));

    if (issuedItems.length === 0) return;

    const dto = {
      issuedBy: userName,
      items: issuedItems,
    };
    onIssue(mrn.requestNo, dto);
  };

  if (!show || !mrn) return null;

  const totalBalance = lines.reduce((s, l) => s + l.balanceQty, 0);
  const totalIssuing = lines.reduce((s, l) => s + (Number(l.issueQty) || 0), 0);

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-box-arrow-up"></i>
            Issue Stock — {mrn.requestNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Info Banner */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 16px', borderRadius: '8px',
            background: '#f5f3ff', marginBottom: 20,
          }}>
            <i className="bi bi-info-circle-fill" style={{ color: 'var(--accent)', fontSize: '1.1rem' }}></i>
            <span style={{ fontSize: '0.85rem', color: '#5b21b6' }}>
              Enter the quantity to issue for each item. You may do partial issues. When all balance reaches zero, the MRN is automatically marked as Finished.
            </span>
          </div>

          {/* Mini stats */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{
              flex: 1, padding: '10px 14px', borderRadius: 8,
              background: '#faf5ff', border: '1px solid #e9d5ff', textAlign: 'center',
            }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent)' }}>{totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: 2 }}>Total Balance</div>
            </div>
            <div style={{
              flex: 1, padding: '10px 14px', borderRadius: 8,
              background: '#ecfdf5', border: '1px solid #bbf7d0', textAlign: 'center',
            }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--success)' }}>{totalIssuing.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: 2 }}>Issuing Now</div>
            </div>
            <div style={{
              flex: 1, padding: '10px 14px', borderRadius: 8,
              background: '#fffbeb', border: '1px solid #fde68a', textAlign: 'center',
            }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--warning-text)' }}>{(totalBalance - totalIssuing).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: 2 }}>Remaining After</div>
            </div>
          </div>

          {/* MRN header info */}
          <div className="detail-grid" style={{ marginBottom: 16 }}>
            <div className="detail-field">
              <div className="detail-field-label">Request Location</div>
              <div className="detail-field-value"><span className="sku-code-cell">{mrn.requestLocationCode}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Issue Warehouse</div>
              <div className="detail-field-value">{mrn.issueLocationCode ? <span className="sku-code-cell">{mrn.issueLocationCode}</span> : '—'}</div>
            </div>
          </div>

          {/* Fill All button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
            <button className="btn-secondary-erp" onClick={fillAll} style={{ fontSize: '0.78rem', padding: '4px 12px' }}>
              <i className="bi bi-lightning"></i> Fill All Balances
            </button>
          </div>

          {/* Items table */}
          <div className="table-card">
            <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 50 }}>#</th>
                  <th>SKU Code</th>
                  <th style={{ textAlign: 'right', width: 120 }}>Approved</th>
                  <th style={{ textAlign: 'right', width: 120 }}>Balance</th>
                  <th style={{ width: 160 }}>Issue Qty</th>
                </tr>
              </thead>
              <tbody>
                {lines.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                      No items with remaining balance
                    </td>
                  </tr>
                ) : (
                  lines.map((line, idx) => {
                    const iq = Number(line.issueQty);
                    const overBalance = line.issueQty !== '' && iq > line.balanceQty;
                    const negative = line.issueQty !== '' && iq < 0;
                    const hasError = overBalance || negative;
                    return (
                      <tr key={line.lineNo}>
                        <td>{line.lineNo}</td>
                        <td><span className="sku-code-cell">{line.skuCode}</span></td>
                        <td style={{ textAlign: 'right' }}>
                          {Number(line.approveQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--accent)' }}>
                          {Number(line.balanceQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            min="0"
                            max={line.balanceQty}
                            step="any"
                            value={line.issueQty}
                            onChange={(e) => handleQtyChange(idx, e.target.value)}
                            placeholder="0"
                            style={hasError ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 2px rgba(239,68,68,0.15)' } : {}}
                          />
                          {overBalance && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: 2 }}>
                              Cannot exceed balance
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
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
            disabled={saving || !hasIssue || !allValid}
          >
            {saving ? (
              <><div className="spinner" style={{ width: 16, height: 16, marginRight: 6 }}></div>Issuing…</>
            ) : (
              <><i className="bi bi-box-arrow-up"></i> Issue Stock</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
