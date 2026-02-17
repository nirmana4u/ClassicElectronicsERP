export default function CustomerViewModal({ show, customer, onClose }) {
  if (!show || !customer) return null;

  const c = customer;
  const available = (c.totalPoints || 0) - (c.redeemPoints || 0);
  const hasLoyalty = c.loyaltyCardNo || c.loyaltyType;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl" style={{ maxWidth: 800 }}>
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-person-circle"></i>
            Customer — {c.customerCode}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Status Banner */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderRadius: '8px',
            background: c.isActive ? 'var(--success-bg)' : 'var(--danger-bg)',
            marginBottom: 20,
          }}>
            <span style={{
              fontWeight: 600, fontSize: '0.85rem',
              color: c.isActive ? 'var(--success-text)' : 'var(--danger-text)',
            }}>
              <i className={c.isActive ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill'} style={{ marginRight: 8 }}></i>
              {c.isActive ? 'Active Customer' : 'Inactive Customer'}
            </span>
            <span className={'status-badge ' + (c.isActive ? 'active' : 'inactive')}>
              <span className="dot"></span>{c.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          {/* Basic Info */}
          <div className="form-section-title" style={{ marginBottom: 10 }}>
            <i className="bi bi-person" style={{ marginRight: 6 }}></i>
            Basic Information
          </div>
          <div className="detail-grid">
            <div className="detail-field">
              <div className="detail-field-label">Customer Code</div>
              <div className="detail-field-value"><span className="sku-code-cell">{c.customerCode}</span></div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Customer Name</div>
              <div className="detail-field-value" style={{ fontWeight: 500 }}>{c.customerName}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Address Line 1</div>
              <div className="detail-field-value">{c.address1 || '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Address Line 2</div>
              <div className="detail-field-value">{c.address2 || '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Town</div>
              <div className="detail-field-value">{c.town || '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Telephone</div>
              <div className="detail-field-value">{c.telephoneNo || '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Mobile</div>
              <div className="detail-field-value">{c.mobileNo || '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Email</div>
              <div className="detail-field-value">{c.emailAddress || '—'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Tax Registered</div>
              <div className="detail-field-value">{c.isTax ? 'Yes' : 'No'}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field-label">Tax No</div>
              <div className="detail-field-value">{c.taxNo || '—'}</div>
            </div>
          </div>

          {/* Loyalty Section */}
          {hasLoyalty && (
            <>
              <div className="form-section-title" style={{ marginTop: 20, marginBottom: 10 }}>
                <i className="bi bi-star" style={{ marginRight: 6 }}></i>
                Loyalty Information
              </div>

              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <div style={{
                  flex: 1, padding: '12px 14px', borderRadius: 8,
                  background: '#eef2ff', border: '1px solid #c7d2fe', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent)' }}>
                    {(c.totalPoints || 0).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Total Points</div>
                </div>
                <div style={{
                  flex: 1, padding: '12px 14px', borderRadius: 8,
                  background: 'var(--danger-bg)', border: '1px solid #fecaca', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--danger)' }}>
                    {(c.redeemPoints || 0).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Redeemed</div>
                </div>
                <div style={{
                  flex: 1, padding: '12px 14px', borderRadius: 8,
                  background: 'var(--success-bg)', border: '1px solid #bbf7d0', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--success)' }}>
                    {available.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Available</div>
                </div>
                <div style={{
                  flex: 1, padding: '12px 14px', borderRadius: 8,
                  background: 'var(--warning-bg)', border: '1px solid #fde68a', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--warning-text)' }}>
                    {(c.expiredPoints || 0).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Expired</div>
                </div>
              </div>

              <div className="detail-grid">
                <div className="detail-field">
                  <div className="detail-field-label">Loyalty Card No</div>
                  <div className="detail-field-value"><span className="sku-code-cell">{c.loyaltyCardNo || '—'}</span></div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Loyalty Type</div>
                  <div className="detail-field-value">
                    {c.loyaltyType ? (
                      <span style={{
                        padding: '2px 10px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 600,
                        background: '#faf5ff', color: '#7c3aed',
                      }}>
                        {c.loyaltyType}
                      </span>
                    ) : '—'}
                  </div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Registered Date</div>
                  <div className="detail-field-value">
                    {c.registeredDate ? new Date(c.registeredDate).toLocaleDateString() : '—'}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Audit Trail */}
          <div style={{
            marginTop: 20, padding: '12px 16px', borderRadius: 8,
            background: '#f8fafc', border: '1px solid var(--border)',
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.82rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Created By: </span>
                <strong>{c.createdBy || '—'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Created: </span>
                <strong>{c.createdDate ? new Date(c.createdDate).toLocaleString() : '—'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Modified By: </span>
                <strong>{c.modifyBy || '—'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Modified: </span>
                <strong>{c.modifyDate ? new Date(c.modifyDate).toLocaleString() : '—'}</strong>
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
