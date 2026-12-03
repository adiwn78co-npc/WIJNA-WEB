import React from 'react';

interface BilingualFieldProps {
  label: string;
  valueId: string;
  valueEn: string;
  onChangeId: (val: string) => void;
  onChangeEn: (val: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholderId?: string;
  placeholderEn?: string;
  requiredEn?: boolean;
  helperText?: string;
  compact?: boolean;
  textareaRefId?: React.RefObject<HTMLTextAreaElement | null>;
  textareaRefEn?: React.RefObject<HTMLTextAreaElement | null>;
  toolbarId?: React.ReactNode;
  toolbarEn?: React.ReactNode;
}

const MiniFlagId: React.FC = () => (
  <svg
    viewBox="0 0 18 18"
    aria-hidden="true"
    className="w-3.5 h-3.5 rounded-full overflow-hidden ring-1 ring-black/15 shrink-0"
  >
    <rect width="18" height="9" y="0" fill="#CE1126" />
    <rect width="18" height="9" y="9" fill="#FFFFFF" />
  </svg>
);

const MiniFlagEn: React.FC = () => (
  <svg
    viewBox="0 0 18 18"
    aria-hidden="true"
    className="w-3.5 h-3.5 rounded-full overflow-hidden ring-1 ring-black/15 shrink-0"
  >
    <rect width="18" height="18" fill="#012169" />
    <path d="M0 0L18 18M18 0L0 18" stroke="#FFFFFF" strokeWidth="3.3" />
    <path d="M0 0L18 18M18 0L0 18" stroke="#C8102E" strokeWidth="1.65" />
    <path d="M9 0V18M0 9H18" stroke="#FFFFFF" strokeWidth="4.8" />
    <path d="M9 0V18M0 9H18" stroke="#C8102E" strokeWidth="2.7" />
  </svg>
);

/**
 * Shared inline bilingual field control for WIJNA Admin Panel forms.
 * Keeps Bahasa Indonesia and English inputs clearly labeled side by side in the same form.
 */
export const BilingualField: React.FC<BilingualFieldProps> = ({
  label,
  valueId,
  valueEn,
  onChangeId,
  onChangeEn,
  multiline = false,
  rows = 3,
  placeholderId,
  placeholderEn,
  requiredEn = false,
  helperText,
  compact = false,
  textareaRefId,
  textareaRefEn,
  toolbarId,
  toolbarEn,
}) => {
  const inputBase =
    'w-full px-3 py-2 rounded-lg border border-stone-200 bg-white text-xs sm:text-[13px] text-[#221F1F] focus:outline-none focus:border-[#165B68] transition-colors';

  return (
    <div
      className={`rounded-xl border border-stone-200/90 bg-stone-50/55 ${
        compact ? 'p-3 space-y-2' : 'p-3.5 space-y-2.5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#221F1F] tracking-tight">
          {label}
          {requiredEn && <span className="text-red-500 ml-0.5">*</span>}
        </span>
        {helperText && (
          <span className="text-[11px] text-stone-500">{helperText}</span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Bahasa Indonesia */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#165B68]">
              <MiniFlagId />
              <span>Bahasa Indonesia</span>
            </label>
            {toolbarId}
          </div>
          {multiline ? (
            <textarea
              ref={textareaRefId}
              rows={rows}
              value={valueId}
              onChange={(e) => onChangeId(e.target.value)}
              placeholder={placeholderId || 'Masukkan versi Bahasa Indonesia...'}
              className={`${inputBase} leading-relaxed resize-y`}
            />
          ) : (
            <input
              type="text"
              value={valueId}
              onChange={(e) => onChangeId(e.target.value)}
              placeholder={placeholderId || 'Masukkan versi Bahasa Indonesia...'}
              className={inputBase}
            />
          )}
        </div>

        {/* English */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-stone-700">
              <MiniFlagEn />
              <span>English</span>
            </label>
            {toolbarEn}
          </div>
          {multiline ? (
            <textarea
              ref={textareaRefEn}
              rows={rows}
              required={requiredEn}
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
              placeholder={placeholderEn || 'Enter English version...'}
              className={`${inputBase} leading-relaxed resize-y`}
            />
          ) : (
            <input
              type="text"
              required={requiredEn}
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
              placeholder={placeholderEn || 'Enter English version...'}
              className={inputBase}
            />
          )}
        </div>
      </div>
    </div>
  );
};
