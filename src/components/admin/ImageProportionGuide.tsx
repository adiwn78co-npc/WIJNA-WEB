import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crop, Eye, Image as ImageIcon, Monitor, Smartphone } from 'lucide-react';
import {
  encodeCustomFocalPosition,
  getHeroFocalImageClasses,
  getHeroFocalPinClasses,
  parseFocalPosition,
} from '../../utils/heroFocal';

export interface ParsedAspectRatio {
  ratio: number;
  label: string;
}

export function parseAspectClass(
  aspectClass?: string,
  previewDevice: 'desktop' | 'mobile' = 'desktop'
): ParsedAspectRatio {
  if (previewDevice === 'mobile') {
    return { ratio: 9 / 14, label: '9:14 Mobile' };
  }
  const raw = String(aspectClass || 'aspect-[16/10]').trim();
  if (raw.includes('aspect-square') || raw.includes('1/1')) {
    return { ratio: 1, label: '1:1' };
  }
  if (raw.includes('aspect-video') || raw.includes('16/9')) {
    return { ratio: 16 / 9, label: '16:9' };
  }
  if (raw.includes('aspect-3/2') || raw.includes('3/2')) {
    return { ratio: 3 / 2, label: '3:2' };
  }
  if (raw.includes('520/580')) {
    return { ratio: 520 / 580, label: 'Potret 9:10' };
  }
  const match = raw.match(/aspect-\[(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\]/);
  if (match) {
    const w = Number(match[1]);
    const h = Number(match[2]);
    if (w > 0 && h > 0) {
      return { ratio: w / h, label: `${match[1]}:${match[2]}` };
    }
  }
  return { ratio: 16 / 10, label: '16:10' };
}

export interface ImageProportionGuideProps {
  src: string;
  alt: string;
  /** Target aspect ratio as a Tailwind aspect class (e.g., 'aspect-[16/10]', 'aspect-[4/3]', 'aspect-[3/4]') */
  aspectClass?: string;
  /** Explicit numeric ratio override (e.g., 16/10) */
  targetRatio?: number;
  /** Explicit readable ratio label (e.g., '16:10') */
  ratioLabel?: string;
  objectFit?: 'cover' | 'contain';
  focalPosition?: string;
  onFocalChange?: (nextFocal: string) => void;
  /** Optional mobile ratio switcher right on the canvas */
  allowDeviceSwitch?: boolean;
  /** Controlled device state (optional) */
  device?: 'desktop' | 'mobile';
  onDeviceChange?: (next: 'desktop' | 'mobile') => void;
  /** Compact variant for side-by-side panels like AdminImageControl */
  compact?: boolean;
  /** Optional extra class on the <img> element (e.g., grayscale filter) */
  imageClassName?: string;
  /** Optional translucent overlay node inside the stage (e.g., thematic tint) */
  overlayNode?: React.ReactNode;
  /** Shows dashed safe-zone reminder on left 42% for sections with a desktop left text panel */
  showSafeLeftOverlay?: boolean;
  safeLeftLabel?: string;
  /** External onError callback */
  onImageError?: () => void;
}

export const ImageProportionGuide: React.FC<ImageProportionGuideProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[16/10]',
  targetRatio,
  ratioLabel,
  objectFit = 'cover',
  focalPosition = 'center',
  onFocalChange,
  allowDeviceSwitch = false,
  device,
  onDeviceChange,
  compact = false,
  imageClassName = '',
  overlayNode,
  showSafeLeftOverlay = false,
  safeLeftLabel = 'Panel Teks Kiri',
  onImageError,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [internalDevice, setInternalDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [viewMode, setViewMode] = useState<'guide' | 'cropped'>('guide');
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const activeDevice = device ?? internalDevice;
  const setActiveDevice = (next: 'desktop' | 'mobile') => {
    setInternalDevice(next);
    onDeviceChange?.(next);
  };

  useEffect(() => {
    setFailed(false);
    setNaturalSize(null);
  }, [src]);

  const parsedAspect = useMemo(() => {
    if (activeDevice === 'mobile') {
      return { ratio: 9 / 14, label: '9:14 Mobile' };
    }
    if (targetRatio && targetRatio > 0) {
      return { ratio: targetRatio, label: ratioLabel || `${targetRatio.toFixed(2)}:1` };
    }
    const fromClass = parseAspectClass(aspectClass, 'desktop');
    return {
      ratio: fromClass.ratio,
      label: ratioLabel || fromClass.label,
    };
  }, [activeDevice, targetRatio, ratioLabel, aspectClass]);

  const parsedFocal = parseFocalPosition(focalPosition);
  const interactive = Boolean(onFocalChange) && objectFit === 'cover';

  // Compute exact visible crop window (in 0..100 SVG coordinate space of the original image)
  const cropBox = useMemo(() => {
    if (objectFit === 'contain' || !naturalSize || naturalSize.w <= 0 || naturalSize.h <= 0) {
      return {
        x: 0,
        y: 0,
        w: 100,
        h: 100,
        trimDirection: 'none' as 'none' | 'horizontal' | 'vertical',
        visiblePercent: 100,
      };
    }

    const imgRatio = naturalSize.w / naturalSize.h;
    const boxRatio = parsedAspect.ratio;

    if (imgRatio > boxRatio * 1.02) {
      // Image is wider than target frame -> cropped left & right
      const w = Math.max(8, Math.min(100, (boxRatio / imgRatio) * 100));
      const x = ((100 - w) * parsedFocal.x) / 100;
      return {
        x,
        y: 0,
        w,
        h: 100,
        trimDirection: 'horizontal' as const,
        visiblePercent: Math.round(w),
      };
    }

    if (imgRatio < boxRatio * 0.98) {
      // Image is taller than target frame -> cropped top & bottom
      const h = Math.max(8, Math.min(100, (imgRatio / boxRatio) * 100));
      const y = ((100 - h) * parsedFocal.y) / 100;
      return {
        x: 0,
        y,
        w: 100,
        h,
        trimDirection: 'vertical' as const,
        visiblePercent: Math.round(h),
      };
    }

    return {
      x: 0,
      y: 0,
      w: 100,
      h: 100,
      trimDirection: 'none' as const,
      visiblePercent: 100,
    };
  }, [objectFit, naturalSize, parsedAspect.ratio, parsedFocal.x, parsedFocal.y]);

  const updateFocalFromPointer = (clientX: number, clientY: number) => {
    if (!interactive || !stageRef.current || !onFocalChange) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const rawX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const rawY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));

    // In guide mode, map pointer directly to center the visible crop window over where user clicked
    let nextX = rawX;
    let nextY = rawY;
    if (viewMode === 'guide') {
      if (cropBox.trimDirection === 'horizontal' && cropBox.w < 99) {
        const halfW = cropBox.w / 2;
        nextX = ((Math.max(halfW, Math.min(100 - halfW, rawX)) - halfW) / (100 - cropBox.w)) * 100;
      }
      if (cropBox.trimDirection === 'vertical' && cropBox.h < 99) {
        const halfH = cropBox.h / 2;
        nextY = ((Math.max(halfH, Math.min(100 - halfH, rawY)) - halfH) / (100 - cropBox.h)) * 100;
      }
    }

    onFocalChange(encodeCustomFocalPosition(nextX, nextY));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    updateFocalFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !isDragging) return;
    updateFocalFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleImgLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    }
  };

  const handleImgError = () => {
    setFailed(true);
    onImageError?.();
  };

  const cornerLenX = Math.min(10, cropBox.w * 0.22);
  const cornerLenY = Math.min(10, cropBox.h * 0.22);

  const trimStatusText =
    objectFit === 'contain'
      ? 'Utuh (Tanpa Potong)'
      : cropBox.trimDirection === 'horizontal'
        ? `Tampil ${cropBox.visiblePercent}% Lebar`
        : cropBox.trimDirection === 'vertical'
          ? `Tampil ${cropBox.visiblePercent}% Tinggi`
          : 'Pas 100%';

  if (!src || failed) {
    return (
      <div
        className={`w-full ${aspectClass} min-h-[108px] rounded-lg border border-slate-200 bg-slate-900 flex flex-col items-center justify-center text-slate-400 p-3 text-center gap-1`}
      >
        <ImageIcon className="w-6 h-6 opacity-50" />
        <span className="text-[11px] font-medium">
          {failed ? 'Gambar gagal dimuat' : 'Belum ada gambar'}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 w-full">
      {/* Compact Top Control Strip: View Mode (Petunjuk Area vs Hasil Tampil) + Optional Device Switch */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 text-[10px]">
          <button
            type="button"
            onClick={() => setViewMode('guide')}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold transition-colors cursor-pointer ${
              viewMode === 'guide'
                ? 'bg-[#221F1F] text-[#F8B416]'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Tampilkan seluruh foto dengan bingkai kuning area yang akan tampil sesuai porsinya"
          >
            <Crop className="w-3 h-3" />
            <span>Petunjuk Area</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('cropped')}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold transition-colors cursor-pointer ${
              viewMode === 'cropped'
                ? 'bg-[#177E8E] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Tampilkan hasil akhir setelah dipotong sesuai rasio tampilan website"
          >
            <Eye className="w-3 h-3" />
            <span>Hasil Tampil</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          {allowDeviceSwitch && objectFit === 'cover' && (
            <div className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 text-[10px]">
              <button
                type="button"
                onClick={() => setActiveDevice('desktop')}
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                  activeDevice === 'desktop'
                    ? 'bg-[#177E8E] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
                aria-label="Preview porsi Desktop"
                title="Porsi Desktop"
              >
                <Monitor className="w-3 h-3" />
                {!compact && <span>Desktop</span>}
              </button>
              <button
                type="button"
                onClick={() => setActiveDevice('mobile')}
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                  activeDevice === 'mobile'
                    ? 'bg-[#177E8E] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
                aria-label="Preview porsi Mobile"
                title="Porsi Mobile"
              >
                <Smartphone className="w-3 h-3" />
                {!compact && <span>Mobile</span>}
              </button>
            </div>
          )}

          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-900 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F8B416]" />
            {parsedAspect.label}
          </span>
        </div>
      </div>

      {/* Main Visual Preview Stage */}
      {viewMode === 'guide' ? (
        <div
          className={`w-full rounded-lg border border-slate-300 ${
            objectFit === 'contain' ? 'bg-white p-2.5' : 'bg-slate-950 p-1.5'
          } flex items-center justify-center overflow-hidden`}
        >
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative inline-block max-w-full overflow-hidden rounded select-none touch-none ${
              interactive ? 'cursor-crosshair' : ''
            }`}
            title={
              interactive
                ? 'Kotak kuning adalah porsi foto yang akan tampil di website. Klik atau geser untuk memilih bagian foto yang ditampilkan.'
                : 'Bingkai menunjukkan area foto yang akan tampil di website.'
            }
          >
            <img
              src={src}
              alt={alt}
              onLoad={handleImgLoad}
              onError={handleImgError}
              referrerPolicy="no-referrer"
              draggable={false}
              className={`block max-w-full ${
                compact ? 'max-h-[190px]' : 'max-h-[300px]'
              } w-auto h-auto pointer-events-none ${imageClassName}`}
            />

            {overlayNode}

            {/* Exact Proportion Crop-Window Overlay (Zero Inline Styles via SVG 0..100 Coordinate Space) */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Darkened regions that will be cropped out by object-fit: cover */}
              {objectFit === 'cover' && cropBox.y > 0.2 && (
                <rect x="0" y="0" width="100" height={cropBox.y} fill="rgba(15, 23, 42, 0.64)" />
              )}
              {objectFit === 'cover' && cropBox.y + cropBox.h < 99.8 && (
                <rect
                  x="0"
                  y={cropBox.y + cropBox.h}
                  width="100"
                  height={100 - (cropBox.y + cropBox.h)}
                  fill="rgba(15, 23, 42, 0.64)"
                />
              )}
              {objectFit === 'cover' && cropBox.x > 0.2 && (
                <rect
                  x="0"
                  y={cropBox.y}
                  width={cropBox.x}
                  height={cropBox.h}
                  fill="rgba(15, 23, 42, 0.64)"
                />
              )}
              {objectFit === 'cover' && cropBox.x + cropBox.w < 99.8 && (
                <rect
                  x={cropBox.x + cropBox.w}
                  y={cropBox.y}
                  width={100 - (cropBox.x + cropBox.w)}
                  height={cropBox.h}
                  fill="rgba(15, 23, 42, 0.64)"
                />
              )}

              {/* Optional left text-panel safe zone overlay inside the visible crop window */}
              {showSafeLeftOverlay && activeDevice === 'desktop' && (
                <rect
                  x={cropBox.x + cropBox.w * 0.03}
                  y={cropBox.y + cropBox.h * 0.06}
                  width={cropBox.w * 0.4}
                  height={cropBox.h * 0.88}
                  fill="rgba(27, 49, 59, 0.45)"
                  stroke="rgba(255, 255, 255, 0.72)"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                  vectorEffect="non-scaling-stroke"
                />
              )}

              {/* Subtle rule-of-thirds grid inside the visible portion */}
              {objectFit === 'cover' && (
                <>
                  <line
                    x1={cropBox.x + cropBox.w / 3}
                    y1={cropBox.y}
                    x2={cropBox.x + cropBox.w / 3}
                    y2={cropBox.y + cropBox.h}
                    stroke="rgba(255, 255, 255, 0.35)"
                    strokeWidth="0.9"
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={cropBox.x + (cropBox.w * 2) / 3}
                    y1={cropBox.y}
                    x2={cropBox.x + (cropBox.w * 2) / 3}
                    y2={cropBox.y + cropBox.h}
                    stroke="rgba(255, 255, 255, 0.35)"
                    strokeWidth="0.9"
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={cropBox.x}
                    y1={cropBox.y + cropBox.h / 3}
                    x2={cropBox.x + cropBox.w}
                    y2={cropBox.y + cropBox.h / 3}
                    stroke="rgba(255, 255, 255, 0.35)"
                    strokeWidth="0.9"
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={cropBox.x}
                    y1={cropBox.y + (cropBox.h * 2) / 3}
                    x2={cropBox.x + cropBox.w}
                    y2={cropBox.y + (cropBox.h * 2) / 3}
                    stroke="rgba(255, 255, 255, 0.35)"
                    strokeWidth="0.9"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}

              {/* Visible Proportion Frame Border */}
              <rect
                x={cropBox.x}
                y={cropBox.y}
                width={cropBox.w}
                height={cropBox.h}
                fill="none"
                stroke={objectFit === 'contain' ? '#177E8E' : '#F8B416'}
                strokeWidth={objectFit === 'contain' ? '1.8' : '2.2'}
                strokeDasharray={objectFit === 'contain' ? '4 3' : undefined}
                vectorEffect="non-scaling-stroke"
              />

              {/* Crisp Camera-Viewfinder Corner Brackets */}
              {objectFit === 'cover' && (
                <g stroke="#FFFFFF" strokeWidth="3" fill="none" vectorEffect="non-scaling-stroke">
                  {/* Top-Left */}
                  <polyline
                    points={`${cropBox.x},${cropBox.y + cornerLenY} ${cropBox.x},${cropBox.y} ${cropBox.x + cornerLenX},${cropBox.y}`}
                  />
                  {/* Top-Right */}
                  <polyline
                    points={`${cropBox.x + cropBox.w - cornerLenX},${cropBox.y} ${cropBox.x + cropBox.w},${cropBox.y} ${cropBox.x + cropBox.w},${cropBox.y + cornerLenY}`}
                  />
                  {/* Bottom-Left */}
                  <polyline
                    points={`${cropBox.x},${cropBox.y + cropBox.h - cornerLenY} ${cropBox.x},${cropBox.y + cropBox.h} ${cropBox.x + cornerLenX},${cropBox.y + cropBox.h}`}
                  />
                  {/* Bottom-Right */}
                  <polyline
                    points={`${cropBox.x + cropBox.w - cornerLenX},${cropBox.y + cropBox.h} ${cropBox.x + cropBox.w},${cropBox.y + cropBox.h} ${cropBox.x + cropBox.w},${cropBox.y + cropBox.h - cornerLenY}`}
                  />
                </g>
              )}
            </svg>

            {/* Focal Anchor Target Pin */}
            {interactive && (
              <div
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 ${
                  compact ? 'w-4 h-4' : 'w-6 h-6'
                } rounded-full border-2 border-white bg-[#F8B416]/95 shadow-md flex items-center justify-center ${getHeroFocalPinClasses(
                  focalPosition
                )}`}
                aria-hidden="true"
              >
                <span
                  className={`${compact ? 'w-1 h-1' : 'w-1.5 h-1.5'} rounded-full bg-[#221F1F]`}
                />
              </div>
            )}

            {/* Floating Proportion Badge */}
            <div className="pointer-events-none absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#221F1F]/85 text-[#FDE047] text-[9px] font-extrabold tracking-wide uppercase shadow-xs">
              Area Tampil
            </div>

            {showSafeLeftOverlay && activeDevice === 'desktop' && !compact && (
              <div className="pointer-events-none absolute bottom-2 left-3 px-2 py-0.5 rounded bg-[#1B313B]/85 text-white text-[10px] font-bold">
                {safeLeftLabel}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Mode: Hasil Tampil (Actual Cropped Output as Displayed on Website) */
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative overflow-hidden rounded-lg border border-slate-300 select-none touch-none ${
            objectFit === 'contain' ? 'bg-white p-3 flex items-center justify-center' : 'bg-slate-900'
          } ${
            activeDevice === 'mobile' ? 'w-[140px] mx-auto aspect-[9/14]' : `w-full ${aspectClass}`
          } ${interactive ? 'cursor-crosshair' : ''}`}
          title={interactive ? 'Klik atau geser untuk mengatur posisi subjek dalam frame' : undefined}
        >
          <img
            src={src}
            alt={alt}
            onLoad={handleImgLoad}
            onError={handleImgError}
            referrerPolicy="no-referrer"
            draggable={false}
            className={
              objectFit === 'contain'
                ? `max-w-full max-h-full object-contain pointer-events-none ${imageClassName}`
                : `w-full h-full ${getHeroFocalImageClasses(focalPosition)} pointer-events-none ${imageClassName}`
            }
          />
          {overlayNode}
          {showSafeLeftOverlay && activeDevice === 'desktop' && (
            <div
              className="absolute inset-y-3 left-3 w-[42%] rounded-lg border border-dashed border-white/60 bg-[#1B313B]/45 pointer-events-none flex items-end p-2"
              aria-hidden="true"
            >
              <span className="text-[10px] font-bold text-white/95">{safeLeftLabel}</span>
            </div>
          )}
          <div className="pointer-events-none absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#177E8E]/90 text-white text-[9px] font-extrabold tracking-wide uppercase shadow-xs">
            Hasil Website • {parsedAspect.label}
          </div>
        </div>
      )}

      {/* Clear Micro Legend: Proportion Status + Resolution + Action Tip */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] text-slate-600 leading-tight px-0.5">
        <span className="font-semibold text-slate-700">
          {trimStatusText}
          {naturalSize ? ` · ${naturalSize.w}×${naturalSize.h}px` : ''}
        </span>
        {interactive && (
          <span className="text-slate-500">
            {viewMode === 'guide'
              ? 'Kotak kuning = area tampil · Klik/geser'
              : `Fokus: ${parsedFocal.x}%, ${parsedFocal.y}%`}
          </span>
        )}
      </div>
    </div>
  );
};
