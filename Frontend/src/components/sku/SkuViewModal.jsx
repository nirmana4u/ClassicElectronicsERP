export default function SkuViewModal({ show, sku, onClose }) {
  if (!sku || !show) return null;

  const Field = ({ label, value }) => (
    <div className="detail-field">
      <div className="detail-field-label">{label}</div>
      <div className="detail-field-value">{value ?? '—'}</div>
    </div>
  );

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-info-circle"></i>
            SKU Details — {sku.skuCode}
          </h5>
          <button className="erp-modal-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="erp-modal-body">
          {/* Status banner */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderRadius: '8px',
            background: sku.isActive ? 'var(--success-bg)' : 'var(--danger-bg)',
            marginBottom: '20px',
          }}>
            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: sku.isActive ? 'var(--success-text)' : 'var(--danger-text)' }}>
              <i className={`bi ${sku.isActive ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} style={{ marginRight: 8 }}></i>
              {sku.isActive ? 'Active SKU' : 'Inactive SKU'}
            </span>
            <span style={{ fontSize: '0.78rem', color: sku.isActive ? 'var(--success-text)' : 'var(--danger-text)', opacity: 0.8 }}>
              {sku.skuCode}
            </span>
          </div>

          <div className="detail-grid">
            <Field label="SKU Code" value={sku.skuCode} />
            <Field label="Description" value={sku.skuDescription} />
            <Field label="Model" value={sku.skuModel} />
            <Field label="Colour" value={sku.skuColour} />
            <Field label="Brand" value={`${sku.brandCode} — ${sku.brandName}`} />
            <Field label="Category" value={`${sku.categoryCode} — ${sku.categoryName}`} />
            <Field label="UOM" value={sku.skuUom} />
            <Field label="VAT Rate" value={`${Number(sku.vatRate).toFixed(2)}%`} />
            <Field label="Serialized" value={
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: sku.isSerialized ? 'var(--success)' : 'var(--text-muted)',
              }}>
                <i className={`bi ${sku.isSerialized ? 'bi-check-circle-fill' : 'bi-dash-circle'}`}></i>
                {sku.isSerialized ? 'Yes' : 'No'}
              </span>
            } />
            <Field label="Status" value={
              <span className={'status-badge ' + (sku.isActive ? 'active' : 'inactive')}>
                <span className="dot"></span>
                {sku.isActive ? 'Active' : 'Inactive'}
              </span>
            } />
            <Field label="Min Buffer" value={sku.minBuffer} />
            <Field label="Max Buffer" value={sku.maxBuffer} />
          </div>

          {/* Audit trail */}
          <div style={{
            marginTop: 20,
            padding: '14px 16px',
            borderRadius: '8px',
            background: '#f8fafc',
            border: '1px solid var(--border-light)',
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8 }}>
              <i className="bi bi-clock-history" style={{ marginRight: 6 }}></i>Audit Trail
            </div>
            <div className="row" style={{ fontSize: '0.85rem' }}>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created By: </span>
                <strong>{sku.createdBy || '—'}</strong>
              </div>
              <div className="col-6">
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{sku.createdDate ? new Date(sku.createdDate).toLocaleString() : '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Modified By: </span>
                <strong>{sku.modifyBy || '—'}</strong>
              </div>
              <div className="col-6" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Modified: </span>
                <strong>{sku.modifyDate ? new Date(sku.modifyDate).toLocaleString() : '—'}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose}>
            <i className="bi bi-x"></i> Close
          </button>
        </div>
      </div>
    </>
  );
}
