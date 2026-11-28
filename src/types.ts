export type GenderOption = 'Female' | 'Male' | 'Other' | 'Prefer not to say';

export type EducationLevel =
  | 'No Formal Education'
  | 'Below 10th'
  | '10th Pass'
  | '12th Pass'
  | 'Diploma / ITI'
  | 'Undergraduate'
  | 'Postgraduate & Above';

export type SocialCategory = '' | 'General' | 'OBC' | 'SC' | 'ST' | 'EWS' | 'Minority';

export type ResidenceType = 'Rural' | 'Urban';

export type CitizenStatus =
  | 'Student'
  | 'Farmer'
  | 'Business / Entrepreneur'
  | 'Salaried / Employed'
  | 'Self-Employed / Unorganised'
  | 'Job Seeker';

export type DocumentCategory =
  | 'Aadhaar'
  | 'Income Certificate'
  | 'Domicile'
  | 'Marksheet'
  | 'Photograph'
  | 'Signature'
  | 'Other';

export type SchemeCategory =
  | 'Central Government'
  | 'State Government'
  | 'Student Scholarships'
  | 'Women Empowerment'
  | 'Farmer Assistance'
  | 'Employment'
  | 'Entrepreneurship & Startups'
  | 'Financial Assistance';

export interface CitizenProfile {
  fullName: string;
  dateOfBirth: string;
  gender: GenderOption;
  state: string;
  district: string;
  annualFamilyIncome: number;
  educationLevel: EducationLevel;
  occupation: string;
  socialCategory: SocialCategory;
  residenceType: ResidenceType;
  statuses: CitizenStatus[];
  updatedAt: string;
}

export interface SchemeRequiredDocument {
  label: string;
  vaultCategory: DocumentCategory;
  mandatory: boolean;
}

export interface SchemeEligibilityRules {
  minAge?: number;
  maxAge?: number;
  genders?: GenderOption[];
  states: string[]; // ['All India'] or specific state names
  maxAnnualIncome?: number; // in INR
  minEducationLevel?: EducationLevel;
  allowedEducationLevels?: EducationLevel[];
  residenceTypes?: ResidenceType[];
  requiredStatuses?: CitizenStatus[];
  socialCategories?: SocialCategory[];
  strictSocialCategory?: boolean;
}

export interface Scheme {
  id: string;
  name: string;
  shortName: string;
  department: string;
  level: 'Central' | 'State';
  primaryCategory: SchemeCategory;
  categories: SchemeCategory[];
  description: string;
  benefits: string[];
  eligibilitySummary: string[];
  incomeNote: string;
  stateApplicability: string;
  requiredDocuments: SchemeRequiredDocument[];
  applicationProcess: string[];
  officialUrl: string;
  urlStatus: 'verified' | 'unverified_sample';
  recordNotice?: string;
  rules: SchemeEligibilityRules;
}

export type EligibilityVerdict = 'Likely Eligible' | 'Potentially Eligible' | 'Not Eligible';

export interface DocumentCheckItem {
  label: string;
  vaultCategory: DocumentCategory;
  mandatory: boolean;
  availableInVault: boolean;
  matchedDocName?: string;
}

export interface EligibilityResult {
  schemeId: string;
  verdict: EligibilityVerdict;
  matchScore: number; // 0 to 100 deterministic ratio
  matchedConditions: string[];
  missingRequirements: string[];
  ineligibilityReasons: string[];
  documentChecks: DocumentCheckItem[];
  readyDocumentCount: number;
  totalDocumentCount: number;
}

export interface StoredDocument {
  id: string;
  name: string;
  category: DocumentCategory;
  mimeType: string;
  size: number;
  dataUrl: string;
  uploadedAt: string;
}

export interface SubmittedApplication {
  referenceId: string;
  schemeId: string;
  schemeName: string;
  department: string;
  applicantName: string;
  submittedAt: string;
  status: 'Demo Submitted';
  attachedDocuments: {
    name: string;
    category: DocumentCategory;
  }[];
  missingDocuments: string[];
  formData: {
    fullName: string;
    dateOfBirth: string;
    gender: string;
    state: string;
    district: string;
    residenceType: string;
    annualFamilyIncome: string;
    educationLevel: string;
    occupation: string;
    socialCategory: string;
    mobileNumber: string;
    emailAddress: string;
    bankAccountHolder: string;
    additionalNotes: string;
  };
}

export interface ActivityEntry {
  id: string;
  type: 'profile' | 'bookmark' | 'document' | 'image_tool' | 'application';
  title: string;
  detail: string;
  timestamp: string;
}

export type WorkspaceSection =
  | 'dashboard'
  | 'discover'
  | 'eligibility'
  | 'documents'
  | 'assistant'
  | 'profile'
  | 'settings';

export type AppView = 'landing' | 'onboarding' | 'workspace';
