import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  FolderLock,
  Image as ImageIcon,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORIES,
  formatFileSize,
  formatRelativeDate,
} from '../data/indianStates';
import type { DocumentCategory, StoredDocument } from '../types';
import { ImageProcessorTool } from './ImageProcessorTool';

interface DocumentVaultViewProps {
  documents: StoredDocument[];
  initialTab?: 'vault' | 'processor';
  onUploadDocument: (doc: StoredDocument) => Promise<void>;
  onDeleteDocument: (docId: string) => Promise<void>;
  onLogToolUse: (detail: string) => void;
}

const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per file local guard

export const DocumentVaultView: React.FC<DocumentVaultViewProps> = ({
  documents,
  initialTab = 'vault',
  onUploadDocument,
  onDeleteDocument,
  onLogToolUse,
}) => {
  const [activeTab, setActiveTab] = useState<'vault' | 'processor'>(initialTab);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>('Income Certificate');
  const [customLabel, setCustomLabel] = useState('');
  const [filterCategory, setFilterCategory] = useState<'All' | DocumentCategory>('All');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<StoredDocument | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredDocuments = useMemo(() => {
    if (filterCategory === 'All') return documents;
    return documents.filter((d) => d.category === filterCategory);
  }, [documents, filterCategory]);

  const totalVaultBytes = useMemo(
    () => documents.reduce((acc, doc) => acc + doc.size, 0),
    [documents]
  );

  const processUploadFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploadSuccess(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Only PDF, JPG, and PNG documents are supported.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('File exceeds the 10 MB local browser limit. Compress or resize it first.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const displayName = customLabel.trim() ? `${customLabel.trim()} (${file.name})` : file.name;
      const newDoc: StoredDocument = {
        id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: displayName,
        category: selectedCategory,
        mimeType: file.type,
        size: file.size,
        dataUrl,
        uploadedAt: new Date().toISOString(),
      };
      await onUploadDocument(newDoc);
      setCustomLabel('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setUploadSuccess(`Stored "${displayName}" locally under ${selectedCategory}.`);
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadDoc = (doc: StoredDocument) => {
    const link = document.createElement('a');
    link.href = doc.dataUrl;
    link.download = doc.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
            Document Vault & Image Processor
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Organize supporting scheme documents locally and resize photos or signatures offline.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-200/80 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('vault')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'vault'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <FolderLock className="w-3.5 h-3.5" />
            <span>Document Vault ({documents.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('processor')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'processor'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Image Resizer & Compressor</span>
          </button>
        </div>
      </div>

      {activeTab === 'processor' ? (
        <ImageProcessorTool onSaveToVault={onUploadDocument} onLogToolUse={onLogToolUse} />
      ) : (
        <div className="space-y-6">
          {/* Local Storage Privacy Notice */}
          <div className="p-4 rounded-xl bg-[#ECF4EF] border border-[#0F5132]/20 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0F5132] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-stone-800 leading-relaxed">
              <strong>Local Browser Storage Only:</strong> Uploaded documents are saved strictly
              inside your browser's local IndexedDB on this device. Files are never transmitted to
              external servers or cloud AI services. Note that browser storage is not encrypted—use
              masked copies where possible and clear data in Settings if using a shared computer.
            </div>
          </div>

          {/* Upload Section */}
          <div className="bg-white border border-stone-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-stone-900 mb-4">Add Document to Local Vault</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label
                  htmlFor="vault-category"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Document Category
                </label>
                <select
                  id="vault-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as DocumentCategory)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg"
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="vault-label"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Optional Label (e.g., 2025-26 Tahsildar Certificate)
                </label>
                <input
                  id="vault-label"
                  type="text"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="Leave blank to use file name"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg"
                />
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                processUploadFile(e.dataTransfer.files?.[0]);
              }}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
                isDragging
                  ? 'border-[#0F5132] bg-[#ECF4EF]/50'
                  : 'border-stone-300 bg-[#F7F8F6]'
              }`}
            >
              <Upload className="w-6 h-6 text-[#0F5132] mx-auto" />
              <p className="mt-2 text-sm font-semibold text-stone-800">
                Drag and drop a PDF, JPG, or PNG file here
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Category selected: <strong>{selectedCategory}</strong> · Max 10 MB per file
              </p>
              <input
                ref={fileInputRef}
                id="vault-file-input"
                type="file"
                accept=".pdf,image/jpeg,image/png"
                onChange={(e) => processUploadFile(e.target.files?.[0])}
                className="hidden"
              />
              <label
                htmlFor="vault-file-input"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
              >
                <span>Choose File from Device</span>
              </label>
            </div>

            {uploadError && <p className="mt-3 text-xs text-red-600 font-medium">{uploadError}</p>}
            {uploadSuccess && (
              <p className="mt-3 text-xs text-[#0F5132] font-medium">{uploadSuccess}</p>
            )}
          </div>

          {/* Filter & Document Table */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-stone-900">Stored Documents</h2>
                <p className="text-xs text-stone-500 font-mono tabular-nums mt-0.5">
                  {documents.length} file(s) · Total local footprint:{' '}
                  {formatFileSize(totalVaultBytes)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', ...DOCUMENT_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      filterCategory === cat
                        ? 'bg-[#0F5132] text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredDocuments.length === 0 ? (
              <div className="py-10 text-center border-t border-stone-100">
                <p className="text-sm font-semibold text-stone-800">
                  {documents.length === 0
                    ? 'Your local Document Vault is empty.'
                    : `No documents stored under "${filterCategory}".`}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  Upload a PDF, JPG, or PNG above, or create a resized photo/signature in the Image
                  Processor tab.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100 border-t border-stone-200">
                {filteredDocuments.map((doc) => {
                  const isImage = doc.mimeType.startsWith('image/');
                  return (
                    <div
                      key={doc.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#F7F8F6] border border-stone-200 flex items-center justify-center shrink-0 overflow-hidden">
                          {isImage ? (
                            <img
                              src={doc.dataUrl}
                              alt={doc.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-5 h-5 text-[#C85A17]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-stone-900 truncate">
                            {doc.name}
                          </p>
                          <p className="text-xs text-stone-500 font-mono tabular-nums">
                            {doc.category} · {formatFileSize(doc.size)} · Added{' '}
                            {formatRelativeDate(doc.uploadedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadDoc(doc)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (previewDoc?.id === doc.id) setPreviewDoc(null);
                            onDeleteDocument(doc.id);
                          }}
                          aria-label={`Delete ${doc.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Document Preview Modal */}
          {previewDoc && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Preview ${previewDoc.name}`}
              className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-xl border border-stone-200 max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden">
                <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-stone-900 truncate">{previewDoc.name}</h3>
                    <p className="text-xs text-stone-500 font-mono tabular-nums">
                      {previewDoc.category} · {formatFileSize(previewDoc.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(null)}
                    aria-label="Close preview"
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-5 overflow-auto flex-1 bg-[#F7F8F6] flex items-center justify-center">
                  {previewDoc.mimeType.startsWith('image/') ? (
                    <img
                      src={previewDoc.dataUrl}
                      alt={previewDoc.name}
                      className="max-h-[65vh] max-w-full object-contain rounded border border-stone-200 bg-white"
                    />
                  ) : (
                    <div className="w-full h-[65vh] flex flex-col items-center justify-center gap-3">
                      <iframe
                        src={previewDoc.dataUrl}
                        title={previewDoc.name}
                        className="w-full h-full rounded border border-stone-200 bg-white"
                      />
                    </div>
                  )}
                </div>

                <div className="px-5 py-3.5 border-t border-stone-200 flex items-center justify-end gap-3 bg-white">
                  <button
                    type="button"
                    onClick={() => handleDownloadDoc(previewDoc)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(null)}
                    className="px-4 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
