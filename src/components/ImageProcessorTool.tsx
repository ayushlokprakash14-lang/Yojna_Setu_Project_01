import React, { useEffect, useRef, useState } from 'react';
import { Download, FolderPlus, Info, RotateCcw, Upload } from 'lucide-react';
import { formatFileSize } from '../data/indianStates';
import type { DocumentCategory, StoredDocument } from '../types';

interface ImageProcessorToolProps {
  onSaveToVault: (doc: StoredDocument) => Promise<void>;
  onLogToolUse: (detail: string) => void;
}

type PresetId = 'passport' | 'signature' | 'custom';
type FitMode = 'cover' | 'contain' | 'stretch';
type OutputMime = 'image/jpeg' | 'image/png';

const PRESETS: Record<
  Exclude<PresetId, 'custom'>,
  { label: string; width: number; height: number; vaultCategory: DocumentCategory; note: string }
> = {
  passport: {
    label: 'Passport Photograph (200 × 230 px)',
    width: 200,
    height: 230,
    vaultCategory: 'Photograph',
    note: 'Common example dimension for Indian portal uploads',
  },
  signature: {
    label: 'Signature (140 × 60 px)',
    width: 140,
    height: 60,
    vaultCategory: 'Signature',
    note: 'Common example dimension for scanned signatures',
  },
};

export const ImageProcessorTool: React.FC<ImageProcessorToolProps> = ({
  onSaveToVault,
  onLogToolUse,
}) => {
  const [sourceFileName, setSourceFileName] = useState('');
  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [sourceSize, setSourceSize] = useState(0);
  const [origWidth, setOrigWidth] = useState(0);
  const [origHeight, setOrigHeight] = useState(0);

  const [preset, setPreset] = useState<PresetId>('passport');
  const [targetWidth, setTargetWidth] = useState(200);
  const [targetHeight, setTargetHeight] = useState(230);
  const [fitMode, setFitMode] = useState<FitMode>('cover');
  const [outputMime, setOutputMime] = useState<OutputMime>('image/jpeg');
  const [quality, setQuality] = useState(82); // 10 to 100

  const [processedDataUrl, setProcessedDataUrl] = useState<string | null>(null);
  const [processedSize, setProcessedSize] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const applyPreset = (nextPreset: PresetId) => {
    setPreset(nextPreset);
    if (nextPreset === 'passport') {
      setTargetWidth(PRESETS.passport.width);
      setTargetHeight(PRESETS.passport.height);
      setFitMode('cover');
    } else if (nextPreset === 'signature') {
      setTargetWidth(PRESETS.signature.width);
      setTargetHeight(PRESETS.signature.height);
      setFitMode('contain');
    }
  };

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a JPG, PNG, or WebP image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        imageRef.current = img;
        setSourceFileName(file.name);
        setSourceDataUrl(dataUrl);
        setSourceSize(file.size);
        setOrigWidth(img.naturalWidth);
        setOrigHeight(img.naturalHeight);
      };
      img.onerror = () => {
        setErrorMessage('Could not decode this image file. Try a standard JPG or PNG.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Re-render processed image whenever settings or source change
  useEffect(() => {
    const img = imageRef.current;
    if (!img || !sourceDataUrl) {
      setProcessedDataUrl(null);
      setProcessedSize(0);
      return;
    }

    const w = Math.max(20, Math.min(2400, Math.round(targetWidth) || 200));
    const h = Math.max(20, Math.min(2400, Math.round(targetHeight) || 230));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // White background so transparent PNGs or 'contain' margins stay clean
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const srcRatio = img.naturalWidth / img.naturalHeight;
    const dstRatio = w / h;

    if (fitMode === 'stretch') {
      ctx.drawImage(img, 0, 0, w, h);
    } else if (fitMode === 'contain') {
      let drawW = w;
      let drawH = h;
      if (srcRatio > dstRatio) {
        drawH = w / srcRatio;
      } else {
        drawW = h * srcRatio;
      }
      const dx = (w - drawW) / 2;
      const dy = (h - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      // cover (center crop)
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (srcRatio > dstRatio) {
        sw = img.naturalHeight * dstRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / dstRatio;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    }

    const q = Math.max(0.1, Math.min(1, quality / 100));
    const outUrl =
      outputMime === 'image/jpeg'
        ? canvas.toDataURL('image/jpeg', q)
        : canvas.toDataURL('image/png');

    setProcessedDataUrl(outUrl);

    // Accurate decoded byte length from base64 dataUrl
    const base64Part = outUrl.split(',')[1] ?? '';
    const padding = base64Part.endsWith('==') ? 2 : base64Part.endsWith('=') ? 1 : 0;
    const exactBytes = Math.max(0, Math.floor((base64Part.length * 3) / 4) - padding);
    setProcessedSize(exactBytes);
  }, [sourceDataUrl, targetWidth, targetHeight, fitMode, outputMime, quality]);

  const handleDownload = () => {
    if (!processedDataUrl) return;
    const ext = outputMime === 'image/jpeg' ? 'jpg' : 'png';
    const baseName = (sourceFileName || 'document').replace(/\.[^.]+$/, '');
    const fileName = `${baseName}_${targetWidth}x${targetHeight}.${ext}`;
    const link = document.createElement('a');
    link.href = processedDataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onLogToolUse(`Downloaded ${fileName} (${formatFileSize(processedSize)})`);
    setStatusMessage(`Downloaded ${fileName} to your device.`);
  };

  const handleSaveProcessedToVault = async () => {
    if (!processedDataUrl) return;
    const ext = outputMime === 'image/jpeg' ? 'jpg' : 'png';
    const baseName = (sourceFileName || 'processed_image').replace(/\.[^.]+$/, '');
    const category: DocumentCategory =
      preset === 'passport' ? 'Photograph' : preset === 'signature' ? 'Signature' : 'Other';

    const doc: StoredDocument = {
      id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: `${baseName}_${targetWidth}x${targetHeight}.${ext}`,
      category,
      mimeType: outputMime,
      size: processedSize,
      dataUrl: processedDataUrl,
      uploadedAt: new Date().toISOString(),
    };
    await onSaveToVault(doc);
    setStatusMessage(`Saved "${doc.name}" to your local Document Vault under ${category}.`);
  };

  const handleReset = () => {
    imageRef.current = null;
    setSourceDataUrl(null);
    setSourceFileName('');
    setSourceSize(0);
    setOrigWidth(0);
    setOrigHeight(0);
    setProcessedDataUrl(null);
    setProcessedSize(0);
    setStatusMessage(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const savingsPct =
    sourceSize > 0 && processedSize > 0
      ? Math.round(((sourceSize - processedSize) / sourceSize) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Preset Disclaimer */}
      <div className="p-4 rounded-xl bg-[#FDF2EA] border border-[#C85A17]/25 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
          <strong>Example Presets Notice:</strong> Passport Photograph (200 × 230 px) and Signature
          (140 × 60 px) are example presets for common Indian portals. Actual government application
          portals may require different dimensions or KB limits—always check the target scheme's
          official instructions. All processing happens locally inside your browser Canvas API.
        </p>
      </div>

      {/* Upload Dropzone */}
      <div className="bg-white border border-stone-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-stone-900">1. Upload Image to Resize & Compress</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Supports JPG, PNG, and WebP. Never uploaded to any external server.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
              className="hidden"
              id="canvas-image-input"
            />
            <label
              htmlFor="canvas-image-input"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              <span>{sourceDataUrl ? 'Choose Another Image' : 'Select Image'}</span>
            </label>
            {sourceDataUrl && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {errorMessage && <p className="mt-3 text-xs text-red-600 font-medium">{errorMessage}</p>}
      </div>

      {/* Controls + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Settings Panel */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-bold text-stone-900">2. Dimensions & Compression</h2>

          {/* Presets */}
          <div>
            <span className="block text-xs font-semibold text-stone-700 mb-2">Example Presets</span>
            <div className="space-y-2">
              {(
                [
                  { id: 'passport', title: 'Passport Photograph', dims: '200 × 230 px' },
                  { id: 'signature', title: 'Signature', dims: '140 × 60 px' },
                  { id: 'custom', title: 'Custom Dimensions', dims: 'Free width & height' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyPreset(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                    preset === item.id
                      ? 'bg-[#ECF4EF] border-[#0F5132] text-[#0F5132] font-semibold'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <span>{item.title}</span>
                  <span className="font-mono tabular-nums">{item.dims}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Width & Height */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="img-width" className="block text-xs font-semibold text-stone-700 mb-1">
                Width (px)
              </label>
              <input
                id="img-width"
                type="number"
                min={20}
                max={2400}
                value={targetWidth}
                onChange={(e) => {
                  setPreset('custom');
                  setTargetWidth(Number(e.target.value));
                }}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="img-height" className="block text-xs font-semibold text-stone-700 mb-1">
                Height (px)
              </label>
              <input
                id="img-height"
                type="number"
                min={20}
                max={2400}
                value={targetHeight}
                onChange={(e) => {
                  setPreset('custom');
                  setTargetHeight(Number(e.target.value));
                }}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          {/* Fit Mode & Format */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="img-fit" className="block text-xs font-semibold text-stone-700 mb-1">
                Resize Fit
              </label>
              <select
                id="img-fit"
                value={fitMode}
                onChange={(e) => setFitMode(e.target.value as FitMode)}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
              >
                <option value="cover">Cover (Center Crop)</option>
                <option value="contain">Contain (White Padding)</option>
                <option value="stretch">Exact Stretch</option>
              </select>
            </div>

            <div>
              <label htmlFor="img-format" className="block text-xs font-semibold text-stone-700 mb-1">
                Output Format
              </label>
              <select
                id="img-format"
                value={outputMime}
                onChange={(e) => setOutputMime(e.target.value as OutputMime)}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
              >
                <option value="image/jpeg">JPEG (Best Compression)</option>
                <option value="image/png">PNG (Lossless)</option>
              </select>
            </div>
          </div>

          {/* Quality Slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="img-quality" className="font-semibold text-stone-700">
                Compression Quality {outputMime === 'image/png' ? '(JPEG only)' : ''}
              </label>
              <span className="font-mono font-semibold text-[#0F5132] tabular-nums">
                {quality}%
              </span>
            </div>
            <input
              id="img-quality"
              type="range"
              min={10}
              max={100}
              disabled={outputMime === 'image/png'}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-[#0F5132] disabled:opacity-40"
            />
            <div className="flex justify-between text-[11px] text-stone-400">
              <span>Smaller file (10%)</span>
              <span>Higher detail (100%)</span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-stone-200 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={!processedDataUrl}
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:bg-stone-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Processed Image</span>
            </button>

            <button
              type="button"
              disabled={!processedDataUrl}
              onClick={handleSaveProcessedToVault}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F5132] bg-[#ECF4EF] hover:bg-[#d8ebdf] disabled:bg-stone-100 disabled:text-stone-400 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Save Processed Copy to Document Vault</span>
            </button>

            {statusMessage && (
              <p className="text-xs font-medium text-[#0F5132] text-center">{statusMessage}</p>
            )}
          </div>
        </div>

        {/* Before / After Preview & Metrics */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-6">
          <h2 className="text-base font-bold text-stone-900">3. Before & After Comparison</h2>

          {/* Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F7F8F6] border border-stone-200">
              <p className="text-stone-500">Original Dimensions</p>
              <p className="mt-1 font-mono font-bold text-stone-900 tabular-nums">
                {origWidth > 0 ? `${origWidth} × ${origHeight} px` : '—'}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F8F6] border border-stone-200">
              <p className="text-stone-500">Processed Dimensions</p>
              <p className="mt-1 font-mono font-bold text-[#0F5132] tabular-nums">
                {processedDataUrl ? `${targetWidth} × ${targetHeight} px` : '—'}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F8F6] border border-stone-200">
              <p className="text-stone-500">Original Size</p>
              <p className="mt-1 font-mono font-bold text-stone-900 tabular-nums">
                {sourceSize > 0 ? formatFileSize(sourceSize) : '—'}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F8F6] border border-stone-200">
              <p className="text-stone-500">Compressed Size</p>
              <p className="mt-1 font-mono font-bold text-[#C85A17] tabular-nums">
                {processedSize > 0 ? formatFileSize(processedSize) : '—'}
                {savingsPct > 0 ? ` (-${savingsPct}%)` : ''}
              </p>
            </div>
          </div>

          {/* Preview Canvases */}
          {!sourceDataUrl ? (
            <div className="border-2 border-dashed border-stone-200 rounded-xl p-12 text-center bg-[#F7F8F6]">
              <p className="text-sm font-semibold text-stone-700">No image selected yet</p>
              <p className="mt-1 text-xs text-stone-500">
                Upload a photograph or scanned signature above to preview live Canvas resizing and
                compression.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="border border-stone-200 rounded-xl p-4 bg-[#F7F8F6] flex flex-col">
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-semibold text-stone-700">Original</span>
                  <span className="font-mono text-stone-500 tabular-nums">
                    {origWidth}×{origHeight} · {formatFileSize(sourceSize)}
                  </span>
                </div>
                <div className="flex-1 min-h-[220px] flex items-center justify-center bg-white border border-stone-200 rounded-lg p-3 overflow-hidden">
                  <img
                    src={sourceDataUrl}
                    alt="Original uploaded image preview"
                    className="max-h-56 max-w-full object-contain"
                  />
                </div>
              </div>

              <div className="border border-[#0F5132]/30 rounded-xl p-4 bg-[#ECF4EF]/40 flex flex-col">
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-semibold text-[#0F5132]">Processed Output</span>
                  <span className="font-mono text-[#0F5132] tabular-nums">
                    {targetWidth}×{targetHeight} · {formatFileSize(processedSize)}
                  </span>
                </div>
                <div className="flex-1 min-h-[220px] flex items-center justify-center bg-white border border-stone-200 rounded-lg p-3 overflow-hidden">
                  {processedDataUrl && (
                    <img
                      src={processedDataUrl}
                      alt="Processed resized and compressed image preview"
                      className="max-h-56 max-w-full object-contain border border-stone-200"
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
