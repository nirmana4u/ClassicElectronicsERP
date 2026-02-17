import { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import aodService from '../../services/aodService';

/* ───────────────────────── Step indicators ───────────────────────── */
const STEPS = [
  { num: 1, label: 'Select MRN', icon: 'bi-clipboard-check' },
  { num: 2, label: 'Issue Items', icon: 'bi-box-arrow-up' },
];

function StepBar({ step }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 0, marginBottom: 24,
    }}>
      {STEPS.map((s, idx) => (
        <div key={s.num} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 18px', borderRadius: 8,
            background: step === s.num ? 'var(--accent)' : step > s.num ? 'var(--success)' : '#f1f5f9',
            color: step >= s.num ? '#fff' : 'var(--text-muted)',
            fontWeight: 600, fontSize: '0.82rem',
            transition: 'all 0.2s',
          }}>
            <i className={`bi ${step > s.num ? 'bi-check-circle-fill' : s.icon}`}></i>
            <span>{s.label}</span>
          </div>
          {idx < STEPS.length - 1 && (
            <div style={{
              width: 40, height: 2,
              background: step > s.num ? 'var(--success)' : 'var(--border)',
            }}></div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ────────────────────── Main Form Component ──────────────────────── */
export default function AodFormPage({ onClose, onSuccess }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const issueLocationCode = user?.locationCode || '';
  const [step, setStep] = useState(1);

  /* Step 1 state (MRN selection) */
  const [mrns, setMrns] = useState([]);
  const [mrnLoading, setMrnLoading] = useState(true);
  const [mrnSearch, setMrnSearch] = useState('');
  const [selectedMrn, setSelectedMrn] = useState(null);
  const [mrnDetail, setMrnDetail] = useState(null);

  /* Step 2 state (Issue items) */
  const [lines, setLines] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [issuing, setIssuing] = useState(false);
  const [warehouseBalances, setWarehouseBalances] = useState({});

  /* ────── Auto-load Approved MRNs on mount (filtered by user's location) ────── */
  useEffect(() => {
    if (!issueLocationCode) {
      toast.error('Your user has no assigned location');
      setMrnLoading(false);
      return;
    }
    (async () => {
      try {
        const raw = await aodService.getApprovedMrns(issueLocationCode);
        const data = Array.isArray(raw) ? raw : raw.$values || [];
        setMrns(data);
        if (data.length === 0) {
          toast.info('No approved MRNs with pending balance for your warehouse');
        }
      } catch (err) {
        toast.error('Failed to load MRNs: ' + (err.response?.data?.message || err.message));
      } finally {
        setMrnLoading(false);
      }
    })();
  }, [issueLocationCode]);

  /* ────── Step 1: MRN selection ────── */
  const filteredMrns = useMemo(() => {
    if (!mrnSearch) return mrns;
    const q = mrnSearch.toLowerCase();
    return mrns.filter(
      (m) =>
        m.requestNo?.toLowerCase().includes(q) ||
        m.requestType?.toLowerCase().includes(q) ||
        m.requestLocationCode?.toLowerCase().includes(q)
    );
  }, [mrns, mrnSearch]);

  const goToStep2 = async (mrn) => {
    setSelectedMrn(mrn);
    try {
      const detail = await aodService.getMrnByNo(mrn.requestNo);
      setMrnDetail(detail);
      const items = Array.isArray(detail.items) ? detail.items : detail.items?.$values || [];
      const filteredItems = items.filter((i) => i.balanceQty > 0);
      const mappedLines = filteredItems.map((item) => ({
        lineNo: item.lineNo,
        skuCode: item.skuCode,
        approveQty: item.approveQty,
        balanceQty: item.balanceQty,
        issueQty: '',
        stockStatus: 'GOOD',
        warehouseBalanceQty: null,
      }));

      // Fetch warehouse balances for these SKUs
      const skuCodes = filteredItems.map((i) => i.skuCode);
      if (skuCodes.length > 0) {
        try {
          const balRaw = await aodService.getWarehouseBalances(issueLocationCode, skuCodes);
          const balData = Array.isArray(balRaw) ? balRaw : balRaw.$values || [];
          const balMap = {};
          balData.forEach((b) => { balMap[b.skuCode] = b.qtyOnHand; });
          setWarehouseBalances(balMap);
          mappedLines.forEach((l) => {
            l.warehouseBalanceQty = balMap[l.skuCode] ?? 0;
          });
        } catch {
          setWarehouseBalances({});
        }
      }

      setLines(mappedLines);
      setRemarks('');
      setStep(2);
    } catch (err) {
      toast.error('Failed to load MRN details: ' + (err.response?.data?.message || err.message));
    }
  };

  /* ────── Step 2: Issue items ────── */
  const handleQtyChange = (idx, value) => {
    setLines((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], issueQty: value };
      return updated;
    });
  };

  const handleStatusChange = (idx, value) => {
    setLines((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], stockStatus: value };
      return updated;
    });
  };

  const fillAll = () => {
    setLines((prev) => prev.map((l) => ({ ...l, issueQty: String(l.balanceQty) })));
  };

  const hasIssue = lines.some((l) => Number(l.issueQty) > 0);
  const allValid = lines.every((l) => {
    const iq = Number(l.issueQty);
    return l.issueQty === '' || (iq >= 0 && iq <= l.balanceQty);
  });

  const totalBalance = lines.reduce((s, l) => s + l.balanceQty, 0);
  const totalIssuing = lines.reduce((s, l) => s + (Number(l.issueQty) || 0), 0);

  const handleSubmit = async () => {
    const issuedItems = lines
      .filter((l) => Number(l.issueQty) > 0)
      .map((l) => ({
        lineNo: l.lineNo,
        issueQty: Number(l.issueQty),
        stockStatus: l.stockStatus || 'GOOD',
      }));

    if (issuedItems.length === 0) return;

    const dto = {
      issuedBy: userName,
      mrnNo: selectedMrn.requestNo,
      issueLocationCode: issueLocationCode,
      receiveLocationCode: mrnDetail?.requestLocationCode || null,
      issueDate: new Date().toISOString(),
      remarks: remarks || null,
      items: issuedItems,
    };

    setIssuing(true);
    try {
      const result = await aodService.issueMrn(dto);
      toast.success(
        <div>
          <strong>Stock Issued Successfully!</strong>
          <div style={{ fontSize: '0.82rem', marginTop: 4, opacity: 0.9 }}>
            AOD OUT: <strong>{result.aodOutNo}</strong><br />
            AOD IN: <strong>{result.aodInNo}</strong>
          </div>
        </div>,
        { autoClose: 6000 }
      );
      onSuccess();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to issue stock');
    } finally {
      setIssuing(false);
    }
  };

  /* ────────────────────── Render ──────────────────────── */
  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl" style={{ maxWidth: 1350 }}>
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-box-arrow-up"></i>
            New AOD Issue
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body" style={{ minHeight: 400 }}>
          <StepBar step={step} />

          {/* ═══════ STEP 1: MRN Selection Grid ═══════ */}
          {step === 1 && (
            <>
              <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>
                  <i className="bi bi-clipboard-check" style={{ marginRight: 6 }}></i>
                  Approved MRNs for Issue Location: <span className="sku-code-cell" style={{ marginLeft: 4 }}>{issueLocationCode}</span>
                </span>
              </div>

              {/* Search */}
              <div style={{ marginBottom: 12 }}>
                <div className="search-box" style={{ maxWidth: 400 }}>
                  <i className="bi bi-search search-icon"></i>
                  <input
                    type="text"
                    placeholder="Search by request no, type, location…"
                    value={mrnSearch}
                    onChange={(e) => setMrnSearch(e.target.value)}
                  />
                  {mrnSearch && (
                    <button className="search-clear" onClick={() => setMrnSearch('')}>
                      <i className="bi bi-x-lg"></i>
                    </button>
                  )}
                </div>
              </div>

              {mrnLoading ? (
                <div className="table-card">
                  <div className="loading-overlay">
                    <div className="spinner"></div>
                    <span>Loading approved MRNs…</span>
                  </div>
                </div>
              ) : filteredMrns.length === 0 ? (
                <div className="table-card">
                  <div className="empty-state">
                    <div className="empty-state-icon"><i className="bi bi-clipboard-x"></i></div>
                    <h4>No Approved MRNs</h4>
                    <p>No approved MRNs with pending balance were found for warehouse {issueLocationCode}.</p>
                  </div>
                </div>
              ) : (
                <div className="table-card" style={{ maxHeight: 420, overflow: 'auto' }}>
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th style={{ minWidth: 180 }}>Request No</th>
                          <th>Type</th>
                          <th>Request Location</th>
                          <th>Request Date</th>
                          <th>Delivery Date</th>
                          <th style={{ textAlign: 'right' }}>Pending Lines</th>
                          <th style={{ textAlign: 'right' }}>Pending Qty</th>
                          <th style={{ width: 80 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredMrns.map((m) => (
                          <tr key={m.requestNo}>
                            <td className="sku-code-cell" style={{ minWidth: 180, fontWeight: 600 }}>{m.requestNo}</td>
                            <td style={{ fontWeight: 500 }}>{m.requestType}</td>
                            <td className="sku-code-cell">{m.requestLocationCode}</td>
                            <td style={{ fontSize: '0.85rem' }}>
                              {m.requestDate ? new Date(m.requestDate).toLocaleDateString() : '—'}
                            </td>
                            <td style={{ fontSize: '0.85rem' }}>
                              {m.deliveryDate ? new Date(m.deliveryDate).toLocaleDateString() : '—'}
                            </td>
                            <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: 'var(--accent)' }}>
                              {m.pendingLineCount}
                            </td>
                            <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: 'var(--accent)' }}>
                              {Number(m.pendingQtyTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td>
                              <button
                                className="btn-primary-erp"
                                style={{ fontSize: '0.75rem', padding: '4px 12px' }}
                                onClick={() => goToStep2(m)}
                              >
                                Select
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ═══════ STEP 2: Issue Items ═══════ */}
          {step === 2 && (
            <>
              {/* Info Banner */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 16px', borderRadius: '8px',
                background: '#f5f3ff', marginBottom: 20,
              }}>
                <i className="bi bi-info-circle-fill" style={{ color: 'var(--accent)', fontSize: '1.1rem' }}></i>
                <span style={{ fontSize: '0.85rem', color: '#5b21b6' }}>
                  Issue stock from <strong>{issueLocationCode}</strong> against MRN <strong>{selectedMrn?.requestNo}</strong>.
                  The system will auto-create AOD OUT &amp; AOD IN documents.
                </span>
              </div>

              {/* Mini stats */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <div style={{
                  flex: 1, padding: '10px 14px', borderRadius: 8,
                  background: '#faf5ff', border: '1px solid #e9d5ff', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent)' }}>
                    {totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Request Balance</div>
                </div>
                <div style={{
                  flex: 1, padding: '10px 14px', borderRadius: 8,
                  background: 'var(--success-bg)', border: '1px solid #bbf7d0', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--success)' }}>
                    {totalIssuing.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Issuing Now</div>
                </div>
                <div style={{
                  flex: 1, padding: '10px 14px', borderRadius: 8,
                  background: 'var(--warning-bg)', border: '1px solid #fde68a', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--warning-text)' }}>
                    {(totalBalance - totalIssuing).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Remaining After</div>
                </div>
              </div>

              {/* Header info */}
              <div className="detail-grid" style={{ marginBottom: 16 }}>
                <div className="detail-field">
                  <div className="detail-field-label">Issue Warehouse</div>
                  <div className="detail-field-value"><span className="sku-code-cell">{issueLocationCode}</span></div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Request Location (Receive)</div>
                  <div className="detail-field-value"><span className="sku-code-cell">{mrnDetail?.requestLocationCode}</span></div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">MRN No</div>
                  <div className="detail-field-value"><span className="sku-code-cell">{selectedMrn?.requestNo}</span></div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Delivery Date</div>
                  <div className="detail-field-value">{selectedMrn?.deliveryDate ? new Date(selectedMrn.deliveryDate).toLocaleDateString() : '—'}</div>
                </div>
              </div>

              {/* Remarks */}
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Remarks</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Optional remarks for this AOD issue…"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  maxLength={250}
                />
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
                        <th style={{ width: 40 }}>#</th>
                        <th>SKU Code</th>
                        <th style={{ textAlign: 'right', width: 110 }}>Approved Qty</th>
                        <th style={{ textAlign: 'right', width: 110 }}>Balance Qty</th>
                        <th style={{ textAlign: 'right', width: 130 }}>WH Balance Qty</th>
                        <th style={{ width: 150 }}>Issue Qty</th>
                        <th style={{ width: 120 }}>Stock Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                            No items with remaining balance
                          </td>
                        </tr>
                      ) : (
                        lines.map((line, idx) => {
                          const iq = Number(line.issueQty);
                          const overBalance = line.issueQty !== '' && iq > line.balanceQty;
                          const negative = line.issueQty !== '' && iq < 0;
                          const hasError = overBalance || negative;
                          const whBal = line.warehouseBalanceQty ?? warehouseBalances[line.skuCode] ?? 0;
                          const lowStock = whBal < line.balanceQty;
                          return (
                            <tr key={line.lineNo}>
                              <td style={{ color: 'var(--text-muted)' }}>{line.lineNo}</td>
                              <td className="sku-code-cell">{line.skuCode}</td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                                {Number(line.approveQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: 'var(--accent)' }}>
                                {Number(line.balanceQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </td>
                              <td style={{
                                textAlign: 'right', fontFamily: 'monospace', fontWeight: 600,
                                color: lowStock ? 'var(--danger)' : 'var(--success)',
                              }}>
                                {Number(whBal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                {lowStock && (
                                  <i className="bi bi-exclamation-triangle-fill"
                                    title="Warehouse stock is less than request balance"
                                    style={{ marginLeft: 4, fontSize: '0.75rem', color: 'var(--danger)' }}></i>
                                )}
                              </td>
                              <td>
                                <input
                                  type="number"
                                  className="form-control"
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
                              <td>
                                <select
                                  className="form-control"
                                  value={line.stockStatus}
                                  onChange={(e) => handleStatusChange(idx, e.target.value)}
                                >
                                  <option value="GOOD">GOOD</option>
                                  <option value="DAMAGED">DAMAGED</option>
                                  <option value="RETURN">RETURN</option>
                                </select>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ═══════ Footer ═══════ */}
        <div className="erp-modal-footer">
          {/* Back / Cancel */}
          {step === 1 && (
            <button className="btn-secondary-erp" onClick={onClose}>
              <i className="bi bi-x"></i> Cancel
            </button>
          )}
          {step === 2 && (
            <button className="btn-secondary-erp" onClick={() => { setStep(1); setSelectedMrn(null); setMrnDetail(null); setLines([]); }}>
              <i className="bi bi-arrow-left"></i> Back
            </button>
          )}

          {/* Submit */}
          {step === 2 && (
            <button
              className="btn-primary-erp"
              disabled={issuing || !hasIssue || !allValid}
              onClick={handleSubmit}
            >
              {issuing ? (
                <><div className="spinner" style={{ width: 16, height: 16, marginRight: 6 }}></div>Issuing…</>
              ) : (
                <><i className="bi bi-box-arrow-up"></i> Issue Stock (AOD)</>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
