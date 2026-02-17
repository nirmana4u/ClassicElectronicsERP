import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import routeService from '../../services/routeService';

const STATUS_MAP = {
  P: { label: 'Approved', cls: 'active' },
  D: { label: 'Done', cls: 'active' },
  C: { label: 'Cancelled', cls: 'inactive' },
};

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString();
}

export default function SchedulesModal({ show, route, onClose }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState(() => new Date().toISOString().split('T')[0]);
  const [dateTo, setDateTo] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });

  // Add schedule form
  const [newDates, setNewDates] = useState('');
  const [adding, setAdding] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchSchedules = useCallback(async () => {
    if (!route) return;
    setLoading(true);
    try {
      const raw = await routeService.getSchedules(
        route.routeCode,
        dateFrom || undefined,
        dateTo || undefined
      );
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setSchedules(data);
    } catch (err) {
      toast.error('Failed to load schedules');
    }
    setLoading(false);
  }, [route, dateFrom, dateTo]);

  useEffect(() => {
    if (show) fetchSchedules();
  }, [show, fetchSchedules]);

  const handleAdd = async () => {
    if (!newDates.trim()) return;
    // Support comma-separated dates
    const dateStrs = newDates.split(',').map((s) => s.trim()).filter(Boolean);
    // Use date string directly (YYYY-MM-DD) + noon to avoid timezone shift
    const dates = dateStrs.map((s) => ({ scheduleDate: s + 'T12:00:00' }));
    if (dates.length === 0) { toast.warn('Enter at least one valid date'); return; }

    setAdding(true);
    try {
      await routeService.addSchedules(route.routeCode, {
        createdBy: userName,
        dates,
      });
      toast.success(`${dates.length} schedule(s) added`);
      setNewDates('');
      fetchSchedules();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to add schedules';
      toast.error(typeof msg === 'string' ? msg : 'Failed to add schedules');
    }
    setAdding(false);
  };

  const handleCancel = async (sch) => {
    if (!window.confirm(`Cancel schedule for ${fmtDate(sch.scheduleDate)}?`)) return;
    try {
      const dateStr = new Date(sch.scheduleDate).toISOString().split('T')[0] + 'T12:00:00';
      await routeService.cancelSchedule(
        route.routeCode,
        dateStr,
        { updatedBy: userName }
      );
      toast.success('Schedule cancelled');
      fetchSchedules();
    } catch (err) {
      toast.error(err.response?.data || 'Failed to cancel schedule');
    }
  };

  const handleDone = async (sch) => {
    if (!window.confirm(`Mark schedule for ${fmtDate(sch.scheduleDate)} as done?`)) return;
    try {
      const dateStr = new Date(sch.scheduleDate).toISOString().split('T')[0] + 'T12:00:00';
      await routeService.markScheduleDone(
        route.routeCode,
        dateStr,
        { updatedBy: userName }
      );
      toast.success('Schedule marked as done');
      fetchSchedules();
    } catch (err) {
      toast.error(err.response?.data || 'Failed to update schedule');
    }
  };

  const filteredSchedules = schedules.filter((s) =>
    statusFilter === 'ALL' ? true : s.status === statusFilter
  );

  // Stats
  const done = schedules.filter((s) => s.status === 'D').length;
  const cancelled = schedules.filter((s) => s.status === 'C').length;

  if (!show || !route) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-calendar-event"></i>
            Schedules — {route.routeCode}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="erp-modal-body">
          {/* Route info banner */}
          <div style={{
            display: 'flex', gap: 24, padding: '12px 16px', borderRadius: '8px',
            background: '#f3e8ff', marginBottom: 20, flexWrap: 'wrap',
            fontSize: '0.85rem',
          }}>
            <div><span style={{ color: '#6b21a8' }}>Route: </span><strong style={{ color: '#6b21a8' }}>{route.routeCode}</strong></div>
            <div><span style={{ color: '#6b21a8' }}>Name: </span><strong style={{ color: '#6b21a8' }}>{route.routeName}</strong></div>
            <div><span style={{ color: '#6b21a8' }}>Warehouse: </span><strong style={{ color: '#6b21a8' }}>{route.deliveryWarehouseCode}</strong></div>
          </div>

          {/* Mini stats */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            {[
              { label: 'Done', count: done, bg: 'var(--success-bg)', color: 'var(--success-text)', icon: 'bi-check-circle' },
              { label: 'Cancelled', count: cancelled, bg: 'var(--danger-bg)', color: 'var(--danger-text)', icon: 'bi-x-circle' },
            ].map((s) => (
              <div key={s.label} style={{
                flex: '1 1 120px', padding: '10px 14px', borderRadius: '8px',
                background: s.bg, textAlign: 'center',
              }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: s.color }}>
                  <i className={`bi ${s.icon}`} style={{ marginRight: 6, fontSize: '0.85rem' }}></i>
                  {s.count}
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: s.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Add schedules */}
          <div className="form-section-title"><i className="bi bi-plus-circle"></i> Add Schedule Dates</div>
          <div className="row g-3" style={{ marginBottom: 20 }}>
            <div className="col-md-8">
              <input
                type="date"
                className="form-control"
                value={newDates}
                onChange={(e) => setNewDates(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                placeholder="Select date"
              />
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Enter a date or use comma-separated dates (YYYY-MM-DD format)
              </div>
            </div>
            <div className="col-md-4" style={{ display: 'flex', alignItems: 'flex-start' }}>
              <button
                className="btn-primary-erp"
                onClick={handleAdd}
                disabled={adding || !newDates.trim()}
                style={{ width: '100%' }}
              >
                {adding ? (
                  <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Adding…</>
                ) : (
                  <><i className="bi bi-plus-lg"></i> Add Schedule</>
                )}
              </button>
            </div>
          </div>

          {/* Filter toolbar */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 16 }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: 2 }}>From</label>
              <input type="date" className="form-control" style={{ width: 160, height: 34 }} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div>
              <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: 2 }}>To</label>
              <input type="date" className="form-control" style={{ width: 160, height: 34 }} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <button className="btn-secondary-erp" style={{ height: 34 }} onClick={fetchSchedules}>
              <i className="bi bi-funnel"></i> Filter
            </button>

            <div style={{ flex: 1 }}></div>

            {/* Status chips */}
            {[
              { key: 'ALL', label: 'All', icon: 'bi-funnel' },
              { key: 'P', label: 'Approved', icon: 'bi-check-circle' },
              { key: 'D', label: 'Done', icon: 'bi-check' },
              { key: 'C', label: 'Cancelled', icon: 'bi-x' },
            ].map((st) => (
              <label
                key={st.key}
                className={'filter-chip' + (statusFilter === st.key ? ' active' : '')}
                onClick={() => setStatusFilter(st.key)}
              >
                <i className={`bi ${st.icon}`}></i>
                {st.label}
              </label>
            ))}
          </div>

          {/* Schedule list */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
              <span style={{ color: 'var(--text-muted)' }}>Loading schedules…</span>
            </div>
          ) : filteredSchedules.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><i className="bi bi-calendar-x"></i></div>
              <h4>No Schedules Found</h4>
              <p>Add schedule dates above or adjust the date filter.</p>
            </div>
          ) : (
            <div className="table-card" style={{ marginBottom: 0 }}>
              <div className="table-responsive">
                <table className="table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>Schedule Date</th>
                      <th>Day</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Updated By</th>
                      <th>Updated</th>
                      <th style={{ textAlign: 'center', width: 140 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSchedules.map((sch, idx) => {
                      const st = STATUS_MAP[sch.status] || { label: sch.status, cls: '' };
                      const d = new Date(sch.scheduleDate);
                      const dayName = d.toLocaleDateString(undefined, { weekday: 'short' });
                      const isPast = d < new Date(new Date().toDateString());
                      return (
                        <tr key={sch.scheduleDate + '-' + idx}>
                          <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                          <td style={{ fontWeight: 600 }}>{fmtDate(sch.scheduleDate)}</td>
                          <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{dayName}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={'status-badge ' + st.cls}>
                              <span className="dot"></span>
                              {st.label}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{sch.updatedBy || '—'}</td>
                          <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                            {sch.updatedDate ? new Date(sch.updatedDate).toLocaleString() : '—'}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {sch.status === 'P' && (
                              <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                                <button
                                  className="action-btn toggle-on"
                                  title="Mark as Done"
                                  onClick={() => handleDone(sch)}
                                >
                                  <i className="bi bi-check-circle"></i>
                                </button>
                                <button
                                  className="action-btn toggle-off"
                                  title="Cancel Schedule"
                                  onClick={() => handleCancel(sch)}
                                >
                                  <i className="bi bi-x-circle"></i>
                                </button>
                              </div>
                            )}
                            {sch.status !== 'P' && (
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                <span>Showing <strong>{filteredSchedules.length}</strong> of {schedules.length} schedule{schedules.length !== 1 && 's'}</span>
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
