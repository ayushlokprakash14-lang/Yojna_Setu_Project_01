import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-react';
import {
  calculateAgeFromDob,
  CITIZEN_STATUSES,
  EDUCATION_LEVELS,
  formatINR,
  GENDER_OPTIONS,
  INDIAN_STATES,
  SAMPLE_CITIZEN_PROFILE,
  SOCIAL_CATEGORIES,
} from '../data/indianStates';
import type {
  CitizenProfile,
  CitizenStatus,
  EducationLevel,
  GenderOption,
  ResidenceType,
  SocialCategory,
} from '../types';
import { BrandMark } from './BrandLogo';

interface OnboardingFlowProps {
  initialProfile: CitizenProfile | null;
  onComplete: (profile: CitizenProfile) => void;
  onCancel: () => void;
}

const STEPS = [
  { id: 1, title: 'Basic Details', subtitle: 'Name, date of birth, and gender' },
  { id: 2, title: 'Location & Income', subtitle: 'State, district, residence, and family income' },
  { id: 3, title: 'Education & Work', subtitle: 'Qualification, occupation, and citizen status' },
  { id: 4, title: 'Category & Review', subtitle: 'Optional social category and local save' },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialProfile,
  onComplete,
  onCancel,
}) => {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(initialProfile?.fullName ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(initialProfile?.dateOfBirth ?? '');
  const [gender, setGender] = useState<GenderOption>(initialProfile?.gender ?? 'Female');
  const [state, setState] = useState(initialProfile?.state ?? '');
  const [district, setDistrict] = useState(initialProfile?.district ?? '');
  const [residenceType, setResidenceType] = useState<ResidenceType>(
    initialProfile?.residenceType ?? 'Rural'
  );
  const [annualIncomeStr, setAnnualIncomeStr] = useState(
    initialProfile ? String(initialProfile.annualFamilyIncome) : ''
  );
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    initialProfile?.educationLevel ?? 'Undergraduate'
  );
  const [occupation, setOccupation] = useState(initialProfile?.occupation ?? '');
  const [statuses, setStatuses] = useState<CitizenStatus[]>(initialProfile?.statuses ?? []);
  const [socialCategory, setSocialCategory] = useState<SocialCategory>(
    initialProfile?.socialCategory ?? ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const computedAge = calculateAgeFromDob(dateOfBirth);

  const toggleStatus = (status: CitizenStatus) => {
    setStatuses((prev) =>
      prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status]
    );
    if (errors.statuses) {
      setErrors((prev) => ({ ...prev, statuses: '' }));
    }
  };

  const applySampleProfile = () => {
    setFullName(SAMPLE_CITIZEN_PROFILE.fullName);
    setDateOfBirth(SAMPLE_CITIZEN_PROFILE.dateOfBirth);
    setGender(SAMPLE_CITIZEN_PROFILE.gender);
    setState(SAMPLE_CITIZEN_PROFILE.state);
    setDistrict(SAMPLE_CITIZEN_PROFILE.district);
    setResidenceType(SAMPLE_CITIZEN_PROFILE.residenceType);
    setAnnualIncomeStr(String(SAMPLE_CITIZEN_PROFILE.annualFamilyIncome));
    setEducationLevel(SAMPLE_CITIZEN_PROFILE.educationLevel);
    setOccupation(SAMPLE_CITIZEN_PROFILE.occupation);
    setStatuses([...SAMPLE_CITIZEN_PROFILE.statuses]);
    setSocialCategory(SAMPLE_CITIZEN_PROFILE.socialCategory);
    setErrors({});
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      if (fullName.trim().length < 2) {
        nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
      }
      const age = calculateAgeFromDob(dateOfBirth);
      if (!dateOfBirth || age === null) {
        nextErrors.dateOfBirth = 'Please enter a valid date of birth.';
      } else if (age < 5 || age > 110) {
        nextErrors.dateOfBirth = 'Age must be between 5 and 110 years.';
      }
    }

    if (targetStep === 2) {
      if (!state) {
        nextErrors.state = 'Please select your State or Union Territory.';
      }
      if (district.trim().length < 2) {
        nextErrors.district = 'Please enter your district name.';
      }
      const parsedIncome = Number(annualIncomeStr);
      if (annualIncomeStr.trim() === '' || Number.isNaN(parsedIncome) || parsedIncome < 0) {
        nextErrors.annualIncome = 'Enter a valid non-negative annual family income in INR.';
      }
    }

    if (targetStep === 3) {
      if (occupation.trim().length < 2) {
        nextErrors.occupation = 'Please enter your occupation or field of study.';
      }
      if (statuses.length === 0) {
        nextErrors.statuses = 'Select at least one citizen status that applies to you.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handlePrevious = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      return;
    }
    const profile: CitizenProfile = {
      fullName: fullName.trim(),
      dateOfBirth,
      gender,
      state,
      district: district.trim(),
      annualFamilyIncome: Math.max(0, Math.round(Number(annualIncomeStr) || 0)),
      educationLevel,
      occupation: occupation.trim(),
      socialCategory,
      residenceType,
      statuses,
      updatedAt: new Date().toISOString(),
    };
    onComplete(profile);
  };

  const progressPercent = Math.round((step / STEPS.length) * 100);

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{initialProfile ? 'Back to Workspace' : 'Back to Home'}</span>
          </button>

          <div className="flex items-center gap-2 font-bold text-stone-900">
            <BrandMark className="w-6 h-6" />
            <span>YojnaSetu</span>
          </div>

          <button
            type="button"
            onClick={applySampleProfile}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5132] hover:text-[#0B3D26] bg-[#ECF4EF] px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fill Sample Citizen</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Title & Progress */}
        <div className="mb-8">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                {initialProfile ? 'Update Your Citizen Profile' : 'Citizen Onboarding Profile'}
              </h1>
              <p className="mt-1 text-sm text-stone-600">
                Step {step} of {STEPS.length} — {STEPS[step - 1].title}: {STEPS[step - 1].subtitle}
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#0F5132] tabular-nums shrink-0">
              {progressPercent}%
            </span>
          </div>

          <div className="mt-4 w-full h-2 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F5132] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STEPS.map((item) => {
              const isCompleted = step > item.id;
              const isCurrent = step === item.id;
              return (
                <div
                  key={item.id}
                  className={`flex items-center gap-2 text-xs py-1.5 px-2.5 rounded-lg border ${
                    isCurrent
                      ? 'bg-[#ECF4EF] border-[#0F5132]/30 text-[#0F5132] font-semibold'
                      : isCompleted
                        ? 'bg-white border-stone-200 text-stone-800'
                        : 'bg-transparent border-transparent text-stone-400'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[11px] shrink-0 ${
                      isCompleted
                        ? 'bg-[#0F5132] text-white'
                        : isCurrent
                          ? 'bg-[#0F5132] text-white'
                          : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : item.id}
                  </span>
                  <span className="truncate">{item.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSave}
          className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8"
        >
          {/* Step 1: Basic Details */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="ob-fullname"
                  className="block text-sm font-semibold text-stone-800 mb-1.5"
                >
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="ob-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                  }}
                  placeholder="e.g., Ramesh Kumar Verma"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="ob-dob"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    Date of Birth <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="ob-dob"
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={dateOfBirth}
                    onChange={(e) => {
                      setDateOfBirth(e.target.value);
                      if (errors.dateOfBirth) setErrors((p) => ({ ...p, dateOfBirth: '' }));
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                  />
                  {computedAge !== null && !errors.dateOfBirth && (
                    <p className="mt-1.5 text-xs text-stone-500 font-mono tabular-nums">
                      Calculated age: {computedAge} years
                    </p>
                  )}
                  {errors.dateOfBirth && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.dateOfBirth}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ob-gender"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    Gender <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="ob-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as GenderOption)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                  >
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#F7F8F6] border border-stone-200 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0F5132] shrink-0 mt-0.5" />
                <p className="text-xs text-stone-600 leading-relaxed">
                  <strong>Privacy Notice:</strong> Do not enter Aadhaar numbers, PAN, or bank
                  account numbers. YojnaSetu stores this profile locally in your browser to evaluate
                  scheme eligibility offline.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Location & Income */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="ob-state"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    State / Union Territory <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="ob-state"
                    value={state}
                    onChange={(e) => {
                      setState(e.target.value);
                      if (errors.state) setErrors((p) => ({ ...p, state: '' }));
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                  >
                    <option value="">Select State / UT</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {errors.state && <p className="mt-1.5 text-xs text-red-600">{errors.state}</p>}
                </div>

                <div>
                  <label
                    htmlFor="ob-district"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    District <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="ob-district"
                    type="text"
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      if (errors.district) setErrors((p) => ({ ...p, district: '' }));
                    }}
                    placeholder="e.g., Pune, Lucknow, Bengaluru Urban"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                  />
                  {errors.district && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.district}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-stone-800 mb-2">
                  Residence Type <span className="text-red-600">*</span>
                </span>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  {(['Rural', 'Urban'] as ResidenceType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setResidenceType(type)}
                      className={`px-4 py-3 text-sm font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                        residenceType === type
                          ? 'bg-[#ECF4EF] border-[#0F5132] text-[#0F5132]'
                          : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {type} Area
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ob-income"
                  className="block text-sm font-semibold text-stone-800 mb-1.5"
                >
                  Annual Family Income (in ₹ INR) <span className="text-red-600">*</span>
                </label>
                <input
                  id="ob-income"
                  type="number"
                  min={0}
                  step={5000}
                  value={annualIncomeStr}
                  onChange={(e) => {
                    setAnnualIncomeStr(e.target.value);
                    if (errors.annualIncome) setErrors((p) => ({ ...p, annualIncome: '' }));
                  }}
                  placeholder="e.g., 240000"
                  className="w-full max-w-md px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                />
                {annualIncomeStr && !Number.isNaN(Number(annualIncomeStr)) && (
                  <p className="mt-1.5 text-xs text-stone-500 font-mono tabular-nums">
                    Formatted: {formatINR(Number(annualIncomeStr))} per year
                  </p>
                )}
                {errors.annualIncome && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.annualIncome}</p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Education & Livelihood */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="ob-education"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    Highest / Current Education Level <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="ob-education"
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                  >
                    {EDUCATION_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ob-occupation"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    Occupation / Course of Study <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="ob-occupation"
                    type="text"
                    value={occupation}
                    onChange={(e) => {
                      setOccupation(e.target.value);
                      if (errors.occupation) setErrors((p) => ({ ...p, occupation: '' }));
                    }}
                    placeholder="e.g., B.Tech Student, Small Farmer, Tailor"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                  />
                  {errors.occupation && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.occupation}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-stone-800 mb-1.5">
                  Citizen Status (Select all that apply) <span className="text-red-600">*</span>
                </span>
                <p className="text-xs text-stone-500 mb-3">
                  Used to match scholarships, farmer support, MSME/startup credit, and employment
                  schemes.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {CITIZEN_STATUSES.map((st) => {
                    const active = statuses.includes(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => toggleStatus(st)}
                        className={`px-3.5 py-3 text-sm font-medium rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#ECF4EF] border-[#0F5132] text-[#0F5132] font-semibold'
                            : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <span>{st}</span>
                        {active && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {errors.statuses && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.statuses}</p>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Optional Social Category & Summary */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="ob-category"
                  className="block text-sm font-semibold text-stone-800 mb-1.5"
                >
                  Social Category (Optional)
                </label>
                <p className="text-xs text-stone-500 mb-2">
                  Certain scholarships and enterprise schemes (e.g., Stand-Up India, state
                  post-matric grants) evaluate social category. Leave blank if you prefer not to
                  specify.
                </p>
                <select
                  id="ob-category"
                  value={socialCategory}
                  onChange={(e) => setSocialCategory(e.target.value as SocialCategory)}
                  className="w-full max-w-md px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                >
                  {SOCIAL_CATEGORIES.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-stone-200 pt-6">
                <h2 className="text-base font-bold text-stone-900 mb-4">Profile Summary</h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Full Name</dt>
                    <dd className="font-semibold text-stone-900">{fullName}</dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Age / Gender</dt>
                    <dd className="font-semibold text-stone-900 tabular-nums">
                      {computedAge ?? '—'} yrs · {gender}
                    </dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Location</dt>
                    <dd className="font-semibold text-stone-900">
                      {district}, {state} ({residenceType})
                    </dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Annual Income</dt>
                    <dd className="font-semibold text-stone-900 font-mono tabular-nums">
                      {formatINR(Number(annualIncomeStr) || 0)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Education</dt>
                    <dd className="font-semibold text-stone-900">{educationLevel}</dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Occupation</dt>
                    <dd className="font-semibold text-stone-900">{occupation}</dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Status</dt>
                    <dd className="font-semibold text-stone-900 text-right">
                      {statuses.join(', ')}
                    </dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-stone-100">
                    <dt className="text-stone-500">Social Category</dt>
                    <dd className="font-semibold text-stone-900">
                      {socialCategory || 'Not specified'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="mt-8 pt-6 border-t border-stone-200 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={step === 1 ? onCancel : handlePrevious}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{step === 1 ? 'Cancel' : 'Previous'}</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Profile Locally</span>
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
};
