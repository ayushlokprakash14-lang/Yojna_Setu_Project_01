import React from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Compass,
  FolderLock,
  Image as ImageIcon,
  UserCheck,
} from 'lucide-react';
import { calculateProfileCompletion, formatINR, formatRelativeDate } from '../data/indianStates';
import type {
  ActivityEntry,
  CitizenProfile,
  EligibilityResult,
  Scheme,
  StoredDocument,
  SubmittedApplication,
  WorkspaceSection,
} from '../types';

interface DashboardViewProps {
  profile: CitizenProfile;
  schemes: Scheme[];
  eligibilityMap: Record<string, EligibilityResult>;
  savedSchemeIds: string[];
  documents: StoredDocument[];
  applications: SubmittedApplication[];
  activities: ActivityEntry[];
  onNavigate: (section: WorkspaceSection) => void;
  onOpenImageTool: () => void;
  onSelectScheme: (schemeId: string) => void;
  onStartApplication: (schemeId: string) => void;
  onToggleBookmark: (schemeId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  schemes,
  eligibilityMap,
  savedSchemeIds,
  documents,
  applications,
  activities,
  onNavigate,
  onOpenImageTool,
  onSelectScheme,
  onStartApplication,
  onToggleBookmark,
}) => {
  const completion = calculateProfileCompletion(profile);

  const likelyEligibleSchemes = schemes.filter(
    (s) => eligibilityMap[s.id]?.verdict === 'Likely Eligible'
  );
  const potentiallyEligibleSchemes = schemes.filter(
    (s) => eligibilityMap[s.id]?.verdict === 'Potentially Eligible'
  );
  const matchingCount = likelyEligibleSchemes.length + potentiallyEligibleSchemes.length;

  const recommendedSchemes = [...likelyEligibleSchemes, ...potentiallyEligibleSchemes]
    .sort((a, b) => (eligibilityMap[b.id]?.matchScore ?? 0) - (eligibilityMap[a.id]?.matchScore ?? 0))
    .slice(0, 4);

  const savedSchemes = schemes.filter((s) => savedSchemeIds.includes(s.id));

  return (
    <div className="space-y-8">
      {/* Welcome & Profile Completion */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Citizen Dashboard · {profile.district}, {profile.state} · {profile.residenceType}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
            Welcome, {profile.fullName}
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Profile summary: {profile.educationLevel} · {profile.statuses.join(', ')} · Annual
            family income <span className="font-mono tabular-nums">{formatINR(profile.annualFamilyIncome)}</span>
          </p>
        </div>

        <div className="w-full lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-stone-200 pt-4 lg:pt-0 lg:pl-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-700">Profile Completion</span>
            <span className="font-mono font-semibold text-[#0F5132] tabular-nums">
              {completion.percentage}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F5132]"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-xs text-stone-500 truncate">
              {completion.missingFields.length === 0
                ? 'All profile fields completed'
                : `Optional: ${completion.missingFields[0]}`}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="text-xs font-semibold text-[#0F5132] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('eligibility')}
          className="bg-white border border-stone-200 hover:border-[#0F5132] rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-stone-500">Potentially Matching Schemes</p>
          <p className="mt-2 text-3xl font-bold text-[#0F5132] font-mono tabular-nums">
            {matchingCount}
          </p>
          <p className="mt-1.5 text-xs text-stone-600 tabular-nums">
            {likelyEligibleSchemes.length} likely · {potentiallyEligibleSchemes.length} potential
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="bg-white border border-stone-200 hover:border-[#0F5132] rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-stone-500">Saved Schemes</p>
          <p className="mt-2 text-3xl font-bold text-stone-900 font-mono tabular-nums">
            {savedSchemes.length}
          </p>
          <p className="mt-1.5 text-xs text-stone-600">Bookmarked for quick review</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('documents')}
          className="bg-white border border-stone-200 hover:border-[#0F5132] rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-stone-500">Documents in Vault</p>
          <p className="mt-2 text-3xl font-bold text-[#C85A17] font-mono tabular-nums">
            {documents.length}
          </p>
          <p className="mt-1.5 text-xs text-stone-600">Stored locally on this browser</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className="bg-white border border-stone-200 hover:border-[#0F5132] rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-stone-500">Demo Applications</p>
          <p className="mt-2 text-3xl font-bold text-stone-900 font-mono tabular-nums">
            {applications.length}
          </p>
          <p className="mt-1.5 text-xs text-stone-600">Simulated drafts saved locally</p>
        </button>
      </div>

      {/* Quick Access Actions */}
      <div>
        <h2 className="text-base font-bold text-stone-900 mb-3">Quick Access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Discover Schemes', icon: Compass, action: () => onNavigate('discover') },
            { label: 'Eligibility Check', icon: CheckCircle2, action: () => onNavigate('eligibility') },
            { label: 'Document Vault', icon: FolderLock, action: () => onNavigate('documents') },
            { label: 'Photo Resizer', icon: ImageIcon, action: onOpenImageTool },
            { label: 'Apply Assistant', icon: ClipboardList, action: () => onNavigate('assistant') },
            { label: 'My Profile', icon: UserCheck, action: () => onNavigate('profile') },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.label}
                type="button"
                onClick={tool.action}
                className="bg-white border border-stone-200 hover:border-[#0F5132] hover:bg-[#ECF4EF]/40 rounded-xl p-4 flex flex-col items-start gap-2.5 transition-colors text-left cursor-pointer"
              >
                <Icon className="w-5 h-5 text-[#0F5132]" />
                <span className="text-sm font-semibold text-stone-900">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Split: Recommended Schemes + Saved & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recommended Schemes */}
        <section className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <h2 className="text-lg font-bold text-stone-900">Recommended Schemes</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Ranked deterministically from your saved profile criteria
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('eligibility')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5132] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Full Breakdown</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recommendedSchemes.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-stone-800">
                No direct matches found for your current profile filters.
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Browse all {schemes.length} schemes or inspect the Eligibility Checker to see which
                criteria differed.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg cursor-pointer"
              >
                Explore All Schemes
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {recommendedSchemes.map((scheme) => {
                const res = eligibilityMap[scheme.id];
                const isSaved = savedSchemeIds.includes(scheme.id);
                return (
                  <div key={scheme.id} className="py-4 first:pt-4 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-stone-500">
                          {scheme.primaryCategory} · {scheme.stateApplicability} ·{' '}
                          <span
                            className={
                              res?.verdict === 'Likely Eligible'
                                ? 'text-[#0F5132] font-semibold'
                                : 'text-[#C85A17] font-semibold'
                            }
                          >
                            {res?.verdict} ({res?.matchScore}% match)
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectScheme(scheme.id)}
                          className="mt-1 text-left text-base font-bold text-stone-900 hover:text-[#0F5132] transition-colors cursor-pointer"
                        >
                          {scheme.name}
                        </button>
                        <p className="mt-1 text-xs text-stone-600 line-clamp-2">
                          {scheme.benefits[0]}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(scheme.id)}
                        aria-label={isSaved ? 'Remove bookmark' : 'Bookmark scheme'}
                        className={`p-2 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                          isSaved
                            ? 'bg-[#FDF2EA] border-[#C85A17]/30 text-[#C85A17]'
                            : 'bg-white border-stone-200 text-stone-400 hover:text-stone-700'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() => onSelectScheme(scheme.id)}
                        className="font-semibold text-stone-700 hover:text-[#0F5132] cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartApplication(scheme.id)}
                        className="font-semibold text-[#0F5132] hover:underline cursor-pointer"
                      >
                        Open in Application Assistant
                      </button>
                      <span className="text-stone-400 font-mono tabular-nums">
                        Docs ready: {res?.readyDocumentCount ?? 0}/{res?.totalDocumentCount ?? 0}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Saved Schemes + Recent Activity */}
        <div className="lg:col-span-5 space-y-6">
          {/* Saved Schemes */}
          <section className="bg-white border border-stone-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-stone-200">
              <h2 className="text-base font-bold text-stone-900">Saved Schemes</h2>
              <span className="text-xs font-mono text-stone-500 tabular-nums">
                {savedSchemes.length} saved
              </span>
            </div>

            {savedSchemes.length === 0 ? (
              <div className="py-6">
                <p className="text-sm text-stone-600">No schemes bookmarked yet.</p>
                <p className="text-xs text-stone-500 mt-1">
                  Use the bookmark button in Discover Schemes to save benefits for comparison.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-stone-100 mt-1">
                {savedSchemes.slice(0, 5).map((scheme) => {
                  const res = eligibilityMap[scheme.id];
                  return (
                    <li key={scheme.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onSelectScheme(scheme.id)}
                          className="text-sm font-semibold text-stone-900 hover:text-[#0F5132] truncate block max-w-full text-left cursor-pointer"
                        >
                          {scheme.shortName}
                        </button>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {res?.verdict ?? 'Check eligibility'} · {scheme.stateApplicability}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onStartApplication(scheme.id)}
                        className="text-xs font-semibold text-[#0F5132] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Prepare
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recent Activity */}
          <section className="bg-white border border-stone-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-stone-200">
              <h2 className="text-base font-bold text-stone-900">Recent Activity</h2>
              <span className="text-xs text-stone-400">Local log</span>
            </div>

            {activities.length === 0 ? (
              <p className="py-6 text-sm text-stone-500">
                Your profile updates, bookmarks, document uploads, and demo applications will appear
                here.
              </p>
            ) : (
              <ul className="divide-y divide-stone-100 mt-1">
                {activities.slice(0, 6).map((act) => (
                  <li key={act.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-900">{act.title}</p>
                      <p className="text-xs text-stone-500 mt-0.5 truncate">{act.detail}</p>
                    </div>
                    <span className="text-[11px] font-mono text-stone-400 whitespace-nowrap shrink-0 tabular-nums">
                      {formatRelativeDate(act.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
