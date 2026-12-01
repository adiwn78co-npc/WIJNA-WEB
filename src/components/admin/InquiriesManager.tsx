import React, { useEffect, useState, useMemo } from 'react';
import {
  Inbox,
  Search,
  RefreshCw,
  Download,
  Trash2,
  Save,
  Mail,
  Building,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { InquiryStatus } from '../../types/siteContent';

const STATUS_BADGE: Record<InquiryStatus, { label: string; cls: string }> = {
  new: { label: 'New', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  in_review: { label: 'In Review', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  resolved: { label: 'Resolved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  archived: { label: 'Archived', cls: 'bg-stone-100 text-stone-600 border-stone-200' },
};

const CATEGORY_LABELS: Record<string, string> = {
  give: 'Donations & Giving',
  partner: 'Partnership Inquiry',
  campaigner: 'Campaign & Advocacy',
  learning: 'Learning & Fellowship',
  events: 'Events & Workshops',
  newsletter: 'Newsletter Subscription',
  'policy-request': 'Policy Document Request',
  'publication-request': 'Publication Request',
};

export const InquiriesManager: React.FC = () => {
  const {
    inquiries,
    isInquiriesLoading,
    fetchInquiries,
    updateInquiryStatus,
    deleteInquiryRecord,
  } = useCms();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string>('');
  const [editStatus, setEditStatus] = useState<InquiryStatus>('new');
  const [editNotes, setEditNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      const st = item.status || 'new';
      const matchCat = categoryFilter === 'ALL' || item.categoryKey === categoryFilter;
      const matchStatus = statusFilter === 'ALL' || st === statusFilter;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.organization || '').toLowerCase().includes(q) ||
        (item.message || '').toLowerCase().includes(q) ||
        (item.categoryTitle || '').toLowerCase().includes(q);
      return matchCat && matchStatus && matchSearch;
    });
  }, [inquiries, search, categoryFilter, statusFilter]);

  const selected = useMemo(
    () => inquiries.find((i) => i.id === selectedId) || filtered[0] || null,
    [inquiries, selectedId, filtered]
  );

  useEffect(() => {
    if (selected) {
      setSelectedId(selected.id);
      setEditStatus(selected.status || 'new');
      setEditNotes(selected.adminNotes || '');
    }
  }, [selected?.id]);

  const handleSaveStatus = async () => {
    if (!selected) return;
    setIsSaving(true);
    setFeedback(null);
    const res = await updateInquiryStatus(selected.id, editStatus, editNotes);
    setIsSaving(false);
    if (res.success) {
      setFeedback({ type: 'success', text: 'Inquiry status and admin notes saved.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to update inquiry.' });
    }
  };

  const handleDelete = async (id: string) => {
    const res = await deleteInquiryRecord(id);
    setConfirmDeleteId(null);
    if (res.success) {
      setFeedback({ type: 'success', text: 'Inquiry record deleted.' });
      setSelectedId('');
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to delete inquiry.' });
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Date',
      'Category',
      'Status',
      'Name',
      'Email',
      'Organization',
      'Phone',
      'Location',
      'Message',
      'Admin Notes',
    ];
    const escapeCell = (val: unknown) => {
      const s = String(val ?? '').replace(/"/g, '""');
      return `"${s}"`;
    };
    const rows = filtered.map((item) =>
      [
        item.id,
        item.createdAt,
        item.categoryTitle || item.categoryKey,
        item.status || 'new',
        item.name,
        item.email,
        item.organization,
        item.phone,
        item.location,
        item.message,
        item.adminNotes || '',
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wijna-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const newCount = inquiries.filter((i) => !i.status || i.status === 'new').length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-[#221F1F]">
              Inquiries &amp; Document Requests Inbox
            </h1>
            {newCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
                {newCount} New
              </span>
            )}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Review partnership requests, policy &amp; publication requests, newsletter signups, and community messages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchInquiries()}
            disabled={isInquiriesLoading}
            className="px-3 py-2 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isInquiriesLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({filtered.length})</span>
          </button>
        </div>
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

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by sender name, email, organization, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 text-xs focus:outline-none focus:border-[#165B68]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="sm:col-span-3 px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-700"
        >
          <option value="ALL">All Categories</option>
          {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {lbl}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:col-span-3 px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-700"
        >
          <option value="ALL">All Statuses</option>
          <option value="new">New</option>
          <option value="in_review">In Review</option>
          <option value="resolved">Resolved</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-stone-200 rounded-xl space-y-2">
          <Inbox className="w-8 h-8 text-stone-300 mx-auto" />
          <p className="text-sm font-bold text-stone-600">No inquiries found.</p>
          <p className="text-xs text-stone-400">
            All contact forms, policy document requests, and publication inquiries appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Inbox List */}
          <div className="lg:col-span-5 space-y-2 max-h-[650px] overflow-y-auto pr-1">
            {filtered.map((item) => {
              const st = item.status || 'new';
              const badge = STATUS_BADGE[st] || STATUS_BADGE.new;
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setEditStatus(st);
                    setEditNotes(item.adminNotes || '');
                    setConfirmDeleteId(null);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'border-[#165B68] bg-teal-50/40'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#221F1F] truncate">
                      {item.name || item.email}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                    <span className="font-semibold text-[#165B68] truncate">
                      {CATEGORY_LABELS[item.categoryKey] || item.categoryTitle || item.categoryKey}
                    </span>
                    <span className="shrink-0">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 line-clamp-2">
                    {item.message || item.email}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail Pane */}
          <div className="lg:col-span-7">
            {selected && (
              <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#165B68]">
                      {CATEGORY_LABELS[selected.categoryKey] ||
                        selected.categoryTitle ||
                        selected.categoryKey}
                    </span>
                    <h2 className="text-lg font-extrabold text-[#221F1F] mt-0.5">
                      {selected.name || 'Unnamed Submitter'}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 mt-1.5">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" />
                        {selected.email}
                      </span>
                      {selected.organization && (
                        <span className="inline-flex items-center gap-1">
                          <Building className="w-3.5 h-3.5" />
                          {selected.organization}
                        </span>
                      )}
                      {selected.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {selected.phone}
                        </span>
                      )}
                      {selected.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {selected.location}
                        </span>
                      )}
                    </div>
                  </div>

                  {confirmDeleteId === selected.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(selected.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selected.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete inquiry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Message / Request Summary
                  </p>
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-sm text-[#221F1F] whitespace-pre-wrap">
                    {selected.message || 'No message text provided.'}
                  </div>
                </div>

                {/* Custom Form Details */}
                {selected.details && Object.keys(selected.details).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Structured Submission Metadata
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {Object.entries(selected.details).map(([key, val]) => (
                        <div
                          key={key}
                          className="p-2.5 rounded-lg bg-stone-50 border border-stone-200/80 text-xs"
                        >
                          <span className="block text-[10px] font-bold uppercase text-stone-400">
                            {key}
                          </span>
                          <span className="font-semibold text-[#221F1F] break-words">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-stone-400 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Received: {new Date(selected.createdAt).toLocaleString()}
                  </span>
                  <span>Recipient: {selected.recipientEmail}</span>
                  <span>
                    Email Dispatch: {selected.emailSent ? 'Delivered' : 'Logged locally'} ({selected.emailProvider})
                  </span>
                </div>

                {/* Workflow Controls */}
                <div className="pt-4 border-t border-stone-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Workflow Status
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as InquiryStatus)}
                        className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-bold"
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="resolved">Resolved</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Internal Admin Notes
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Add follow-up notes, assigned staff, or response tracking..."
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveStatus}
                      disabled={isSaving}
                      className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSaving ? 'Saving...' : 'Update Inquiry'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
