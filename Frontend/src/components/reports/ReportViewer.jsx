import { useState, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import reportService from '../../services/reportService';
import logoImg from '../../assets/logo.png';

/* ─────────── Report definitions ─────────── */
const REPORTS = [
  { key: 'sales',     label: 'Total Sales',       icon: 'bi-receipt',     hasDateRange: true,  hasLocationFilter: true },
  { key: 'inventory', label: 'Inventory Balance',  icon: 'bi-box-seam',   hasDateRange: false, hasLocationFilter: true },
  { key: 'po',        label: 'Purchase Orders',    icon: 'bi-cart',        hasDateRange: true,  hasLocationFilter: true },
  { key: 'loyalty',   label: 'Loyalty Details',    icon: 'bi-people',      hasDateRange: false, hasLocationFilter: false },
  { key: 'price',     label: 'Price Details',      icon: 'bi-tags',        hasDateRange: false, hasLocationFilter: false },
];

/* ─────────── Column configs per report ─────────── */
const COLUMNS = {
  sales: [
    { key: 'invoiceNo',    label: 'Invoice No',    align: 'left' },
    { key: 'invoiceDate',  label: 'Invoice Date',  align: 'left',   fmt: 'date' },
    { key: 'locationCode', label: 'Location',      align: 'center' },
    { key: 'customerCode', label: 'Customer Code',  align: 'left' },
    { key: 'customerName', label: 'Customer Name',  align: 'left' },
    { key: 'subTotal',     label: 'Sub Total',     align: 'right',  fmt: 'money' },
    { key: 'taxTotal',     label: 'Tax Total',     align: 'right',  fmt: 'money' },
    { key: 'grandTotal',   label: 'Grand Total',   align: 'right',  fmt: 'money' },
  ],
  inventory: [
    { key: 'locationCode', label: 'Location',    align: 'center' },
    { key: 'skuCode',      label: 'SKU Code',    align: 'left' },
    { key: 'qtyOnHand',    label: 'Qty On Hand', align: 'right',  fmt: 'qty' },
    { key: 'avgCost',      label: 'Avg Cost',    align: 'right',  fmt: 'money' },
    { key: 'stockValue',   label: 'Stock Value', align: 'right',  fmt: 'money' },
  ],
  po: [
    { key: 'poNumber',     label: 'PO Number',     align: 'left' },
    { key: 'poDate',       label: 'PO Date',       align: 'left',   fmt: 'date' },
    { key: 'supplierCode', label: 'Supplier',      align: 'left' },
    { key: 'skuCode',      label: 'SKU Code',      align: 'left' },
    { key: 'poQty',        label: 'PO Qty',        align: 'right',  fmt: 'qty' },
    { key: 'unitPrice',    label: 'Unit Price',    align: 'right',  fmt: 'money' },
    { key: 'lineValue',    label: 'Line Value',    align: 'right',  fmt: 'money' },
    { key: 'grnBalance',   label: 'GRN Balance',   align: 'right',  fmt: 'qty' },
    { key: 'poStatus',     label: 'Status',        align: 'center', fmt: 'poStatus' },
  ],
  loyalty: [
    { key: 'customerCode',  label: 'Customer Code', align: 'left' },
    { key: 'customerName',  label: 'Customer Name', align: 'left' },
    { key: 'totalPoints',   label: 'Total Points',  align: 'right',  fmt: 'int' },
    { key: 'redeemPoints',  label: 'Redeemed',      align: 'right',  fmt: 'int' },
    { key: 'expiredPoints', label: 'Expired',       align: 'right',  fmt: 'int' },
    { key: 'currentBalance',label: 'Balance',       align: 'right',  fmt: 'int' },
  ],
  price: [
    { key: 'circularNo',    label: 'Circular No',    align: 'left' },
    { key: 'priceType',     label: 'Price Type',     align: 'center', fmt: 'priceType' },
    { key: 'skuCode',       label: 'SKU Code',       align: 'left' },
    { key: 'fromQty',       label: 'From Qty',       align: 'right',  fmt: 'qty' },
    { key: 'toQty',         label: 'To Qty',         align: 'right',  fmt: 'qty' },
    { key: 'itemPrice',     label: 'Item Price',     align: 'right',  fmt: 'money' },
    { key: 'effectiveFrom', label: 'Effective From',  align: 'left',   fmt: 'date' },
    { key: 'effectiveTo',   label: 'Effective To',    align: 'left',   fmt: 'date' },
    { key: 'status',        label: 'Status',          align: 'center', fmt: 'pcStatus' },
  ],
};

/* ─────────── Totals config per report ─────────── */
const TOTALS_CONFIG = {
  sales:     ['subTotal', 'taxTotal', 'grandTotal'],
  inventory: ['qtyOnHand', 'stockValue'],
  po:        ['poQty', 'lineValue', 'grnBalance'],
  loyalty:   ['totalPoints', 'redeemPoints', 'expiredPoints', 'currentBalance'],
  price:     [],
};

/* ─────────── Status maps ─────────── */
const PO_STATUS = { P: 'Pending', A: 'Approved', F: 'Finished', C: 'Cancelled' };
const PO_STATUS_CLS = { P: 'draft', A: 'active', F: 'active', C: 'inactive' };
const PC_STATUS = { P: 'Pending', A: 'Active', E: 'Expired', C: 'Cancelled' };
const PC_STATUS_CLS = { P: 'draft', A: 'active', E: 'inactive', C: 'inactive' };

/* ─────────── Formatters ─────────── */
function fmtDate(v) {
  if (!v) return '—';
  return new Date(v).toLocaleDateString();
}
function fmtMoney(v) {
  return Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtQty(v) {
  return Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
function fmtInt(v) {
  return Number(v || 0).toLocaleString();
}

function formatCell(value, fmt) {
  if (fmt === 'date')      return fmtDate(value);
  if (fmt === 'money')     return fmtMoney(value);
  if (fmt === 'qty')       return fmtQty(value);
  if (fmt === 'int')       return fmtInt(value);
  if (fmt === 'poStatus')  return null; // rendered as badge
  if (fmt === 'pcStatus')  return null; // rendered as badge
  if (fmt === 'priceType') return value === 'P' ? 'Promotion' : 'Normal';
  return value ?? '—';
}

/* ─────────── Default date range (current month) ─────────── */
function defaultFrom() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}
function defaultTo() {
  return new Date().toISOString().slice(0, 10);
}

/* ─────────── CSV escape helper ─────────── */
function csvEscape(val) {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

/* ═══════════════════════════════════════════════════════════
   ReportViewer Component
   ═══════════════════════════════════════════════════════════ */
export default function ReportViewer() {
  const { user } = useAuth();
  const userLocations = user?.locations || [];

  const [activeReport, setActiveReport] = useState('sales');
  const [dateFrom, setDateFrom] = useState(defaultFrom);
  const [dateTo, setDateTo] = useState(defaultTo);
  const [locationFilter, setLocationFilter] = useState('');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [searchText, setSearchText] = useState('');
  const tableRef = useRef(null);

  const reportDef = REPORTS.find((r) => r.key === activeReport);
  const columns = COLUMNS[activeReport];

  /* ─── Fetch ─── */
  const fetchReport = useCallback(async () => {
    setLoading(true);
    setHasRun(true);
    try {
      let raw;
      const loc = locationFilter || null;
      switch (activeReport) {
        case 'sales':
          raw = await reportService.getTotalSales(dateFrom, dateTo, loc);
          break;
        case 'inventory':
          raw = await reportService.getInventoryBalance(loc);
          break;
        case 'po':
          raw = await reportService.getPurchaseOrders(dateFrom, dateTo, loc);
          break;
        case 'loyalty':
          raw = await reportService.getLoyalty();
          break;
        case 'price':
          raw = await reportService.getPriceDetails();
          break;
        default:
          raw = [];
      }
      const arr = Array.isArray(raw) ? raw : raw.$values || [];
      setData(arr);
      if (arr.length === 0) toast.info('No records found for this report.');
    } catch (err) {
      toast.error('Failed to load report: ' + (err.message || err));
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [activeReport, dateFrom, dateTo, locationFilter]);

  /* ─── Tab Change ─── */
  const handleTabChange = (key) => {
    setActiveReport(key);
    setData([]);
    setHasRun(false);
    setSearchText('');
    setLocationFilter('');
  };

  /* ─── Filter data by search text ─── */
  const filteredData = searchText
    ? data.filter((row) =>
        columns.some((col) =>
          String(row[col.key] ?? '').toLowerCase().includes(searchText.toLowerCase())
        )
      )
    : data;

  /* ─── Compute totals row ─── */
  const totalsKeys = TOTALS_CONFIG[activeReport] || [];
  const totals = {};
  if (totalsKeys.length > 0 && filteredData.length > 0) {
    totalsKeys.forEach((k) => {
      totals[k] = filteredData.reduce((sum, row) => sum + Number(row[k] || 0), 0);
    });
  }

  /* ═══════════════ EXPORT: Excel (CSV) ═══════════════ */
  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      toast.warning('No data to export.');
      return;
    }
    const header = columns.map((c) => c.label).join(',');
    const rows = filteredData.map((row) =>
      columns.map((col) => {
        let v = row[col.key];
        if (col.fmt === 'date') v = fmtDate(v);
        else if (col.fmt === 'poStatus') v = PO_STATUS[v] || v;
        else if (col.fmt === 'pcStatus') v = PC_STATUS[v] || v;
        else if (col.fmt === 'priceType') v = v === 'P' ? 'Promotion' : 'Normal';
        return csvEscape(v);
      }).join(',')
    );
    // Add totals row
    if (totalsKeys.length > 0) {
      const totRow = columns.map((col) => {
        if (totalsKeys.includes(col.key)) return csvEscape(totals[col.key]);
        if (col === columns[0]) return 'TOTALS';
        return '';
      }).join(',');
      rows.push(totRow);
    }
    const csv = '\uFEFF' + header + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `${reportDef.label.replace(/\s+/g, '_')}_Report.csv`);
    toast.success('Excel (CSV) downloaded successfully.');
  };

  /* ═══════════════ EXPORT: PDF (Print-based) ═══════════════ */
  const handleExportPdf = () => {
    if (filteredData.length === 0) {
      toast.warning('No data to export.');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Please allow popups to download PDF.');
      return;
    }

    const dateInfo = reportDef.hasDateRange
      ? `<p style="margin:0 0 4px;color:#64748b;font-size:12px;">Period: ${fmtDate(dateFrom)} – ${fmtDate(dateTo)}</p>`
      : '';

    const locationInfo = reportDef.hasLocationFilter && locationFilter
      ? `<p style="margin:0 0 12px;color:#64748b;font-size:12px;">Location: ${locationFilter}</p>`
      : reportDef.hasLocationFilter
        ? `<p style="margin:0 0 12px;color:#64748b;font-size:12px;">Location: All</p>`
        : '';

    const thStyle = 'padding:8px 10px;background:#f1f5f9;border:1px solid #e2e8f0;font-weight:600;font-size:11px;text-transform:uppercase;color:#475569;';
    const tdStyle = 'padding:6px 10px;border:1px solid #e2e8f0;font-size:12px;';

    let tableHtml = `<table style="width:100%;border-collapse:collapse;"><thead><tr>`;
    tableHtml += `<th style="${thStyle}text-align:center;width:40px;">#</th>`;
    columns.forEach((col) => {
      tableHtml += `<th style="${thStyle}text-align:${col.align};">${col.label}</th>`;
    });
    tableHtml += '</tr></thead><tbody>';

    filteredData.forEach((row, idx) => {
      const bg = idx % 2 === 1 ? 'background:#f8fafc;' : '';
      tableHtml += `<tr style="${bg}">`;
      tableHtml += `<td style="${tdStyle}text-align:center;color:#94a3b8;">${idx + 1}</td>`;
      columns.forEach((col) => {
        const val = row[col.key];
        let display;
        if (col.fmt === 'poStatus') display = PO_STATUS[val] || val;
        else if (col.fmt === 'pcStatus') display = PC_STATUS[val] || val;
        else if (col.fmt === 'priceType') display = val === 'P' ? 'Promotion' : 'Normal';
        else display = formatCell(val, col.fmt);
        tableHtml += `<td style="${tdStyle}text-align:${col.align};">${display}</td>`;
      });
      tableHtml += '</tr>';
    });

    // Totals row
    if (totalsKeys.length > 0) {
      tableHtml += `<tr style="background:#eef2ff;font-weight:700;">`;
      tableHtml += `<td style="${tdStyle}"></td>`;
      columns.forEach((col, ci) => {
        if (ci === 0) {
          tableHtml += `<td style="${tdStyle}font-weight:700;">TOTALS</td>`;
        } else if (totalsKeys.includes(col.key)) {
          const fmt = col.fmt === 'int' ? fmtInt : col.fmt === 'qty' ? fmtQty : fmtMoney;
          tableHtml += `<td style="${tdStyle}text-align:${col.align};font-weight:700;">${fmt(totals[col.key])}</td>`;
        } else {
          tableHtml += `<td style="${tdStyle}"></td>`;
        }
      });
      tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table>';

    const html = `<!DOCTYPE html><html><head>
      <title>${reportDef.label} Report</title>
      <style>
        @page { size: landscape; margin: 15mm; }
        body { font-family: 'Segoe UI', Tahoma, sans-serif; margin: 0; padding: 20px; }
        @media print { body { padding: 0; } }
      </style>
    </head><body>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
        <img src="${logoImg}" alt="Logo" style="width:44px;height:44px;border-radius:10px;object-fit:contain;" />
        <div>
          <h1 style="margin:0;font-size:20px;color:#1e293b;">Classic Electronics System</h1>
          <p style="margin:0;font-size:12px;color:#64748b;">${reportDef.label} Report</p>
        </div>
        <div style="margin-left:auto;text-align:right;font-size:11px;color:#94a3b8;">
          Generated: ${new Date().toLocaleString()}<br/>Records: ${filteredData.length}
        </div>
      </div>
      ${dateInfo}
      ${locationInfo}
      ${tableHtml}
      <div style="margin-top:16px;text-align:center;font-size:10px;color:#94a3b8;">
        Classic Electronics System – ${reportDef.label} Report – Page 1
      </div>
    </body></html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 400);
  };

  /* ─── Download blob helper ─── */
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ═══════════════ RENDER ═══════════════ */
  return (
    <div className="report-viewer">
      {/* ── Report Tabs ── */}
      <div className="report-tabs">
        {REPORTS.map((r) => (
          <button
            key={r.key}
            className={'report-tab' + (activeReport === r.key ? ' active' : '')}
            onClick={() => handleTabChange(r.key)}
          >
            <i className={`bi ${r.icon}`}></i>
            <span>{r.label}</span>
          </button>
        ))}
      </div>

      {/* ── Controls ── */}
      <div className="report-controls">
        <div className="report-controls-left">
          {reportDef.hasDateRange && (
            <>
              <div className="report-date-field">
                <label>From</label>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="report-date-field">
                <label>To</label>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </>
          )}
          {reportDef.hasLocationFilter && userLocations.length > 0 && (
            <div className="report-date-field">
              <label>Location</label>
              <select
                className="form-control"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                style={{ minWidth: 150, height: 36, fontSize: '0.85rem' }}
              >
                <option value="">All Locations</option>
                {userLocations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          )}
          <button className="btn-primary-erp" onClick={fetchReport} disabled={loading}>
            {loading ? (
              <><span className="spinner-sm"></span> Loading…</>
            ) : (
              <><i className="bi bi-play-fill"></i> Generate Report</>
            )}
          </button>
        </div>
        <div className="report-controls-right">
          {hasRun && data.length > 0 && (
            <>
              <div className="search-box" style={{ maxWidth: 220 }}>
                <i className="bi bi-search search-icon"></i>
                <input
                  type="text"
                  placeholder="Filter results…"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
                {searchText && (
                  <button className="search-clear" onClick={() => setSearchText('')}>
                    <i className="bi bi-x-lg"></i>
                  </button>
                )}
              </div>
              <button className="btn-export-excel" onClick={handleExportExcel} title="Download as Excel (CSV)">
                <i className="bi bi-file-earmark-spreadsheet"></i> Excel
              </button>
              <button className="btn-export-pdf" onClick={handleExportPdf} title="Download as PDF">
                <i className="bi bi-file-earmark-pdf"></i> PDF
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Summary Stats ── */}
      {hasRun && !loading && data.length > 0 && (
        <div className="report-summary-row">
          <div className="report-summary-card">
            <i className="bi bi-list-ul"></i>
            <div>
              <span className="report-summary-val">{filteredData.length}</span>
              <span className="report-summary-lbl">Records</span>
            </div>
          </div>
          {activeReport === 'sales' && (
            <>
              <div className="report-summary-card accent">
                <i className="bi bi-cash-stack"></i>
                <div>
                  <span className="report-summary-val">{fmtMoney(totals.grandTotal)}</span>
                  <span className="report-summary-lbl">Total Sales</span>
                </div>
              </div>
              <div className="report-summary-card">
                <i className="bi bi-percent"></i>
                <div>
                  <span className="report-summary-val">{fmtMoney(totals.taxTotal)}</span>
                  <span className="report-summary-lbl">Total Tax</span>
                </div>
              </div>
            </>
          )}
          {activeReport === 'inventory' && (
            <div className="report-summary-card accent">
              <i className="bi bi-box-seam"></i>
              <div>
                <span className="report-summary-val">{fmtMoney(totals.stockValue)}</span>
                <span className="report-summary-lbl">Total Stock Value</span>
              </div>
            </div>
          )}
          {activeReport === 'po' && (
            <div className="report-summary-card accent">
              <i className="bi bi-cash-coin"></i>
              <div>
                <span className="report-summary-val">{fmtMoney(totals.lineValue)}</span>
                <span className="report-summary-lbl">Total PO Value</span>
              </div>
            </div>
          )}
          {activeReport === 'loyalty' && (
            <div className="report-summary-card accent">
              <i className="bi bi-star"></i>
              <div>
                <span className="report-summary-val">{fmtInt(totals.currentBalance)}</span>
                <span className="report-summary-lbl">Total Active Points</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Table ── */}
      {loading ? (
        <div className="table-card">
          <div className="loading-overlay">
            <div className="spinner"></div>
            <span>Generating report…</span>
          </div>
        </div>
      ) : !hasRun ? (
        <div className="table-card">
          <div className="empty-state">
            <div className="empty-state-icon"><i className={`bi ${reportDef.icon}`}></i></div>
            <h4>{reportDef.label} Report</h4>
            <p>
              {reportDef.hasDateRange
                ? 'Select a date range and click "Generate Report" to view data.'
                : 'Click "Generate Report" to view data.'}
            </p>
          </div>
        </div>
      ) : filteredData.length === 0 ? (
        <div className="table-card">
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-inbox"></i></div>
            <h4>No Records Found</h4>
            <p>Try adjusting the date range or filter criteria.</p>
          </div>
        </div>
      ) : (
        <div className="table-card" ref={tableRef}>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 45, textAlign: 'center' }}>#</th>
                  {columns.map((col) => (
                    <th key={col.key} style={{ textAlign: col.align }}>{col.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row, idx) => (
                  <tr key={idx}>
                    <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {idx + 1}
                    </td>
                    {columns.map((col) => {
                      const val = row[col.key];

                      if (col.fmt === 'poStatus') {
                        const lbl = PO_STATUS[val] || val;
                        const cls = PO_STATUS_CLS[val] || '';
                        return (
                          <td key={col.key} style={{ textAlign: 'center' }}>
                            <span className={'status-badge ' + cls}>
                              <span className="dot"></span>{lbl}
                            </span>
                          </td>
                        );
                      }
                      if (col.fmt === 'pcStatus') {
                        const lbl = PC_STATUS[val] || val;
                        const cls = PC_STATUS_CLS[val] || '';
                        return (
                          <td key={col.key} style={{ textAlign: 'center' }}>
                            <span className={'status-badge ' + cls}>
                              <span className="dot"></span>{lbl}
                            </span>
                          </td>
                        );
                      }
                      if (col.fmt === 'priceType') {
                        return (
                          <td key={col.key} style={{ textAlign: 'center' }}>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4,
                              padding: '2px 10px', borderRadius: 10, fontSize: '0.78rem', fontWeight: 600,
                              background: val === 'P' ? '#fef3c7' : '#f1f5f9',
                              color: val === 'P' ? 'var(--warning-text)' : 'var(--text-secondary)',
                            }}>
                              {val === 'P' && <i className="bi bi-tag-fill" style={{ fontSize: '0.7rem' }}></i>}
                              {val === 'P' ? 'Promotion' : 'Normal'}
                            </span>
                          </td>
                        );
                      }

                      return (
                        <td key={col.key} style={{
                          textAlign: col.align,
                          fontVariantNumeric: (col.fmt === 'money' || col.fmt === 'qty' || col.fmt === 'int')
                            ? 'tabular-nums' : undefined,
                          fontWeight: col.fmt === 'money' ? 500 : undefined,
                          fontSize: '0.85rem',
                        }}>
                          {formatCell(val, col.fmt)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {/* Totals row */}
                {totalsKeys.length > 0 && (
                  <tr className="report-totals-row">
                    <td></td>
                    {columns.map((col, ci) => {
                      if (ci === 0) {
                        return (
                          <td key={col.key} style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                            TOTALS
                          </td>
                        );
                      }
                      if (totalsKeys.includes(col.key)) {
                        const formatter = col.fmt === 'int' ? fmtInt : col.fmt === 'qty' ? fmtQty : fmtMoney;
                        return (
                          <td key={col.key} style={{
                            textAlign: col.align, fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums', fontSize: '0.85rem',
                          }}>
                            {formatter(totals[col.key])}
                          </td>
                        );
                      }
                      return <td key={col.key}></td>;
                    })}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <span>
              Showing <strong>{filteredData.length}</strong>
              {filteredData.length !== data.length && ` of ${data.length}`} record{filteredData.length !== 1 && 's'}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <i className="bi bi-clock me-1"></i>
              Last generated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
