import type {
  CitizenProfile,
  CitizenStatus,
  DocumentCategory,
  EducationLevel,
  GenderOption,
  SchemeCategory,
  SocialCategory,
} from '../types';

export const INDIAN_STATES: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const EDUCATION_LEVELS: EducationLevel[] = [
  'No Formal Education',
  'Below 10th',
  '10th Pass',
  '12th Pass',
  'Diploma / ITI',
  'Undergraduate',
  'Postgraduate & Above',
];

export const EDUCATION_RANK: Record<EducationLevel, number> = {
  'No Formal Education': 0,
  'Below 10th': 1,
  '10th Pass': 2,
  '12th Pass': 3,
  'Diploma / ITI': 4,
  Undergraduate: 5,
  'Postgraduate & Above': 6,
};

export const GENDER_OPTIONS: GenderOption[] = [
  'Female',
  'Male',
  'Other',
  'Prefer not to say',
];

export const SOCIAL_CATEGORIES: { value: SocialCategory; label: string }[] = [
  { value: '', label: 'Prefer not to specify (Optional)' },
  { value: 'General', label: 'General' },
  { value: 'OBC', label: 'OBC (Other Backward Class)' },
  { value: 'SC', label: 'SC (Scheduled Caste)' },
  { value: 'ST', label: 'ST (Scheduled Tribe)' },
  { value: 'EWS', label: 'EWS (Economically Weaker Section)' },
  { value: 'Minority', label: 'Minority Community' },
];

export const CITIZEN_STATUSES: CitizenStatus[] = [
  'Student',
  'Farmer',
  'Business / Entrepreneur',
  'Salaried / Employed',
  'Self-Employed / Unorganised',
  'Job Seeker',
];

export const DOCUMENT_CATEGORIES: DocumentCategory[] = [
  'Aadhaar',
  'Income Certificate',
  'Domicile',
  'Marksheet',
  'Photograph',
  'Signature',
  'Other',
];

export const SCHEME_CATEGORIES: SchemeCategory[] = [
  'Central Government',
  'State Government',
  'Student Scholarships',
  'Women Empowerment',
  'Farmer Assistance',
  'Employment',
  'Entrepreneurship & Startups',
  'Financial Assistance',
];

export function calculateAgeFromDob(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatRelativeDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateProfileCompletion(profile: CitizenProfile | null): {
  percentage: number;
  missingFields: string[];
} {
  if (!profile) {
    return { percentage: 0, missingFields: ['Complete onboarding profile'] };
  }
  const checks: { label: string; filled: boolean }[] = [
    { label: 'Full Name', filled: profile.fullName.trim().length > 1 },
    { label: 'Date of Birth', filled: Boolean(calculateAgeFromDob(profile.dateOfBirth) !== null) },
    { label: 'Gender', filled: Boolean(profile.gender) },
    { label: 'State', filled: Boolean(profile.state) },
    { label: 'District', filled: profile.district.trim().length > 1 },
    { label: 'Annual Family Income', filled: Number.isFinite(profile.annualFamilyIncome) && profile.annualFamilyIncome >= 0 },
    { label: 'Education Level', filled: Boolean(profile.educationLevel) },
    { label: 'Occupation', filled: profile.occupation.trim().length > 1 },
    { label: 'Residence Type', filled: Boolean(profile.residenceType) },
    { label: 'Citizen Status', filled: profile.statuses.length > 0 },
    { label: 'Social Category (Optional)', filled: Boolean(profile.socialCategory) },
  ];

  const filledCount = checks.filter((c) => c.filled).length;
  const missingFields = checks.filter((c) => !c.filled).map((c) => c.label);
  return {
    percentage: Math.round((filledCount / checks.length) * 100),
    missingFields,
  };
}

export const SAMPLE_CITIZEN_PROFILE: CitizenProfile = {
  fullName: 'Ananya Deshmukh',
  dateOfBirth: '2003-08-14',
  gender: 'Female',
  state: 'Maharashtra',
  district: 'Pune',
  annualFamilyIncome: 220000,
  educationLevel: 'Undergraduate',
  occupation: 'B.Sc. Agriculture Student',
  socialCategory: 'OBC',
  residenceType: 'Rural',
  statuses: ['Student', 'Farmer'],
  updatedAt: new Date().toISOString(),
};
