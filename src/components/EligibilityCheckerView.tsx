import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FolderLock,
  Info,
  Search,
  XCircle,
} from 'lucide-react';
import type { CitizenProfile, EligibilityResult, EligibilityVerdict, Scheme } from '../types';

interface EligibilityCheckerViewProps {
  profile: CitizenProfile;
  schemes: Scheme[];
  eligibilityMap: Record<string, EligibilityResult>;
  onSelectScheme: (schemeId: string) => void;
  onStartApplication: (schemeId: string) => void;
  onOpenDocuments: () => void;
  onEditProfile: () => void;
}

export const EligibilityCheckerView: React.FC<EligibilityCheckerViewProps> = ({
  profile,
  schemes,
  eligibilityMap,
  onSelectScheme,
  onStartApplication,
  onOpenDocuments,
  onEditProfile,
}) => {
  const [verdictFilter, setVerdictFilter] = useState<'All' | EligibilityVerdict>('All');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    schemes
      .filter((s) => eligibilityMap[s.id]?.verdict !== 'Not Eligible')
      .slice(0, 3)
      .map((s) => s.id)
  );

  const counts = useMemo(() => {
    let likely = 0;
    let potential = 0;
    let notEligible = 0;
    schemes.forEach((s) => {
      const v = eligibilityMap[s.id]?.verdict;
      if (v === 'Likely Eligible') likely += 1;
      else if (v === 'Potentially Eligible') potential += 1;
      else notEligible += 1;
    });
    return { likely, potential, notEligible };
  }, [schemes, eligibilityMap]);

  const sortedAndFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const verdictWeight: Record<EligibilityVerdict, number> = {
      'Likely Eligible': 3,
      'Potentially Eligible': 2,
      'Not Eligible': 1,
    };

    return schemes
      .filter((scheme) => {
        const res = eligibilityMap[scheme.id];
        if (!res) return false;
        if (verdictFilter !== 'All' && res.verdict !== verdictFilter) return false;
        if (q) {
          const hay = `${scheme.name} ${scheme.department} ${scheme.primaryCategory} ${scheme.stateApplicability}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const resA = eligibilityMap[a.id];
        const resB = eligibilityMap[b.id];
        const diff = verdictWeight[resB.verdict] - verdictWeight[resA.verdict];
        if (diff !== 0) return diff;
        return resB.matchScore - resA.matchScore;
      });
  }, [schemes, eligibilityMap, verdictFilter, query]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Eligibility Checker</h1>
          <p className="mt-1 text-sm text-stone-600">
            Deterministic rule-by-rule evaluation for <strong>{profile.fullName}</strong> (
            {profile.state} · {profile.residenceType} · {profile.statuses.join(', ')}).
          </p>
        </div>
        <button
          type="button"
          onClick={onEditProfile}
          className="px-4 py-2 text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Modify Profile Criteria
        </button>
      </div>

      {/* Transparency Notice */}
      <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#0F5132] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
          <strong>Indicative Match Score Only:</strong> Eligibility status and percentage scores are
          calculated deterministically by comparing your saved profile against each scheme's
          documented conditions. A high match score is <strong>not</strong> a government approval or
          guarantee of benefit sanction.
        </p>
      </div>

      {/* Verdict Summary & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-200/70 rounded-lg">
          {(
            [
              { key: 'All', label: `All (${schemes.length})` },
              { key: 'Likely Eligible', label: `Likely Eligible (${counts.likely})` },
              { key: 'Potentially Eligible', label: `Potentially Eligible (${counts.potential})` },
              { key: 'Not Eligible', label: `Not Eligible (${counts.notEligible})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setVerdictFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer font-mono tabular-nums ${
                verdictFilter === tab.key
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter evaluated schemes..."
            aria-label="Filter evaluated schemes"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
          />
        </div>
      </div>

      {/* Scheme Eligibility Cards */}
      <div className="space-y-4">
        {sortedAndFiltered.map((scheme) => {
          const res = eligibilityMap[scheme.id];
          const isExpanded = expandedIds.includes(scheme.id);

          const VerdictIcon =
            res.verdict === 'Likely Eligible'
              ? CheckCircle2
              : res.verdict === 'Potentially Eligible'
                ? AlertTriangle
                : XCircle;

          const verdictColor =
            res.verdict === 'Likely Eligible'
              ? 'text-[#0F5132]'
              : res.verdict === 'Potentially Eligible'
                ? 'text-[#C85A17]'
                : 'text-red-700';

          const barColor =
            res.verdict === 'Likely Eligible'
              ? 'bg-[#0F5132]'
              : res.verdict === 'Potentially Eligible'
                ? 'bg-[#C85A17]'
                : 'bg-stone-400';

          return (
            <section
              key={scheme.id}
              className="bg-white border border-stone-200 rounded-xl overflow-hidden"
            >
              <div className="p-5 sm:p-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className={`inline-flex items-center gap-1 font-bold ${verdictColor}`}>
                        <VerdictIcon className="w-4 h-4 shrink-0" />
                        <span>{res.verdict}</span>
                      </span>
                      <span className="text-stone-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-stone-500">{scheme.primaryCategory}</span>
                      <span className="text-stone-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-stone-500">{scheme.stateApplicability}</span>
                    </div>

                    <h2 className="mt-1.5 text-lg font-bold text-stone-900">{scheme.name}</h2>
                    <p className="mt-0.5 text-xs text-stone-500">{scheme.department}</p>
                  </div>

                  {/* Deterministic Match Score */}
                  <div className="w-full md:w-52 shrink-0">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-stone-500">Match Score</span>
                      <span className="font-mono font-bold text-stone-900 tabular-nums">
                        {res.matchScore}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barColor}`}
                        style={{ width: `${res.matchScore}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-stone-400 font-mono tabular-nums">
                      Vault docs: {res.readyDocumentCount}/{res.totalDocumentCount} ready
                    </p>
                  </div>
                </div>

                {/* Quick Summary & Toggle */}
                <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleExpand(scheme.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-[#0F5132] cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        <span>Hide Detailed Breakdown</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>
                          Show Why ({res.matchedConditions.length} matched,{' '}
                          {res.ineligibilityReasons.length} unmet, {res.missingRequirements.length}{' '}
                          to verify)
                        </span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => onSelectScheme(scheme.id)}
                      className="text-stone-700 hover:text-[#0F5132] cursor-pointer"
                    >
                      Scheme Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartApplication(scheme.id)}
                      className="inline-flex items-center gap-1 text-[#0F5132] hover:underline cursor-pointer"
                    >
                      <ClipboardList className="w-3.5 h-3.5" />
                      <span>Application Assistant</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Expanded Rule Breakdown */}
              {isExpanded && (
                <div className="px-5 sm:px-6 pb-6 pt-4 bg-[#F7F8F6] border-t border-stone-200 grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Matched Conditions */}
                  <div>
                    <h3 className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Matching Conditions ({res.matchedConditions.length})</span>
                    </h3>
                    {res.matchedConditions.length === 0 ? (
                      <p className="text-xs text-stone-500">No criteria matched yet.</p>
                    ) : (
                      <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
                        {res.matchedConditions.map((m) => (
                          <li key={m}>• {m}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Missing / Ineligibility */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-bold text-red-700 flex items-center gap-1.5 mb-2">
                        <XCircle className="w-4 h-4" />
                        <span>Reasons for Ineligibility ({res.ineligibilityReasons.length})</span>
                      </h3>
                      {res.ineligibilityReasons.length === 0 ? (
                        <p className="text-xs text-stone-500">
                          No disqualifying rules triggered for your profile.
                        </p>
                      ) : (
                        <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
                          {res.ineligibilityReasons.map((r) => (
                            <li key={r}>• {r}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {res.missingRequirements.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold text-[#C85A17] flex items-center gap-1.5 mb-2">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Missing / Verification Needed ({res.missingRequirements.length})</span>
                        </h3>
                        <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
                          {res.missingRequirements.map((miss) => (
                            <li key={miss}>• {miss}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Required Documents */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                        <FolderLock className="w-4 h-4 text-stone-600" />
                        <span>Required Documents</span>
                      </h3>
                      <button
                        type="button"
                        onClick={onOpenDocuments}
                        className="text-[11px] font-semibold text-[#0F5132] hover:underline cursor-pointer"
                      >
                        Upload Missing
                      </button>
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {res.documentChecks.map((d) => (
                        <li key={d.label} className="flex items-start justify-between gap-2">
                          <span className="text-stone-700">
                            {d.label}
                            {d.mandatory ? ' *' : ''}
                          </span>
                          <span
                            className={`shrink-0 font-semibold ${
                              d.availableInVault ? 'text-[#0F5132]' : 'text-[#C85A17]'
                            }`}
                          >
                            {d.availableInVault ? 'Ready' : 'Missing'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
