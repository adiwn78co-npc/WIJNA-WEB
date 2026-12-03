import React, { useEffect, useState, useMemo } from 'react';
import {
  Users,
  History,
  RotateCcw,
  Cloud,
  CloudCheck,
  Download,
  KeyRound,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Search,
  Shield,
  Database,
  RefreshCw,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { AdminRole } from '../../types/cms';

type GovernanceTab = 'users' | 'audit' | 'revisions' | 'cloud-backup';

interface StorageStatusInfo {
  mode: 'mysql' | 'mysql-unavailable' | 'dev-local';
  strictMysqlMode?: boolean;
  mysqlConfigured: boolean;
  mysqlConnected: boolean;
  mysqlHost: string | null;
  mysqlDatabase: string | null;
  lastError: string | null;
  cachedKeysCount: number;
  appliedMigrationsCount?: number;
  relationalTablesCount?: number;
  dataDir: string;
  uploadsDir: string;
  nodeVersion: string;
  environment: string;
  memoryMb: number;
}

export const SystemGovernanceManager: React.FC = () => {
  const {
    user,
    adminUsers,
    auditLogs,
    revisions,
    isFirebaseCloudConnected,
    fetchAdminUsers,
    createAdminUser,
    updateAdminUser,
    deleteAdminUser,
    changeAdminPassword,
    fetchAuditLogs,
    fetchRevisions,
    restoreRevision,
    syncAllToFirestoreCloud,
    exportSystemBackup,
  } = useCms();

  const [activeTab, setActiveTab] = useState<GovernanceTab>('users');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // New Admin User form
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('editor');
  const [newPassword, setNewPassword] = useState('');
  const [isSubmittingUser, setIsSubmittingUser] = useState(false);

  // Own Password Change
  const [ownNewPassword, setOwnNewPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Audit search
  const [auditSearch, setAuditSearch] = useState('');

  // Confirmations
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [confirmRestoreId, setConfirmRestoreId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [storageStatus, setStorageStatus] = useState<StorageStatusInfo | null>(null);
  const [loadingStorageStatus, setLoadingStorageStatus] = useState(false);

  const loadStorageStatus = async () => {
    if (!user?.token) return;
    setLoadingStorageStatus(true);
    try {
      const res = await fetch('/api/system/storage-status', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.ok) {
        setStorageStatus(await res.json());
      }
    } catch {
      // Non-fatal
    } finally {
      setLoadingStorageStatus(false);
    }
  };

  useEffect(() => {
    fetchAdminUsers();
    fetchAuditLogs();
    fetchRevisions();
    void loadStorageStatus();
  }, [fetchAdminUsers, fetchAuditLogs, fetchRevisions]);

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newName.trim()) {
      setFeedback({ type: 'error', text: 'Email and Display Name are required.' });
      return;
    }
    setIsSubmittingUser(true);
    setFeedback(null);
    const res = await createAdminUser({
      email: newEmail.trim(),
      displayName: newName.trim(),
      username: newUsername.trim() || newEmail.trim().split('@')[0],
      role: newRole,
      ...(newPassword.trim().length >= 8 ? { password: newPassword.trim() } : {}),
    });
    setIsSubmittingUser(false);
    if (res.success) {
      setNewEmail('');
      setNewName('');
      setNewUsername('');
      setNewPassword('');
      setFeedback({ type: 'success', text: 'Admin account added successfully.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Could not create admin account.' });
    }
  };

  const handleChangeRole = async (uid: string, role: AdminRole) => {
    setFeedback(null);
    const res = await updateAdminUser(uid, { role });
    if (res.success) {
      setFeedback({ type: 'success', text: 'Admin role updated.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to update role.' });
    }
  };

  const handleDeleteAdmin = async (uid: string) => {
    const res = await deleteAdminUser(uid);
    setConfirmDeleteUid(null);
    if (res.success) {
      setFeedback({ type: 'success', text: 'Admin account removed.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to delete admin account.' });
    }
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ownNewPassword.trim().length < 8) {
      setFeedback({ type: 'error', text: 'Password must be at least 8 characters long.' });
      return;
    }
    setIsChangingPass(true);
    setFeedback(null);
    const res = await changeAdminPassword(ownNewPassword.trim());
    setIsChangingPass(false);
    if (res.success) {
      setOwnNewPassword('');
      setFeedback({ type: 'success', text: 'Your admin password has been updated securely.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to update password.' });
    }
  };

  const handleRestore = async (revId: string) => {
    setFeedback(null);
    const res = await restoreRevision(revId);
    setConfirmRestoreId(null);
    if (res.success) {
      setFeedback({ type: 'success', text: 'Content revision restored successfully.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to restore revision.' });
    }
  };

  const handleCloudSync = async () => {
    setIsSyncing(true);
    setFeedback(null);
    const res = await syncAllToFirestoreCloud();
    setIsSyncing(false);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: `Cloud Firestore synchronized (${res.syncedModules.length} collections updated).`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Cloud sync requires signing in with an authorized Google account.',
      });
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setFeedback(null);
    const res = await exportSystemBackup();
    setIsExporting(false);
    if (res.success && res.data) {
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `wijna-cms-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setFeedback({ type: 'success', text: `Backup exported: wijna-cms-backup-${stamp}.json` });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to export system backup.' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="pb-5 border-b border-stone-200">
        <h1 className="text-xl font-extrabold text-[#221F1F]">
          System Governance, Access &amp; Cloud Sync
        </h1>
        <p className="text-xs text-stone-500 mt-1">
          Manage authorized administrators, inspect audit logs, restore saved content revisions, and synchronize with Firebase Cloud Firestore.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {(
          [
            { id: 'users', label: `Admin Users & RBAC (${adminUsers.length})`, icon: Users },
            { id: 'audit', label: `Audit Logs (${auditLogs.length})`, icon: History },
            { id: 'revisions', label: `Revisions (${revisions.length})`, icon: RotateCcw },
            { id: 'cloud-backup', label: 'Cloud Sync & Backup', icon: Cloud },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#165B68] text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: USERS & RBAC */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
              <div className="px-5 py-3.5 border-b border-stone-200 bg-stone-50/50 flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#165B68]" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#221F1F]">
                  Authorized Administrators
                </h2>
              </div>
              <div className="divide-y divide-stone-100">
                {adminUsers.map((acc) => (
                  <div
                    key={acc.uid}
                    className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#221F1F] truncate">
                        {acc.displayName}
                        {user?.email === acc.email && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-teal-50 text-[#165B68] font-bold">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-stone-500 truncate">
                        {acc.email} {acc.username ? `· @${acc.username}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={acc.role}
                        onChange={(e) => handleChangeRole(acc.uid, e.target.value as AdminRole)}
                        disabled={user?.role !== 'super_admin'}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-bold disabled:opacity-60"
                      >
                        <option value="super_admin">Super Admin</option>
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                      </select>

                      {user?.role === 'super_admin' && acc.email !== user.email && (
                        confirmDeleteUid === acc.uid ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteAdmin(acc.uid)}
                              className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUid(null)}
                              className="px-2 py-1 rounded bg-stone-100 text-stone-600 text-[11px] font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUid(acc.uid)}
                            className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label="Remove administrator"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Own Password Update */}
            <form
              onSubmit={handleChangeOwnPassword}
              className="p-5 rounded-xl border border-stone-200 bg-white space-y-3"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#165B68]" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#221F1F]">
                  Update Your Admin Password
                </h2>
              </div>
              <p className="text-xs text-stone-500">
                Set or rotate your password for local username/email login (minimum 8 characters).
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  placeholder="Enter new password (min 8 chars)"
                  value={ownNewPassword}
                  onChange={(e) => setOwnNewPassword(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-stone-200 text-xs"
                />
                <button
                  type="submit"
                  disabled={isChangingPass}
                  className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isChangingPass ? 'Updating...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>

          {/* Add New Admin */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCreateAdmin}
              className="p-5 rounded-xl border border-stone-200 bg-white space-y-4"
            >
              <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
                <Plus className="w-4 h-4 text-[#165B68]" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#221F1F]">
                  Add Authorized Admin
                </h2>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                  placeholder="e.g., Communications Lead"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Email (Also allowed for Google Sign-In)
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                  placeholder="staff@wijna.org"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Username</label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                    placeholder="optional"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as AdminRole)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-bold"
                  >
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Initial Password (Optional, min 8 chars)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                  placeholder="Leave blank for Google-only sign-in"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingUser || user?.role !== 'super_admin'}
                className="w-full py-2.5 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {isSubmittingUser ? 'Adding...' : 'Create Admin Account'}
              </button>
              {user?.role !== 'super_admin' && (
                <p className="text-[11px] text-stone-400">
                  Only Super Admins can create or modify administrator roles.
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter audit logs by actor, action, target, or summary..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 text-xs"
            />
          </div>

          <div className="rounded-xl border border-stone-200 bg-white divide-y divide-stone-100 max-h-[600px] overflow-y-auto">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-500">No audit logs found.</div>
            ) : (
              filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#221F1F]">{log.actorName}</span>
                      <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 text-[10px] font-bold">
                        {log.action}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-teal-50 text-[#165B68] text-[10px] font-bold">
                        {log.target}
                      </span>
                    </div>
                    <p className="text-stone-600">{log.summary}</p>
                  </div>
                  <span className="text-[11px] text-stone-400 shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: REVISIONS */}
      {activeTab === 'revisions' && (
        <div className="rounded-xl border border-stone-200 bg-white divide-y divide-stone-100">
          {revisions.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              No saved content revisions yet.
            </div>
          ) : (
            revisions.map((rev) => (
              <div
                key={rev.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#221F1F]">{rev.versionLabel}</span>
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-600 text-[10px] font-bold uppercase">
                      {rev.targetType}
                    </span>
                  </div>
                  <p className="text-stone-500 mt-0.5">
                    By {rev.authorName} · {new Date(rev.createdAt).toLocaleString()}
                  </p>
                </div>

                {confirmRestoreId === rev.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRestore(rev.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#165B68] text-white text-xs font-bold cursor-pointer"
                    >
                      Confirm Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRestoreId(null)}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmRestoreId(rev.id)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: CLOUD SYNC & BACKUP */}
      {activeTab === 'cloud-backup' && (
        <div className="space-y-6">
          {/* Production Database & Persistent Storage Status */}
          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-[#165B68]" />
                <div>
                  <h2 className="text-sm font-extrabold text-[#221F1F]">
                    Production Database &amp; Persistent Storage
                  </h2>
                  <p className="text-xs text-stone-500">
                    Live backend storage diagnostics (Hostinger MySQL / Persistent Local Store)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadStorageStatus}
                disabled={loadingStorageStatus}
                className="px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingStorageStatus ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {storageStatus ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80">
                    <span className="block text-[10px] font-bold uppercase text-stone-400">
                      Active Storage Mode
                    </span>
                    <span
                      className={`font-extrabold mt-0.5 block ${
                        storageStatus.mode === 'mysql-unavailable'
                          ? 'text-red-600'
                          : 'text-[#165B68]'
                      }`}
                    >
                      {storageStatus.mode === 'mysql'
                        ? 'MySQL Authoritative DB'
                        : storageStatus.mode === 'mysql-unavailable'
                          ? 'MySQL Disconnected (Strict)'
                          : 'Local Dev Preview'}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80">
                    <span className="block text-[10px] font-bold uppercase text-stone-400">
                      MySQL Database
                    </span>
                    <span className="font-bold text-[#221F1F] mt-0.5 block truncate">
                      {storageStatus.mysqlConnected
                        ? `${storageStatus.mysqlDatabase} (${storageStatus.mysqlHost})`
                        : storageStatus.mysqlConfigured
                          ? `${storageStatus.mysqlDatabase || 'Configured'} (Disconnected)`
                          : 'Not configured (.env)'}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80">
                    <span className="block text-[10px] font-bold uppercase text-stone-400">
                      Schema &amp; Tables
                    </span>
                    <span className="font-bold text-[#221F1F] mt-0.5 block">
                      {storageStatus.relationalTablesCount ?? 19} tables · {storageStatus.appliedMigrationsCount ?? 0} migrations
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80">
                    <span className="block text-[10px] font-bold uppercase text-stone-400">
                      Runtime &amp; RAM
                    </span>
                    <span className="font-bold text-[#221F1F] mt-0.5 block">
                      Node {storageStatus.nodeVersion} · {storageStatus.memoryMb} MB RSS
                    </span>
                  </div>
                </div>
                {storageStatus.lastError && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Database Notice:</strong> {storageStatus.lastError}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-stone-500">Loading storage diagnostics...</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
              <div className="flex items-center gap-2.5">
                {isFirebaseCloudConnected ? (
                  <CloudCheck className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Cloud className="w-5 h-5 text-[#165B68]" />
                )}
                <h2 className="text-sm font-extrabold text-[#221F1F]">
                  Firebase Cloud Firestore Mirror
                </h2>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Every save writes immediately to persistent server storage (MySQL / disk) and replicates to Firebase Cloud Firestore when signed in with an authorized Google account.
              </p>
              <button
                type="button"
                onClick={handleCloudSync}
                disabled={isSyncing}
                className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Cloud className="w-4 h-4" />
                <span>{isSyncing ? 'Syncing All Modules...' : 'Push Full Snapshot to Firestore'}</span>
              </button>
            </div>

            <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
              <div className="flex items-center gap-2.5">
                <Download className="w-5 h-5 text-[#165B68]" />
                <h2 className="text-sm font-extrabold text-[#221F1F]">
                  Full Database Backup Archive
                </h2>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Export a consolidated JSON archive containing navigation, hero slides, stories, team, volunteers, partners, policies, institutional publications, programs, media registry, inquiries, and audit history.
              </p>
              <button
                type="button"
                onClick={handleExport}
                disabled={isExporting}
                className="px-4 py-2.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-[#221F1F] text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? 'Generating Archive...' : 'Download Full JSON Backup'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
