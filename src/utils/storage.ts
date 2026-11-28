import type { ActivityEntry, CitizenProfile, SubmittedApplication } from '../types';
import { clearAllStoredDocuments } from './indexedDb';

const KEYS = {
  PROFILE: 'yojnasetu_citizen_profile_v1',
  BOOKMARKS: 'yojnasetu_saved_schemes_v1',
  APPLICATIONS: 'yojnasetu_demo_applications_v1',
  ACTIVITIES: 'yojnasetu_activity_log_v1',
} as const;

export function loadCitizenProfile(): CitizenProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.PROFILE);
    if (!raw) return null;
    return JSON.parse(raw) as CitizenProfile;
  } catch {
    return null;
  }
}

export function saveCitizenProfile(profile: CitizenProfile): void {
  localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export function loadSavedSchemeIds(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.BOOKMARKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedSchemeIds(ids: string[]): void {
  localStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(ids));
}

export function loadSubmittedApplications(): SubmittedApplication[] {
  try {
    const raw = localStorage.getItem(KEYS.APPLICATIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSubmittedApplications(apps: SubmittedApplication[]): void {
  localStorage.setItem(KEYS.APPLICATIONS, JSON.stringify(apps));
}

export function loadActivityLog(): ActivityEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.ACTIVITIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveActivityLog(entries: ActivityEntry[]): void {
  localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(entries.slice(0, 30)));
}

export async function clearAllLocalUserData(): Promise<void> {
  Object.values(KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  });
  await clearAllStoredDocuments();
}
