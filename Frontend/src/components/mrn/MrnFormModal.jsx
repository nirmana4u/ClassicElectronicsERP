import { useState, useEffect, useMemo, useCallback } from 'react';
import Select from 'react-select';
import { useAuth } from '../../context/AuthContext';
import locationService from '../../services/locationService';
import skuService from '../../services/skuService';
import mrnService from '../../services/mrnService';

const EMPTY_LINE = { skuCode: '', requestQty: '' };

export default function MrnFormModal({ show, editMode, formData, setFormData, saving, onSave, onClose }) {
  const { user } = useAuth();
  const [locations, setLocations] = useState([]);
  const [skus, setSkus] = useState([]);
  const [deliveryDates, setDeliveryDates] = useState([]);
  const [loadingDates, setLoadingDates] = useState(false);
  const [lowBufferSkus, setLowBufferSkus] = useState([]);
  const [loadingLowBuffer, setLoadingLowBuffer] = useState(false);

  const requestType = formData.requestType || '';
  const isReplenishment = requestType === 'REPLENISHMENT';
  const isUrgent = requestType === 'URGENT';
  const isStandard = requestType === 'STANDARD';
  const showDeliveryDropdown = isReplenishment || isStandard;
  const showDatePicker = isUrgent;
  const showLowBufferGrid = isReplenishment;
  const showFreeSkuAdd = isUrgent || isStandard;

  // ── Load locations + SKUs ──
  useEffect(() => {
    if (!show) return;
    locationService.getAll().then((raw) => {
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setLocations(data);
    }).catch(() => {});
    skuService.getAll(true).then((raw) => {
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setSkus(data);
    }).catch(() => {});
  }, [show]);

  // ── Fetch upcoming delivery dates when type is Replenishment/Standard + both locations set ──
  useEffect(() => {
    if (!show || !showDeliveryDropdown || !formData.requestLocationCode || !formData.issueLocationCode) {
      setDeliveryDates([]);
      return;
    }
    setLoadingDates(true);
    mrnService.getUpcomingDeliveryDates(formData.requestLocationCode, formData.issueLocationCode)
      .then((raw) => {
        const data = Array.isArray(raw) ? raw : raw.$values || [];
        // Sort ascending by scheduleDate
        data.sort((a, b) => new Date(a.scheduleDate) - new Date(b.scheduleDate));
        setDeliveryDates(data);
      })
      .catch(() => setDeliveryDates([]))
      .finally(() => setLoadingDates(false));
  }, [show, showDeliveryDropdown, formData.requestLocationCode, formData.issueLocationCode]);

  // ── Fetch low-buffer SKUs when type is Replenishment + request location set ──
  const fetchLowBufferSkus = useCallback(() => {
    if (!show || !isReplenishment || !formData.requestLocationCode) {
      setLowBufferSkus([]);
      return;
    }
    setLoadingLowBuffer(true);
    mrnService.getLowBufferSkus(formData.requestLocationCode)
      .then((raw) => {
        const data = Array.isArray(raw) ? raw : raw.$values || [];
        setLowBufferSkus(data);
      })
      .catch(() => setLowBufferSkus([]))
      .finally(() => setLoadingLowBuffer(false));
  }, [show, isReplenishment, formData.requestLocationCode]);

  useEffect(() => { fetchLowBufferSkus(); }, [fetchLowBufferSkus]);

  // ── Reset delivery date & items when requestType changes ──
  const [prevType, setPrevType] = useState(requestType);
  useEffect(() => {
    if (requestType !== prevType) {
      setPrevType(requestType);
      if (!editMode) {
        setFormData((prev) => ({
          ...prev,
          deliveryDate: '',
          items: [],
        }));
      }
    }
  }, [requestType, prevType, editMode, setFormData]);

  // ── Filtered location options ──
  const warehouseOptions = useMemo(() =>
    locations
      .filter((l) => l.locationTypeCode === 'WH' && l.isActive)
      .map((l) => ({ value: l.locationCode, label: `${l.locationCode} — ${l.locationDescription || ''}` })),
    [locations]
  );

  const allLocationOptions = useMemo(() =>
    locations.map((l) => ({ value: l.locationCode, label: `${l.locationCode} — ${l.locationDescription || l.locationCode}` })),
    [locations]
  );

  // ── SKU lookup map (for resolving details in item grid) ──
  const skuMap = useMemo(() => {
    const map = {};
    skus.forEach((s) => { map[s.skuCode] = s; });
    return map;
  }, [skus]);

  // ── SKU options (for Standard/Urgent free-add lines) ──
  const skuOptions = useMemo(() => {
    const usedSkuCodes = new Set((formData.items || []).map((i) => i.skuCode));
    return skus
      .filter((s) => s.isActive)
      .map((s) => ({
        value: s.skuCode,
        label: s.skuCode,
        isDisabled: usedSkuCodes.has(s.skuCode),
      }));
  }, [skus, formData.items]);

  // ── Delivery date dropdown options ──
  const deliveryDateOptions = useMemo(() =>
    deliveryDates.map((d) => ({
      value: d.scheduleDate?.split('T')[0] || d.scheduleDate,
      label: `${new Date(d.scheduleDate).toLocaleDateString()} — Route: ${d.routeCode}`,
    })),
    [deliveryDates]
  );

  // ── Handlers ──
  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const items = formData.items || [];

  const handleLineChange = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, items: updated }));
  };

  const addLine = () => {
    setFormData((prev) => ({ ...prev, items: [...(prev.items || []), { ...EMPTY_LINE }] }));
  };

  const removeLine = (index) => {
    const updated = items.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, items: updated }));
  };

  // ── Low-buffer: add selected item to request items ──
  const [lowBufferQtys, setLowBufferQtys] = useState({});
  const [lowBufferSelected, setLowBufferSelected] = useState(new Set());

  const handleLowBufferQtyChange = (skuCode, val) => {
    setLowBufferQtys((prev) => ({ ...prev, [skuCode]: val }));
  };

  const toggleLowBufferSelect = (skuCode) => {
    setLowBufferSelected((prev) => {
      const next = new Set(prev);
      if (next.has(skuCode)) next.delete(skuCode); else next.add(skuCode);
      return next;
    });
  };

  const addLowBufferToItems = () => {
    const existingCodes = new Set(items.map((i) => i.skuCode));
    const newItems = [];
    for (const skuCode of lowBufferSelected) {
      if (existingCodes.has(skuCode)) continue;
      // Use entered qty, or fall back to requestQty (MaxBuffer - CurrentStock), minimum 1
      let qty = Number(lowBufferQtys[skuCode]) || 0;
      if (qty <= 0) {
        const lb = lowBufferSkus.find((s) => s.skuCode === skuCode);
        qty = lb ? Math.max(1, Math.ceil(lb.requestQty)) : 1;
      }
      newItems.push({ skuCode, requestQty: String(qty) });
    }
    if (newItems.length === 0) return;
    setFormData((prev) => ({ ...prev, items: [...(prev.items || []), ...newItems] }));
    setLowBufferSelected(new Set());
    setLowBufferQtys({});
  };

  // SKUs already added to items (for highlighting in low-buffer grid)
  const addedSkuCodes = useMemo(() => new Set(items.map((i) => i.skuCode)), [items]);

  const isValid = requestType &&
    formData.requestLocationCode &&
    items.length > 0 &&
    items.every((it) => it.skuCode && Number(it.requestQty) > 0);

  if (!show) return null;

  const selectStyles = {
    control: (b) => ({ ...b, minHeight: 36, fontSize: '0.85rem' }),
    menu: (b) => ({ ...b, zIndex: 9999 }),
    menuPortal: (b) => ({ ...b, zIndex: 9999 }),
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl" style={{ minHeight: '70vh', maxWidth: 1400, width: '95vw' }}>
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-clipboard-plus"></i>
            {editMode ? 'Edit Material Request' : 'New Material Request'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* ── Header Fields ── */}
          <div className="form-section-title"><i className="bi bi-info-circle"></i> Request Header</div>
          <div className="row g-3">
            {/* Request Type */}
            <div className="col-md-4">
              <label className="form-label">Request Type <span className="required">*</span></label>
              <Select
                classNamePrefix="react-select"
                styles={selectStyles}
                options={[
                  { value: 'STANDARD', label: 'Standard' },
                  { value: 'URGENT', label: 'Urgent' },
                  { value: 'REPLENISHMENT', label: 'Replenishment' },
                ]}
                value={requestType ? { value: requestType, label: requestType.charAt(0) + requestType.slice(1).toLowerCase() } : null}
                onChange={(opt) => handleFieldChange('requestType', opt?.value || '')}
                placeholder="Select type…"
                isClearable
              />
            </div>

            {/* Request Location — auto-set from user, readonly */}
            <div className="col-md-4">
              <label className="form-label">Request Location <span className="required">*</span></label>
              <Select
                classNamePrefix="react-select"
                styles={{
                  ...selectStyles,
                  control: (b) => ({ ...b, minHeight: 36, fontSize: '0.85rem', backgroundColor: '#f3f4f6' }),
                }}
                options={allLocationOptions}
                value={allLocationOptions.find((o) => o.value === formData.requestLocationCode) || null}
                isDisabled
                placeholder="Auto-set from login…"
              />
            </div>

            {/* Issue Warehouse — only active WH locations */}
            <div className="col-md-4">
              <label className="form-label">Issue Warehouse</label>
              <Select
                classNamePrefix="react-select"
                styles={selectStyles}
                options={warehouseOptions}
                value={warehouseOptions.find((o) => o.value === formData.issueLocationCode) || null}
                onChange={(opt) => handleFieldChange('issueLocationCode', opt?.value || '')}
                placeholder="Select warehouse…"
                isClearable
              />
            </div>
          </div>

          <div className="row g-3 mt-1">
            {/* Delivery Date — conditional */}
            <div className="col-md-4">
              <label className="form-label">
                Delivery Date
                {loadingDates && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 8 }}>(loading…)</span>}
              </label>
              {showDeliveryDropdown ? (
                <Select
                  classNamePrefix="react-select"
                  styles={selectStyles}
                  options={deliveryDateOptions}
                  value={deliveryDateOptions.find((o) => o.value === formData.deliveryDate) || null}
                  onChange={(opt) => handleFieldChange('deliveryDate', opt?.value || '')}
                  placeholder={
                    !formData.requestLocationCode || !formData.issueLocationCode
                      ? 'Select both locations first…'
                      : loadingDates
                        ? 'Loading dates…'
                        : deliveryDateOptions.length === 0
                          ? 'No upcoming dates available'
                          : 'Select delivery date…'
                  }
                  isClearable
                  isDisabled={!formData.requestLocationCode || !formData.issueLocationCode || loadingDates}
                  noOptionsMessage={() => 'No upcoming delivery dates found'}
                />
              ) : showDatePicker ? (
                <input
                  type="date"
                  className="form-control"
                  value={formData.deliveryDate || ''}
                  onChange={(e) => handleFieldChange('deliveryDate', e.target.value)}
                  min={todayStr}
                />
              ) : (
                <input
                  type="date"
                  className="form-control"
                  value={formData.deliveryDate || ''}
                  onChange={(e) => handleFieldChange('deliveryDate', e.target.value)}
                  disabled={!requestType}
                  placeholder="Select request type first…"
                />
              )}
            </div>

            {/* Remark */}
            <div className="col-md-8">
              <label className="form-label">Remark</label>
              <textarea
                className="form-control"
                rows={1}
                value={formData.remark || ''}
                onChange={(e) => handleFieldChange('remark', e.target.value)}
                placeholder="Optional remarks…"
              />
            </div>
          </div>

          {/* ── Low-Buffer SKU Grid (Replenishment only) ── */}
          {showLowBufferGrid && formData.requestLocationCode && (
            <>
              <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><i className="bi bi-exclamation-triangle"></i> Low Buffer SKUs at {formData.requestLocationCode}</span>
                <button
                  className="btn-primary-erp"
                  onClick={addLowBufferToItems}
                  disabled={lowBufferSelected.size === 0}
                  style={{ fontSize: '0.8rem', padding: '4px 14px' }}
                >
                  <i className="bi bi-plus-lg"></i> Add Selected to Request
                </button>
              </div>

              {loadingLowBuffer ? (
                <div style={{ textAlign: 'center', padding: 30 }}>
                  <div className="spinner" style={{ margin: '0 auto 8px' }}></div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading low-buffer items…</span>
                </div>
              ) : lowBufferSkus.length === 0 ? (
                <div style={{
                  textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: '0.85rem',
                  background: '#f9fafb', borderRadius: 8, marginBottom: 16,
                }}>
                  <i className="bi bi-check-circle" style={{ fontSize: '1.2rem', marginRight: 8 }}></i>
                  All SKUs are above minimum buffer at this location.
                </div>
              ) : (
                <div className="table-card" style={{ marginBottom: 16, maxHeight: 240, overflow: 'auto' }}>
                  <div className="table-responsive">
                    <table className="table" style={{ fontSize: '0.82rem' }}>
                      <thead>
                        <tr>
                          <th style={{ width: 36, textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={lowBufferSelected.size > 0 && lowBufferSkus.filter((s) => !addedSkuCodes.has(s.skuCode)).every((s) => lowBufferSelected.has(s.skuCode))}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  const all = new Set(lowBufferSkus.filter((s) => !addedSkuCodes.has(s.skuCode)).map((s) => s.skuCode));
                                  setLowBufferSelected(all);
                                } else {
                                  setLowBufferSelected(new Set());
                                }
                              }}
                            />
                          </th>
                          <th>SKU Code</th>
                          <th>Description</th>
                          <th>Brand</th>
                          <th>Model</th>
                          <th>Colour</th>
                          <th>UOM</th>
                          <th style={{ textAlign: 'right' }}>On Hand</th>
                          <th style={{ textAlign: 'right' }}>Min Buffer</th>
                          <th style={{ textAlign: 'right' }}>Max Buffer</th>
                          <th style={{ textAlign: 'right', width: 120 }}>Request Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lowBufferSkus.map((lb) => {
                          const alreadyAdded = addedSkuCodes.has(lb.skuCode);
                          return (
                            <tr key={lb.skuCode} style={alreadyAdded ? { opacity: 0.5, background: '#f0fdf4' } : {}}>
                              <td style={{ textAlign: 'center' }}>
                                {alreadyAdded ? (
                                  <i className="bi bi-check-circle-fill" style={{ color: 'var(--success-text)' }}></i>
                                ) : (
                                  <input
                                    type="checkbox"
                                    checked={lowBufferSelected.has(lb.skuCode)}
                                    onChange={() => toggleLowBufferSelect(lb.skuCode)}
                                  />
                                )}
                              </td>
                              <td style={{ fontWeight: 600 }}>{lb.skuCode}</td>
                              <td>{lb.skuDescription}</td>
                              <td>{lb.brandName || '—'}</td>
                              <td>{lb.skuModel || '—'}</td>
                              <td>{lb.skuColour || '—'}</td>
                              <td>{lb.skuUom || '—'}</td>
                              <td style={{ textAlign: 'right', color: 'var(--danger-text)', fontWeight: 600 }}>{lb.qtyOnHand}</td>
                              <td style={{ textAlign: 'right' }}>{lb.minBuffer}</td>
                              <td style={{ textAlign: 'right' }}>{lb.maxBuffer}</td>
                              <td>
                                {!alreadyAdded && (
                                  <input
                                    type="number"
                                    className="form-control"
                                    style={{ textAlign: 'right', padding: '2px 6px', fontSize: '0.82rem' }}
                                    min="1"
                                    step="1"
                                    value={lowBufferQtys[lb.skuCode] || ''}
                                    onChange={(e) => handleLowBufferQtyChange(lb.skuCode, Math.floor(Math.abs(Number(e.target.value))) || '')}
                                    placeholder={Math.max(0, Math.ceil(lb.requestQty))}
                                  />
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── Request Items Section ── */}
          <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><i className="bi bi-list-ol"></i> Request Items <span className="required">*</span></span>
            {showFreeSkuAdd && (
              <button className="btn-primary-erp" onClick={addLine} style={{ fontSize: '0.8rem', padding: '4px 14px' }}>
                <i className="bi bi-plus"></i> Add Item
              </button>
            )}
          </div>

          <div className="table-card" style={{ marginBottom: 0 }}>
            <div className="table-responsive">
              <table className="table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th style={{ minWidth: 200 }}>SKU Code <span className="required">*</span></th>
                    <th>Description</th>
                    <th>Brand</th>
                    <th>Model</th>
                    <th>Colour</th>
                    <th>UOM</th>
                    <th style={{ width: 120, textAlign: 'right' }}>Req Qty <span className="required">*</span></th>
                    <th style={{ width: 44, textAlign: 'center' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                        {isReplenishment
                          ? 'Select items from the Low Buffer SKU grid above.'
                          : 'No items added. Click "Add Item" to start.'}
                      </td>
                    </tr>
                  ) : (
                    items.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                        <td>
                          {showFreeSkuAdd ? (
                            <Select
                              classNamePrefix="react-select"
                              styles={selectStyles}
                              options={skuOptions}
                              value={skuOptions.find((o) => o.value === item.skuCode) || null}
                              onChange={(opt) => handleLineChange(idx, 'skuCode', opt?.value || '')}
                              placeholder="Search SKU…"
                              isClearable
                              menuPortalTarget={document.body}
                              filterOption={(opt, input) => !input || opt.value.toLowerCase().includes(input.toLowerCase())}
                            />
                          ) : (
                            <span style={{ fontWeight: 600 }}>{item.skuCode}</span>
                          )}
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>{skuMap[item.skuCode]?.skuDescription || '—'}</td>
                        <td style={{ fontSize: '0.82rem' }}>{skuMap[item.skuCode]?.brandName || '—'}</td>
                        <td style={{ fontSize: '0.82rem' }}>{skuMap[item.skuCode]?.skuModel || '—'}</td>
                        <td style={{ fontSize: '0.82rem' }}>{skuMap[item.skuCode]?.skuColour || '—'}</td>
                        <td style={{ fontSize: '0.82rem' }}>{skuMap[item.skuCode]?.skuUom || '—'}</td>
                        <td>
                          <input
                            type="number"
                            className="form-control"
                            style={{ textAlign: 'right', padding: '4px 8px' }}
                            min="1"
                            step="1"
                            value={item.requestQty}
                            onChange={(e) => handleLineChange(idx, 'requestQty', Math.floor(Math.abs(Number(e.target.value))) || '')}
                            placeholder="0"
                          />
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <button
                            className="action-btn toggle-off"
                            title="Remove line"
                            onClick={() => removeLine(idx)}
                            style={{ padding: 2 }}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))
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
          <button className="btn-primary-erp" onClick={onSave} disabled={saving || !isValid}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving…</>
            ) : (
              <><i className="bi bi-check-lg"></i> {editMode ? 'Update Request' : 'Create Request'}</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
