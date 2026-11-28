import React, { useState } from 'react';
import { AlertTriangle, Download, ShieldCheck, Trash2 } from 'lucide-react';
import { formatFileSize } from '../data/indianStates';
import type { CitizenProfile, StoredDocument, SubmittedApplication } from '../types';

interface SettingsViewProps {
  profile: CitizenProfile;
  savedSchemeIds: string[];
  documents: StoredDocument[];
  applications: SubmittedApplication[];
  onClearAllData: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  savedSchemeIds,
  documents,
  applications,
  onClearAllData,
}) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState(false);

  const totalDocBytes = documents.reduce((acc, d) => acc + d.size, 0);

  const handleExportLocalSummary = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: 'YojnaSetu (Local Browser Export)',
      profile,
      savedSchemeIds,
      demoApplications: applications,
      documentInventory: documents.map((d) => ({
        name: d.name,
        category: d.category,
        mimeType: d.mimeType,
        sizeBytes: d.size,
        uploadedAt: d.uploadedAt,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yojnasetu_local_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportNotice(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Settings & Privacy</h1>
        <p className="mt-1 text-sm text-stone-600">
          Inspect your browser-stored data, export a personal JSON summary, or erase all local
          records.
        </p>
      </div>

      {/* Privacy Architecture Statement */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#0F5132]">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="text-base font-bold text-stone-900">Privacy & Storage Architecture</h2>
        </div>

        <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
          <li>
            <strong>100% Browser-Local Persistence:</strong> Your citizen profile, bookmarked
            schemes, activity log, and simulated applications are saved in browser{' '}
            <code className="font-mono text-xs bg-stone-100 px-1.5 py-0.5 rounded">LocalStorage</code>
            . Uploaded PDFs and images are stored locally in{' '}
            <code className="font-mono text-xs bg-stone-100 px-1.5 py-0.5 rounded">IndexedDB</code>.
          </li>
          <li>
            <strong>No Aadhaar or Government Credential Collection:</strong> YojnaSetu never asks
            for raw Aadhaar numbers, PAN numbers, bank account numbers, or passwords.
          </li>
          <li>
            <strong>Zero External Transmission or Cloud AI:</strong> Uploaded documents and profile
            attributes are never sent to external servers, analytics endpoints, or cloud AI models.
          </li>
          <li>
            <strong>Honest Security Disclosure:</strong> Data inside browser LocalStorage and
            IndexedDB is stored unencrypted on your device. If you are using a shared or public
            computer (such as an internet café or community kiosk), click{' '}
            <strong>Delete All Local Data</strong> below before leaving.
          </li>
        </ul>
      </section>

      {/* Local Storage Summary */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <h2 className="text-base font-bold text-stone-900">Locally Stored Records</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200">
            <p className="text-stone-500">Citizen Profile</p>
            <p className="mt-1 text-base font-bold text-stone-900">Saved</p>
          </div>
          <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200">
            <p className="text-stone-500">Saved Schemes</p>
            <p className="mt-1 text-base font-bold text-stone-900 font-mono tabular-nums">
              {savedSchemeIds.length}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200">
            <p className="text-stone-500">Vault Documents</p>
            <p className="mt-1 text-base font-bold text-stone-900 font-mono tabular-nums">
              {documents.length} ({formatFileSize(totalDocBytes)})
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200">
            <p className="text-stone-500">Demo Applications</p>
            <p className="mt-1 text-base font-bold text-stone-900 font-mono tabular-nums">
              {applications.length}
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportLocalSummary}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Profile & Demo Applications (JSON)</span>
          </button>
          {exportNotice && (
            <span className="text-xs font-medium text-[#0F5132]">
              Backup JSON downloaded to your device.
            </span>
          )}
        </div>
      </section>

      {/* Danger Zone: Clear All Local Data */}
      <section className="bg-white border border-red-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-stone-900">Delete All Locally Stored Data</h2>
            <p className="mt-1 text-sm text-stone-600">
              Permanently removes your citizen profile, bookmarked schemes, all uploaded files in
              the Document Vault, activity log, and saved simulated applications from this browser.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete All Local Data</span>
        </button>
      </section>

      {/* In-App Confirmation Modal (No window.confirm) */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm local data deletion"
          className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-stone-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-stone-900">Confirm Full Local Data Wipe</h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              This will immediately delete your citizen profile, {documents.length} uploaded
              document(s), {savedSchemeIds.length} bookmarked scheme(s), and {applications.length}{' '}
              saved demo application(s) from this browser and return to the landing page. This action
              cannot be undone.
            </p>
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmOpen(false);
                  await onClearAllData();
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
              >
                Yes, Delete Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
