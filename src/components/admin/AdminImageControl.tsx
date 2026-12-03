import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crosshair,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  HERO_FOCAL_PRESETS,
  encodeCustomFocalPosition,
  formatFileSize,
  parseFocalPosition,
} from '../../utils/heroFocal';
import { resolveSiteAsset } from '../../utils/siteAssetResolver';
import { ImageProportionGuide } from './ImageProportionGuide';

export interface AdminImageControlProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  category?: string;
  aspectClass?: string;
  objectFit?: 'cover' | 'contain';
  defaultValue?: string;
  allowRemove?: boolean;
  /** Optional focal point support */
  focalPosition?: string;
  onFocalChange?: (nextFocal: string) => void;
  showDevicePreview?: boolean;
  /** Optional Alt Text & Caption support */
  altText?: string;
  onAltChange?: (nextAlt: string) => void;
  caption?: string;
  onCaptionChange?: (nextCaption: string) => void;
  helperText?: string;
  accept?: string;
}

export const AdminImageControl: React.FC<AdminImageControlProps> = ({
  label,
  value,
  onChange,
  category = 'Program Documentation',
  aspectClass = 'aspect-[16/10]',
  objectFit = 'cover',
  defaultValue,
  allowRemove = true,
  focalPosition,
  onFocalChange,
  showDevicePreview = false,
  altText,
  onAltChange,
  caption,
  onCaptionChange,
  helperText,
  accept = 'image/jpeg,image/png,image/webp,image/svg+xml',
}) => {
  const { media, uploadSiteContentImage } = useCms();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState<string>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);
  const [showFocalEditor, setShowFocalEditor] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const resolvedSrc = resolveSiteAsset(value);
  const parsedFocal = parseFocalPosition(focalPosition || 'center');
  const supportsFocal = Boolean(onFocalChange) && objectFit === 'cover';

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  const filteredMedia = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return (media || []).filter((item) => {
      if (pickerCategory !== 'ALL' && item.category !== pickerCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.altText || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    });
  }, [media, pickerSearch, pickerCategory]);

  const mediaCategories = useMemo(() => {
    const set = new Set<string>();
    (media || []).forEach((m) => {
      if (m.category) set.add(m.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [media]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setUploadNotice({ type: 'error', text: 'Ukuran file melebihi batas maksimal 15 MB.' });
      return;
    }

    setUploading(true);
    setUploadNotice(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        const res = await uploadSiteContentImage(
          file.name,
          dataUrl,
          category,
          altText || file.name.replace(/\.[^/.]+$/, '')
        );

        if (res.success && res.url) {
          onChange(res.url);
          if (onAltChange && (!altText || !altText.trim())) {
            onAltChange(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '));
          }
          setUploadNotice({
            type: 'success',
            text: `Berhasil diunggah & dioptimalkan (${file.name}). Preview langsung diperbarui.`,
          });
        } else {
          setUploadNotice({
            type: 'error',
            text: res.error || 'Gagal mengunggah gambar.',
          });
        }
      } catch (err: any) {
        setUploadNotice({
          type: 'error',
          text: err?.message || 'Terjadi kesalahan saat mengunggah gambar.',
        });
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setUploading(false);
      setUploadNotice({ type: 'error', text: 'Gagal membaca file gambar dari perangkat Anda.' });
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmClear = () => {
    onChange(defaultValue !== undefined ? defaultValue : '');
    if (onFocalChange) onFocalChange('center');
    setConfirmClear(false);
    setUploadNotice({
      type: 'success',
      text: defaultValue ? 'Gambar dikembalikan ke bawaan.' : 'Gambar berhasil dihapus dari field.',
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#177E8E]" />
          {label}
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {supportsFocal && resolvedSrc && !imgFailed && (
            <button
              type="button"
              onClick={() => setShowFocalEditor((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                showFocalEditor
                  ? 'bg-[#177E8E] text-white border-[#177E8E]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#177E8E]/50'
              }`}
            >
              <Crosshair className="w-3 h-3" />
              Focal: {parsedFocal.label}
            </button>
          )}
        </div>
      </div>

      {/* Live Preview + Visual Proportion Guide + Actions Row */}
      <div className="grid grid-cols-1 md:grid-cols-[268px_1fr] gap-4 items-start">
        {/* Live Visual Proportion Crop-Window Frame */}
        <div className="min-w-0">
          <ImageProportionGuide
            src={resolvedSrc}
            alt={altText || label}
            aspectClass={aspectClass}
            objectFit={objectFit}
            focalPosition={focalPosition || 'center'}
            onFocalChange={supportsFocal ? onFocalChange : undefined}
            allowDeviceSwitch={showDevicePreview || supportsFocal}
            device={previewDevice}
            onDeviceChange={setPreviewDevice}
            compact
            onImageError={() => setImgFailed(true)}
          />
        </div>

        {/* Upload / Media Library / URL Controls */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#177E8E] hover:bg-[#136875] text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {uploading ? 'Mengoptimalkan WebP...' : value ? 'Ganti / Upload Baru' : 'Upload Gambar'}
            </button>

            <button
              type="button"
              onClick={() => {
                setPickerSearch('');
                setPickerCategory('ALL');
                setPickerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#177E8E]" />
              Pilih dari Media ({media?.length || 0})
            </button>

            {allowRemove && value && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-rose-600 text-xs font-semibold transition-colors"
              >
                {defaultValue ? <RotateCcw className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                {defaultValue ? 'Reset' : 'Hapus'}
              </button>
            )}
          </div>

          {confirmClear && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
              <span>
                {defaultValue
                  ? 'Kembalikan gambar ini ke tampilan default?'
                  : 'Hapus gambar yang sedang digunakan pada bagian ini?'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                >
                  Ya, Lanjutkan
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700 font-semibold"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <div>
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/uploads/... atau URL gambar"
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#177E8E]/30"
            />
            {helperText && <p className="text-[11px] text-slate-500 mt-1">{helperText}</p>}
          </div>

          {uploadNotice && (
            <div
              className={`text-xs px-2.5 py-1.5 rounded-lg border ${
                uploadNotice.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {uploadNotice.text}
            </div>
          )}

          {/* Optional Alt Text & Caption */}
          {(onAltChange || onCaptionChange) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {onAltChange && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Alt Text (Aksesibilitas & SEO)
                  </label>
                  <input
                    type="text"
                    value={altText || ''}
                    onChange={(e) => onAltChange(e.target.value)}
                    placeholder="Deskripsikan subjek gambar..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                  />
                </div>
              )}
              {onCaptionChange && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Caption Gambar
                  </label>
                  <input
                    type="text"
                    value={caption || ''}
                    onChange={(e) => onCaptionChange(e.target.value)}
                    placeholder="Keterangan singkat foto..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expandable Focal Point Matrix & Fine-Tune Sliders */}
      {supportsFocal && showFocalEditor && (
        <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <p className="text-[11px] font-bold text-slate-700 mb-1.5">Posisi Focal Point (9 Preset)</p>
            <div className="grid grid-cols-3 gap-1">
              {HERO_FOCAL_PRESETS.map((preset) => {
                const active = parsedFocal.preset === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onFocalChange?.(preset.value)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                      active
                        ? 'bg-[#177E8E] text-white border-[#177E8E]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-slate-700">Fine-Tune Koordinat Fokus</p>
            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                <span>Horizontal (X)</span>
                <span className="font-mono font-semibold">{parsedFocal.x}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={parsedFocal.x}
                onChange={(e) =>
                  onFocalChange?.(encodeCustomFocalPosition(Number(e.target.value), parsedFocal.y))
                }
                className="w-full accent-[#177E8E]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                <span>Vertikal (Y)</span>
                <span className="font-mono font-semibold">{parsedFocal.y}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={parsedFocal.y}
                onChange={(e) =>
                  onFocalChange?.(encodeCustomFocalPosition(parsedFocal.x, Number(e.target.value)))
                }
                className="w-full accent-[#177E8E]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Existing Media Library Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">Pilih Gambar dari Media Library</h4>
                <p className="text-xs text-slate-500">
                  Gunakan kembali gambar yang sudah pernah diunggah untuk: <span className="font-semibold text-slate-700">{label}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Tutup pemilih media"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Cari nama file atau alt text..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                />
              </div>
              <select
                value={pickerCategory}
                onChange={(e) => setPickerCategory(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
              >
                {mediaCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'ALL' ? 'Semua Kategori' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredMedia.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs text-slate-500">
                  Tidak ada gambar yang cocok di Media Library.
                </div>
              ) : (
                filteredMedia.map((item) => {
                  const isCurrent = item.url === value;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onChange(item.url);
                        if (onAltChange && (!altText || !altText.trim()) && item.altText) {
                          onAltChange(item.altText);
                        }
                        setPickerOpen(false);
                        setUploadNotice({
                          type: 'success',
                          text: `Dipilih dari Media Library: ${item.name}`,
                        });
                      }}
                      className={`group text-left rounded-xl border overflow-hidden transition-all ${
                        isCurrent
                          ? 'border-[#177E8E] ring-2 ring-[#177E8E]/30 bg-teal-50/40'
                          : 'border-slate-200 hover:border-[#177E8E]/60 bg-white'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden flex items-center justify-center">
                        <img
                          src={item.url}
                          alt={item.altText || item.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        {isCurrent && (
                          <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#177E8E] text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="text-[11px] font-semibold text-slate-800 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {item.category} • {formatFileSize(item.sizeBytes)}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
