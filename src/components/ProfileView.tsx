import React, { useState } from 'react';
import { Check, Pencil, ShieldCheck } from 'lucide-react';
import {
  calculateAgeFromDob,
  calculateProfileCompletion,
  CITIZEN_STATUSES,
  EDUCATION_LEVELS,
  formatINR,
  formatRelativeDate,
  GENDER_OPTIONS,
  INDIAN_STATES,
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

interface ProfileViewProps {
  profile: CitizenProfile;
  onUpdateProfile: (profile: CitizenProfile) => void;
  onOpenWizard: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateProfile,
  onOpenWizard,
}) => {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile.fullName);
  const [dateOfBirth, setDateOfBirth] = useState(profile.dateOfBirth);
  const [gender, setGender] = useState<GenderOption>(profile.gender);
  const [state, setState] = useState(profile.state);
  const [district, setDistrict] = useState(profile.district);
  const [residenceType, setResidenceType] = useState<ResidenceType>(profile.residenceType);
  const [annualIncomeStr, setAnnualIncomeStr] = useState(String(profile.annualFamilyIncome));
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(profile.educationLevel);
  const [occupation, setOccupation] = useState(profile.occupation);
  const [statuses, setStatuses] = useState<CitizenStatus[]>(profile.statuses);
  const [socialCategory, setSocialCategory] = useState<SocialCategory>(profile.socialCategory);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const completion = calculateProfileCompletion(profile);
  const age = calculateAgeFromDob(profile.dateOfBirth);

  const startEdit = () => {
    setFullName(profile.fullName);
    setDateOfBirth(profile.dateOfBirth);
    setGender(profile.gender);
    setState(profile.state);
    setDistrict(profile.district);
    setResidenceType(profile.residenceType);
    setAnnualIncomeStr(String(profile.annualFamilyIncome));
    setEducationLevel(profile.educationLevel);
    setOccupation(profile.occupation);
    setStatuses([...profile.statuses]);
    setSocialCategory(profile.socialCategory);
    setError(null);
    setSavedNotice(false);
    setEditing(true);
  };

  const toggleStatus = (st: CitizenStatus) => {
    setStatuses((prev) => (prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st]));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    const parsedAge = calculateAgeFromDob(dateOfBirth);
    if (!dateOfBirth || parsedAge === null || parsedAge < 5 || parsedAge > 110) {
      setError('Enter a valid date of birth.');
      return;
    }
    if (!state || district.trim().length < 2) {
      setError('State and district are required.');
      return;
    }
    const parsedIncome = Number(annualIncomeStr);
    if (annualIncomeStr.trim() === '' || Number.isNaN(parsedIncome) || parsedIncome < 0) {
      setError('Enter a valid non-negative annual family income.');
      return;
    }
    if (occupation.trim().length < 2) {
      setError('Occupation is required.');
      return;
    }
    if (statuses.length === 0) {
      setError('Select at least one citizen status.');
      return;
    }

    onUpdateProfile({
      fullName: fullName.trim(),
      dateOfBirth,
      gender,
      state,
      district: district.trim(),
      residenceType,
      annualFamilyIncome: Math.round(parsedIncome),
      educationLevel,
      occupation: occupation.trim(),
      socialCategory,
      statuses,
      updatedAt: new Date().toISOString(),
    });

    setEditing(false);
    setError(null);
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">My Citizen Profile</h1>
          <p className="mt-1 text-sm text-stone-600">
            Used locally to compute deterministic scheme eligibility and pre-fill practice drafts.
          </p>
        </div>

        {!editing && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenWizard}
              className="px-3.5 py-2 text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Step-by-Step Wizard
            </button>
            <button
              type="button"
              onClick={startEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>
        )}
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-[#ECF4EF] border border-[#0F5132]/25 text-xs font-semibold text-[#0F5132]">
          Profile updated locally in your browser. Eligibility scores have been recalculated.
        </div>
      )}

      {!editing ? (
        <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200">
            <div>
              <h2 className="text-xl font-bold text-stone-900">{profile.fullName}</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Last updated {formatRelativeDate(profile.updatedAt)} · Profile completion{' '}
                <span className="font-mono font-semibold text-[#0F5132] tabular-nums">
                  {completion.percentage}%
                </span>
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-stone-600">
              <ShieldCheck className="w-4 h-4 text-[#0F5132]" />
              <span>No Aadhaar / sensitive ID stored</span>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-sm">
            {[
              ['Date of Birth & Age', `${profile.dateOfBirth} (${age ?? '—'} years)`],
              ['Gender', profile.gender],
              ['State / Union Territory', profile.state],
              ['District', profile.district],
              ['Residence Type', `${profile.residenceType} Area`],
              ['Annual Family Income', formatINR(profile.annualFamilyIncome)],
              ['Education Level', profile.educationLevel],
              ['Occupation / Study', profile.occupation],
              ['Citizen Status', profile.statuses.join(', ')],
              ['Social Category (Optional)', profile.socialCategory || 'Not specified'],
            ].map(([label, val]) => (
              <div key={label} className="pb-3 border-b border-stone-100">
                <dt className="text-xs text-stone-500">{label}</dt>
                <dd className="mt-1 font-semibold text-stone-900">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <h2 className="text-base font-bold text-stone-900">Edit Profile Details</h2>
          {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="pf-name" className="block text-xs font-semibold text-stone-700 mb-1">
                Full Name
              </label>
              <input
                id="pf-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-dob" className="block text-xs font-semibold text-stone-700 mb-1">
                Date of Birth
              </label>
              <input
                id="pf-dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-gender" className="block text-xs font-semibold text-stone-700 mb-1">
                Gender
              </label>
              <select
                id="pf-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as GenderOption)}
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
              <label htmlFor="pf-state" className="block text-xs font-semibold text-stone-700 mb-1">
                State / UT
              </label>
              <select
                id="pf-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-district" className="block text-xs font-semibold text-stone-700 mb-1">
                District
              </label>
              <input
                id="pf-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-residence" className="block text-xs font-semibold text-stone-700 mb-1">
                Residence Type
              </label>
              <select
                id="pf-residence"
                value={residenceType}
                onChange={(e) => setResidenceType(e.target.value as ResidenceType)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
              >
                <option value="Rural">Rural</option>
                <option value="Urban">Urban</option>
              </select>
            </div>

            <div>
              <label htmlFor="pf-income" className="block text-xs font-semibold text-stone-700 mb-1">
                Annual Family Income (INR)
              </label>
              <input
                id="pf-income"
                type="number"
                min={0}
                value={annualIncomeStr}
                onChange={(e) => setAnnualIncomeStr(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-edu" className="block text-xs font-semibold text-stone-700 mb-1">
                Education Level
              </label>
              <select
                id="pf-edu"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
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
              <label htmlFor="pf-occ" className="block text-xs font-semibold text-stone-700 mb-1">
                Occupation / Course
              </label>
              <input
                id="pf-occ"
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-cat" className="block text-xs font-semibold text-stone-700 mb-1">
                Social Category (Optional)
              </label>
              <select
                id="pf-cat"
                value={socialCategory}
                onChange={(e) => setSocialCategory(e.target.value as SocialCategory)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
              >
                {SOCIAL_CATEGORIES.map((c) => (
                  <option key={c.label} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-stone-700 mb-2">
              Citizen Status (Select all that apply)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {CITIZEN_STATUSES.map((st) => {
                const active = statuses.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleStatus(st)}
                    className={`px-3 py-2.5 text-xs font-semibold rounded-lg border flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#ECF4EF] border-[#0F5132] text-[#0F5132]'
                        : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <span>{st}</span>
                    {active && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
