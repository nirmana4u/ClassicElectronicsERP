import { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import invoiceService from '../../services/invoiceService';
import customerService from '../../services/customerService';
import skuService from '../../services/skuService';

/* ──── Step definitions ──── */
const STEPS = [
  { num: 1, label: 'Location & Customer', icon: 'bi-building' },
  { num: 2, label: 'Add Items', icon: 'bi-cart-plus' },
  { num: 3, label: 'Payment', icon: 'bi-credit-card' },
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

/* ──── Main Form Component ──── */
export default function InvoiceFormPage({ onClose, onSuccess }) {
  const { user } = useAuth();
  const locationCode = user?.locationCode || '';
  const [step, setStep] = useState(1);

  /* Step 1 state — Customer */
  const [customers, setCustomers] = useState([]);
  const [custLoading, setCustLoading] = useState(true);
  const [custSearch, setCustSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null); // null = CASH

  const [referenceNo, setReferenceNo] = useState('');
  const [remark, setRemark] = useState('');

  /* Step 2 state — Items */
  const [skus, setSkus] = useState([]);
  const [skuLoading, setSkuLoading] = useState(true);
  const [skuSearch, setSkuSearch] = useState('');
  const [items, setItems] = useState([]);

  /* Step 3 state — Payment */
  const [paymodes, setPaymodes] = useState([{ paymentType: 'CASH', settleAmount: '', referenceNo: '', redeemPoints: '' }]);

  const [submitting, setSubmitting] = useState(false);

  /* ──── Load customers ──── */
  useEffect(() => {
    (async () => {
      try {
        const raw = await customerService.getAll(true);
        setCustomers(Array.isArray(raw) ? raw : raw.$values || []);
      } catch { toast.error('Failed to load customers'); }
      finally { setCustLoading(false); }
    })();
  }, []);

  /* ──── Load SKUs (for step 2) ──── */
  useEffect(() => {
    (async () => {
      try {
        const raw = await skuService.getAll(true);
        setSkus(Array.isArray(raw) ? raw : raw.$values || []);
      } catch { toast.error('Failed to load SKUs'); }
      finally { setSkuLoading(false); }
    })();
  }, []);

  /* ──── Step 1 filtering ──── */
  const filteredCustomers = useMemo(() => {
    if (!custSearch) return customers;
    const q = custSearch.toLowerCase();
    return customers.filter(
      (c) =>
        c.customerCode?.toLowerCase().includes(q) ||
        c.customerName?.toLowerCase().includes(q) ||
        (c.mobileNo || '').toLowerCase().includes(q) ||
        (c.loyaltyCardNo || '').toLowerCase().includes(q) ||
        (c.town || '').toLowerCase().includes(q)
    );
  }, [customers, custSearch]);

  /* ──── Step 2 — SKU filtering & add/remove items ──── */
  const filteredSkus = useMemo(() => {
    if (!skuSearch) return skus;
    const q = skuSearch.toLowerCase();
    return skus.filter(
      (s) =>
        s.skuCode?.toLowerCase().includes(q) ||
        s.skuDescription?.toLowerCase().includes(q) ||
        (s.brandCode || '').toLowerCase().includes(q) ||
        (s.categoryCode || '').toLowerCase().includes(q)
    );
  }, [skus, skuSearch]);

  const addItem = async (sku) => {
    if (items.find((i) => i.skuCode === sku.skuCode)) {
      toast.warn(`${sku.skuCode} is already added`);
      return;
    }
    const newItem = {
      itemLine: items.length + 1,
      skuCode: sku.skuCode,
      skuDescription: sku.skuDescription,
      itemStatus: 'GOOD',
      invoiceQty: '1',
      warrantyPeriod: '',
      warrantyRemark: '',
      unitRate: null,
      vatRate: sku.vatRate || 0,
      priceLoading: true,
      priceError: null,
      // Price options
      normalPrice: null,
      promoPrice: null,
      selectedPriceType: 'N', // default Normal
    };
    setItems((prev) => [...prev, newItem]);

    // Auto-fetch prices
    const newIdx = items.length;
    try {
      const result = await invoiceService.priceLookupAll({
        skuCode: sku.skuCode,
        invoiceQty: 1,
        invoiceDate: new Date().toISOString(),
      });
      setItems((prev) => {
        const updated = [...prev];
        const item = { ...updated[newIdx] };
        item.normalPrice = result.normalPrice || null;
        item.promoPrice = result.promotionPrice || null;
        item.priceLoading = false;

        // Auto-select: if normal found, use it; else if promo found, use promo
        if (result.normalPrice) {
          item.selectedPriceType = 'N';
          item.unitRate = result.normalPrice.itemPrice;
          item.vatRate = result.normalPrice.vatRate ?? item.vatRate;
        } else if (result.promotionPrice) {
          item.selectedPriceType = 'P';
          item.unitRate = result.promotionPrice.itemPrice;
          item.vatRate = result.promotionPrice.vatRate ?? item.vatRate;
        } else {
          item.priceError = 'No price circular found';
        }
        updated[newIdx] = item;
        return updated;
      });
    } catch (err) {
      setItems((prev) => {
        const updated = [...prev];
        if (updated[newIdx]) {
          updated[newIdx] = { ...updated[newIdx], priceLoading: false, priceError: err.message || 'Price lookup failed' };
        }
        return updated;
      });
    }
  };

  const removeItem = (idx) => {
    setItems((prev) => {
      const updated = prev.filter((_, i) => i !== idx);
      return updated.map((item, i) => ({ ...item, itemLine: i + 1 }));
    });
  };

  const updateItem = (idx, field, value) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: value };
      return updated;
    });
  };

  /* Switch price type for a specific item */
  const switchPriceType = (idx, newType) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[idx] };
      item.selectedPriceType = newType;
      if (newType === 'N' && item.normalPrice) {
        item.unitRate = item.normalPrice.itemPrice;
        item.vatRate = item.normalPrice.vatRate ?? item.vatRate;
        item.priceError = null;
      } else if (newType === 'P' && item.promoPrice) {
        item.unitRate = item.promoPrice.itemPrice;
        item.vatRate = item.promoPrice.vatRate ?? item.vatRate;
        item.priceError = null;
      } else {
        item.unitRate = null;
        item.priceError = `No ${newType === 'N' ? 'Normal' : 'Promotion'} price found`;
      }
      updated[idx] = item;
      return updated;
    });
  };

  /* Re-lookup prices when qty changes */
  const lookupPrice = async (idx) => {
    const item = items[idx];
    if (!item.skuCode || !Number(item.invoiceQty)) return;

    updateItem(idx, 'priceLoading', true);
    try {
      const result = await invoiceService.priceLookupAll({
        skuCode: item.skuCode,
        invoiceQty: Number(item.invoiceQty),
        invoiceDate: new Date().toISOString(),
      });
      setItems((prev) => {
        const updated = [...prev];
        const it = { ...updated[idx] };
        it.normalPrice = result.normalPrice || null;
        it.promoPrice = result.promotionPrice || null;
        it.priceLoading = false;

        // Keep current selection, update rate
        if (it.selectedPriceType === 'N' && result.normalPrice) {
          it.unitRate = result.normalPrice.itemPrice;
          it.vatRate = result.normalPrice.vatRate ?? it.vatRate;
          it.priceError = null;
        } else if (it.selectedPriceType === 'P' && result.promotionPrice) {
          it.unitRate = result.promotionPrice.itemPrice;
          it.vatRate = result.promotionPrice.vatRate ?? it.vatRate;
          it.priceError = null;
        } else if (result.normalPrice) {
          it.selectedPriceType = 'N';
          it.unitRate = result.normalPrice.itemPrice;
          it.vatRate = result.normalPrice.vatRate ?? it.vatRate;
          it.priceError = null;
        } else if (result.promotionPrice) {
          it.selectedPriceType = 'P';
          it.unitRate = result.promotionPrice.itemPrice;
          it.vatRate = result.promotionPrice.vatRate ?? it.vatRate;
          it.priceError = null;
        } else {
          it.unitRate = null;
          it.priceError = 'No price circular found';
        }
        updated[idx] = it;
        return updated;
      });
    } catch (err) {
      setItems((prev) => {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], priceLoading: false, priceError: err.message || 'Price lookup failed' };
        return updated;
      });
    }
  };

  /* Lookup all prices at once */
  const lookupAllPrices = async () => {
    for (let i = 0; i < items.length; i++) {
      await lookupPrice(i);
    }
  };

  /* ──── Step 2 totals ──── */
  const subTotal = items.reduce((s, it) => {
    const rate = it.unitRate || 0;
    const qty = Number(it.invoiceQty) || 0;
    return s + rate * qty;
  }, 0);

  const taxTotal = items.reduce((s, it) => {
    const rate = it.unitRate || 0;
    const qty = Number(it.invoiceQty) || 0;
    const vatRate = (it.vatRate || 0) / 100;
    return s + (rate * qty * vatRate);
  }, 0);

  const grandTotal = subTotal + taxTotal;

  /* ──── Step 3 — paymode management ──── */
  const addPaymode = () => {
    setPaymodes((prev) => [...prev, { paymentType: 'CASH', settleAmount: '', referenceNo: '', redeemPoints: '' }]);
  };

  const removePaymode = (idx) => {
    setPaymodes((prev) => prev.filter((_, i) => i !== idx));
  };

  const updatePaymode = (idx, field, value) => {
    setPaymodes((prev) => {
      const updated = [...prev];
      let row = { ...updated[idx] };

      if (field === 'paymentType') {
        row.paymentType = value;
        if (value === 'LOYALTY') {
          row.redeemPoints = '';
          row.settleAmount = '';
        } else {
          row.redeemPoints = '';
        }
      } else if (field === 'redeemPoints' && row.paymentType === 'LOYALTY') {
        let pts = Number(value) || 0;
        if (pts < 0) pts = 0;
        if (pts > availablePoints) pts = availablePoints;
        row.redeemPoints = pts === 0 && value === '' ? '' : String(pts);
        row.settleAmount = pts > 0 ? String(pts.toFixed(2)) : '';
      } else {
        row[field] = value;
      }

      updated[idx] = row;
      return updated;
    });
  };

  const fillPayment = () => {
    if (paymodes.length === 1) {
      if (paymodes[0].paymentType === 'LOYALTY') {
        const maxPts = Math.min(availablePoints, Math.ceil(grandTotal));
        updatePaymode(0, 'redeemPoints', String(maxPts));
      } else {
        updatePaymode(0, 'settleAmount', String(Math.round(grandTotal * 100) / 100));
      }
    }
  };

  const isLoyaltyCustomer = selectedCustomer && selectedCustomer.loyaltyCardNo;
  const availablePoints = selectedCustomer
    ? (selectedCustomer.totalPoints || 0) - (selectedCustomer.redeemPoints || 0)
    : 0;

  /* ──── Step navigation ──── */
  const canGoStep2 = !!locationCode;
  const itemsWithPriceError = items.filter((i) => i.priceError);
  const itemsWithoutPrice = items.filter((i) => i.unitRate == null && !i.priceError && !i.priceLoading);
  const itemsPriceLoading = items.filter((i) => i.priceLoading);
  const allPricesResolved = items.length > 0 && items.every((i) => i.unitRate != null && !i.priceError);
  const canGoStep3 = items.length > 0 && items.every((i) => Number(i.invoiceQty) > 0) && allPricesResolved;

  const goToStep2 = () => {
    if (!canGoStep2) return;
    setStep(2);
  };

  const goToStep3 = () => {
    if (!canGoStep3) return;
    setStep(3);
  };

  /* Derive the dominant priceType for the invoice DTO from items */
  const derivedPriceType = (() => {
    if (items.length === 0) return 'N';
    const promoCount = items.filter((i) => i.selectedPriceType === 'P').length;
    return promoCount > items.length / 2 ? 'P' : 'N';
  })();

  /* ──── Submit ──── */
  const handleSubmit = async () => {
    const dto = {
      locationCode: locationCode,
      referenceNo: referenceNo || null,
      customerCode: selectedCustomer?.customerCode || null,
      priceType: derivedPriceType,
      remark: remark || null,
      items: items.map((i) => {
        const qty = Number(i.invoiceQty);
        const rate = i.unitRate || 0;
        const unitAmount = rate * qty;
        const vatRate = (i.vatRate || 0) / 100;
        const taxAmount = unitAmount * vatRate;
        const totalAmount = unitAmount + taxAmount;
        return {
          itemLine: i.itemLine,
          skuCode: i.skuCode,
          itemStatus: i.itemStatus,
          invoiceQty: qty,
          unitRate: rate,
          unitAmount,
          taxAmount,
          totalAmount,
          warrantyPeriod: i.warrantyPeriod ? Number(i.warrantyPeriod) : null,
          warrantyRemark: i.warrantyRemark || null,
        };
      }),
      subTotal,
      taxTotal,
      grandTotal,
      paymodes: paymodes.map((p, idx) => ({
        paymentLineNo: idx + 1,
        paymentType: p.paymentType,
        settleAmount: Number(p.settleAmount),
        referenceNo: p.referenceNo || null,
        redeemPoints: p.paymentType === 'LOYALTY' ? Number(p.redeemPoints) : null,
      })),
    };

    setSubmitting(true);
    try {
      const result = await invoiceService.create(dto);
      toast.success(
        <div>
          <strong>Invoice Created!</strong>
          <div style={{ fontSize: '0.82rem', marginTop: 4, opacity: 0.9 }}>
            Invoice No: <strong>{result.invoiceNo}</strong><br />
            DO No: <strong>{result.doNo}</strong><br />
            Grand Total: <strong>{Number(result.grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
          </div>
        </div>,
        { autoClose: 6000 }
      );
      onSuccess(result);
    } catch (err) {
      const msg = err.message || err.response?.data || 'Failed to create invoice';
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setSubmitting(false);
    }
  };

  /* ────────────────────── Render ──────────────────────── */
  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl" style={{ maxWidth: 1450 }}>
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-receipt-cutoff"></i>
            New Invoice
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body" style={{ minHeight: 450 }}>
          <StepBar step={step} />

          {/* ═══════ STEP 1: Location & Customer ═══════ */}
          {step === 1 && (
            <>
              {/* Location — auto-set, readonly */}
              <div className="form-section-title">
                <i className="bi bi-building" style={{ marginRight: 6 }}></i>
                Location
              </div>

              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 18px', borderRadius: 10,
                background: '#f1f5f9', border: '1px solid var(--border)', marginBottom: 20,
              }}>
                <i className="bi bi-geo-alt-fill" style={{ fontSize: '1.2rem', color: 'var(--accent)' }}></i>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{locationCode}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Auto-assigned from your login
                  </div>
                </div>
              </div>

              {/* Customer Selection (optional — null = CASH) */}
              <div className="form-section-title" style={{ marginTop: 12 }}>
                <i className="bi bi-people" style={{ marginRight: 6 }}></i>
                Select Loyalty Customer
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>
                  (Default: CASH customer if none selected)
                </span>
              </div>

              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <div className="search-box" style={{ maxWidth: 400 }}>
                  <i className="bi bi-search search-icon"></i>
                  <input
                    type="text"
                    placeholder="Search by code, name, mobile, card…"
                    value={custSearch}
                    onChange={(e) => setCustSearch(e.target.value)}
                  />
                  {custSearch && (
                    <button className="search-clear" onClick={() => setCustSearch('')}>
                      <i className="bi bi-x-lg"></i>
                    </button>
                  )}
                </div>
                {selectedCustomer && (
                  <button className="btn-secondary-erp" onClick={() => setSelectedCustomer(null)}
                    style={{ fontSize: '0.78rem', padding: '4px 12px' }}>
                    <i className="bi bi-x"></i> Clear (Cash Sale)
                  </button>
                )}
              </div>

              {/* Selected customer or CASH banner */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 16px', borderRadius: 8, marginBottom: 12,
                background: selectedCustomer ? '#eef2ff' : '#f0fdf4',
                border: selectedCustomer ? '1px solid #c7d2fe' : '1px solid #bbf7d0',
              }}>
                <i className={selectedCustomer ? 'bi bi-person-fill' : 'bi bi-cash-coin'}
                  style={{ fontSize: '1.1rem', color: selectedCustomer ? 'var(--accent)' : 'var(--success)' }}></i>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: selectedCustomer ? 'var(--accent)' : 'var(--success)' }}>
                  {selectedCustomer
                    ? `${selectedCustomer.customerCode} — ${selectedCustomer.customerName}`
                    : 'CASH — Default Cash Customer'}
                </span>
              </div>

              {custLoading ? (
                <div className="table-card">
                  <div className="loading-overlay"><div className="spinner"></div><span>Loading customers…</span></div>
                </div>
              ) : (
                <div className="table-card" style={{ maxHeight: 220, overflow: 'auto', marginBottom: 16 }}>
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}></th>
                          <th>Code</th>
                          <th>Name</th>
                          <th>Mobile</th>
                          <th>Loyalty Card</th>
                          <th>Loyalty Type</th>
                          <th style={{ textAlign: 'right' }}>Points</th>
                          <th>Town</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCustomers.map((c) => {
                          const sel = selectedCustomer?.customerCode === c.customerCode;
                          const pts = (c.totalPoints || 0) - (c.redeemPoints || 0);
                          return (
                            <tr key={c.customerCode} onClick={() => setSelectedCustomer(c)}
                              style={{ cursor: 'pointer', background: sel ? 'var(--accent-bg, #eef2ff)' : 'transparent' }}>
                              <td style={{ textAlign: 'center' }}>
                                <i className={sel ? 'bi bi-check-circle-fill' : 'bi bi-circle'}
                                  style={{ color: sel ? 'var(--accent)' : 'var(--border)', fontSize: '1rem' }}></i>
                              </td>
                              <td className="sku-code-cell">{c.customerCode}</td>
                              <td style={{ fontWeight: 500 }}>{c.customerName}</td>
                              <td style={{ fontSize: '0.85rem' }}>{c.mobileNo || '—'}</td>
                              <td>
                                {c.loyaltyCardNo ? (
                                  <span className="sku-code-cell">{c.loyaltyCardNo}</span>
                                ) : (
                                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                                )}
                              </td>
                              <td style={{ fontSize: '0.8rem' }}>{c.loyaltyType || '—'}</td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: pts > 0 ? 'var(--accent)' : 'var(--text-muted)' }}>
                                {pts.toLocaleString()}
                              </td>
                              <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{c.town || '—'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Reference & Remark (no more Price Type here) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
                <div>
                  <label className="form-label">Reference No</label>
                  <input type="text" className="form-control" placeholder="Optional reference…" maxLength={30}
                    value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} />
                </div>
                <div>
                  <label className="form-label">Remark</label>
                  <input type="text" className="form-control" placeholder="Optional remark…" maxLength={250}
                    value={remark} onChange={(e) => setRemark(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {/* ═══════ STEP 2: Add Items ═══════ */}
          {step === 2 && (
            <>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 16px', borderRadius: '8px',
                background: '#f5f3ff', marginBottom: 20,
              }}>
                <i className="bi bi-info-circle-fill" style={{ color: 'var(--accent)', fontSize: '1.1rem' }}></i>
                <span style={{ fontSize: '0.85rem', color: '#5b21b6' }}>
                  Location: <strong>{locationCode}</strong> | Customer: <strong>{selectedCustomer?.customerName || 'CASH'}</strong>
                </span>
              </div>

              {/* SKU search & add */}
              <div className="form-section-title">
                <i className="bi bi-box-seam" style={{ marginRight: 6 }}></i>
                Search & Add SKU
              </div>

              <div style={{ marginBottom: 12 }}>
                <div className="search-box" style={{ maxWidth: 400 }}>
                  <i className="bi bi-search search-icon"></i>
                  <input
                    type="text"
                    placeholder="Search SKU by code, name, brand, category…"
                    value={skuSearch}
                    onChange={(e) => setSkuSearch(e.target.value)}
                  />
                  {skuSearch && (
                    <button className="search-clear" onClick={() => setSkuSearch('')}>
                      <i className="bi bi-x-lg"></i>
                    </button>
                  )}
                </div>
              </div>

              {skuLoading ? (
                <div className="table-card" style={{ marginBottom: 20 }}>
                  <div className="loading-overlay"><div className="spinner"></div><span>Loading SKUs…</span></div>
                </div>
              ) : skuSearch && (
                <div className="table-card" style={{ maxHeight: 200, overflow: 'auto', marginBottom: 20 }}>
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>SKU Code</th>
                          <th>Description</th>
                          <th>Brand</th>
                          <th>Category</th>
                          <th style={{ width: 80 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSkus.slice(0, 20).map((s) => {
                          const alreadyAdded = items.some((i) => i.skuCode === s.skuCode);
                          return (
                            <tr key={s.skuCode}>
                              <td className="sku-code-cell">{s.skuCode}</td>
                              <td style={{ fontWeight: 500, fontSize: '0.85rem' }}>{s.skuDescription}</td>
                              <td style={{ fontSize: '0.85rem' }}>{s.brandCode || '—'}</td>
                              <td style={{ fontSize: '0.85rem' }}>{s.categoryCode || '—'}</td>
                              <td>
                                <button
                                  className={alreadyAdded ? 'btn-secondary-erp' : 'btn-primary-erp'}
                                  style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                                  onClick={() => addItem(s)}
                                  disabled={alreadyAdded}
                                >
                                  {alreadyAdded ? 'Added' : '+ Add'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                        {filteredSkus.length === 0 && (
                          <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>No SKUs found</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Added items table */}
              <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>
                  <i className="bi bi-cart" style={{ marginRight: 6 }}></i>
                  Invoice Items ({items.length})
                </span>
                {items.length > 0 && (
                  <button className="btn-secondary-erp" onClick={lookupAllPrices}
                    style={{ fontSize: '0.78rem', padding: '4px 12px' }}>
                    <i className="bi bi-lightning"></i> Refresh All Prices
                  </button>
                )}
              </div>

              <div className="table-card">
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th style={{ width: 40 }}>#</th>
                        <th>SKU Code</th>
                        <th>Description</th>
                        <th style={{ width: 90 }}>Status</th>
                        <th style={{ width: 100 }}>Qty</th>
                        <th style={{ width: 140 }}>Price Type</th>
                        <th style={{ textAlign: 'right', width: 110 }}>Unit Rate</th>
                        <th style={{ textAlign: 'right', width: 110 }}>Amount</th>
                        <th style={{ textAlign: 'right', width: 80 }}>Tax %</th>
                        <th style={{ textAlign: 'right', width: 110 }}>Tax</th>
                        <th style={{ textAlign: 'right', width: 110 }}>Total</th>
                        <th style={{ width: 90 }}>Warranty</th>
                        <th style={{ width: 45 }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan={13} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                            Search and add SKUs above to build the invoice
                          </td>
                        </tr>
                      ) : (
                        items.map((item, idx) => {
                          const qty = Number(item.invoiceQty) || 0;
                          const lineAmt = (item.unitRate || 0) * qty;
                          const lineVatPct = item.vatRate || 0;
                          const lineVatRate = lineVatPct / 100;
                          const lineTax = lineAmt * lineVatRate;
                          const lineTotal = lineAmt + lineTax;

                          const hasNormal = !!item.normalPrice;
                          const hasPromo = !!item.promoPrice;

                          return (
                            <tr key={item.skuCode}>
                              <td style={{ color: 'var(--text-muted)' }}>{item.itemLine}</td>
                              <td className="sku-code-cell">{item.skuCode}</td>
                              <td style={{ fontSize: '0.83rem' }}>{item.skuDescription}</td>
                              <td>
                                <select className="form-control" value={item.itemStatus}
                                  onChange={(e) => updateItem(idx, 'itemStatus', e.target.value)}
                                  style={{ fontSize: '0.8rem', padding: '4px 8px' }}>
                                  <option value="GOOD">GOOD</option>
                                  <option value="DAMAGED">DAMAGED</option>
                                </select>
                              </td>
                              <td>
                                <input type="number" className="form-control" min="1" step="any"
                                  value={item.invoiceQty}
                                  onChange={(e) => updateItem(idx, 'invoiceQty', e.target.value)}
                                  onBlur={() => lookupPrice(idx)}
                                  style={{ textAlign: 'right' }} />
                              </td>
                              <td>
                                {item.priceLoading ? (
                                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                                    <div className="spinner" style={{ width: 14, height: 14, display: 'inline-block', marginRight: 4 }}></div>
                                  </span>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                    <label style={{
                                      display: 'flex', alignItems: 'center', gap: 4, cursor: hasNormal ? 'pointer' : 'not-allowed',
                                      fontSize: '0.75rem', opacity: hasNormal ? 1 : 0.4,
                                      padding: '2px 6px', borderRadius: 5,
                                      background: item.selectedPriceType === 'N' && hasNormal ? '#eef2ff' : 'transparent',
                                      border: item.selectedPriceType === 'N' && hasNormal ? '1px solid #c7d2fe' : '1px solid transparent',
                                    }}>
                                      <input type="radio" name={`pt-${item.skuCode}`}
                                        checked={item.selectedPriceType === 'N'}
                                        disabled={!hasNormal}
                                        onChange={() => switchPriceType(idx, 'N')}
                                        style={{ margin: 0 }} />
                                      <span style={{ fontWeight: 500 }}>Normal</span>
                                      {hasNormal && (
                                        <span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: 600 }}>
                                          {Number(item.normalPrice.itemPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </span>
                                      )}
                                    </label>
                                    <label style={{
                                      display: 'flex', alignItems: 'center', gap: 4, cursor: hasPromo ? 'pointer' : 'not-allowed',
                                      fontSize: '0.75rem', opacity: hasPromo ? 1 : 0.4,
                                      padding: '2px 6px', borderRadius: 5,
                                      background: item.selectedPriceType === 'P' && hasPromo ? '#fef3c7' : 'transparent',
                                      border: item.selectedPriceType === 'P' && hasPromo ? '1px solid #fde68a' : '1px solid transparent',
                                    }}>
                                      <input type="radio" name={`pt-${item.skuCode}`}
                                        checked={item.selectedPriceType === 'P'}
                                        disabled={!hasPromo}
                                        onChange={() => switchPriceType(idx, 'P')}
                                        style={{ margin: 0 }} />
                                      <span style={{ fontWeight: 500 }}>Promo</span>
                                      {hasPromo && (
                                        <span style={{ fontFamily: 'monospace', color: '#b45309', fontWeight: 600 }}>
                                          {Number(item.promoPrice.itemPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </span>
                                      )}
                                    </label>
                                  </div>
                                )}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                                {item.priceLoading ? (
                                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                                    <div className="spinner" style={{ width: 14, height: 14, display: 'inline-block', marginRight: 4 }}></div>
                                  </span>
                                ) : item.priceError ? (
                                  <div style={{ textAlign: 'left' }}>
                                    <span style={{
                                      display: 'inline-flex', alignItems: 'center', gap: 4,
                                      padding: '3px 8px', borderRadius: 6,
                                      background: 'var(--danger-bg)', color: 'var(--danger-text)',
                                      fontSize: '0.72rem', fontWeight: 600, fontFamily: 'inherit',
                                    }}>
                                      <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: '0.68rem' }}></i>
                                      {item.priceError}
                                    </span>
                                  </div>
                                ) : item.unitRate != null ? (
                                  Number(item.unitRate).toLocaleString(undefined, { minimumFractionDigits: 2 })
                                ) : (
                                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>
                                )}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                                {item.unitRate != null ? lineAmt.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
                              </td>
                              <td style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                {item.unitRate != null ? `${Number(lineVatPct).toFixed(1)}%` : '—'}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                {item.unitRate != null ? lineTax.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
                              </td>
                              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)' }}>
                                {item.unitRate != null ? lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
                              </td>
                              <td>
                                <input type="number" className="form-control" min="0" placeholder="Mths"
                                  value={item.warrantyPeriod}
                                  onChange={(e) => updateItem(idx, 'warrantyPeriod', e.target.value)}
                                  style={{ fontSize: '0.78rem', padding: '4px 8px', width: 80, textAlign: 'right' }} />
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <button className="action-btn delete" title="Remove item" onClick={() => removeItem(idx)}>
                                  <i className="bi bi-trash"></i>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    {items.length > 0 && (
                      <tfoot>
                        <tr style={{ background: '#f8fafc' }}>
                          <td colSpan={7} style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.85rem' }}>Sub Total</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                            {subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td></td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {taxTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td></td>
                          <td colSpan={2}></td>
                        </tr>
                        <tr style={{ background: '#eef2ff' }}>
                          <td colSpan={10} style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.92rem' }}>Grand Total (Incl. Tax)</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, fontSize: '1rem', color: 'var(--accent)' }}>
                            {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td colSpan={2}></td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>

              {/* Price validation warning banner */}
              {items.length > 0 && (itemsWithPriceError.length > 0 || itemsWithoutPrice.length > 0 || itemsPriceLoading.length > 0) && (
                <div style={{
                  marginTop: 12, padding: '12px 16px', borderRadius: 8,
                  background: 'var(--danger-bg)', border: '1px solid #fecaca',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <i className="bi bi-exclamation-octagon-fill" style={{ color: 'var(--danger)', fontSize: '1.2rem', marginTop: 1 }}></i>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--danger-text)', fontSize: '0.88rem', marginBottom: 4 }}>
                        Cannot proceed to Payment
                      </div>
                      {itemsWithPriceError.length > 0 && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--danger-text)', marginBottom: 2 }}>
                          <strong>{itemsWithPriceError.length}</strong> item{itemsWithPriceError.length > 1 ? 's have' : ' has'} no valid price circular:
                          <span style={{ marginLeft: 4, fontWeight: 500 }}>
                            {itemsWithPriceError.map((i) => i.skuCode).join(', ')}
                          </span>
                        </div>
                      )}
                      {itemsWithoutPrice.length > 0 && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--danger-text)', marginBottom: 2 }}>
                          <strong>{itemsWithoutPrice.length}</strong> item{itemsWithoutPrice.length > 1 ? 's have' : ' has'} not been price-checked yet.
                          Click <strong>"Refresh All Prices"</strong> to fetch prices.
                        </div>
                      )}
                      {itemsPriceLoading.length > 0 && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--warning-text)', marginBottom: 2 }}>
                          <strong>{itemsPriceLoading.length}</strong> item{itemsPriceLoading.length > 1 ? 's are' : ' is'} still loading prices…
                        </div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: 'var(--danger-text)', opacity: 0.8, marginTop: 4 }}>
                        Ensure an approved Price Circular is set up for all SKUs before proceeding.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ═══════ STEP 3: Payment ═══════ */}
          {step === 3 && (
            <>
              {/* Invoice Summary */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                <div style={{
                  flex: 1, padding: '10px 14px', borderRadius: 8,
                  background: '#eef2ff', border: '1px solid #c7d2fe', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent)' }}>
                    {items.length}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Items</div>
                </div>
                <div style={{
                  flex: 1, padding: '10px 14px', borderRadius: 8,
                  background: 'var(--success-bg)', border: '1px solid #bbf7d0', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--success)' }}>
                    {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Grand Total</div>
                </div>
                <div style={{
                  flex: 1, padding: '10px 14px', borderRadius: 8,
                  background: (() => {
                    const pt = paymodes.reduce((s, p) => s + (Number(p.settleAmount) || 0), 0);
                    const bal = grandTotal - pt;
                    return bal > 0.01 ? 'var(--danger-bg)' : '#f0fdf4';
                  })(),
                  border: (() => {
                    const pt = paymodes.reduce((s, p) => s + (Number(p.settleAmount) || 0), 0);
                    const bal = grandTotal - pt;
                    return bal > 0.01 ? '1px solid #fecaca' : '1px solid #bbf7d0';
                  })(),
                  textAlign: 'center',
                }}>
                  <div style={{
                    fontSize: '1.3rem', fontWeight: 800,
                    color: (() => {
                      const pt = paymodes.reduce((s, p) => s + (Number(p.settleAmount) || 0), 0);
                      const bal = grandTotal - pt;
                      return bal > 0.01 ? 'var(--danger)' : 'var(--success)';
                    })(),
                  }}>
                    {(() => {
                      const pt = paymodes.reduce((s, p) => s + (Number(p.settleAmount) || 0), 0);
                      return (grandTotal - pt).toLocaleString(undefined, { minimumFractionDigits: 2 });
                    })()}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Balance To Pay</div>
                </div>
                {isLoyaltyCustomer && (
                  <div style={{
                    flex: 1, padding: '10px 14px', borderRadius: 8,
                    background: '#faf5ff', border: '1px solid #e9d5ff', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#7c3aed' }}>
                      {availablePoints.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Available Points</div>
                  </div>
                )}
              </div>

              {/* Summary fields */}
              <div className="detail-grid" style={{ marginBottom: 16 }}>
                <div className="detail-field">
                  <div className="detail-field-label">Location</div>
                  <div className="detail-field-value"><span className="sku-code-cell">{locationCode}</span></div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Customer</div>
                  <div className="detail-field-value">
                    <span className="sku-code-cell">{selectedCustomer?.customerCode || 'CASH'}</span>
                    <span style={{ marginLeft: 8 }}>{selectedCustomer?.customerName || 'Cash Customer'}</span>
                  </div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Total Items</div>
                  <div className="detail-field-value">{items.length}</div>
                </div>
              </div>

              {/* Paymodes */}
              <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>
                  <i className="bi bi-credit-card" style={{ marginRight: 6 }}></i>
                  Payment Modes
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {paymodes.length === 1 && (
                    <button className="btn-secondary-erp" onClick={fillPayment}
                      style={{ fontSize: '0.78rem', padding: '4px 12px' }}>
                      <i className="bi bi-lightning"></i> Auto Fill
                    </button>
                  )}
                  <button className="btn-primary-erp" onClick={addPaymode}
                    style={{ fontSize: '0.78rem', padding: '4px 12px' }}>
                    <i className="bi bi-plus"></i> Add Paymode
                  </button>
                </div>
              </div>

              <div className="table-card">
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th style={{ width: 40 }}>#</th>
                        <th style={{ width: 150 }}>Payment Type</th>
                        <th style={{ width: 160 }}>Amount</th>
                        <th>Reference No</th>
                        {isLoyaltyCustomer && <th style={{ width: 130 }}>Redeem Points</th>}
                        <th style={{ width: 50 }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {paymodes.map((pm, idx) => (
                        <tr key={idx}>
                          <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                          <td>
                            <select className="form-control" value={pm.paymentType}
                              onChange={(e) => updatePaymode(idx, 'paymentType', e.target.value)}>
                              <option value="CASH">CASH</option>
                              <option value="CARD">CARD</option>
                              {isLoyaltyCustomer && <option value="LOYALTY">LOYALTY</option>}
                            </select>
                          </td>
                          <td>
                            <input type="number" className="form-control" min="0" step="any"
                              placeholder="0.00"
                              value={pm.settleAmount}
                              onChange={(e) => updatePaymode(idx, 'settleAmount', e.target.value)}
                              readOnly={pm.paymentType === 'LOYALTY'}
                              style={{
                                textAlign: 'right',
                                ...(pm.paymentType === 'LOYALTY'
                                  ? { background: '#f1f5f9', color: 'var(--text-muted)', cursor: 'not-allowed' }
                                  : {}),
                              }} />
                          </td>
                          <td>
                            <input type="text" className="form-control" maxLength={50}
                              placeholder={pm.paymentType === 'CARD' ? 'Card ref…' : 'Optional…'}
                              value={pm.referenceNo}
                              onChange={(e) => updatePaymode(idx, 'referenceNo', e.target.value)} />
                          </td>
                          {isLoyaltyCustomer && (
                            <td>
                              {pm.paymentType === 'LOYALTY' ? (
                                <div>
                                  <input type="number" className="form-control" min="0"
                                    max={availablePoints}
                                    placeholder="Points"
                                    value={pm.redeemPoints}
                                    onChange={(e) => updatePaymode(idx, 'redeemPoints', e.target.value)}
                                    style={{ textAlign: 'right' }} />
                                  <div style={{ fontSize: '0.68rem', color: '#7c3aed', marginTop: 2, textAlign: 'right' }}>
                                    Max: {availablePoints.toLocaleString()} pts
                                  </div>
                                </div>
                              ) : (
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                              )}
                            </td>
                          )}
                          <td style={{ textAlign: 'center' }}>
                            {paymodes.length > 1 && (
                              <button className="action-btn delete" title="Remove" onClick={() => removePaymode(idx)}
                                style={{ color: 'var(--danger)' }}>
                                <i className="bi bi-trash"></i>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr style={{ background: '#f8fafc' }}>
                        <td colSpan={2} style={{ textAlign: 'right', fontWeight: 600 }}>Pay Total</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)' }}>
                          {paymodes.reduce((s, p) => s + (Number(p.settleAmount) || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td colSpan={isLoyaltyCustomer ? 3 : 2}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Balance warning */}
              {(() => {
                const payTotal = paymodes.reduce((s, p) => s + (Number(p.settleAmount) || 0), 0);
                const diff = payTotal - grandTotal;
                if (Math.abs(diff) > 0.01 && payTotal > 0) {
                  return (
                    <div style={{
                      marginTop: 12, padding: '8px 14px', borderRadius: 8,
                      background: 'var(--warning-bg)', border: '1px solid #fde68a',
                      fontSize: '0.82rem', color: 'var(--warning-text)',
                    }}>
                      <i className="bi bi-exclamation-triangle" style={{ marginRight: 6 }}></i>
                      Payment total ({payTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}) does not match Grand Total ({grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}). Difference: {Math.abs(diff).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  );
                }
                return null;
              })()}
            </>
          )}
        </div>

        {/* ═══════ Footer ═══════ */}
        <div className="erp-modal-footer">
          {step === 1 && (
            <button className="btn-secondary-erp" onClick={onClose}>
              <i className="bi bi-x"></i> Cancel
            </button>
          )}
          {step === 2 && (
            <button className="btn-secondary-erp" onClick={() => setStep(1)}>
              <i className="bi bi-arrow-left"></i> Back
            </button>
          )}
          {step === 3 && (
            <button className="btn-secondary-erp" onClick={() => setStep(2)}>
              <i className="bi bi-arrow-left"></i> Back
            </button>
          )}

          {step === 1 && (
            <button className="btn-primary-erp" disabled={!canGoStep2} onClick={goToStep2}>
              Next — Add Items <i className="bi bi-arrow-right"></i>
            </button>
          )}
          {step === 2 && (
            <button className="btn-primary-erp" disabled={!canGoStep3} onClick={goToStep3}>
              Next — Payment <i className="bi bi-arrow-right"></i>
            </button>
          )}
          {step === 3 && (
            <button className="btn-primary-erp"
              disabled={submitting || paymodes.every((p) => !Number(p.settleAmount))}
              onClick={handleSubmit}>
              {submitting ? (
                <><div className="spinner" style={{ width: 16, height: 16, marginRight: 6 }}></div>Creating…</>
              ) : (
                <><i className="bi bi-receipt"></i> Create Invoice</>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
