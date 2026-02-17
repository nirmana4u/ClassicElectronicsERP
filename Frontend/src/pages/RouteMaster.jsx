import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import routeService from '../services/routeService';
import RouteTable from '../components/route/RouteTable';
import RouteFormModal from '../components/route/RouteFormModal';
import RouteViewModal from '../components/route/RouteViewModal';
import ShowroomsModal from '../components/route/ShowroomsModal';
import SchedulesModal from '../components/route/SchedulesModal';

const EMPTY_FORM = {
  routeCode: '',
  routeName: '',
  deliveryWarehouseCode: '',
  description: '',
};

export default function RouteMaster() {
  const { user } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form modal
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  // View modal
  const [showView, setShowView] = useState(false);
  const [viewRoute, setViewRoute] = useState(null);

  // Showrooms modal
  const [showShowrooms, setShowShowrooms] = useState(false);
  const [showroomsRoute, setShowroomsRoute] = useState(null);

  // Schedules modal
  const [showSchedules, setShowSchedules] = useState(false);
  const [schedulesRoute, setSchedulesRoute] = useState(null);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // ── Fetch ──
  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await routeService.getAll();
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setRoutes(data);
    } catch (err) {
      toast.error('Failed to load routes: ' + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRoutes(); }, [fetchRoutes]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = routes.length;
    const active = routes.filter((r) => r.status === 'A').length;
    const inactive = routes.filter((r) => r.status === 'I').length;
    return { total, active, inactive };
  }, [routes]);

  // ── Filter ──
  const filteredRoutes = useMemo(() => {
    let filtered = routes;
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }
    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.routeCode?.toLowerCase().includes(q) ||
          r.routeName?.toLowerCase().includes(q) ||
          r.deliveryWarehouseCode?.toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [routes, searchText, statusFilter]);

  // ── Handlers ──
  const handleNew = () => {
    setFormData({ ...EMPTY_FORM });
    setEditMode(false);
    setShowForm(true);
  };

  const handleEdit = (route) => {
    setFormData({
      routeCode: route.routeCode,
      routeName: route.routeName,
      deliveryWarehouseCode: route.deliveryWarehouseCode,
      description: route.description || '',
    });
    setEditMode(true);
    setShowForm(true);
  };

  const handleSave = async () => {
    const currentUser = user?.userName || 'SYSTEM';
    setSaving(true);
    try {
      if (editMode) {
        await routeService.update(formData.routeCode, {
          routeName: formData.routeName,
          deliveryWarehouseCode: formData.deliveryWarehouseCode,
          description: formData.description || null,
          updatedBy: currentUser,
        });
        toast.success(`Route ${formData.routeCode} updated`);
      } else {
        await routeService.create({
          routeCode: formData.routeCode,
          routeName: formData.routeName,
          deliveryWarehouseCode: formData.deliveryWarehouseCode,
          description: formData.description || null,
          createdBy: currentUser,
        });
        toast.success(`Route ${formData.routeCode} created`);
      }
      setShowForm(false);
      fetchRoutes();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Failed to save route');
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (route) => {
    try {
      const detailed = await routeService.getByCode(route.routeCode);
      setViewRoute(detailed);
    } catch {
      setViewRoute(route);
    }
    setShowView(true);
  };

  const handleToggleStatus = async (route) => {
    const currentUser = user?.userName || 'SYSTEM';
    const newStatus = route.status === 'A' ? 'I' : 'A';
    const action = newStatus === 'A' ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} route "${route.routeCode}"?`)) return;
    try {
      await routeService.changeStatus(route.routeCode, {
        status: newStatus,
        updatedBy: currentUser,
      });
      toast.success(`Route ${route.routeCode} ${action}d`);
      fetchRoutes();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  const handleManageShowrooms = (route) => {
    setShowroomsRoute(route);
    setShowShowrooms(true);
    setShowView(false);
    setViewRoute(null);
  };

  const handleManageSchedules = (route) => {
    setSchedulesRoute(route);
    setShowSchedules(true);
    setShowView(false);
    setViewRoute(null);
  };

  return (
    <>
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Delivery Routes</h2>
          <p>Manage delivery routes, showrooms, and schedules</p>
        </div>
        <button className="btn-primary-erp" onClick={handleNew}>
          <i className="bi bi-plus-lg"></i>
          New Route
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-signpost-2"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total}</h3>
            <span>Total Routes</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green"><i className="bi bi-check-circle"></i></div>
          <div className="stat-card-info">
            <h3>{stats.active}</h3>
            <span>Active</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon red"><i className="bi bi-x-circle"></i></div>
          <div className="stat-card-info">
            <h3>{stats.inactive}</h3>
            <span>Inactive</span>
          </div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <i className="bi bi-search search-icon"></i>
            <input
              type="text"
              placeholder="Search by route code, name, warehouse…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText && (
              <button className="search-clear" onClick={() => setSearchText('')}>
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>

          {/* Status filter chips */}
          {[
            { key: 'ALL', label: 'All', icon: 'bi-funnel' },
            { key: 'A', label: 'Active', icon: 'bi-check' },
            { key: 'I', label: 'Inactive', icon: 'bi-x' },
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

        <div className="toolbar-right" style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary-erp" onClick={fetchRoutes} title="Refresh data">
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <RouteTable
        routes={filteredRoutes}
        loading={loading}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onManageShowrooms={handleManageShowrooms}
        onManageSchedules={handleManageSchedules}
      />

      {/* ── Modals ── */}
      {showForm && (
        <RouteFormModal
          show={showForm}
          editMode={editMode}
          formData={formData}
          setFormData={setFormData}
          saving={saving}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

      {showView && viewRoute && (
        <RouteViewModal
          show={showView}
          route={viewRoute}
          onClose={() => setShowView(false)}
          onManageShowrooms={handleManageShowrooms}
          onManageSchedules={handleManageSchedules}
        />
      )}

      {showShowrooms && showroomsRoute && (
        <ShowroomsModal
          show={showShowrooms}
          route={showroomsRoute}
          onClose={() => { setShowShowrooms(false); setShowroomsRoute(null); }}
        />
      )}

      {showSchedules && schedulesRoute && (
        <SchedulesModal
          show={showSchedules}
          route={schedulesRoute}
          onClose={() => { setShowSchedules(false); setSchedulesRoute(null); }}
        />
      )}
    </>
  );
}
