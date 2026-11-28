import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FolderLock,
  Info,
} from 'lucide-react';
import {
  EDUCATION_LEVELS,
  formatINR,
  formatRelativeDate,
  GENDER_OPTIONS,
  INDIAN_STATES,
  SOCIAL_CATEGORIES,
} from '../data/indianStates';
import type {
  CitizenProfile,
  EligibilityResult,
  Scheme,
  StoredDocument,
  SubmittedApplication,
} from '../types';

interface ApplicationAssistantViewProps {
  profile: CitizenProfile;
  schemes: Scheme[];
  eligibilityMap: Record<string, EligibilityResult>;
  documents: StoredDocument[];
  applications: SubmittedApplication[];
  initialSchemeId: string | null;
  onSubmitApplication: (app: SubmittedApplication) => void;
  onOpenDocuments: () => void;
}

type AssistantTab = 'draft' | 'history';
type DraftStep = 'select' | 'form' | 'preview' | 'confirmed';

export const ApplicationAssistantView: React.FC<ApplicationAssistantViewProps> = ({
  profile,
  schemes,
  eligibilityMap,
  documents,
  applications,
  initialSchemeId,
  onSubmitApplication,
  onOpenDocuments,
}) => {
  const [tab, setTab] = useState<AssistantTab>('draft');
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>(
    initialSchemeId ??
      schemes.find((s) => eligibilityMap[s.id]?.verdict === 'Likely Eligible')?.id ??
      schemes[0]?.id ??
      ''
  );
  const [step, setStep] = useState<DraftStep>(initialSchemeId ? 'form' : 'select');

  // Autofilled form state
  const [formData, setFormData] = useState({
    fullName: profile.fullName,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    state: profile.state,
    district: profile.district,
    residenceType: profile.residenceType,
    annualFamilyIncome: String(profile.annualFamilyIncome),
    educationLevel: profile.educationLevel,
    occupation: profile.occupation,
    socialCategory: profile.socialCategory,
    mobileNumber: '',
    emailAddress: '',
    bankAccountHolder: profile.fullName,
    additionalNotes: '',
  });

  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedApp, setConfirmedApp] = useState<SubmittedApplication | null>(null);

  // Sync if user jumped in from a specific scheme card
  useEffect(() => {
    if (initialSchemeId) {
      setSelectedSchemeId(initialSchemeId);
      setStep('form');
      setTab('draft');
      setConfirmedApp(null);
      setErrors({});
    }
  }, [initialSchemeId]);

  const selectedScheme = schemes.find((s) => s.id === selectedSchemeId) ?? null;
  const eligibility = selectedScheme ? eligibilityMap[selectedScheme.id] : null;

  const missingMandatoryDocs =
    eligibility?.documentChecks.filter((d) => d.mandatory && !d.availableInVault) ?? [];
  const missingOptionalDocs =
    eligibility?.documentChecks.filter((d) => !d.mandatory && !d.availableInVault) ?? [];
  const attachedVaultDocs =
    eligibility?.documentChecks
      .filter((d) => d.availableInVault)
      .map((d) => {
        const match = documents.find((doc) => doc.category === d.vaultCategory);
        return {
          name: match?.name ?? d.label,
          category: d.vaultCategory,
        };
      }) ?? [];

  const handleFieldChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const resetFromProfile = () => {
    setFormData({
      fullName: profile.fullName,
      dateOfBirth: profile.dateOfBirth,
      gender: profile.gender,
      state: profile.state,
      district: profile.district,
      residenceType: profile.residenceType,
      annualFamilyIncome: String(profile.annualFamilyIncome),
      educationLevel: profile.educationLevel,
      occupation: profile.occupation,
      socialCategory: profile.socialCategory,
      mobileNumber: '',
      emailAddress: '',
      bankAccountHolder: profile.fullName,
      additionalNotes: '',
    });
    setDeclarationAccepted(false);
    setErrors({});
  };

  const validateForm = (): boolean => {
    const next: Record<string, string> = {};
    if (formData.fullName.trim().length < 2) next.fullName = 'Full name is mandatory.';
    if (!formData.dateOfBirth) next.dateOfBirth = 'Date of birth is mandatory.';
    if (!formData.state) next.state = 'State is mandatory.';
    if (formData.district.trim().length < 2) next.district = 'District is mandatory.';

    const incomeNum = Number(formData.annualFamilyIncome);
    if (formData.annualFamilyIncome.trim() === '' || Number.isNaN(incomeNum) || incomeNum < 0) {
      next.annualFamilyIncome = 'Enter a valid non-negative annual family income.';
    }
    if (formData.occupation.trim().length < 2) next.occupation = 'Occupation is mandatory.';

    const cleanPhone = formData.mobileNumber.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      next.mobileNumber = 'Enter a 10-digit demo mobile number (e.g., 9876543210).';
    }
    if (
      formData.emailAddress.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailAddress.trim())
    ) {
      next.emailAddress = 'Enter a valid email address or leave it blank.';
    }
    if (formData.bankAccountHolder.trim().length < 2) {
      next.bankAccountHolder = 'Account holder name is mandatory (do not enter account number).';
    }
    if (!declarationAccepted) {
      next.declaration = 'Please confirm that you understand this is a simulated practice draft.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleGoToPreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setStep('preview');
    }
  };

  const handleSimulatedSubmit = () => {
    if (!selectedScheme) return;
    if (!validateForm()) {
      setStep('form');
      return;
    }

    const year = new Date().getFullYear();
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    const refId = `YS-DEMO-${year}-${randomCode}`;

    const submission: SubmittedApplication = {
      referenceId: refId,
      schemeId: selectedScheme.id,
      schemeName: selectedScheme.name,
      department: selectedScheme.department,
      applicantName: formData.fullName.trim(),
      submittedAt: new Date().toISOString(),
      status: 'Demo Submitted',
      attachedDocuments: attachedVaultDocs,
      missingDocuments: [
        ...missingMandatoryDocs.map((d) => d.label),
        ...missingOptionalDocs.map((d) => `${d.label} (Optional)`),
      ],
      formData: { ...formData },
    };

    onSubmitApplication(submission);
    setConfirmedApp(submission);
    setStep('confirmed');
  };

  return (
    <div className="space-y-6">
      {/* Header + Tab Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
            Application Assistant
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Pre-fill scheme application drafts from your saved profile and check document readiness.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-200/80 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('draft')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'draft'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            New Practice Draft
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer font-mono tabular-nums ${
              tab === 'history'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Saved Demo Submissions ({applications.length})
          </button>
        </div>
      </div>

      {/* Prominent Simulation Notice */}
      <div className="p-4 rounded-xl bg-[#FDF2EA] border border-[#C85A17]/25 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
          <strong>Simulated Submission Only:</strong> This assistant helps you prepare, validate,
          and preview your information offline. Clicking "Submit Simulated Application" generates a
          local demo reference inside your browser and does <strong>not</strong> transmit data to
          any official government portal.
        </p>
      </div>

      {tab === 'history' ? (
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-stone-900 mb-4">
            Saved Simulated Applications (Local Browser History)
          </h2>
          {applications.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-stone-800">
                No simulated applications saved yet.
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Select a scheme in "New Practice Draft" to generate an autofilled form and demo
                reference.
              </p>
              <button
                type="button"
                onClick={() => setTab('draft')}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg cursor-pointer"
              >
                Start a Practice Application
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {applications.map((app) => (
                <div key={app.referenceId} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#0F5132] tabular-nums">
                        {app.referenceId} · {app.status}
                      </p>
                      <h3 className="text-base font-bold text-stone-900 mt-0.5">{app.schemeName}</h3>
                      <p className="text-xs text-stone-500">{app.department}</p>
                    </div>
                    <span className="text-xs font-mono text-stone-500 tabular-nums">
                      Saved {formatRelativeDate(app.submittedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700">
                    Applicant: <strong>{app.applicantName}</strong> · Location:{' '}
                    {app.formData.district}, {app.formData.state} · Vault docs linked:{' '}
                    <span className="font-mono">{app.attachedDocuments.length}</span>
                    {app.missingDocuments.length > 0 && (
                      <span className="text-[#C85A17]">
                        {' '}
                        · Missing docs noted: {app.missingDocuments.length}
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stepper Indicator */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: 'select', num: '01', label: 'Select Scheme' },
                { id: 'form', num: '02', label: 'Autofill & Edit' },
                { id: 'preview', num: '03', label: 'Preview Draft' },
                { id: 'confirmed', num: '04', label: 'Demo Receipt' },
              ] as const
            ).map((st) => {
              const active = step === st.id;
              return (
                <div
                  key={st.id}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                    active
                      ? 'bg-[#ECF4EF] border-[#0F5132] text-[#0F5132] font-bold'
                      : 'bg-white border-stone-200 text-stone-500'
                  }`}
                >
                  <span className="font-mono tabular-nums">{st.num}.</span>
                  <span className="truncate">{st.label}</span>
                </div>
              );
            })}
          </div>

          {/* Step 1: Select Scheme */}
          {step === 'select' && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  1. Choose a Scheme to Prepare Application
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Schemes are listed with your deterministic profile match status.
                </p>
              </div>

              <div className="max-w-xl">
                <label
                  htmlFor="assist-scheme-select"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Government Scheme
                </label>
                <select
                  id="assist-scheme-select"
                  value={selectedSchemeId}
                  onChange={(e) => setSelectedSchemeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg"
                >
                  {schemes.map((s) => {
                    const res = eligibilityMap[s.id];
                    return (
                      <option key={s.id} value={s.id}>
                        {s.shortName} — {res?.verdict ?? 'Check'} ({res?.matchScore ?? 0}%) ·{' '}
                        {s.stateApplicability}
                      </option>
                    );
                  })}
                </select>
              </div>

              {selectedScheme && eligibility && (
                <div className="p-5 rounded-xl bg-[#F7F8F6] border border-stone-200 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-stone-500">{selectedScheme.department}</p>
                      <h3 className="text-lg font-bold text-stone-900 mt-0.5">
                        {selectedScheme.name}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        eligibility.verdict === 'Likely Eligible'
                          ? 'text-[#0F5132]'
                          : eligibility.verdict === 'Potentially Eligible'
                            ? 'text-[#C85A17]'
                            : 'text-red-700'
                      }`}
                    >
                      {eligibility.verdict} ({eligibility.matchScore}% match)
                    </span>
                  </div>

                  {eligibility.ineligibilityReasons.length > 0 && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                      <strong>Eligibility Note:</strong> Your saved profile triggered{' '}
                      {eligibility.ineligibilityReasons.length} mismatch rule(s):{' '}
                      {eligibility.ineligibilityReasons[0]} You can still practice filling the form
                      below.
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-semibold text-stone-800 mb-2">
                      Required Documents Check ({eligibility.readyDocumentCount}/
                      {eligibility.totalDocumentCount} in Vault)
                    </p>
                    <ul className="space-y-1 text-xs">
                      {eligibility.documentChecks.map((d) => (
                        <li key={d.label} className="flex items-center justify-between gap-2">
                          <span className="text-stone-700">
                            • {d.label} {d.mandatory ? '(Mandatory)' : '(Optional)'}
                          </span>
                          <span
                            className={`font-semibold ${
                              d.availableInVault ? 'text-[#0F5132]' : 'text-[#C85A17]'
                            }`}
                          >
                            {d.availableInVault ? 'Available in Vault' : 'Missing'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onOpenDocuments}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5132] hover:underline cursor-pointer"
                >
                  <FolderLock className="w-4 h-4" />
                  <span>Upload Documents First</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedScheme}
                  onClick={() => setStep('form')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Generate Autofilled Form</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Autofilled Editable Form */}
          {step === 'form' && selectedScheme && eligibility && (
            <form
              onSubmit={handleGoToPreview}
              className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-200">
                <div>
                  <p className="text-xs text-stone-500">Drafting Practice Application For</p>
                  <h2 className="text-lg font-bold text-stone-900 mt-0.5">
                    {selectedScheme.name}
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('select')}
                    className="text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    Change Scheme
                  </button>
                  <button
                    type="button"
                    onClick={resetFromProfile}
                    className="text-xs font-semibold text-[#0F5132] hover:underline cursor-pointer"
                  >
                    Re-sync from Profile
                  </button>
                </div>
              </div>

              {/* Missing Document Warning */}
              {missingMandatoryDocs.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#C85A17] shrink-0 mt-0.5" />
                    <div className="text-xs text-stone-800">
                      <p className="font-bold text-stone-900">
                        Missing Mandatory Documents Warning ({missingMandatoryDocs.length})
                      </p>
                      <p className="mt-1">
                        The following required document categories are not yet in your local
                        Document Vault:
                      </p>
                      <ul className="mt-1.5 list-disc list-inside space-y-0.5 text-stone-700">
                        {missingMandatoryDocs.map((d) => (
                          <li key={d.label}>
                            {d.label} ({d.vaultCategory})
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={onOpenDocuments}
                        className="mt-2 inline-flex items-center gap-1 font-semibold text-[#0F5132] hover:underline cursor-pointer"
                      >
                        <FolderLock className="w-3.5 h-3.5" />
                        <span>Go to Document Vault to Upload</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Editable Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="af-name" className="block text-xs font-semibold text-stone-700 mb-1">
                    Applicant Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="af-name"
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="af-dob" className="block text-xs font-semibold text-stone-700 mb-1">
                    Date of Birth <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="af-dob"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleFieldChange('dateOfBirth', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                  {errors.dateOfBirth && (
                    <p className="mt-1 text-xs text-red-600">{errors.dateOfBirth}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="af-gender" className="block text-xs font-semibold text-stone-700 mb-1">
                    Gender <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="af-gender"
                    value={formData.gender}
                    onChange={(e) => handleFieldChange('gender', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="af-state" className="block text-xs font-semibold text-stone-700 mb-1">
                    State / UT <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="af-state"
                    value={formData.state}
                    onChange={(e) => handleFieldChange('state', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}
                </div>

                <div>
                  <label htmlFor="af-district" className="block text-xs font-semibold text-stone-700 mb-1">
                    District <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="af-district"
                    type="text"
                    value={formData.district}
                    onChange={(e) => handleFieldChange('district', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                  {errors.district && <p className="mt-1 text-xs text-red-600">{errors.district}</p>}
                </div>

                <div>
                  <label htmlFor="af-income" className="block text-xs font-semibold text-stone-700 mb-1">
                    Annual Family Income (INR) <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="af-income"
                    type="number"
                    min={0}
                    value={formData.annualFamilyIncome}
                    onChange={(e) => handleFieldChange('annualFamilyIncome', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-lg"
                  />
                  {errors.annualFamilyIncome && (
                    <p className="mt-1 text-xs text-red-600">{errors.annualFamilyIncome}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="af-edu" className="block text-xs font-semibold text-stone-700 mb-1">
                    Education Level <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="af-edu"
                    value={formData.educationLevel}
                    onChange={(e) => handleFieldChange('educationLevel', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    {EDUCATION_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="af-occ" className="block text-xs font-semibold text-stone-700 mb-1">
                    Occupation / Course <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="af-occ"
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => handleFieldChange('occupation', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                  {errors.occupation && (
                    <p className="mt-1 text-xs text-red-600">{errors.occupation}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="af-social" className="block text-xs font-semibold text-stone-700 mb-1">
                    Social Category (Optional)
                  </label>
                  <select
                    id="af-social"
                    value={formData.socialCategory}
                    onChange={(e) => handleFieldChange('socialCategory', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                  >
                    {SOCIAL_CATEGORIES.map((c) => (
                      <option key={c.label} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="af-mobile" className="block text-xs font-semibold text-stone-700 mb-1">
                    Contact Mobile Number (10 digits, demo) <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="af-mobile"
                    type="tel"
                    maxLength={10}
                    placeholder="e.g., 9876543210"
                    value={formData.mobileNumber}
                    onChange={(e) => handleFieldChange('mobileNumber', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-lg"
                  />
                  {errors.mobileNumber && (
                    <p className="mt-1 text-xs text-red-600">{errors.mobileNumber}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="af-email" className="block text-xs font-semibold text-stone-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    id="af-email"
                    type="email"
                    placeholder="citizen@example.com"
                    value={formData.emailAddress}
                    onChange={(e) => handleFieldChange('emailAddress', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                  {errors.emailAddress && (
                    <p className="mt-1 text-xs text-red-600">{errors.emailAddress}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="af-bank" className="block text-xs font-semibold text-stone-700 mb-1">
                    DBT Bank Account Holder Name (No Account No.) <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="af-bank"
                    type="text"
                    value={formData.bankAccountHolder}
                    onChange={(e) => handleFieldChange('bankAccountHolder', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                  />
                  {errors.bankAccountHolder && (
                    <p className="mt-1 text-xs text-red-600">{errors.bankAccountHolder}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="af-notes" className="block text-xs font-semibold text-stone-700 mb-1">
                  Scheme-Specific Notes / Supporting Context (Optional)
                </label>
                <textarea
                  id="af-notes"
                  rows={3}
                  value={formData.additionalNotes}
                  onChange={(e) => handleFieldChange('additionalNotes', e.target.value)}
                  placeholder="Add institution name, crop/land summary, or enterprise purpose for your personal reference..."
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>

              {/* Declaration */}
              <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={declarationAccepted}
                    onChange={(e) => {
                      setDeclarationAccepted(e.target.checked);
                      if (errors.declaration) setErrors((p) => ({ ...p, declaration: '' }));
                    }}
                    className="mt-0.5 accent-[#0F5132] w-4 h-4"
                  />
                  <span className="text-xs text-stone-700 leading-relaxed">
                    I have reviewed the autofilled details and understand that submitting here
                    creates a <strong>simulated demo draft saved locally in my browser</strong>, not
                    an official government portal submission.
                  </span>
                </label>
                {errors.declaration && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.declaration}</p>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep('select')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Preview Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Application Preview */}
          {step === 'preview' && selectedScheme && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-200">
                <div>
                  <p className="text-xs font-semibold text-[#C85A17]">
                    Application Draft Preview (Simulated)
                  </p>
                  <h2 className="text-xl font-bold text-stone-900 mt-1">{selectedScheme.name}</h2>
                  <p className="text-xs text-stone-500 mt-0.5">{selectedScheme.department}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="px-3.5 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  Edit Fields
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                {[
                  ['Applicant Full Name', formData.fullName],
                  ['Date of Birth', formData.dateOfBirth],
                  ['Gender', formData.gender],
                  ['State & District', `${formData.district}, ${formData.state}`],
                  ['Residence Type', formData.residenceType],
                  ['Annual Family Income', formatINR(Number(formData.annualFamilyIncome) || 0)],
                  ['Education Level', formData.educationLevel],
                  ['Occupation / Course', formData.occupation],
                  ['Social Category', formData.socialCategory || 'Not specified'],
                  ['Mobile Number (Demo)', formData.mobileNumber],
                  ['Email Address', formData.emailAddress || 'Not provided'],
                  ['DBT Account Holder Name', formData.bankAccountHolder],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 py-2 border-b border-stone-100"
                  >
                    <dt className="text-stone-500">{label}</dt>
                    <dd className="font-semibold text-stone-900 text-right">{val}</dd>
                  </div>
                ))}
              </dl>

              {formData.additionalNotes.trim() && (
                <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200 text-xs">
                  <p className="font-semibold text-stone-700 mb-1">Additional Notes</p>
                  <p className="text-stone-600">{formData.additionalNotes}</p>
                </div>
              )}

              {/* Vault Documents Summary */}
              <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200 space-y-2 text-xs">
                <p className="font-bold text-stone-900">
                  Local Document Vault Attachment Check ({attachedVaultDocs.length} matched)
                </p>
                {attachedVaultDocs.length > 0 && (
                  <ul className="text-[#0F5132] space-y-0.5">
                    {attachedVaultDocs.map((d) => (
                      <li key={`${d.category}-${d.name}`}>
                        ✓ {d.category}: {d.name}
                      </li>
                    ))}
                  </ul>
                )}
                {missingMandatoryDocs.length > 0 && (
                  <p className="text-[#C85A17] font-semibold">
                    Warning: {missingMandatoryDocs.length} mandatory document(s) still missing from
                    your Vault ({missingMandatoryDocs.map((d) => d.vaultCategory).join(', ')}).
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleSimulatedSubmit}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>Submit Simulated Application</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Confirmed Simulated Submission */}
          {step === 'confirmed' && confirmedApp && selectedScheme && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-[#0F5132] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#C85A17]">
                    Simulated Submission Complete · Local Browser Record Only
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-stone-900">
                    Demo Application Reference Generated
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Your practice draft for <strong>{confirmedApp.schemeName}</strong> has been
                    saved locally in this browser.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#ECF4EF] border border-[#0F5132]/20 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-stone-600">Demo Reference Number</p>
                  <p className="mt-1 font-mono text-base font-bold text-[#0F5132] tabular-nums">
                    {confirmedApp.referenceId}
                  </p>
                </div>
                <div>
                  <p className="text-stone-600">Applicant</p>
                  <p className="mt-1 text-sm font-bold text-stone-900">
                    {confirmedApp.applicantName}
                  </p>
                </div>
                <div>
                  <p className="text-stone-600">Status</p>
                  <p className="mt-1 text-sm font-bold text-stone-900">
                    {confirmedApp.status} ({formatRelativeDate(confirmedApp.submittedAt)})
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200 text-xs text-stone-700 leading-relaxed">
                <strong>Important Next Step for Real Applications:</strong> YojnaSetu does not
                transmit applications to government ministries. Use your prepared details and
                Document Vault files to submit on the official portal.
                {selectedScheme.urlStatus === 'verified' && selectedScheme.officialUrl && (
                  <a
                    href={selectedScheme.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 inline-flex items-center gap-1 font-semibold text-[#0F5132] hover:underline"
                  >
                    <span>Visit Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep('select');
                    setConfirmedApp(null);
                  }}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg cursor-pointer"
                >
                  Draft Another Scheme
                </button>
                <button
                  type="button"
                  onClick={() => setTab('history')}
                  className="px-4 py-2.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
                >
                  View All Saved Demo Submissions
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
