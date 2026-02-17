import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import Select from 'react-select';
import skuService from '../../services/skuService';

const PRICE_TYPE_OPTIONS = [
  { value: 'N', label: 'Normal' },
  { value: 'P', label: 'Promotion' },
];

const EMPTY_LINE = { skuCode: '', fromQty: '1', toQty: '999999', itemPrice: '' };

function fmtCurrency(v) {
  return Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function PriceCircularFormModal({ show, saving, onSave, onClose, editData }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const isEdit = !!editData;

  // ── Reference data ──
  const [skuOpts, setSkuOpts] = useState([]);
  const [loadingRefs, setLoadingRefs] = useState(true);

  // ── Form state ──
  const [circularNo, setCircularNo] = useState('');
  const [priceType, setPriceType] = useState('N');
  const [description, setDescription] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [effectiveTo, setEffectiveTo] = useState('');
  const [lines, setLines] = useState([{ ...EMPTY_LINE }]);

  // ── Load SKUs ──
  const loadRefs = useCallback(async () => {
    setLoadingRefs(true);
    try {
      const raw = await skuService.getAll(true);
      const skus = Array.isArray(raw) ? raw : raw.$values || [];
      setSkuOpts(skus.map((s) => ({ value: s.skuCode, label: s.skuCode + ' — ' + s.skuDescription })));
    } catch {
      // silent
    }
    setLoadingRefs(false);
  }, []);

  useEffect(() => {
    if (show) loadRefs();
  }, [show, loadRefs]);

  // ── Populate for edit ──
  useEffect(() => {
    if (show && editData) {
      setPriceType(editData.priceType || 'N');
      setCircularNo(editData.circularNo || '');
      setDescription(editData.description || '');
      setEffectiveFrom(editData.effectiveFrom ? editData.effectiveFrom.substring(0, 10) : '');
      setEffectiveTo(editData.effectiveTo ? editData.effectiveTo.substring(0, 10) : '');
      const rawItems = editData.items && editData.items.$values ? editData.items.$values : (editData.items || []);
      if (rawItems.length > 0) {
        setLines(rawItems.map((it) => ({
          skuCode: it.skuCode,
          fromQty: String(it.fromQty),
          toQty: String(it.toQty),
          itemPrice: String(it.itemPrice),
        })));
      } else {
        setLines([{ ...EMPTY_LINE }]);
      }
    } else if (show) {
      // reset for create
      setCircularNo('');
      setPriceType('N');
      setDescription('');
      setEffectiveFrom('');
      setEffectiveTo('');
      setLines([{ ...EMPTY_LINE }]);
    }
  }, [show, editData]);

  // ── Line helpers ──
  const updateLine = (idx, field, value) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, [field]: value } : l)));
  };

  const removeLine = (idx) => {
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const addLine = () => setLines((prev) => [...prev, { ...EMPTY_LINE }]);

  // ── Validation ──
  const validLines = lines.filter(
    (l) => l.skuCode && parseFloat(l.fromQty) >= 0 && parseFloat(l.toQty) > 0 && parseFloat(l.itemPrice) > 0
  );

  // ── Date checks ──
  const today = new Date().toISOString().substring(0, 10);
  const dateRangeError = effectiveFrom && effectiveTo && effectiveTo < effectiveFrom;
  const fromBeforeToday = effectiveFrom && effectiveFrom < today;

  const isValid = (isEdit || circularNo.trim()) && priceType && effectiveFrom && effectiveTo && !fromBeforeToday && !dateRangeError && validLines.length > 0;

  // ── Check for duplicate SKUs ──
  const skuCounts = {};
  lines.forEach((l) => {
    if (l.skuCode) skuCounts[l.skuCode] = (skuCounts[l.skuCode] || 0) + 1;
  });
  const hasDuplicateSku = Object.values(skuCounts).some((c) => c > 1);

  const handleSubmit = () => {
    const mappedItems = validLines.map((l, i) => ({
      itemLine: i + 1,
      skuCode: l.skuCode,
      fromQty: parseFloat(l.fromQty),
      toQty: parseFloat(l.toQty),
      itemPrice: parseFloat(l.itemPrice),
    }));

    if (isEdit) {
      onSave({
        priceType,
        description: description || null,
        effectiveFrom: new Date(effectiveFrom).toISOString(),
        effectiveTo: new Date(effectiveTo).toISOString(),
        updatedBy: userName,
        items: mappedItems,
      });
    } else {
      onSave({
        circularNo: circularNo.trim(),
        priceType,
        description: description || null,
        effectiveFrom: new Date(effectiveFrom).toISOString(),
        effectiveTo: new Date(effectiveTo).toISOString(),
        createdBy: userName,
        items: mappedItems,
      });
    }
  };

  if (!show) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        <div className="erp-modal-header">
          <h5>
            <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-tag'}`}></i>
            {isEdit ? `Edit Price Circular — ${editData.circularNo}` : 'Create Price Circular'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* ── Header Section ── */}
          <div className="form-section-title"><i className="bi bi-info-circle"></i> Circular Details</div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Circular No <span className="required">*</span></label>
              <input
                type="text"
                className="form-control"
                maxLength={20}
                value={circularNo}
                onChange={(e) => setCircularNo(e.target.value)}
                placeholder="e.g. PC-2026-001"
                disabled={isEdit}
                style={isEdit ? { background: '#f1f5f9', cursor: 'not-allowed' } : {}}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Price Type <span className="required">*</span></label>
              <Select
                classNamePrefix="react-select"
                options={PRICE_TYPE_OPTIONS}
                value={PRICE_TYPE_OPTIONS.find((o) => o.value === priceType)}
                onChange={(opt) => setPriceType(opt?.value || 'N')}
                placeholder="Select…"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Effective From <span className="required">*</span></label>
              <input
                type="date"
                className={'form-control' + (fromBeforeToday ? ' is-invalid' : '')}
                value={effectiveFrom}
                min={today}
                onChange={(e) => {
                  const v = e.target.value;
                  setEffectiveFrom(v);
                  if (effectiveTo && effectiveTo < v) setEffectiveTo('');
                }}
              />
              {fromBeforeToday && (
                <div className="invalid-feedback">Cannot be before today.</div>
              )}
            </div>
            <div className="col-md-3">
              <label className="form-label">Effective To <span className="required">*</span></label>
              <input
                type="date"
                className={'form-control' + (dateRangeError ? ' is-invalid' : '')}
                value={effectiveTo}
                min={effectiveFrom || today}
                onChange={(e) => setEffectiveTo(e.target.value)}
              />
              {dateRangeError && (
                <div className="invalid-feedback">Effective To must be equal or after Effective From.</div>
              )}
            </div>
          </div>

          <div className="row g-3 mt-1">
            <div className="col-12">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows={2}
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional circular description…"
              />
            </div>
          </div>

          {/* ── Line Items ── */}
          <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><i className="bi bi-list-ol"></i> Price Items <span className="required">*</span></span>
            <button
              type="button"
              className="btn-primary-erp"
              style={{ padding: '4px 14px', fontSize: '0.8rem' }}
              onClick={addLine}
            >
              <i className="bi bi-plus"></i> Add Item
            </button>
          </div>

          {hasDuplicateSku && (
            <div style={{
              padding: '8px 14px', borderRadius: 8, marginBottom: 12,
              background: 'var(--danger-bg)', border: '1px solid #fecaca',
              fontSize: '0.82rem', color: 'var(--danger-text)',
            }}>
              <i className="bi bi-exclamation-triangle" style={{ marginRight: 6 }}></i>
              Duplicate SKU codes detected. Each SKU must appear only once per circular.
            </div>
          )}

          <div className="table-card" style={{ marginBottom: 0 }}>
            <div className="table-responsive">
              <table className="table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th style={{ minWidth: 260 }}>SKU Code <span className="required">*</span></th>
                    <th style={{ width: 120, textAlign: 'right' }}>From Qty <span className="required">*</span></th>
                    <th style={{ width: 120, textAlign: 'right' }}>To Qty <span className="required">*</span></th>
                    <th style={{ width: 140, textAlign: 'right' }}>Item Price <span className="required">*</span></th>
                    <th style={{ width: 44, textAlign: 'center' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, idx) => {
                    const isDup = line.skuCode && (skuCounts[line.skuCode] || 0) > 1;
                    const qtyError = line.fromQty && line.toQty && parseFloat(line.fromQty) > parseFloat(line.toQty);
                    return (
                      <tr key={idx} style={isDup ? { background: '#fef2f2' } : {}}>
                        <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                        <td>
                          <Select
                            classNamePrefix="react-select"
                            isLoading={loadingRefs}
                            options={skuOpts}
                            value={skuOpts.find((o) => o.value === line.skuCode) || null}
                            onChange={(opt) => updateLine(idx, 'skuCode', opt?.value || '')}
                            isClearable
                            placeholder="Search SKU…"
                            menuPortalTarget={document.body}
                            styles={{
                              menuPortal: (b) => ({ ...b, zIndex: 9999 }),
                              control: (b) => ({
                                ...b, minHeight: 36, fontSize: '0.85rem',
                                ...(isDup ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 1px var(--danger)' } : {}),
                              }),
                            }}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control"
                            style={{ textAlign: 'right', padding: '4px 8px' }}
                            min={0}
                            value={line.fromQty}
                            onChange={(e) => updateLine(idx, 'fromQty', e.target.value)}
                            placeholder="0"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className={'form-control' + (qtyError ? ' is-invalid' : '')}
                            style={{ textAlign: 'right', padding: '4px 8px' }}
                            min={0}
                            value={line.toQty}
                            onChange={(e) => updateLine(idx, 'toQty', e.target.value)}
                            placeholder="999999"
                          />
                          {qtyError && (
                            <div className="invalid-feedback" style={{ fontSize: '0.7rem' }}>Must be ≥ From Qty</div>
                          )}
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control"
                            style={{ textAlign: 'right', padding: '4px 8px' }}
                            min={0}
                            step="0.01"
                            value={line.itemPrice}
                            onChange={(e) => updateLine(idx, 'itemPrice', e.target.value)}
                            placeholder="0.00"
                          />
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          {lines.length > 1 && (
                            <button
                              type="button"
                              className="action-btn toggle-off"
                              title="Remove line"
                              onClick={() => removeLine(idx)}
                              style={{ padding: 2 }}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: '2px solid var(--border)' }}>
                    <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.9rem' }}>
                      Total Lines
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'monospace', fontSize: '1rem', color: 'var(--accent)' }}>
                      {validLines.length}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          <button className="btn-primary-erp" onClick={handleSubmit} disabled={saving || !isValid || hasDuplicateSku || dateRangeError}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> {isEdit ? 'Updating…' : 'Creating…'}</>
            ) : (
              <><i className="bi bi-check-lg"></i> {isEdit ? 'Update Circular' : 'Create Circular'}</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
