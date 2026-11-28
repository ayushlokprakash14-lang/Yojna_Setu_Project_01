import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Compass,
  FolderLock,
  Home,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  User,
  X,
} from 'lucide-react';
import rawSchemes from './data/schemes.json';
import { evaluateEligibility } from './utils/eligibilityEngine';
import {
  deleteStoredDocument,
  getAllStoredDocuments,
  saveStoredDocument,
} from './utils/indexedDb';
import {
  clearAllLocalUserData,
  loadActivityLog,
  loadCitizenProfile,
  loadSavedSchemeIds,
  loadSubmittedApplications,
  saveActivityLog,
  saveCitizenProfile,
  saveSavedSchemeIds,
  saveSubmittedApplications,
} from './utils/storage';
import type {
  ActivityEntry,
  AppView,
  CitizenProfile,
  EligibilityResult,
  Scheme,
  StoredDocument,
  SubmittedApplication,
  WorkspaceSection,
} from './types';
import { ApplicationAssistantView } from './components/ApplicationAssistantView';
import { BrandMark } from './components/BrandLogo';
import { DashboardView } from './components/DashboardView';
import { DocumentVaultView } from './components/DocumentVaultView';
import { EligibilityCheckerView } from './components/EligibilityCheckerView';
import { LandingPage } from './components/LandingPage';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProfileView } from './components/ProfileView';
import { SchemeDiscoveryView } from './components/SchemeDiscoveryView';
import { SettingsView } from './components/SettingsView';

const SCHEMES: Scheme[] = rawSchemes as Scheme[];

const NAV_ITEMS: {
  id: WorkspaceSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover Schemes', icon: Compass },
  { id: 'eligibility', label: 'Eligibility Checker', icon: CheckCircle2 },
  { id: 'documents', label: 'Document Vault', icon: FolderLock },
  { id: 'assistant', label: 'Application Assistant', icon: ClipboardList },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [profile, setProfile] = useState<CitizenProfile | null>(() => loadCitizenProfile());
  const [view, setView] = useState<AppView>(() => (loadCitizenProfile() ? 'workspace' : 'landing'));
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>(() => loadSavedSchemeIds());
  const [applications, setApplications] = useState<SubmittedApplication[]>(() =>
    loadSubmittedApplications()
  );
  const [activities, setActivities] = useState<ActivityEntry[]>(() => loadActivityLog());
  const [documents, setDocuments] = useState<StoredDocument[]>([]);

  // Deep-link states within sections
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);
  const [assistantSchemeId, setAssistantSchemeId] = useState<string | null>(null);
  const [documentTabKey, setDocumentTabKey] = useState<'vault' | 'processor'>('vault');
  const [documentTabNonce, setDocumentTabNonce] = useState(0);

  // Hydrate documents from IndexedDB on mount
  useEffect(() => {
    let active = true;
    getAllStoredDocuments()
      .then((docs) => {
        if (active) setDocuments(docs);
      })
      .catch(() => {
        // Handled by fallback inside indexedDb utility
      });
    return () => {
      active = false;
    };
  }, []);

  const addActivity = (type: ActivityEntry['type'], title: string, detail: string) => {
    const entry: ActivityEntry = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      detail,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => {
      const next = [entry, ...prev].slice(0, 30);
      saveActivityLog(next);
      return next;
    });
  };

  // Deterministic Eligibility Map computed across all schemes
  const eligibilityMap = useMemo<Record<string, EligibilityResult>>(() => {
    const map: Record<string, EligibilityResult> = {};
    SCHEMES.forEach((scheme) => {
      map[scheme.id] = evaluateEligibility(profile, scheme, documents);
    });
    return map;
  }, [profile, documents]);

  const handleSaveProfile = (nextProfile: CitizenProfile) => {
    const isFirstTime = !profile;
    saveCitizenProfile(nextProfile);
    setProfile(nextProfile);
    addActivity(
      'profile',
      isFirstTime ? 'Created Citizen Profile' : 'Updated Citizen Profile',
      `${nextProfile.fullName} · ${nextProfile.district}, ${nextProfile.state}`
    );
    setView('workspace');
    if (isFirstTime) {
      setActiveSection('dashboard');
    }
  };

  const handleToggleBookmark = (schemeId: string) => {
    const scheme = SCHEMES.find((s) => s.id === schemeId);
    setSavedSchemeIds((prev) => {
      const exists = prev.includes(schemeId);
      const next = exists ? prev.filter((id) => id !== schemeId) : [schemeId, ...prev];
      saveSavedSchemeIds(next);
      if (scheme) {
        addActivity(
          'bookmark',
          exists ? 'Removed Saved Scheme' : 'Bookmarked Scheme',
          scheme.shortName
        );
      }
      return next;
    });
  };

  const handleUploadDocument = async (doc: StoredDocument) => {
    await saveStoredDocument(doc);
    setDocuments((prev) => [doc, ...prev.filter((d) => d.id !== doc.id)]);
    addActivity('document', 'Added Document to Vault', `${doc.category} · ${doc.name}`);
  };

  const handleDeleteDocument = async (docId: string) => {
    const target = documents.find((d) => d.id === docId);
    await deleteStoredDocument(docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (target) {
      addActivity('document', 'Deleted Document', `${target.category} · ${target.name}`);
    }
  };

  const handleSubmitApplication = (submission: SubmittedApplication) => {
    setApplications((prev) => {
      const next = [submission, ...prev];
      saveSubmittedApplications(next);
      return next;
    });
    addActivity(
      'application',
      'Saved Simulated Application',
      `${submission.referenceId} · ${submission.schemeName}`
    );
  };

  const handleClearAllData = async () => {
    await clearAllLocalUserData();
    setProfile(null);
    setSavedSchemeIds([]);
    setApplications([]);
    setActivities([]);
    setDocuments([]);
    setSelectedSchemeId(null);
    setAssistantSchemeId(null);
    setActiveSection('dashboard');
    setView('landing');
  };

  const navigateSection = (section: WorkspaceSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    if (section !== 'discover') {
      setSelectedSchemeId(null);
    }
  };

  const openSchemeDetail = (schemeId: string) => {
    setSelectedSchemeId(schemeId);
    setActiveSection('discover');
    setMobileMenuOpen(false);
  };

  const openApplicationAssistant = (schemeId: string) => {
    setAssistantSchemeId(schemeId);
    setActiveSection('assistant');
    setMobileMenuOpen(false);
  };

  const openImageProcessor = () => {
    setDocumentTabKey('processor');
    setDocumentTabNonce((n) => n + 1);
    setActiveSection('documents');
    setMobileMenuOpen(false);
  };

  // Landing Page View
  if (view === 'landing') {
    return (
      <LandingPage
        existingProfile={profile}
        schemes={SCHEMES}
        onGetStarted={() => setView('onboarding')}
        onGoToDashboard={() => {
          setView('workspace');
          setActiveSection('dashboard');
        }}
      />
    );
  }

  // Onboarding View (or fallback if no profile yet)
  if (view === 'onboarding' || !profile) {
    return (
      <OnboardingFlow
        initialProfile={profile}
        onComplete={handleSaveProfile}
        onCancel={() => setView(profile ? 'workspace' : 'landing')}
      />
    );
  }

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection);

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900 flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-white border-r border-stone-200 shrink-0 transition-all duration-150 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-stone-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigateSection('dashboard')}
            className="flex items-center gap-2.5 font-bold text-stone-900 overflow-hidden cursor-pointer"
          >
            <BrandMark className="w-7 h-7 shrink-0" />
            {!sidebarCollapsed && (
              <span className="text-base tracking-tight whitespace-nowrap">YojnaSetu</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={sidebarCollapsed ? item.label : undefined}
                onClick={() => {
                  if (item.id === 'documents') {
                    setDocumentTabKey('vault');
                    setDocumentTabNonce((n) => n + 1);
                  }
                  navigateSection(item.id);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#ECF4EF] text-[#0F5132] font-semibold'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-stone-200">
          <button
            type="button"
            onClick={() => setView('landing')}
            title={sidebarCollapsed ? 'Landing Page' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Back to Landing Page</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-stone-900/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-stone-200">
            <div className="h-16 px-4 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5 font-bold text-stone-900">
                <BrandMark className="w-7 h-7" />
                <span>YojnaSetu</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'documents') {
                        setDocumentTabKey('vault');
                        setDocumentTabNonce((n) => n + 1);
                      }
                      navigateSection(item.id);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-[#ECF4EF] text-[#0F5132] font-semibold'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setView('landing');
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                <Home className="w-4 h-4" />
                <span>Back to Landing Page</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Contextual Workspace Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-stone-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 -ml-2 rounded-lg text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-stone-400 hidden sm:inline">YojnaSetu</span>
              <span className="text-stone-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-stone-900 truncate">
                {currentNav?.label ?? 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigateSection('profile')}
              className="text-xs font-medium text-stone-600 hover:text-[#0F5132] truncate max-w-[180px] sm:max-w-xs cursor-pointer"
            >
              {profile.fullName} · {profile.state}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              profile={profile}
              schemes={SCHEMES}
              eligibilityMap={eligibilityMap}
              savedSchemeIds={savedSchemeIds}
              documents={documents}
              applications={applications}
              activities={activities}
              onNavigate={navigateSection}
              onOpenImageTool={openImageProcessor}
              onSelectScheme={openSchemeDetail}
              onStartApplication={openApplicationAssistant}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {activeSection === 'discover' && (
            <SchemeDiscoveryView
              profile={profile}
              schemes={SCHEMES}
              eligibilityMap={eligibilityMap}
              savedSchemeIds={savedSchemeIds}
              selectedSchemeId={selectedSchemeId}
              onSelectScheme={setSelectedSchemeId}
              onToggleBookmark={handleToggleBookmark}
              onStartApplication={openApplicationAssistant}
              onOpenDocuments={() => navigateSection('documents')}
            />
          )}

          {activeSection === 'eligibility' && (
            <EligibilityCheckerView
              profile={profile}
              schemes={SCHEMES}
              eligibilityMap={eligibilityMap}
              onSelectScheme={openSchemeDetail}
              onStartApplication={openApplicationAssistant}
              onOpenDocuments={() => navigateSection('documents')}
              onEditProfile={() => navigateSection('profile')}
            />
          )}

          {activeSection === 'documents' && (
            <DocumentVaultView
              key={`${documentTabKey}-${documentTabNonce}`}
              documents={documents}
              initialTab={documentTabKey}
              onUploadDocument={handleUploadDocument}
              onDeleteDocument={handleDeleteDocument}
              onLogToolUse={(detail) => addActivity('image_tool', 'Processed Image Locally', detail)}
            />
          )}

          {activeSection === 'assistant' && (
            <ApplicationAssistantView
              profile={profile}
              schemes={SCHEMES}
              eligibilityMap={eligibilityMap}
              documents={documents}
              applications={applications}
              initialSchemeId={assistantSchemeId}
              onSubmitApplication={handleSubmitApplication}
              onOpenDocuments={() => navigateSection('documents')}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileView
              profile={profile}
              onUpdateProfile={handleSaveProfile}
              onOpenWizard={() => setView('onboarding')}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              profile={profile}
              savedSchemeIds={savedSchemeIds}
              documents={documents}
              applications={applications}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
