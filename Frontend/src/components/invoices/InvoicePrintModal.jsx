import { useRef } from 'react';

const fmt = (v) => Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

export default function InvoicePrintModal({ show, invoice, onClose }) {
  const printRef = useRef();

  if (!show || !invoice) return null;

  const items = Array.isArray(invoice.items) ? invoice.items : invoice.items?.$values || [];
  const paymodes = Array.isArray(invoice.paymodes) ? invoice.paymodes : invoice.paymodes?.$values || [];
  const isCash = (invoice.customerCode || '').toUpperCase() === 'CASH';
  const hasLoyalty = !isCash && (invoice.earnedPoints > 0 || invoice.redeemedPoints > 0);

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${invoice.invoiceNo}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 12px;
            color: #1e293b;
            padding: 20px 30px;
            line-height: 1.5;
          }

          .print-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 16px;
            margin-bottom: 20px;
          }
          .company-info h1 {
            font-size: 22px;
            color: #1e40af;
            margin-bottom: 4px;
          }
          .company-info p {
            font-size: 11px;
            color: #64748b;
          }
          .invoice-title {
            text-align: right;
          }
          .invoice-title h2 {
            font-size: 26px;
            color: #1e40af;
            letter-spacing: 2px;
            text-transform: uppercase;
          }
          .invoice-title .inv-no {
            font-size: 14px;
            font-weight: 700;
            color: #334155;
            margin-top: 4px;
          }
          .invoice-title .inv-date {
            font-size: 11px;
            color: #64748b;
          }

          .status-badge {
            display: inline-block;
            padding: 3px 12px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .status-active { background: #dcfce7; color: #166534; }
          .status-cancelled { background: #fee2e2; color: #991b1b; }

          .section-title {
            font-size: 13px;
            font-weight: 700;
            color: #1e40af;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 6px;
            margin-bottom: 10px;
            margin-top: 20px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px 30px;
            margin-bottom: 16px;
          }
          .info-row {
            display: flex;
            gap: 8px;
          }
          .info-label {
            font-weight: 600;
            color: #64748b;
            font-size: 11px;
            min-width: 100px;
            text-transform: uppercase;
            letter-spacing: 0.3px;
          }
          .info-value {
            font-weight: 500;
            color: #1e293b;
            font-size: 12px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
          }
          table th {
            background: #f1f5f9;
            font-weight: 700;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.3px;
            color: #475569;
            padding: 8px 10px;
            border-bottom: 2px solid #cbd5e1;
            text-align: left;
          }
          table td {
            padding: 7px 10px;
            font-size: 12px;
            border-bottom: 1px solid #e2e8f0;
          }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .mono { font-family: 'Consolas', 'Courier New', monospace; }
          .bold { font-weight: 700; }

          .totals-row {
            display: flex;
            justify-content: flex-end;
            margin-top: 12px;
          }
          .totals-box {
            width: 300px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            overflow: hidden;
          }
          .totals-line {
            display: flex;
            justify-content: space-between;
            padding: 8px 14px;
            font-size: 12px;
          }
          .totals-line.grand {
            background: #1e40af;
            color: #fff;
            font-weight: 700;
            font-size: 14px;
          }
          .totals-line .label { font-weight: 600; color: #64748b; }
          .totals-line.grand .label { color: #bfdbfe; }

          .loyalty-box {
            display: flex;
            gap: 12px;
            margin: 12px 0;
          }
          .loyalty-card {
            flex: 1;
            text-align: center;
            padding: 8px;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
          }
          .loyalty-card .val { font-size: 16px; font-weight: 700; }
          .loyalty-card .lbl { font-size: 10px; color: #64748b; text-transform: uppercase; }
          .loyalty-available { background: #eef2ff; border-color: #c7d2fe; }
          .loyalty-available .val { color: #4338ca; }
          .loyalty-redeemed { background: #fef2f2; border-color: #fecaca; }
          .loyalty-redeemed .val { color: #dc2626; }
          .loyalty-earned { background: #f0fdf4; border-color: #bbf7d0; }
          .loyalty-earned .val { color: #16a34a; }

          .footer {
            margin-top: 30px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            color: #94a3b8;
          }

          .signature-area {
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
          }
          .signature-block {
            width: 200px;
            text-align: center;
          }
          .signature-line {
            border-top: 1px solid #94a3b8;
            margin-top: 50px;
            padding-top: 6px;
            font-size: 11px;
            color: #64748b;
            font-weight: 600;
          }

          @media print {
            body { padding: 10px 20px; }
            @page { margin: 10mm 15mm; }
          }
        </style>
      </head>
      <body>
        ${content.innerHTML}
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 400);
  };

  return (
    <div className="erp-modal-backdrop" onClick={onClose}>
      <div className="erp-modal xl" style={{ maxWidth: 950 }} onClick={(e) => e.stopPropagation()}>
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-printer" style={{ marginRight: 8 }}></i>
            Print Invoice — {invoice.invoiceNo}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body" style={{ maxHeight: '75vh', overflowY: 'auto', background: '#f8fafc', padding: 20 }}>
          {/* ── Printable Content ── */}
          <div ref={printRef} style={{ background: '#fff', padding: '30px 36px', borderRadius: 8, border: '1px solid #e2e8f0' }}>

            {/* Header */}
            <div className="print-header" style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
              borderBottom: '3px solid #3b82f6', paddingBottom: 16, marginBottom: 20,
            }}>
              <div>
                <h1 style={{ fontSize: 22, color: '#1e40af', margin: 0, marginBottom: 4 }}>Classic Electronics</h1>
                <p style={{ fontSize: 11, color: '#64748b', margin: 0 }}>Enterprise Resource Planning System</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h2 style={{ fontSize: 26, color: '#1e40af', letterSpacing: 2, margin: 0, textTransform: 'uppercase' }}>Invoice</h2>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#334155', marginTop: 4 }}>{invoice.invoiceNo}</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>
                  {invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                </div>
                <div style={{ marginTop: 6 }}>
                  <span style={{
                    display: 'inline-block', padding: '3px 12px', borderRadius: 12,
                    fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5,
                    background: invoice.invoiceStatus === 'A' ? '#dcfce7' : '#fee2e2',
                    color: invoice.invoiceStatus === 'A' ? '#166534' : '#991b1b',
                  }}>
                    {invoice.invoiceStatus === 'A' ? 'Active' : 'Cancelled'}
                  </span>
                </div>
              </div>
            </div>

            {/* Invoice & Customer Details */}
            <div style={{
              fontSize: 13, fontWeight: 700, color: '#1e40af',
              borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 10,
              textTransform: 'uppercase', letterSpacing: 0.5,
            }}>
              Invoice &amp; Customer Details
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 30px', marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#64748b', fontSize: 11, minWidth: 100, textTransform: 'uppercase' }}>Invoice No</span>
                <span style={{ fontWeight: 500, fontSize: 12 }}>{invoice.invoiceNo}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#64748b', fontSize: 11, minWidth: 100, textTransform: 'uppercase' }}>DO No</span>
                <span style={{ fontWeight: 500, fontSize: 12 }}>{invoice.doNo || '—'}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#64748b', fontSize: 11, minWidth: 100, textTransform: 'uppercase' }}>Location</span>
                <span style={{ fontWeight: 500, fontSize: 12 }}>{invoice.locationCode}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#64748b', fontSize: 11, minWidth: 100, textTransform: 'uppercase' }}>Price Type</span>
                <span style={{ fontWeight: 500, fontSize: 12 }}>{invoice.priceType === 'P' ? 'Promotion' : 'Normal'}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#64748b', fontSize: 11, minWidth: 100, textTransform: 'uppercase' }}>Customer</span>
                <span style={{ fontWeight: 500, fontSize: 12 }}>{invoice.customerCode} — {invoice.customerName}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#64748b', fontSize: 11, minWidth: 100, textTransform: 'uppercase' }}>Mobile</span>
                <span style={{ fontWeight: 500, fontSize: 12 }}>{invoice.mobileNo || '—'}</span>
              </div>
            </div>

            {/* Loyalty Points */}
            {hasLoyalty && (
              <>
                <div style={{
                  fontSize: 13, fontWeight: 700, color: '#1e40af',
                  borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 10, marginTop: 20,
                  textTransform: 'uppercase', letterSpacing: 0.5,
                }}>
                  Loyalty Points
                </div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                  <div style={{
                    flex: 1, textAlign: 'center', padding: 8, borderRadius: 6,
                    border: '1px solid #c7d2fe', background: '#eef2ff',
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#4338ca' }}>{invoice.availablePointsAtSale}</div>
                    <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase' }}>Available</div>
                  </div>
                  <div style={{
                    flex: 1, textAlign: 'center', padding: 8, borderRadius: 6,
                    border: '1px solid #fecaca', background: '#fef2f2',
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#dc2626' }}>{invoice.redeemedPoints}</div>
                    <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase' }}>Redeemed</div>
                  </div>
                  <div style={{
                    flex: 1, textAlign: 'center', padding: 8, borderRadius: 6,
                    border: '1px solid #bbf7d0', background: '#f0fdf4',
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#16a34a' }}>{invoice.earnedPoints}</div>
                    <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase' }}>Earned</div>
                  </div>
                </div>
              </>
            )}

            {/* Item Details */}
            <div style={{
              fontSize: 13, fontWeight: 700, color: '#1e40af',
              borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 10, marginTop: 20,
              textTransform: 'uppercase', letterSpacing: 0.5,
            }}>
              Item Details ({items.length} item{items.length !== 1 ? 's' : ''})
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 12 }}>
              <thead>
                <tr>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'left', width: 35 }}>#</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>SKU Code</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'center' }}>Status</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'right' }}>Qty</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'right' }}>Unit Rate</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'right' }}>Amount</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'right' }}>Tax</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'right' }}>Total</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>Warranty</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.itemLine}>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', color: '#94a3b8' }}>{item.itemLine}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', fontWeight: 600 }}>{item.skuCode}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 600,
                        background: item.itemStatus === 'GOOD' ? '#dcfce7' : '#fef3c7',
                        color: item.itemStatus === 'GOOD' ? '#166534' : '#92400e',
                      }}>
                        {item.itemStatus}
                      </span>
                    </td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontFamily: 'Consolas, monospace' }}>{fmt(item.invoiceQty)}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontFamily: 'Consolas, monospace' }}>{fmt(item.unitRate)}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontFamily: 'Consolas, monospace' }}>{fmt(item.unitAmount)}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontFamily: 'Consolas, monospace', color: '#64748b' }}>{fmt(item.taxAmount)}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontFamily: 'Consolas, monospace', fontWeight: 700 }}>{fmt(item.totalAmount)}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', fontSize: 11 }}>
                      {item.warrantyPeriod ? `${item.warrantyPeriod}m` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <div style={{ width: 300, border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 14px', fontSize: 12 }}>
                  <span style={{ fontWeight: 600, color: '#64748b' }}>Sub Total</span>
                  <span style={{ fontFamily: 'Consolas, monospace', fontWeight: 600 }}>{fmt(invoice.subTotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 14px', fontSize: 12, borderTop: '1px solid #f1f5f9' }}>
                  <span style={{ fontWeight: 600, color: '#64748b' }}>Tax Total</span>
                  <span style={{ fontFamily: 'Consolas, monospace', fontWeight: 600 }}>{fmt(invoice.taxTotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', fontSize: 14, background: '#1e40af', color: '#fff', fontWeight: 700 }}>
                  <span style={{ color: '#bfdbfe' }}>Grand Total</span>
                  <span style={{ fontFamily: 'Consolas, monospace' }}>{fmt(invoice.grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div style={{
              fontSize: 13, fontWeight: 700, color: '#1e40af',
              borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 10, marginTop: 24,
              textTransform: 'uppercase', letterSpacing: 0.5,
            }}>
              Payment Details ({paymodes.length} mode{paymodes.length !== 1 ? 's' : ''})
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 12 }}>
              <thead>
                <tr>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'left', width: 35 }}>#</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>Payment Type</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'right' }}>Amount</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>Reference</th>
                  <th style={{ background: '#f1f5f9', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', color: '#475569', padding: '8px 10px', borderBottom: '2px solid #cbd5e1', textAlign: 'right' }}>Redeem Points</th>
                </tr>
              </thead>
              <tbody>
                {paymodes.map((pm) => (
                  <tr key={pm.paymentLineNo}>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', color: '#94a3b8' }}>{pm.paymentLineNo}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', fontWeight: 600 }}>{pm.paymentType}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontFamily: 'Consolas, monospace', fontWeight: 700 }}>{fmt(pm.settleAmount)}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>{pm.referenceNo || '—'}</td>
                    <td style={{ padding: '7px 10px', fontSize: 12, borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontFamily: 'Consolas, monospace', color: '#7c3aed' }}>{pm.redeemPoints || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Signature Area */}
            <div style={{ marginTop: 40, display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ width: 200, textAlign: 'center' }}>
                <div style={{ borderTop: '1px solid #94a3b8', marginTop: 50, paddingTop: 6, fontSize: 11, color: '#64748b', fontWeight: 600 }}>
                  Prepared By
                </div>
              </div>
              <div style={{ width: 200, textAlign: 'center' }}>
                <div style={{ borderTop: '1px solid #94a3b8', marginTop: 50, paddingTop: 6, fontSize: 11, color: '#64748b', fontWeight: 600 }}>
                  Customer Signature
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{
              marginTop: 30, paddingTop: 16, borderTop: '1px solid #e2e8f0',
              display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94a3b8',
            }}>
              <span>Classic Electronics ERP — Invoice #{invoice.invoiceNo}</span>
              <span>Printed on {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} at {new Date().toLocaleTimeString()}</span>
            </div>

          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose}>
            <i className="bi bi-x" style={{ marginRight: 6 }}></i>Close
          </button>
          <button className="btn-primary-erp" onClick={handlePrint}>
            <i className="bi bi-printer" style={{ marginRight: 6 }}></i>Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
