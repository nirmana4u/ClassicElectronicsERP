import { useEffect, useState, useCallback } from 'react';
import Select from 'react-select';
import { useAuth } from '../../context/AuthContext';
import locationService from '../../services/locationService';

function fmtCurrency(v) {
  return Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function GrnReceiveModal({
  show, approvedPos, loadingPos, poDetail, loadingDetail,
  saving, onSelectPO, onSave, onBack, onClose
}) {
  const { user } = useAuth();
  const userLocation = user?.locationCode || null;

  const [locationOpts, setLocationOpts] = useState([]);
  const [loadingLocs, setLoadingLocs] = useState(true);
  const [receiveLocationCode, setReceiveLocationCode] = useState(null);
  const [grnDate, setGrnDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');
  const [lines, setLines] = useState([]);
  const [poSearch, setPoSearch] = useState('');

  // Load locations
  const loadLocations = useCallback(async () => {
    setLoadingLocs(true);
    try {
      const raw = await locationService.getAll();
      const locs = Array.isArray(raw) ? raw : raw.$values || [];
      setLocationOpts(locs.map((l) => ({ value: l.locationCode, label: l.locationCode + ' — ' + l.locationDescription })));
    } catch { /* silent */ }
    setLoadingLocs(false);
  }, []);

  useEffect(() => {
    if (show) loadLocations();
  }, [show, loadLocations]);

  // Build receivable lines from PO detail
  useEffect(() => {
    if (!poDetail) { setLines([]); return; }
    const poLines = poDetail.lines && poDetail.lines.$values ? poDetail.lines.$values : (poDetail.lines || []);
    setLines(
      poLines
        .filter((l) => l.grnBalance > 0 && l.lineStatus !== 'C')
        .map((l) => ({
          poLineNo: l.itemLineNo,
          skuCode: l.skuCode,
          poQty: l.poQty,
          grnBalance: l.grnBalance,
          unitPrice: l.unitPrice,
          receivedQty: '',
          stockStatus: 'GOOD',
        }))
    );
  }, [poDetail]);

  // Reset form on close
  useEffect(() => {
    if (!show) {
      setReceiveLocationCode(userLocation);
      setGrnDate(new Date().toISOString().split('T')[0]);
      setRemarks('');
      setLines([]);
      setPoSearch('');
    }
  }, [show, userLocation]);

  // Set default receive location when modal opens or user changes
  useEffect(() => {
    if (show && userLocation && !receiveLocationCode) {
      setReceiveLocationCode(userLocation);
    }
  }, [show, userLocation]);

  const updateLine = (idx, field, value) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, [field]: value } : l)));
  };

  const validLines = lines.filter((l) => {
    const qty = parseFloat(l.receivedQty);
    return qty > 0 && qty <= l.grnBalance;
  });
  const isValid = receiveLocationCode && grnDate && validLines.length > 0;

  const handleSave = () => {
    onSave({
      receiveLocationCode,
      poNumber: poDetail.poNumber,
      grnDate: new Date(grnDate).toISOString(),
      remarks: remarks || null,
      lines: validLines.map((l, i) => ({
        lineNo: i + 1,
        skuCode: l.skuCode,
        receivedQty: parseFloat(l.receivedQty),
        stockStatus: l.stockStatus || 'GOOD',
        poLineNo: l.poLineNo,
      })),
    });
  };

  // Filter approved POs by user location and search
  const filteredPos = (approvedPos || []).filter((po) => {
    // Only show POs whose delivery location matches the user's logged-in location
    if (userLocation && po.deliveryLocationCode?.toUpperCase() !== userLocation.toUpperCase()) return false;
    if (!poSearch) return true;
    const q = poSearch.toLowerCase();
    return po.poNumber?.toLowerCase().includes(q) || po.supplierCode?.toLowerCase().includes(q);
  });

  if (!show) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-box-arrow-in-down"></i>
            {poDetail ? `Receive Goods — ${poDetail.poNumber}` : 'New Goods Receipt — Select Purchase Order'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* ── STEP 1: PO Selection ── */}
          {!poDetail && (
            <>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderRadius: '8px',
                background: 'var(--warning-bg)', marginBottom: 20,
              }}>
                <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--warning-text)' }}>
                  <i className="bi bi-info-circle-fill" style={{ marginRight: 8 }}></i>
                  Select an approved Purchase Order to begin receiving goods
                </span>
              </div>

              {/* PO search */}
              <div className="search-box" style={{ marginBottom: 16, maxWidth: 400 }}>
                <i className="bi bi-search search-icon"></i>
                <input
                  type="text"
                  placeholder="Search PO number or supplier…"
                  value={poSearch}
                  onChange={(e) => setPoSearch(e.target.value)}
                />
                {poSearch && (
                  <button className="search-clear" onClick={() => setPoSearch('')}>
                    <i className="bi bi-x-lg"></i>
                  </button>
                )}
              </div>

              {loadingPos ? (
                <div style={{ textAlign: 'center', padding: 40 }}>
                  <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
                  <span style={{ color: 'var(--text-muted)' }}>Loading approved POs…</span>
                </div>
              ) : filteredPos.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon"><i className="bi bi-inbox"></i></div>
                  <h4>No Approved POs</h4>
                  <p>There are no approved purchase orders available for receiving.</p>
                </div>
              ) : (
                <div className="table-card" style={{ marginBottom: 0 }}>
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th style={{ width: 50 }}>#</th>
                          <th>PO Number</th>
                          <th>PO Date</th>
                          <th>Supplier</th>
                          <th>Delivery Date</th>
                          <th style={{ textAlign: 'center' }}>Status</th>
                          <th style={{ textAlign: 'center', width: 120 }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPos.map((po, idx) => (
                          <tr key={po.id}>
                            <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                            <td className="sku-code-cell">{po.poNumber}</td>
                            <td style={{ fontSize: '0.85rem' }}>{new Date(po.poDate).toLocaleDateString()}</td>
                            <td style={{ fontWeight: 500 }}>{po.supplierCode}</td>
                            <td style={{ fontSize: '0.85rem' }}>{new Date(po.deliveryDate).toLocaleDateString()}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span className="status-badge active">
                                <span className="dot"></span>
                                Approved
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                className="btn-primary-erp"
                                style={{ padding: '4px 14px', fontSize: '0.78rem' }}
                                onClick={() => onSelectPO(po.poNumber)}
                                disabled={loadingDetail}
                              >
                                {loadingDetail ? (
                                  <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }}></span>
                                ) : (
                                  <><i className="bi bi-box-arrow-in-down"></i> Select</>
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="table-footer">
                    <span>Showing <strong>{filteredPos.length}</strong> approved PO{filteredPos.length !== 1 && 's'}</span>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── STEP 2: Quantity Entry ── */}
          {poDetail && (
            <>
              {/* PO info banner */}
              <div style={{
                display: 'flex', gap: 24, padding: '12px 16px', borderRadius: '8px',
                background: 'var(--success-bg)', marginBottom: 20, flexWrap: 'wrap',
                fontSize: '0.85rem', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                  <div><span style={{ color: 'var(--success-text)', opacity: 0.7 }}>PO: </span><strong style={{ color: 'var(--success-text)' }}>{poDetail.poNumber}</strong></div>
                  <div><span style={{ color: 'var(--success-text)', opacity: 0.7 }}>Supplier: </span><strong style={{ color: 'var(--success-text)' }}>{poDetail.supplierCode}</strong></div>
                  <div><span style={{ color: 'var(--success-text)', opacity: 0.7 }}>Currency: </span><strong style={{ color: 'var(--success-text)' }}>{poDetail.currency}</strong></div>
                  <div><span style={{ color: 'var(--success-text)', opacity: 0.7 }}>PO Date: </span><strong style={{ color: 'var(--success-text)' }}>{new Date(poDetail.poDate).toLocaleDateString()}</strong></div>
                </div>
                <button
                  className="btn-secondary-erp"
                  style={{ padding: '4px 12px', fontSize: '0.78rem' }}
                  onClick={onBack}
                >
                  <i className="bi bi-arrow-left"></i> Change PO
                </button>
              </div>

              {/* Header fields */}
              <div className="form-section-title"><i className="bi bi-geo-alt"></i> Receiving Details</div>
              <div className="row g-3">
                <div className="col-md-5">
                  <label className="form-label">Receive Location <span className="required">*</span></label>
                  <Select
                    classNamePrefix="react-select"
                    isLoading={loadingLocs}
                    options={locationOpts}
                    value={locationOpts.find((o) => o.value === receiveLocationCode) || null}
                    onChange={(opt) => setReceiveLocationCode(opt?.value || null)}
                    isClearable={false}
                    isDisabled
                    placeholder="Select location…"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">GRN Date <span className="required">*</span></label>
                  <input
                    type="date"
                    className="form-control"
                    value={grnDate}
                    disabled
                    style={{ backgroundColor: 'var(--input-bg)', cursor: 'default' }}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Remarks</label>
                  <input
                    type="text"
                    className="form-control"
                    maxLength={300}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Optional remarks…"
                  />
                </div>
              </div>

              {/* Line items */}
              <div style={{ marginTop: 20 }}>
                <div style={{
                  fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
                  letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
                }}>
                  <i className="bi bi-list-check" style={{ marginRight: 6 }}></i>
                  PO Lines — Enter Received Quantities
                </div>

                {lines.length === 0 ? (
                  <div className="table-card">
                    <div className="empty-state">
                      <div className="empty-state-icon"><i className="bi bi-check-circle"></i></div>
                      <h4>All lines fully received</h4>
                      <p>There are no open lines remaining on this PO.</p>
                    </div>
                  </div>
                ) : (
                  <div className="table-card" style={{ marginBottom: 0 }}>
                    <div className="table-responsive">
                      <table className="table" style={{ fontSize: '0.85rem' }}>
                        <thead>
                          <tr>
                            <th style={{ width: 40 }}>Line</th>
                            <th>SKU Code</th>
                            <th style={{ textAlign: 'right' }}>PO Qty</th>
                            <th style={{ textAlign: 'right' }}>Unit Price</th>
                            <th style={{ textAlign: 'right' }}>GRN Balance</th>
                            <th style={{ width: 130, textAlign: 'right' }}>Receive Qty <span className="required">*</span></th>
                            <th style={{ textAlign: 'center' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lines.map((line, idx) => {
                            const qty = parseFloat(line.receivedQty) || 0;
                            const overQty = qty > line.grnBalance;
                            return (
                              <tr key={idx} style={overQty ? { background: 'var(--danger-bg)' } : undefined}>
                                <td style={{ color: 'var(--text-muted)' }}>{line.poLineNo}</td>
                                <td className="sku-code-cell">{line.skuCode}</td>
                                <td style={{ textAlign: 'right' }}>{line.poQty}</td>
                                <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{fmtCurrency(line.unitPrice)}</td>
                                <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--accent)' }}>{line.grnBalance}</td>
                                <td>
                                  <input
                                    type="number"
                                    className="form-control"
                                    style={{
                                      textAlign: 'right', padding: '4px 8px',
                                      borderColor: overQty ? 'var(--danger)' : undefined,
                                    }}
                                    min={0}
                                    max={line.grnBalance}
                                    step="1"
                                    value={line.receivedQty}
                                    onChange={(e) => updateLine(idx, 'receivedQty', e.target.value)}
                                    placeholder="0"
                                  />
                                  {overQty && (
                                    <div style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: 2 }}>
                                      Exceeds balance
                                    </div>
                                  )}
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  {qty > 0 && !overQty ? (
                                    <span className="status-badge active"><span className="dot"></span>OK</span>
                                  ) : qty > 0 && overQty ? (
                                    <span className="status-badge inactive"><span className="dot"></span>Over</span>
                                  ) : (
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr style={{ borderTop: '2px solid var(--border)' }}>
                            <td colSpan={5} style={{ textAlign: 'right', fontWeight: 600 }}>Total Receiving</td>
                            <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent)' }}>
                              {validLines.reduce((s, l) => s + parseFloat(l.receivedQty), 0)}
                            </td>
                            <td style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {validLines.length} line{validLines.length !== 1 && 's'}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          {poDetail && (
            <button className="btn-primary-erp" onClick={handleSave} disabled={saving || !isValid}>
              {saving ? (
                <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving…</>
              ) : (
                <><i className="bi bi-check-lg"></i> Save GRN ({validLines.length} line{validLines.length !== 1 && 's'})</>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
