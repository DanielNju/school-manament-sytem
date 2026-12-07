import { useState, useEffect } from 'react';
import { useAuth } from '../lib/auth';
import { Can } from '../components/Can';
import { api } from '../lib/api';
import type { PermissionKey } from '@hsms/shared';

interface RoleWithPermissions {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: { permissionId: string; permissionKey: string; scope: string }[];
}

interface Permission {
  id: string;
  key: PermissionKey;
  description: string | null;
}

interface PermissionCatalogue {
  [resource: string]: { key: PermissionKey; description: string | null; id: string }[];
}

export default function Roles() {
  const _auth = useAuth();
  const [roles, setRoles] = useState<RoleWithPermissions[]>([]);
  const [permissions, setPermissions] = useState<PermissionCatalogue>({});
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleWithPermissions | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [permissionModal, setPermissionModal] = useState<RoleWithPermissions | null>(null);
  const [permissionGrants, setPermissionGrants] = useState<{ permissionId: string; scope: string }[]>([]);
  const [permissionSubmitting, setPermissionSubmitting] = useState(false);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await api<{ data: RoleWithPermissions[] }>('/users/roles');
      setRoles(res.data);
    } catch (err) {
      console.error('Failed to fetch roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const res = await api<{ data: Permission[] }>('/users/permissions');
      const catalogue: PermissionCatalogue = {};
      for (const perm of res.data) {
        const resource = perm.key.split('.')[0] as string;
        if (!catalogue[resource]) catalogue[resource] = [];
        catalogue[resource].push(perm);
      }
      setPermissions(catalogue);
    } catch (err) {
      console.error('Failed to fetch permissions:', err);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    setSubmitting(true);

    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Role name is required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setSubmitting(false);
      return;
    }

    try {
      if (editingRole) {
        await api(`/users/roles/${editingRole.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: formData.name,
            description: formData.description || null,
          }),
        });
      } else {
        await api('/users/roles', {
          method: 'POST',
          body: JSON.stringify({
            name: formData.name,
            description: formData.description || null,
          }),
        });
      }
      setShowCreateModal(false);
      setEditingRole(null);
      resetForm();
      fetchRoles();
    } catch (err: unknown) {
      const error = err as { status?: number; code?: string; message?: string };
      if (error.status === 409) {
        setFormErrors({ name: 'Role name already exists' });
      } else if (error.status === 400 && error.code === 'BUSINESS_RULE') {
        setFormErrors({ name: error.message || 'Cannot modify system roles' });
      } else {
        setFormErrors({ submit: error.message || 'Failed to save role' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (role: RoleWithPermissions) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description || '',
    });
    setShowCreateModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this role? This action cannot be undone.')) return;
    try {
      await api(`/users/roles/${id}`, { method: 'DELETE' });
      fetchRoles();
    } catch (err) {
      console.error('Failed to delete role:', err);
      alert('Failed to delete role');
    }
    setDeleteConfirm(null);
  };

  const resetForm = () => {
    setFormData({ name: '', description: '' });
    setFormErrors({});
  };

  const openCreateModal = () => {
    setEditingRole(null);
    resetForm();
    setShowCreateModal(true);
  };

  const openPermissionModal = (role: RoleWithPermissions) => {
    setPermissionModal(role);
    setPermissionGrants(role.permissions.map((p) => ({ permissionId: p.permissionId, scope: p.scope })));
  };

  const handlePermissionChange = (permissionId: string, scope: string, checked: boolean) => {
    setPermissionGrants((prev) => {
      const existing = prev.find((g) => g.permissionId === permissionId && g.scope === scope);
      if (checked) {
        if (existing) return prev;
        return [...prev, { permissionId, scope }];
      } else {
        return prev.filter((g) => !(g.permissionId === permissionId && g.scope === scope));
      }
    });
  };

  const handlePermissionSubmit = async () => {
    if (!permissionModal) return;
    setPermissionSubmitting(true);
    try {
      await api(`/users/roles/${permissionModal.id}/permissions`, {
        method: 'PUT',
        body: JSON.stringify(permissionGrants),
      });
      setPermissionModal(null);
      fetchRoles();
    } catch (err) {
      console.error('Failed to update permissions:', err);
      alert('Failed to update permissions');
    } finally {
      setPermissionSubmitting(false);
    }
  };

  const isPermissionGranted = (permissionId: string, scope: string) => {
    return permissionGrants.some((g) => g.permissionId === permissionId && g.scope === scope);
  };

  const scopes = ['SYSTEM', 'SCHOOL', 'ACADEMIC', 'FINANCE', 'DEPARTMENT', 'CLASS', 'ASSIGNED_CLASSES', 'ASSIGNED_SUBJECTS', 'OWN_CHILDREN', 'SELF', 'PUBLIC'];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Roles & Permissions</h1>
        <Can anyOf={['roles.create']}>
          <button
            onClick={openCreateModal}
            className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            Add Role
          </button>
        </Can>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Permissions</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {roles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No roles found
                    </td>
                  </tr>
                ) : (
                  roles.map((role) => (
                    <tr key={role.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm font-medium">{role.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{role.description || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${role.isSystem ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                          {role.isSystem ? 'System' : 'Custom'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{role.permissions.length} grants</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Can anyOf={['roles.update']}>
                            {!role.isSystem && (
                              <button
                                onClick={() => handleEdit(role)}
                                className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                              >
                                Edit
                              </button>
                            )}
                          </Can>
                          <Can anyOf={['permissions.update']}>
                            {!role.isSystem && <button
                              onClick={() => openPermissionModal(role)}
                              className="text-purple-600 hover:text-purple-900 text-sm font-medium"
                            >Permissions</button>}
                          </Can>
                          <Can anyOf={['roles.delete']}>
                            {!role.isSystem && (
                              <button
                                onClick={() => setDeleteConfirm(role.id)}
                                className="text-red-600 hover:text-red-900 text-sm font-medium"
                              >
                                Delete
                              </button>
                            )}
                          </Can>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold mb-4">
              {editingRole ? 'Edit Role' : 'Create Role'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={editingRole?.isSystem}
                  className={`mt-1 w-full rounded-md border px-3 py-2 ${formErrors.name ? 'border-red-500' : 'border-slate-300'} ${editingRole?.isSystem ? 'bg-slate-100 cursor-not-allowed' : ''}`}
                  required
                />
                {formErrors.name && <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>}
                {editingRole?.isSystem && <p className="mt-1 text-sm text-slate-500">System role names cannot be changed</p>}
              </div>

              <div>
                <label className="block text-sm font-medium">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                />
              </div>

              {formErrors.submit && (
                <p className="text-sm text-red-600">{formErrors.submit}</p>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowCreateModal(false); setEditingRole(null); resetForm(); }}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || editingRole?.isSystem}
                  className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingRole ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {permissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Permissions for {permissionModal.name}</h2>
              {permissionModal.isSystem && (
                <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                  System Role
                </span>
              )}
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
              {Object.entries(permissions).map(([resource, perms]) => (
                <div key={resource} className="border border-slate-200 rounded-lg">
                  <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 font-medium text-slate-700 uppercase text-sm">
                    {resource}
                  </div>
                  <div className="p-4 space-y-2">
                    {perms.map((perm) => (
                      <div key={perm.id} className="flex flex-wrap gap-2">
                        <label className="flex items-center gap-2 w-full sm:w-auto">
                          <input
                            type="checkbox"
                            checked={isPermissionGranted(perm.id, 'SYSTEM')}
                            onChange={(e) => handlePermissionChange(perm.id, 'SYSTEM', e.target.checked)}
                            disabled={permissionSubmitting}
                          />
                          <span className="text-sm font-medium capitalize">{perm.key.split('.')[1]}</span>
                        </label>
                        {scopes.filter((s) => s !== 'SYSTEM').map((scope) => (
                          <label key={scope} className="flex items-center gap-2 w-full sm:w-auto">
                            <input
                              type="checkbox"
                              checked={isPermissionGranted(perm.id, scope)}
                              onChange={(e) => handlePermissionChange(perm.id, scope, e.target.checked)}
                              disabled={permissionSubmitting}
                            />
                            <span className="text-xs text-slate-600">{scope}</span>
                          </label>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                onClick={() => setPermissionModal(null)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handlePermissionSubmit}
                disabled={permissionSubmitting}
                className="rounded-md bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800 disabled:opacity-50"
              >
                {permissionSubmitting ? 'Saving...' : 'Save Permissions'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold mb-4">Confirm Delete</h2>
            <p className="mb-6 text-slate-600">Are you sure you want to delete this role? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
