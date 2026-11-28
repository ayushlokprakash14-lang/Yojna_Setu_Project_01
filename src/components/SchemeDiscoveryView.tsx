import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FolderLock,
  RotateCcw,
  Search,
} from 'lucide-react';
import { EDUCATION_LEVELS, EDUCATION_RANK, SCHEME_CATEGORIES } from '../data/indianStates';
import type {
  CitizenProfile,
  EducationLevel,
  EligibilityResult,
  Scheme,
  SchemeCategory,
} from '../types';

interface SchemeDiscoveryViewProps {
  profile: CitizenProfile;
  schemes: Scheme[];
  eligibilityMap: Record<string, EligibilityResult>;
  savedSchemeIds: string[];
  selectedSchemeId: string | null;
  onSelectScheme: (schemeId: string | null) => void;
  onToggleBookmark: (schemeId: string) => void;
  onStartApplication: (schemeId: string) => void;
  onOpenDocuments: () => void;
}

type IncomeFilter = 'all' | '100000' | '250000' | '500000' | '800000' | 'no_cap';

export const SchemeDiscoveryView: React.FC<SchemeDiscoveryViewProps> = ({
  profile,
  schemes,
  eligibilityMap,
  savedSchemeIds,
  selectedSchemeId,
  onSelectScheme,
  onToggleBookmark,
  onStartApplication,
  onOpenDocuments,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SchemeCategory>('All');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [incomeFilter, setIncomeFilter] = useState<IncomeFilter>('all');
  const [educationFilter, setEducationFilter] = useState<'All' | EducationLevel>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    schemes.forEach((s) => {
      s.rules.states.forEach((st) => {
        if (st !== 'All India') set.add(st);
      });
    });
    return Array.from(set).sort();
  }, [schemes]);

  const filteredSchemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return schemes.filter((scheme) => {
      if (savedOnly && !savedSchemeIds.includes(scheme.id)) return false;

      if (q) {
        const haystack =
          `${scheme.name} ${scheme.shortName} ${scheme.department} ${scheme.description} ${scheme.categories.join(' ')} ${scheme.stateApplicability}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (categoryFilter !== 'All' && !scheme.categories.includes(categoryFilter)) {
        return false;
      }

      if (stateFilter === 'MY_STATE') {
        if (
          !scheme.rules.states.includes('All India') &&
          !scheme.rules.states.includes(profile.state)
        ) {
          return false;
        }
      } else if (stateFilter === 'ALL_INDIA_ONLY') {
        if (!scheme.rules.states.includes('All India')) return false;
      } else if (stateFilter !== 'ALL') {
        if (!scheme.rules.states.includes(stateFilter)) return false;
      }

      if (incomeFilter === 'no_cap') {
        if (scheme.rules.maxAnnualIncome !== undefined) return false;
      } else if (incomeFilter !== 'all') {
        const threshold = Number(incomeFilter);
        // Show schemes where user with this income is within cap OR scheme has no cap
        if (scheme.rules.maxAnnualIncome !== undefined && scheme.rules.maxAnnualIncome < threshold) {
          return false;
        }
      }

      if (educationFilter !== 'All') {
        const selectedRank = EDUCATION_RANK[educationFilter];
        if (scheme.rules.allowedEducationLevels?.length) {
          if (!scheme.rules.allowedEducationLevels.includes(educationFilter)) return false;
        } else if (scheme.rules.minEducationLevel) {
          if (selectedRank < EDUCATION_RANK[scheme.rules.minEducationLevel]) return false;
        }
      }

      return true;
    });
  }, [
    schemes,
    savedOnly,
    savedSchemeIds,
    searchQuery,
    categoryFilter,
    stateFilter,
    incomeFilter,
    educationFilter,
    profile.state,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setStateFilter('ALL');
    setIncomeFilter('all');
    setEducationFilter('All');
    setSavedOnly(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'All' ||
    stateFilter !== 'ALL' ||
    incomeFilter !== 'all' ||
    educationFilter !== 'All' ||
    savedOnly;

  const selectedScheme = selectedSchemeId
    ? schemes.find((s) => s.id === selectedSchemeId) ?? null
    : null;

  // Scheme Detail View
  if (selectedScheme) {
    const eligibility = eligibilityMap[selectedScheme.id];
    const isSaved = savedSchemeIds.includes(selectedScheme.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectScheme(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-[#0F5132] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Schemes</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleBookmark(selectedScheme.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#FDF2EA] border-[#C85A17]/40 text-[#C85A17]'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save Scheme'}</span>
            </button>
            <button
              type="button"
              onClick={() => onStartApplication(selectedScheme.id)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Open in Application Assistant</span>
            </button>
          </div>
        </div>

        {/* Main Detail Container */}
        <article className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-8">
          <div className="border-b border-stone-200 pb-6">
            <p className="text-xs text-stone-500">
              {selectedScheme.level} Government · {selectedScheme.categories.join(' / ')} ·{' '}
              {selectedScheme.stateApplicability}
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              {selectedScheme.name}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-stone-600">{selectedScheme.department}</p>
            <p className="mt-4 text-sm sm:text-base text-stone-700 leading-relaxed max-w-3xl">
              {selectedScheme.description}
            </p>

            {selectedScheme.recordNotice && (
              <div className="mt-4 p-3.5 rounded-lg bg-[#FDF2EA] border border-[#C85A17]/25 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#C85A17] shrink-0 mt-0.5" />
                <p className="text-xs text-stone-800 leading-relaxed">
                  <strong>Sample / Unverified Notice:</strong> {selectedScheme.recordNotice}
                </p>
              </div>
            )}
          </div>

          {/* Deterministic Eligibility Snapshot */}
          {eligibility && (
            <div className="p-5 rounded-xl bg-[#F7F8F6] border border-stone-200">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-stone-500">
                    Indicative Profile Match (Not an official approval)
                  </p>
                  <p className="mt-1 text-lg font-bold text-stone-900">
                    <span
                      className={
                        eligibility.verdict === 'Likely Eligible'
                          ? 'text-[#0F5132]'
                          : eligibility.verdict === 'Potentially Eligible'
                            ? 'text-[#C85A17]'
                            : 'text-red-700'
                      }
                    >
                      {eligibility.verdict}
                    </span>{' '}
                    <span className="font-mono text-sm font-semibold text-stone-600 tabular-nums">
                      · {eligibility.matchScore}% criteria match
                    </span>
                  </p>
                </div>
                <div className="text-xs text-stone-600 font-mono tabular-nums">
                  Vault documents ready: {eligibility.readyDocumentCount}/
                  {eligibility.totalDocumentCount}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {eligibility.matchedConditions.length > 0 && (
                  <div>
                    <p className="font-semibold text-[#0F5132] mb-1.5">Matching Conditions</p>
                    <ul className="space-y-1 text-stone-700">
                      {eligibility.matchedConditions.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {eligibility.ineligibilityReasons.length > 0 && (
                  <div>
                    <p className="font-semibold text-red-700 mb-1.5">Reasons for Ineligibility</p>
                    <ul className="space-y-1 text-stone-700">
                      {eligibility.ineligibilityReasons.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {eligibility.missingRequirements.length > 0 && (
                  <div>
                    <p className="font-semibold text-[#C85A17] mb-1.5">Missing / To Verify</p>
                    <ul className="space-y-1 text-stone-700">
                      {eligibility.missingRequirements.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Structured Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="text-base font-bold text-stone-900 mb-3">Key Benefits</h2>
              <ul className="space-y-2.5 text-sm text-stone-700">
                {selectedScheme.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-base font-bold text-stone-900 mb-3">Eligibility Conditions</h2>
              <ul className="space-y-2 text-sm text-stone-700">
                {selectedScheme.eligibilitySummary.map((cond) => (
                  <li key={cond} className="leading-relaxed">
                    • {cond}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-stone-500">
                <strong>Income Requirement:</strong> {selectedScheme.incomeNote}
              </p>
            </div>
          </div>

          {/* Required Documents + Vault Readiness */}
          <div className="border-t border-stone-200 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-stone-900">Required Documents</h2>
                <p className="text-xs text-stone-500">
                  Cross-checked locally against your browser Document Vault
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenDocuments}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5132] hover:underline cursor-pointer"
              >
                <FolderLock className="w-3.5 h-3.5" />
                <span>Manage in Document Vault</span>
              </button>
            </div>

            <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg">
              {eligibility?.documentChecks.map((doc) => (
                <div
                  key={doc.label}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-medium text-stone-900">{doc.label}</span>
                    <span className="ml-2 text-xs text-stone-500">
                      ({doc.vaultCategory} · {doc.mandatory ? 'Mandatory' : 'Optional'})
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      doc.availableInVault ? 'text-[#0F5132]' : 'text-[#C85A17]'
                    }`}
                  >
                    {doc.availableInVault
                      ? `In Vault: ${doc.matchedDocName}`
                      : 'Not uploaded yet'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Application Process & Official Portal */}
          <div className="border-t border-stone-200 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <h2 className="text-base font-bold text-stone-900 mb-3">Application Process</h2>
              <ol className="space-y-2.5 text-sm text-stone-700">
                {selectedScheme.applicationProcess.map((stepText, idx) => (
                  <li key={stepText} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-[#0F5132] mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-[#F7F8F6] border border-stone-200 flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-bold text-stone-900">Official Portal Reference</h2>
                {selectedScheme.urlStatus === 'verified' && selectedScheme.officialUrl ? (
                  <>
                    <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                      Always submit final government applications through the official government
                      portal below:
                    </p>
                    <a
                      href={selectedScheme.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132] hover:underline break-all"
                    >
                      <span>{selectedScheme.officialUrl}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </>
                ) : (
                  <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                    <strong>Sample / Unverified State Reference:</strong> Official state portal URLs
                    change periodically. Please look up the official state government portal
                    (.gov.in / .nic.in) directly before submitting any real documents.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onStartApplication(selectedScheme.id)}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Practice in Application Assistant</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  // Scheme Discovery Listing View
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Discover Schemes</h1>
          <p className="mt-1 text-sm text-stone-600">
            Search and filter {schemes.length} representative central and state government schemes.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              savedOnly
                ? 'bg-[#FDF2EA] border-[#C85A17] text-[#C85A17]'
                : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={savedOnly ? 'currentColor' : 'none'} />
            <span>Saved ({savedSchemeIds.length})</span>
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by scheme name, ministry, keyword (e.g., PM-KISAN, Scholarship, MUDRA, Women)..."
            aria-label="Search schemes"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F7F8F6] border border-stone-200 rounded-lg focus:bg-white focus:border-[#0F5132]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="flt-category" className="block text-xs font-semibold text-stone-600 mb-1">
              Category
            </label>
            <select
              id="flt-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | SchemeCategory)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
            >
              <option value="All">All Categories</option>
              {SCHEME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="flt-state" className="block text-xs font-semibold text-stone-600 mb-1">
              State Applicability
            </label>
            <select
              id="flt-state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
            >
              <option value="ALL">All States & Central</option>
              <option value="MY_STATE">Applicable to My State ({profile.state})</option>
              <option value="ALL_INDIA_ONLY">All India (Central) Only</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st} State Schemes
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="flt-income" className="block text-xs font-semibold text-stone-600 mb-1">
              Family Income Filter
            </label>
            <select
              id="flt-income"
              value={incomeFilter}
              onChange={(e) => setIncomeFilter(e.target.value as IncomeFilter)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
            >
              <option value="all">Any Income Threshold</option>
              <option value="100000">Fits Income ₹1,00,000</option>
              <option value="250000">Fits Income ₹2,50,000</option>
              <option value="500000">Fits Income ₹5,00,000</option>
              <option value="800000">Fits Income ₹8,00,000</option>
              <option value="no_cap">No Income Ceiling Only</option>
            </select>
          </div>

          <div>
            <label htmlFor="flt-edu" className="block text-xs font-semibold text-stone-600 mb-1">
              Education Qualification
            </label>
            <select
              id="flt-edu"
              value={educationFilter}
              onChange={(e) => setEducationFilter(e.target.value as 'All' | EducationLevel)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
            >
              <option value="All">Any Education Level</option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span className="font-mono tabular-nums">
          Showing {filteredSchemes.length} of {schemes.length} schemes
        </span>
        <span>Deterministic match indicators computed from your saved profile</span>
      </div>

      {/* Results Grid */}
      {filteredSchemes.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
          <p className="text-base font-bold text-stone-900">No schemes match your current filters</p>
          <p className="mt-1 text-sm text-stone-600">
            Try broadening your category, state, or income filters to view more schemes.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSchemes.map((scheme) => {
            const res = eligibilityMap[scheme.id];
            const isSaved = savedSchemeIds.includes(scheme.id);

            return (
              <div
                key={scheme.id}
                className="bg-white border border-stone-200 hover:border-stone-300 rounded-xl p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-stone-500">
                      {scheme.primaryCategory} · {scheme.stateApplicability}
                      {scheme.urlStatus === 'unverified_sample' && ' · Sample Reference'}
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(scheme.id)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark scheme'}
                      className={`p-1.5 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                        isSaved
                          ? 'bg-[#FDF2EA] border-[#C85A17]/30 text-[#C85A17]'
                          : 'bg-white border-stone-200 text-stone-400 hover:text-stone-700'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectScheme(scheme.id)}
                    className="mt-2 text-left text-lg font-bold text-stone-900 hover:text-[#0F5132] leading-snug transition-colors cursor-pointer"
                  >
                    {scheme.name}
                  </button>
                  <p className="mt-1 text-xs text-stone-500">{scheme.department}</p>
                  <p className="mt-3 text-sm text-stone-600 line-clamp-2">{scheme.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    {res && (
                      <span
                        className={`font-semibold ${
                          res.verdict === 'Likely Eligible'
                            ? 'text-[#0F5132]'
                            : res.verdict === 'Potentially Eligible'
                              ? 'text-[#C85A17]'
                              : 'text-stone-500'
                        }`}
                      >
                        {res.verdict}{' '}
                        <span className="font-mono tabular-nums">({res.matchScore}%)</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => onSelectScheme(scheme.id)}
                      className="text-stone-700 hover:text-[#0F5132] cursor-pointer"
                    >
                      View Details
                    </button>
                    <span className="text-stone-300" aria-hidden="true">
                      |
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartApplication(scheme.id)}
                      className="text-[#0F5132] hover:underline cursor-pointer"
                    >
                      Apply Assistant
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
