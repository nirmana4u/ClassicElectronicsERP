const STATUS_MAP = {
  A: { label: 'Active', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
};

export default function AodTable({ docs, loading, onView }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="loading-overlay">
          <div className="spinner"></div>
          <span>Loading AOD documents…</span>
        </div>
      </div>
    );
  }

  if (!docs || docs.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-inbox"></i>
          </div>
          <h4>No AOD Documents Found</h4>
          <p>Click "New AOD Issue" to create an advice of despatch against an approved MRN.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              <th>Doc No</th>
              <th style={{ textAlign: 'center' }}>Direction</th>
              <th>Issue Location</th>
              <th>Receive Location</th>
              <th>Reference</th>
              <th>Paired Doc</th>
              <th>Doc Date</th>
              <th style={{ textAlign: 'right' }}>Lines</th>
              <th style={{ textAlign: 'right' }}>Total Qty</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th>Created By</th>
              <th style={{ textAlign: 'center', width: 80 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d, idx) => {
              const st = STATUS_MAP[d.status] || { label: d.status, cls: '' };
              return (
                <tr key={d.docNo || idx}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
                  <td className="sku-code-cell">{d.docNo}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '2px 10px', borderRadius: 10, fontSize: '0.78rem', fontWeight: 600,
                      background: d.direction === 'OUT' ? '#fef2f2' : '#ecfdf5',
                      color: d.direction === 'OUT' ? 'var(--danger)' : 'var(--success)',
                    }}>
                      <i className={d.direction === 'OUT' ? 'bi bi-box-arrow-up' : 'bi bi-box-arrow-in-down'} style={{ fontSize: '0.7rem' }}></i>
                      {d.direction}
                    </span>
                  </td>
                  <td>{d.issueLocationCode ? <span className="sku-code-cell">{d.issueLocationCode}</span> : '—'}</td>
                  <td>{d.receiveLocationCode ? <span className="sku-code-cell">{d.receiveLocationCode}</span> : '—'}</td>
                  <td>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginRight: 4 }}>{d.referenceType}</span>
                    <span className="sku-code-cell">{d.referenceNo}</span>
                  </td>
                  <td>{d.pairedDocNo ? <span className="sku-code-cell">{d.pairedDocNo}</span> : '—'}</td>
                  <td style={{ fontSize: '0.85rem' }}>{d.docDate ? new Date(d.docDate).toLocaleDateString() : '—'}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{d.lineCount}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                    {Number(d.totalQty).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={'status-badge ' + st.cls}>
                      <span className="dot"></span>{st.label}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{d.createdBy || '—'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                      <button className="action-btn view" title="View details" onClick={() => onView(d)}>
                        <i className="bi bi-eye"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>
          Showing <strong>{docs.length}</strong> document{docs.length !== 1 && 's'}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-clock me-1"></i>
          Last refreshed: {new Date().toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
