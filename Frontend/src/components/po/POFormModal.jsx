import { useEffect, useState, useCallback, useMemo } from 'react';
import Select from 'react-select';
import { useAuth } from '../../context/AuthContext';
import supplierService from '../../services/supplierService';
import locationService from '../../services/locationService';
import skuService from '../../services/skuService';

const PO_TYPE_OPTIONS = [
  { value: 'L', label: 'Local' },
  { value: 'I', label: 'Import' },
];

const CURRENCY_OPTIONS = [
  { value: 'LKR', label: 'LKR – Sri Lankan Rupee' },
  { value: 'USD', label: 'USD – US Dollar' },
  { value: 'EUR', label: 'EUR – Euro' },
  { value: 'GBP', label: 'GBP – British Pound' },
  { value: 'CNY', label: 'CNY – Chinese Yuan' },
  { value: 'JPY', label: 'JPY – Japanese Yen' },
  { value: 'INR', label: 'INR – Indian Rupee' },
];

const EMPTY_LINE = { skuCode: '', poQty: '', unitPrice: '', vatRate: 0 };

function fmtCurrency(v) {
  return Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* Today's date as yyyy-MM-dd for min date validation */
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export default function POFormModal({ show, saving, onSave, onClose }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';

  // ── Raw reference data ──
  const [allSuppliers, setAllSuppliers] = useState([]);
  const [allLocations, setAllLocations] = useState([]);
  const [allSkus, setAllSkus] = useState([]);
  const [skuVatMap, setSkuVatMap] = useState({});
  const [loadingRefs, setLoadingRefs] = useState(true);

  // ── Supplier SKU links (loaded when supplier changes) ──
  const [supplierSkuCodes, setSupplierSkuCodes] = useState(null); // null = not loaded, [] = no linked SKUs
  const [loadingSupSkus, setLoadingSupSkus] = useState(false);

  // ── Form state ──
  const [poType, setPoType] = useState('L');
  const [poReference, setPoReference] = useState('');
  const [supplierCode, setSupplierCode] = useState(null);
  const [currency, setCurrency] = useState('LKR');
  const [deliveryLocationCode, setDeliveryLocationCode] = useState(null);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [remark, setRemark] = useState('');
  const [lines, setLines] = useState([{ ...EMPTY_LINE }]);

  // ── Load reference data ──
  const loadRefs = useCallback(async () => {
    setLoadingRefs(true);
    try {
      const [supRaw, locRaw, skuRaw] = await Promise.all([
        supplierService.getAll(true),
        locationService.getAll(),
        skuService.getAll(true),
      ]);

      const sups = Array.isArray(supRaw) ? supRaw : supRaw.$values || [];
      setAllSuppliers(sups);

      const locs = Array.isArray(locRaw) ? locRaw : locRaw.$values || [];
      setAllLocations(locs);

      const skus = Array.isArray(skuRaw) ? skuRaw : skuRaw.$values || [];
      setAllSkus(skus);

      const vatMap = {};
      skus.forEach((s) => { vatMap[s.skuCode] = s.vatRate || 0; });
      setSkuVatMap(vatMap);
    } catch {
      // silent
    }
    setLoadingRefs(false);
  }, []);

  useEffect(() => {
    if (show) loadRefs();
  }, [show, loadRefs]);

  // ── 1) Filter suppliers by PO Type (SupplierType) ──
  const supplierOpts = useMemo(() => {
    return allSuppliers
      .filter((s) => {
        if (!poType) return true;
        // poType 'L' = Local suppliers, 'I' = Import suppliers
        return s.supplierType === poType;
      })
      .map((s) => ({
        value: s.supplierCode,
        label: s.supplierCode + ' — ' + s.supplierName,
      }));
  }, [allSuppliers, poType]);

  // Reset supplier when PO type changes and selected supplier no longer matches
  useEffect(() => {
    if (supplierCode && !supplierOpts.find((o) => o.value === supplierCode)) {
      setSupplierCode(null);
      setSupplierSkuCodes(null);
      setLines([{ ...EMPTY_LINE }]);
    }
  }, [supplierOpts]);

  // ── 2) Filter delivery locations to Warehouses only (LocationTypeCode == "WH") ──
  const locationOpts = useMemo(() => {
    return allLocations
      .filter((l) => l.locationTypeCode === 'WH')
      .map((l) => ({
        value: l.locationCode,
        label: l.locationCode + ' — ' + l.locationDescription,
      }));
  }, [allLocations]);

  // ── 3) Load selected supplier's linked SKUs ──
  useEffect(() => {
    if (!supplierCode) {
      setSupplierSkuCodes(null);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoadingSupSkus(true);
      try {
        const detail = await supplierService.getByCode(supplierCode, true); // activeOnly items
        const items = detail.items && detail.items.$values
          ? detail.items.$values
          : (detail.items || []);
        if (!cancelled) {
          setSupplierSkuCodes(items.map((i) => i.skuCode.toUpperCase()));
        }
      } catch {
        if (!cancelled) setSupplierSkuCodes([]);
      }
      if (!cancelled) setLoadingSupSkus(false);
    };
    load();
    return () => { cancelled = true; };
  }, [supplierCode]);

  // Clear line SKU selections when supplier changes (SKU list changes)
  useEffect(() => {
    if (supplierSkuCodes !== null) {
      // Reset lines whose SKU is not in the new supplier's list
      setLines((prev) =>
        prev.map((l) => {
          if (l.skuCode && !supplierSkuCodes.includes(l.skuCode.toUpperCase())) {
            return { ...EMPTY_LINE };
          }
          return l;
        })
      );
    }
  }, [supplierSkuCodes]);

  // SKU dropdown options filtered to supplier's linked SKUs
  const skuOpts = useMemo(() => {
    if (supplierSkuCodes === null) {
      // No supplier selected → show all SKUs
      return allSkus.map((s) => ({
        value: s.skuCode,
        label: s.skuCode + ' — ' + s.skuDescription,
      }));
    }
    // Only supplier's linked active SKUs
    return allSkus
      .filter((s) => supplierSkuCodes.includes(s.skuCode.toUpperCase()))
      .map((s) => ({
        value: s.skuCode,
        label: s.skuCode + ' — ' + s.skuDescription,
      }));
  }, [allSkus, supplierSkuCodes]);

  // ── Line helpers ──
  const updateLine = (idx, field, value) => {
    setLines((prev) => prev.map((l, i) => {
      if (i !== idx) return l;
      const updated = { ...l, [field]: value };
      // Auto-fill vatRate when SKU changes
      if (field === 'skuCode') {
        updated.vatRate = skuVatMap[value] || 0;
      }
      return updated;
    }));
  };

  const removeLine = (idx) => {
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const addLine = () => setLines((prev) => [...prev, { ...EMPTY_LINE }]);

  const calcLineValue = (l) => (parseFloat(l.poQty) || 0) * (parseFloat(l.unitPrice) || 0);
  const calcLineTax = (l) => {
    const lv = calcLineValue(l);
    return Math.round(lv * (l.vatRate || 0) / 100 * 100) / 100;
  };
  const calcLineAmount = (l) => calcLineValue(l) + calcLineTax(l);

  const grandLineValue = lines.reduce((s, l) => s + calcLineValue(l), 0);
  const grandTax = lines.reduce((s, l) => s + calcLineTax(l), 0);
  const grandTotal = lines.reduce((s, l) => s + calcLineAmount(l), 0);

  // ── Validation ──
  const validLines = lines.filter((l) => l.skuCode && parseFloat(l.poQty) > 0 && parseFloat(l.unitPrice) >= 0);
  const dateValid = deliveryDate >= todayStr();
  const hasDuplicateSkus = (() => {
    const codes = lines.filter((l) => l.skuCode).map((l) => l.skuCode);
    return new Set(codes).size !== codes.length;
  })();
  const isValid = poType && supplierCode && deliveryLocationCode && deliveryDate && dateValid && validLines.length > 0 && !hasDuplicateSkus;

  const handleSubmit = () => {
    if (!dateValid) {
      return; // should not happen with min attr, but guard
    }
    onSave({
      poType,
      poReference: poReference || null,
      supplierCode,
      currency,
      deliveryLocationCode,
      deliveryDate: new Date(deliveryDate).toISOString(),
      remark: remark || null,
      createdBy: userName,
      items: validLines.map((l, i) => ({
        itemLineNo: i + 1,
        skuCode: l.skuCode,
        poQty: parseFloat(l.poQty),
        unitPrice: parseFloat(l.unitPrice),
        vatRate: l.vatRate || 0,
        lineValue: calcLineValue(l),
        lineTaxValue: calcLineTax(l),
        lineAmount: calcLineAmount(l),
      })),
    });
  };

  if (!show) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-cart-plus"></i>
            Create Purchase Order
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* ── Header Section ── */}
          <div className="form-section-title"><i className="bi bi-info-circle"></i> Order Header</div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">PO Type <span className="required">*</span></label>
              <Select
                classNamePrefix="react-select"
                options={PO_TYPE_OPTIONS}
                value={PO_TYPE_OPTIONS.find((o) => o.value === poType)}
                onChange={(opt) => {
                  const newType = opt?.value || 'L';
                  setPoType(newType);
                }}
                placeholder="Select…"
              />
            </div>
            <div className="col-md-5">
              <label className="form-label">Supplier <span className="required">*</span></label>
              <Select
                classNamePrefix="react-select"
                isLoading={loadingRefs}
                options={supplierOpts}
                value={supplierOpts.find((o) => o.value === supplierCode) || null}
                onChange={(opt) => {
                  setSupplierCode(opt?.value || null);
                  setLines([{ ...EMPTY_LINE }]);
                }}
                isClearable
                placeholder={`Search ${poType === 'L' ? 'local' : poType === 'I' ? 'import' : ''} supplier…`}
                noOptionsMessage={() =>
                  loadingRefs ? 'Loading…' : `No ${poType === 'L' ? 'local' : 'import'} suppliers found`
                }
              />
              {supplierCode && supplierSkuCodes !== null && supplierSkuCodes.length === 0 && (
                <div style={{ marginTop: 4, fontSize: '0.78rem', color: 'var(--danger, #ef4444)' }}>
                  <i className="bi bi-exclamation-triangle" style={{ marginRight: 4 }}></i>
                  This supplier has no linked SKUs. Please assign SKUs first.
                </div>
              )}
            </div>
            <div className="col-md-4">
              <label className="form-label">Reference</label>
              <input
                type="text"
                className="form-control"
                maxLength={50}
                value={poReference}
                onChange={(e) => setPoReference(e.target.value)}
                placeholder="e.g. Quotation #123"
              />
            </div>
          </div>

          {/* ── Delivery ── */}
          <div className="form-section-title"><i className="bi bi-geo-alt"></i> Delivery</div>
          <div className="row g-3">
            <div className="col-md-5">
              <label className="form-label">Delivery Location <span className="required">*</span></label>
              <Select
                classNamePrefix="react-select"
                isLoading={loadingRefs}
                options={locationOpts}
                value={locationOpts.find((o) => o.value === deliveryLocationCode) || null}
                onChange={(opt) => setDeliveryLocationCode(opt?.value || null)}
                isClearable
                placeholder="Search warehouse…"
                noOptionsMessage={() => loadingRefs ? 'Loading…' : 'No warehouses found'}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Delivery Date <span className="required">*</span></label>
              <input
                type="date"
                className={'form-control' + (deliveryDate && !dateValid ? ' is-invalid' : '')}
                value={deliveryDate}
                min={todayStr()}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
              {deliveryDate && !dateValid && (
                <div className="invalid-feedback" style={{ display: 'block' }}>
                  Delivery date cannot be in the past.
                </div>
              )}
            </div>
            <div className="col-md-4">
              <label className="form-label">Currency</label>
              <Select
                classNamePrefix="react-select"
                options={CURRENCY_OPTIONS}
                value={CURRENCY_OPTIONS.find((o) => o.value === currency)}
                onChange={(opt) => setCurrency(opt?.value || 'LKR')}
                placeholder="Currency"
              />
            </div>
          </div>

          {/* ── Remark ── */}
          <div className="row g-3 mt-1">
            <div className="col-12">
              <label className="form-label">Remark</label>
              <textarea
                className="form-control"
                rows={2}
                maxLength={500}
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Any notes for this order…"
              />
            </div>
          </div>

          {/* ── Line Items ── */}
          <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><i className="bi bi-list-ol"></i> Line Items <span className="required">*</span></span>
            <button
              type="button"
              className="btn-primary-erp"
              style={{ padding: '4px 14px', fontSize: '0.8rem' }}
              onClick={addLine}
            >
              <i className="bi bi-plus"></i> Add Item
            </button>
          </div>

          <div className="table-card" style={{ marginBottom: 0 }}>
            <div className="table-responsive">
              <table className="table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th style={{ minWidth: 240 }}>SKU <span className="required">*</span></th>
                    <th style={{ width: 100, textAlign: 'right' }}>Qty <span className="required">*</span></th>
                    <th style={{ width: 120, textAlign: 'right' }}>Unit Price</th>
                    <th style={{ width: 110, textAlign: 'right' }}>Line Value</th>
                    <th style={{ width: 80, textAlign: 'right' }}>Tax %</th>
                    <th style={{ width: 110, textAlign: 'right' }}>Tax Value</th>
                    <th style={{ width: 120, textAlign: 'right' }}>Amount</th>
                    <th style={{ width: 44, textAlign: 'center' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, idx) => (
                    <tr key={idx}>
                      <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                      <td>
                        <Select
                          classNamePrefix="react-select"
                          options={skuOpts.filter(
                            (o) => o.value === line.skuCode || !lines.some((l, li) => li !== idx && l.skuCode === o.value)
                          )}
                          value={skuOpts.find((o) => o.value === line.skuCode) || null}
                          onChange={(opt) => updateLine(idx, 'skuCode', opt?.value || '')}
                          isClearable
                          isLoading={loadingSupSkus}
                          placeholder={supplierCode ? 'Search supplier SKU…' : 'Select supplier first…'}
                          isDisabled={!supplierCode}
                          noOptionsMessage={() =>
                            loadingSupSkus
                              ? 'Loading supplier SKUs…'
                              : supplierSkuCodes?.length === 0
                                ? 'No SKUs linked to this supplier'
                                : 'No matching SKUs'
                          }
                          menuPortalTarget={document.body}
                          styles={{ menuPortal: (b) => ({ ...b, zIndex: 9999 }), control: (b) => ({ ...b, minHeight: 36, fontSize: '0.85rem' }) }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          style={{ textAlign: 'right', padding: '4px 8px' }}
                          min={0}
                          value={line.poQty}
                          onChange={(e) => updateLine(idx, 'poQty', e.target.value)}
                          placeholder="0"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          style={{ textAlign: 'right', padding: '4px 8px' }}
                          min={0}
                          step="0.01"
                          value={line.unitPrice}
                          onChange={(e) => updateLine(idx, 'unitPrice', e.target.value)}
                          placeholder="0.00"
                        />
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', verticalAlign: 'middle' }}>
                        {fmtCurrency(calcLineValue(line))}
                      </td>
                      <td style={{ textAlign: 'right', verticalAlign: 'middle', fontSize: '0.82rem', color: line.vatRate > 0 ? 'var(--accent)' : 'var(--text-muted)' }}>
                        {line.vatRate > 0 ? line.vatRate.toFixed(2) + '%' : '0%'}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', verticalAlign: 'middle' }}>
                        {fmtCurrency(calcLineTax(line))}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'monospace', verticalAlign: 'middle' }}>
                        {fmtCurrency(calcLineAmount(line))}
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
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: '2px solid var(--border)' }}>
                    <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.9rem' }}>Totals</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                      {fmtCurrency(grandLineValue)}
                    </td>
                    <td></td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                      {fmtCurrency(grandTax)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'monospace', fontSize: '1rem', color: 'var(--accent)' }}>
                      {currency} {fmtCurrency(grandTotal)}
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
          <button className="btn-primary-erp" onClick={handleSubmit} disabled={saving || !isValid}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Creating…</>
            ) : (
              <><i className="bi bi-check-lg"></i> Create Purchase Order</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
