import { useState, useEffect } from 'react';

export default function AssignLocationsModal({ show, onClose, onSave, user, allLocations, saving }) {
  const [selectedCodes, setSelectedCodes] = useState([]);

  useEffect(() => {
    if (show && user) {
      setSelectedCodes(user.locations || []);
    }
  }, [show, user]);

  if (!show || !user) return null;

  const toggleLoc = (code) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const locs = (allLocations || []).filter((l) => l.isActive);

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal md">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-geo-alt"></i>
            Assign Locations — {user.userName}
          </h5>
          <button className="erp-modal-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="erp-modal-body">
          <div className="form-section-title">
            <i className="bi bi-pin-map"></i> Available Locations ({selectedCodes.length} selected)
          </div>

          {locs.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <div className="empty-state-icon">
                <i className="bi bi-geo"></i>
              </div>
              <h4>No locations available</h4>
              <p>No active locations found in the system.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxHeight: '50vh', overflowY: 'auto' }}>
              {locs.map((loc) => {
                const checked = selectedCodes.includes(loc.locationCode);
                return (
                  <label key={loc.locationCode} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 14px', borderRadius: 8,
                    border: `1.5px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
                    background: checked ? 'var(--accent-bg)' : 'var(--surface)',
                    cursor: 'pointer', transition: 'all 0.15s'
                  }}>
                    <input type="checkbox" checked={checked}
                      onChange={() => toggleLoc(loc.locationCode)}
                      style={{ width: 16, height: 16, accentColor: 'var(--accent)' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{loc.locationCode}</div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                        {loc.locationDescription}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="erp-modal-footer">
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          <button className="btn-primary-erp" onClick={() => onSave(selectedCodes)} disabled={saving}>
            {saving ? (
              <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving…</>
            ) : (
              <><i className="bi bi-check-lg"></i> Save Locations</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

