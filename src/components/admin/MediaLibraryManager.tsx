import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  Upload,
  Search,
  Copy,
  Check,
  Trash2,
  Image as ImageIcon,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Pencil,
  X,
  Save,
  Replace,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { MediaCategory, MediaItem } from '../../types/cms';

const MEDIA_CATEGORIES: MediaCategory[] = [
  'Organization Branding',
  'Community Photography',
  'Program Documentation',
  'Volunteer Photography',
  'Stories & Testimonials',
  'Homepage Banners',
  'Publications & Documents',
];

const formatBytes = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });

export const MediaLibraryManager: React.FC = () => {
  const { media, fetchMedia, uploadSiteContentImage, updateMediaMeta, deleteMedia } = useCms();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [uploadCategory, setUploadCategory] = useState<MediaCategory>('Community Photography');
  const [isUploading, setIsUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Edit Metadata & Replace Image state
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [editAlt, setEditAlt] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editCategory, setEditCategory] = useState<MediaCategory>('Community Photography');
  const [replacePreview, setReplacePreview] = useState<{
    name: string;
    dataBase64: string;
    mimeType: string;
  } | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const filteredMedia = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((item) => {
      const catMatch =
        selectedCategory === 'ALL' || (item.category || 'Community Photography') === selectedCategory;
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.altText || '').toLowerCase().includes(q) ||
        (item.caption || '').toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [media, search, selectedCategory]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    setFeedback(null);
    let successCount = 0;
    let lastError = '';

    const fileList: File[] = Array.from(files);
    for (const file of fileList) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const res = await uploadSiteContentImage(
          file.name,
          dataUrl,
          uploadCategory,
          file.name.replace(/\.[^.]+$/, '')
        );
        if (res.success) {
          successCount += 1;
        } else {
          lastError = res.error || 'Upload failed.';
        }
      } catch {
        lastError = `Failed to read ${file.name}.`;
      }
    }

    await fetchMedia();
    setIsUploading(false);
    e.target.value = '';

    if (successCount > 0) {
      setFeedback({
        type: 'success',
        text: `${successCount} asset(s) uploaded, optimized to WebP, and added to the Media Library.`,
      });
    } else {
      setFeedback({ type: 'error', text: lastError || 'No images were uploaded.' });
    }
  };

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setFeedback({ type: 'error', text: 'Clipboard access blocked in this browser.' });
    }
  };

  const handleOpenEdit = (item: MediaItem) => {
    setEditingItem(item);
    setEditAlt(item.altText || '');
    setEditCaption(item.caption || '');
    setEditCategory(item.category || 'Community Photography');
    setReplacePreview(null);
  };

  const handleSelectReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Replacement image exceeds 15 MB limit.' });
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setReplacePreview({
        name: file.name,
        dataBase64: dataUrl,
        mimeType: file.type || 'image/png',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to read replacement image file.' });
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setIsSavingEdit(true);
    const ok = await updateMediaMeta(
      editingItem.id,
      editAlt,
      editCaption,
      editCategory,
      replacePreview || undefined
    );
    setIsSavingEdit(false);
    if (ok) {
      setEditingItem(null);
      setReplacePreview(null);
      setFeedback({
        type: 'success',
        text: replacePreview
          ? 'Media file replaced (auto-optimized to WebP) and metadata saved.'
          : 'Media alt text, caption, and category updated.',
      });
    } else {
      setFeedback({ type: 'error', text: 'Failed to update media item.' });
    }
  };

  const handleDelete = async (id: string) => {
    const res = await deleteMedia(id);
    setConfirmDeleteId(null);
    if (res.success) {
      setFeedback({ type: 'success', text: 'Media asset deleted from library.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to delete media asset.' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#221F1F]">Central Media Library</h1>
          <p className="text-xs text-stone-500 mt-1">
            Upload images (auto-converted to optimized WebP), edit alt text &amp; captions, replace files, and copy reusable asset URLs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value as MediaCategory)}
            className="px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-700"
          >
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <label className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            <span>{isUploading ? 'Optimizing...' : 'Upload Images'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleUploadFiles}
              disabled={isUploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => fetchMedia()}
            className="p-2 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-600 cursor-pointer"
            aria-label="Refresh media library"
          >
            <RefreshCw className="w-4 h-4" />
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

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by filename, alt text, caption, or URL..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 text-xs focus:outline-none focus:border-[#165B68]"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-700"
        >
          <option value="ALL">All Categories ({media.length})</option>
          {MEDIA_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {filteredMedia.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-stone-200 rounded-xl space-y-2">
          <ImageIcon className="w-8 h-8 text-stone-300 mx-auto" />
          <p className="text-sm font-bold text-stone-600">No media assets match your filter.</p>
          <p className="text-xs text-stone-400">
            Upload an image above to automatically optimize and store it on the server.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMedia.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-stone-200 bg-white overflow-hidden flex flex-col"
            >
              <div className="h-44 bg-stone-100 relative overflow-hidden flex items-center justify-center">
                <img
                  src={item.url}
                  alt={item.altText || item.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                {item.category && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-semibold">
                    {item.category}
                  </span>
                )}
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#221F1F] truncate" title={item.name}>
                    {item.name}
                  </p>
                  {item.altText && (
                    <p className="text-[11px] text-stone-600 truncate mt-0.5" title={item.altText}>
                      Alt: {item.altText}
                    </p>
                  )}
                  {item.caption && (
                    <p className="text-[11px] text-stone-500 truncate mt-0.5" title={item.caption}>
                      {item.caption}
                    </p>
                  )}
                  <p className="text-[10px] text-stone-400 mt-1">
                    {formatBytes(item.sizeBytes)}
                    {item.width && item.height ? ` · ${item.width}×${item.height}px` : ''}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item.id, item.url)}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-[11px] font-bold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-[11px] font-bold text-[#165B68] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>

                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded bg-stone-100 text-stone-600 text-[11px] font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete media asset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Metadata & Replace Image Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-stone-200 max-w-lg w-full overflow-hidden shadow-xl"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#221F1F]">Edit Media Metadata &amp; Replace Image</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
                aria-label="Close edit modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-28 h-20 rounded-lg bg-stone-100 border border-stone-200 overflow-hidden shrink-0">
                  <img
                    src={replacePreview ? replacePreview.dataBase64 : editingItem.url}
                    alt={editAlt || editingItem.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1.5 min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#221F1F] truncate">
                    {replacePreview ? replacePreview.name : editingItem.name}
                  </p>
                  <input
                    ref={replaceInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSelectReplaceFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => replaceInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Replace className="w-3.5 h-3.5 text-[#165B68]" />
                    <span>{replacePreview ? 'Choose Different File' : 'Replace Image File'}</span>
                  </button>
                  {replacePreview && (
                    <p className="text-[11px] text-emerald-700 font-medium">
                      New image ready — will be auto-optimized to WebP on save.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as MediaCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs text-[#221F1F]"
                >
                  {MEDIA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Alt Text</label>
                <input
                  type="text"
                  maxLength={240}
                  value={editAlt}
                  onChange={(e) => setEditAlt(e.target.value)}
                  placeholder="Describe the image for accessibility & SEO"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-[#221F1F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Caption</label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  placeholder="Optional photo caption or attribution..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-[#221F1F]"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-stone-200 bg-stone-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-bold text-stone-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingEdit ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
