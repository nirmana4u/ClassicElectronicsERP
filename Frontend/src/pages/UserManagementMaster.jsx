import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import userManagementService from '../services/userManagementService';
import locationService from '../services/locationService';
import UserTable from '../components/userManagement/UserTable';
import UserFormModal from '../components/userManagement/UserFormModal';
import AssignRolesModal from '../components/userManagement/AssignRolesModal';
import AssignLocationsModal from '../components/userManagement/AssignLocationsModal';
import RoleFormModal from '../components/userManagement/RoleFormModal';

const EMPTY_USER = {
  userName: '', password: '', displayName: '', userCategory: '',
  department: '', emailAddress: '', contactNumber: '', isActive: true,
};

export default function UserManagementMaster() {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';

  // ── Data ──
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [menus, setMenus] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Search ──
  const [searchText, setSearchText] = useState('');

  // ── User Form ──
  const [showUserForm, setShowUserForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...EMPTY_USER });
  const [editUserId, setEditUserId] = useState(null);
  const [saving, setSaving] = useState(false);

  // ── Assign Roles ──
  const [showAssignRoles, setShowAssignRoles] = useState(false);
  const [assignRolesUser, setAssignRolesUser] = useState(null);
  const [savingRoles, setSavingRoles] = useState(false);

  // ── Assign Locations ──
  const [showAssignLocs, setShowAssignLocs] = useState(false);
  const [assignLocsUser, setAssignLocsUser] = useState(null);
  const [savingLocs, setSavingLocs] = useState(false);

  // ── Role Form ──
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [roleEditMode, setRoleEditMode] = useState(false);
  const [editRole, setEditRole] = useState(null);
  const [savingRole, setSavingRole] = useState(false);

  // ── Fetch all data ──
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [usersData, rolesData, menusData, locsData] = await Promise.all([
        userManagementService.getAllUsers(),
        userManagementService.getAllRoles(),
        userManagementService.getAllMenus(),
        locationService.getAll(),
      ]);
      setUsers(Array.isArray(usersData) ? usersData : usersData.$values || []);
      setRoles(Array.isArray(rolesData) ? rolesData : rolesData.$values || []);
      setMenus(Array.isArray(menusData) ? menusData : menusData.$values || []);
      const locs = Array.isArray(locsData) ? locsData : locsData.$values || [];
      setLocations(locs);
    } catch (err) {
      toast.error('Failed to load data: ' + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Stats ──
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive).length;
    const inactive = total - active;
    const roleCount = roles.length;
    return { total, active, inactive, roleCount };
  }, [users, roles]);

  // ── Filtered Users ──
  const filteredUsers = useMemo(() => {
    const q = searchText.toLowerCase();
    return users.filter(
      (u) =>
        u.userName.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q) ||
        (u.emailAddress || '').toLowerCase().includes(q)
    );
  }, [users, searchText]);

  // ── Add New User ──
  const handleNewUser = () => {
    setFormData({ ...EMPTY_USER });
    setEditMode(false);
    setEditUserId(null);
    setShowUserForm(true);
  };

  // ── Edit User ──
  const handleEditUser = (u) => {
    setFormData({
      userName: u.userName,
      displayName: u.displayName,
      userCategory: u.userCategory || '',
      department: u.department || '',
      emailAddress: u.emailAddress || '',
      contactNumber: u.contactNumber || '',
      newPassword: '',
    });
    setEditMode(true);
    setEditUserId(u.userId);
    setShowUserForm(true);
  };

  // ── Save User ──
  const handleSaveUser = async () => {
    setSaving(true);
    try {
      if (editMode) {
        await userManagementService.updateUser(editUserId, {
          displayName: formData.displayName,
          userCategory: formData.userCategory || null,
          department: formData.department || null,
          emailAddress: formData.emailAddress || null,
          contactNumber: formData.contactNumber || null,
          newPassword: formData.newPassword || null,
        });
        toast.success(`User ${formData.userName} updated`);
      } else {
        await userManagementService.createUser({
          userName: formData.userName,
          password: formData.password,
          displayName: formData.displayName,
          userCategory: formData.userCategory || null,
          department: formData.department || null,
          emailAddress: formData.emailAddress || null,
          contactNumber: formData.contactNumber || null,
          isActive: formData.isActive !== false,
        });
        toast.success(`User ${formData.userName} created`);
      }
      setShowUserForm(false);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  // ── Toggle Status ──
  const handleToggleStatus = async (u) => {
    const newStatus = !u.isActive;
    const action = newStatus ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} user "${u.userName}"?`)) return;
    try {
      await userManagementService.toggleStatus(u.userId, newStatus);
      toast.success(`User ${u.userName} ${newStatus ? 'activated' : 'deactivated'}`);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    }
  };

  // ── Assign Roles ──
  const handleOpenAssignRoles = (u) => {
    setAssignRolesUser(u);
    setShowAssignRoles(true);
  };

  const handleSaveRoles = async (roleIds) => {
    setSavingRoles(true);
    try {
      await userManagementService.assignRoles(assignRolesUser.userId, roleIds);
      toast.success(`Roles updated for ${assignRolesUser.userName}`);
      setShowAssignRoles(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    } finally {
      setSavingRoles(false);
    }
  };

  // ── Assign Locations ──
  const handleOpenAssignLocs = (u) => {
    setAssignLocsUser(u);
    setShowAssignLocs(true);
  };

  const handleSaveLocs = async (locationCodes) => {
    setSavingLocs(true);
    try {
      await userManagementService.assignLocations(assignLocsUser.userId, locationCodes);
      toast.success(`Locations updated for ${assignLocsUser.userName}`);
      setShowAssignLocs(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data || err.message);
    } finally {
      setSavingLocs(false);
    }
  };

  // ── Add New Role ──
  const handleNewRole = () => {
    setEditRole(null);
    setRoleEditMode(false);
    setShowRoleForm(true);
  };

  // ── Edit Role (from roles table) ──
  const handleEditRole = (role) => {
    setEditRole(role);
    setRoleEditMode(true);
    setShowRoleForm(true);
  };

  // ── Save Role ──
  const handleSaveRole = async ({ roleName, menuIds }) => {
    setSavingRole(true);
    try {
      if (roleEditMode && editRole) {
        await userManagementService.updateRole(editRole.roleId, { roleName, menuIds });
        toast.success(`Role "${roleName}" updated`);
      } else {
        await userManagementService.createRole({ roleName, menuIds });
        toast.success(`Role "${roleName}" created`);
      }
      setShowRoleForm(false);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(typeof msg === 'string' ? msg : 'Save failed');
    } finally {
      setSavingRole(false);
    }
  };

  return (
    <>
      {/* ─ Page Header ─ */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>User Profile Management</h2>
          <p>Manage users, roles, and location assignments</p>
        </div>
        <div className="toolbar-right">
              <button className="btn-primary-erp" onClick={handleNewRole}>
            <i className="bi bi-shield-plus"></i>
            Add New Role
        </button>
        <button className="btn-primary-erp" onClick={handleNewUser}>
          <i className="bi bi-person-plus"></i>
          Add New User
        </button>
        </div>
       
      </div>

      {/* ─ Stats Row ─ */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-icon blue"><i className="bi bi-people-fill"></i></div>
          <div className="stat-card-info">
            <h3>{stats.total} </h3>
            <span>Total Users</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green"><i className="bi bi-person-check-fill"></i></div>
          <div className="stat-card-info">
            <h3>{stats.active} </h3>
            <span>Active</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon red"><i className="bi bi-person-x-fill"></i></div>
          <div className="stat-card-info">
            <h3>{stats.inactive} </h3>
            <span>Inactive</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon amber"><i className="bi bi-shield-fill"></i></div>
          <div className="stat-card-info">
            <h3>{stats.roleCount} </h3>
            <span>Roles</span>
          </div>
        </div>
      </div>

      {/* ─ Toolbar ─ */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <i className="bi bi-search search-icon"></i>
            <input type="text" placeholder="Search users…" value={searchText}
              onChange={(e) => setSearchText(e.target.value)} />
            {searchText && (
              <button className="search-clear" onClick={() => setSearchText('')}>
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─ Roles Summary ─ */}
      {roles.length > 0 && (
        <div className="table-card" style={{ marginBottom: 20 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-light)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h6 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              <i className="bi bi-shield-fill" style={{ marginRight: 8, color: 'var(--info)' }}></i>
              Roles Overview
            </h6>
          </div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {roles.map((r) => (
                <div key={r.roleId} onClick={() => handleEditRole(r)} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 16px', borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  cursor: 'pointer', transition: 'all 0.15s',
                  minWidth: 160
                }}>
                  <i className="bi bi-shield-lock" style={{ color: 'var(--info)', fontSize: '1rem' }}></i>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{r.roleName}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {r.menuIds.length} menus · {r.userCount} users
                    </div>
                  </div>
                  <i className="bi bi-pencil-square" style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.82rem' }}></i>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─ Users Table ─ */}
      <UserTable
        users={filteredUsers}
        loading={loading}
        onEdit={handleEditUser}
        onToggleStatus={handleToggleStatus}
        onAssignRoles={handleOpenAssignRoles}
        onAssignLocations={handleOpenAssignLocs}
      />

      {/* ─ Modals ─ */}
      <UserFormModal
        show={showUserForm}
        onClose={() => setShowUserForm(false)}
        onSave={handleSaveUser}
        editMode={editMode}
        formData={formData}
        setFormData={setFormData}
        saving={saving}
      />

      <AssignRolesModal
        show={showAssignRoles}
        onClose={() => setShowAssignRoles(false)}
        onSave={handleSaveRoles}
        user={assignRolesUser}
        allRoles={roles}
        saving={savingRoles}
      />

      <AssignLocationsModal
        show={showAssignLocs}
        onClose={() => setShowAssignLocs(false)}
        onSave={handleSaveLocs}
        user={assignLocsUser}
        allLocations={locations}
        saving={savingLocs}
      />

      <RoleFormModal
        show={showRoleForm}
        onClose={() => setShowRoleForm(false)}
        onSave={handleSaveRole}
        editMode={roleEditMode}
        role={editRole}
        allMenus={menus}
        saving={savingRole}
      />
    </>
  );
}
