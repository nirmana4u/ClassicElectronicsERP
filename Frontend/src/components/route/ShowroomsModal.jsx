import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Select from 'react-select';
import routeService from '../../services/routeService';
import locationService from '../../services/locationService';

const STATUS_MAP = {
  A: { label: 'Active', cls: 'active' },
  I: { label: 'Inactive', cls: 'inactive' },
};

export default function ShowroomsModal({ show, route, onClose }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [showrooms, setShowrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationOpts, setLocationOpts] = useState([]);
  const [loadingLocs, setLoadingLocs] = useState(true);
  const [selectedLocs, setSelectedLocs] = useState([]);
  const [adding, setAdding] = useState(false);

  const fetchShowrooms = useCallback(async () => {
    if (!route) return;
    setLoading(true);
    try {
      const raw = await routeService.getShowrooms(route.routeCode);
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setShowrooms(data);
    } catch (err) {
      toast.error('Failed to load showrooms');
    }
    setLoading(false);
  }, [route]);

  const fetchLocations = useCallback(async () => {
    setLoadingLocs(true);
    try {
      const raw = await locationService.getAll();
      const locs = Array.isArray(raw) ? raw : raw.$values || [];
      setLocationOpts(locs
        .filter((l) => l.locationTypeCode === 'SR' && l.isActive)
        .map((l) => ({
          value: l.locationCode,
          label: l.locationCode + ' — ' + l.locationDescription,
        })));
    } catch { /* silent */ }
    setLoadingLocs(false);
  }, []);

  useEffect(() => {
    if (show) {
      fetchShowrooms();
      fetchLocations();
      setSelectedLocs([]);
    }
  }, [show, fetchShowrooms, fetchLocations]);

  const handleAdd = async () => {
    if (selectedLocs.length === 0) return;
    setAdding(true);
    try {
      await routeService.addShowrooms(route.routeCode, {
        createdBy: userName,
        showrooms: selectedLocs.map((o) => ({ showroomLocationCode: o.value })),
      });
      toast.success(`${selectedLocs.length} showroom(s) added`);
      setSelectedLocs([]);
      fetchShowrooms();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to add showrooms';
      toast.error(typeof msg === 'string' ? msg : 'Failed to add showrooms');
    }
    setAdding(false);
  };

  const handleToggle = async (sr) => {
    const newStatus = sr.status === 'A' ? 'I' : 'A';
    try {
      await routeService.changeShowroomStatus(route.routeCode, sr.showroomLocationCode, {
        status: newStatus,
        updatedBy: userName,
      });
      toast.success(`Showroom ${sr.showroomLocationCode} ${newStatus === 'A' ? 'activated' : 'deactivated'}`);
      fetchShowrooms();
    } catch (err) {
      toast.error('Failed to update showroom status');
    }
  };

  // Filter out already-assigned showrooms
  const assignedCodes = new Set(showrooms.map((s) => s.showroomLocationCode));
  const availableOpts = locationOpts.filter((o) => !assignedCodes.has(o.value));

  if (!show || !route) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal lg">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-shop"></i>
            Showrooms — {route.routeCode}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Route info banner */}
          <div style={{
            display: 'flex', gap: 24, padding: '12px 16px', borderRadius: '8px',
            background: 'var(--accent-light)', marginBottom: 20, flexWrap: 'wrap',
            fontSize: '0.85rem',
          }}>
            <div><span style={{ color: 'var(--text-muted)' }}>Route: </span><strong>{route.routeCode}</strong></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Name: </span><strong>{route.routeName}</strong></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Warehouse: </span><strong>{route.deliveryWarehouseCode}</strong></div>
          </div>

          {/* Add showrooms */}
          <div className="form-section-title"><i className="bi bi-plus-circle"></i> Add Showrooms</div>
          <div className="row g-3" style={{ marginBottom: 20 }}>
            <div className="col-md-8">
              <Select
                classNamePrefix="react-select"
                isMulti
                isLoading={loadingLocs}
                options={availableOpts}
                value={selectedLocs}
                onChange={(val) => setSelectedLocs(val || [])}
                placeholder="Select showroom locations to add…"
                noOptionsMessage={() => 'No available locations'}
              />
            </div>
            <div className="col-md-4" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                className="btn-primary-erp"
                onClick={handleAdd}
                disabled={adding || selectedLocs.length === 0}
                style={{ width: '100%' }}
              >
                {adding ? (
                  <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Adding…</>
                ) : (
                  <><i className="bi bi-plus-lg"></i> Add ({selectedLocs.length})</>
                )}
              </button>
            </div>
          </div>

          {/* Showroom list */}
          <div style={{
            fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 8,
          }}>
            <i className="bi bi-list-ol" style={{ marginRight: 6 }}></i>
            Assigned Showrooms ({showrooms.length})
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
              <span style={{ color: 'var(--text-muted)' }}>Loading showrooms…</span>
            </div>
          ) : showrooms.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><i className="bi bi-shop-window"></i></div>
              <h4>No Showrooms Assigned</h4>
              <p>Use the selector above to add showroom locations to this route.</p>
            </div>
          ) : (
            <div className="table-card" style={{ marginBottom: 0 }}>
              <div className="table-responsive">
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>Showroom Code</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Updated By</th>
                      <th>Updated</th>
                      <th style={{ textAlign: 'center', width: 100 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showrooms.map((sr, idx) => {
                      const st = STATUS_MAP[sr.status] || { label: sr.status, cls: '' };
                      return (
                        <tr key={sr.showroomLocationCode}>
                          <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                          <td className="sku-code-cell">{sr.showroomLocationCode}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={'status-badge ' + st.cls}>
                              <span className="dot"></span>
                              {st.label}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{sr.updatedBy || '—'}</td>
                          <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                            {sr.updatedDate ? new Date(sr.updatedDate).toLocaleString() : '—'}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                              <button
                                className={'action-btn ' + (sr.status === 'A' ? 'toggle-off' : 'toggle-on')}
                                title={sr.status === 'A' ? 'Deactivate' : 'Activate'}
                                onClick={() => handleToggle(sr)}
                              >
                                <i className={'bi ' + (sr.status === 'A' ? 'bi-toggle-on' : 'bi-toggle-off')}></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
