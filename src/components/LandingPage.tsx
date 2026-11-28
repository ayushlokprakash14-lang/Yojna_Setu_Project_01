import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FolderLock,
  Image as ImageIcon,
  Landmark,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from './BrandLogo';
import type { CitizenProfile, Scheme } from '../types';

interface LandingPageProps {
  existingProfile: CitizenProfile | null;
  schemes: Scheme[];
  onGetStarted: () => void;
  onGoToDashboard: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_yojnasetu_civic_1795847804627.jpg';
const ASSIST_IMAGE = '/src/assets/images/civic_citizens_assistance_1795847808031.jpg';

export const LandingPage: React.FC<LandingPageProps> = ({
  existingProfile,
  schemes,
  onGetStarted,
  onGoToDashboard,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [assistImgFailed, setAssistImgFailed] = useState(false);

  const centralCount = schemes.filter((s) => s.level === 'Central').length;
  const stateCount = schemes.filter((s) => s.level === 'State').length;

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-7 h-7 shrink-0" />
            <span>YojnaSetu</span>
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
          >
            <a
              href="#how-it-works"
              className="hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#coverage"
              className="hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0"
            >
              Schemes
            </a>
            <a
              href="#privacy"
              className="hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0"
            >
              Privacy
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={existingProfile ? onGoToDashboard : onGetStarted}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{existingProfile ? 'Open Dashboard' : 'Get Started'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="bg-white border-b border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#C85A17] mb-3">
                  YojnaSetu · Bridging Citizens to Government Benefits
                </p>
                <h1 className="text-[clamp(2.25rem,4vw,3.4rem)] font-extrabold tracking-tight text-stone-900 leading-[1.1] text-balance">
                  Find eligible government schemes and prepare applications on your own device.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
                  Enter your basic citizen profile once to check deterministic eligibility across
                  central and state schemes, organize documents privately in your browser, resize
                  photos and signatures, and draft pre-filled applications.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{existingProfile ? 'Update Citizen Profile' : 'Get Started'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  {existingProfile ? (
                    <button
                      type="button"
                      onClick={onGoToDashboard}
                      className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Continue as {existingProfile.fullName.split(' ')[0]}</span>
                    </button>
                  ) : (
                    <a
                      href="#how-it-works"
                      className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-stone-700 hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>See how it works</span>
                    </a>
                  )}
                </div>

                <p className="mt-6 text-xs text-stone-500 leading-relaxed">
                  No Aadhaar number required · Stored locally in your browser · No external AI or
                  third-party data uploads
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-stone-200 bg-stone-100 relative">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Indian citizens consulting digital public scheme information at a modern facilitation center"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#ECF4EF]">
                      <Landmark className="w-12 h-12 text-[#0F5132] mb-3" />
                      <p className="text-base font-semibold text-stone-900">
                        Citizen Facilitation Platform
                      </p>
                      <p className="text-sm text-stone-600 mt-1 max-w-xs">
                        Structured Indian scheme discovery and browser-local document preparation.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-width 4-column proof strip below hero split */}
            <div className="mt-12 pt-8 border-t border-stone-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-2xl font-bold text-[#0F5132] font-mono tabular-nums">
                  {schemes.length}
                </p>
                <p className="text-sm font-semibold text-stone-900 mt-1">
                  Curated Schemes ({centralCount} Central, {stateCount} State)
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  Scholarships, farmers, women, employment & startups
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#0F5132] font-mono tabular-nums">100%</p>
                <p className="text-sm font-semibold text-stone-900 mt-1">
                  Deterministic Rule Engine
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  Transparent rule checks with zero guesswork
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#C85A17] font-mono tabular-nums">0 KB</p>
                <p className="text-sm font-semibold text-stone-900 mt-1">
                  Sent to External Servers
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  Profile & documents remain inside your browser
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-stone-900 font-mono tabular-nums">200×230</p>
                <p className="text-sm font-semibold text-stone-900 mt-1">
                  Built-In Image Presets
                </p>
                <p className="text-xs text-stone-500 mt-0.5">
                  Canvas-based photo & signature resizing offline
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0F5132]">How It Works</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 text-balance">
                Four structured steps from citizen profile to application readiness.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Create Citizen Profile',
                  body: 'Fill a quick multi-step form with age, state, household income, education, and occupation. No Aadhaar number or sensitive ID is asked.',
                },
                {
                  step: '02',
                  title: 'Check Deterministic Eligibility',
                  body: 'Compare your profile against each scheme rule. See exactly which criteria match, what is missing, and why any scheme does not qualify.',
                },
                {
                  step: '03',
                  title: 'Prepare & Resize Documents',
                  body: 'Store supporting PDFs and images locally in your Document Vault and use the browser Canvas processor for passport photo or signature sizing.',
                },
                {
                  step: '04',
                  title: 'Autofill & Preview Application',
                  body: 'Generate an editable pre-filled application form, spot missing documents immediately, preview every field, and practice a simulated submission.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-sm font-semibold text-[#C85A17] tabular-nums">
                      {item.step}.
                    </span>
                    <h3 className="mt-3 text-lg font-bold text-stone-900">{item.title}</h3>
                    <p className="mt-2.5 text-sm text-stone-600 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Key Features (Asymmetric layout with editorial image) */}
        <section id="features" className="py-16 lg:py-20 bg-white border-y border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#0F5132]">Core Capabilities</p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 text-balance">
                    Practical tools built for everyday Indian applicants.
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-stone-600 leading-relaxed">
                    Government portals often require hunting across separate ministries, decoding
                    PDF circulars, and compressing images to strict pixel limits. YojnaSetu brings
                    those preparation tasks into one local workspace.
                  </p>
                </div>

                <div className="mt-8 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 aspect-[4/3]">
                  {!assistImgFailed ? (
                    <img
                      src={ASSIST_IMAGE}
                      alt="Indian student and farmer organizing scheme folders and reviewing eligibility on a laptop"
                      referrerPolicy="no-referrer"
                      onError={() => setAssistImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FDF2EA]">
                      <FileCheck2 className="w-10 h-10 text-[#C85A17] mb-2" />
                      <p className="text-sm font-semibold text-stone-900">
                        Document & Eligibility Workspace
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="border border-stone-200 rounded-xl p-6 bg-[#F7F8F6]">
                  <Search className="w-5 h-5 text-[#0F5132]" />
                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    Multi-Filter Scheme Discovery
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                    Search across central and state schemes by name, category, state applicability,
                    family income ceiling, and education level. Verified official links and sample
                    records are clearly distinguished.
                  </p>
                </div>

                <div className="border border-stone-200 rounded-xl p-6 bg-[#F7F8F6]">
                  <CheckCircle2 className="w-5 h-5 text-[#0F5132]" />
                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    Transparent Eligibility Checker
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                    Every scheme receives a deterministic status — Likely Eligible, Potentially
                    Eligible, or Not Eligible — along with exact matched rules, missing fields, and
                    disqualifying conditions.
                  </p>
                </div>

                <div className="border border-stone-200 rounded-xl p-6 bg-[#F7F8F6]">
                  <FolderLock className="w-5 h-5 text-[#C85A17]" />
                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    On-Device Document Vault
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                    Organize PDF, JPG, and PNG files by category (Income Certificate, Domicile,
                    Marksheet, Photograph, Signature, and more). Stored locally in your browser's
                    IndexedDB with instant previews.
                  </p>
                </div>

                <div className="border border-stone-200 rounded-xl p-6 bg-[#F7F8F6]">
                  <ImageIcon className="w-5 h-5 text-[#C85A17]" />
                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    Browser Canvas Image Processor
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                    Resize and compress photographs and signatures completely offline using Canvas
                    APIs, with example 200×230 px passport and 140×60 px signature presets and
                    live size reduction metrics.
                  </p>
                </div>

                <div className="sm:col-span-2 border border-stone-200 rounded-xl p-6 bg-[#ECF4EF]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">
                      Autofilled Application Assistant (Simulated Practice Flow)
                    </h3>
                    <p className="mt-1.5 text-sm text-stone-700 leading-relaxed max-w-xl">
                      Select any scheme to autofill form details from your profile, cross-check
                      missing documents against your Vault, review a structured preview, and
                      generate a local demo application reference.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={existingProfile ? onGoToDashboard : onGetStarted}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    <span>Try Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scheme Coverage Preview */}
        <section id="coverage" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#0F5132]">Scheme Coverage</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
                  Representative schemes across major citizen categories.
                </h2>
              </div>
              <button
                type="button"
                onClick={existingProfile ? onGoToDashboard : onGetStarted}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F5132] hover:text-[#0B3D26] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Check your eligibility across all {schemes.length} schemes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {schemes.slice(0, 6).map((scheme) => (
                <div
                  key={scheme.id}
                  className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-stone-500">
                      {scheme.primaryCategory} · {scheme.stateApplicability}
                    </p>
                    <h3 className="mt-2 text-base font-bold text-stone-900 leading-snug">
                      {scheme.name}
                    </h3>
                    <p className="mt-2 text-sm text-stone-600 line-clamp-2">{scheme.description}</p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-stone-100 text-xs text-stone-500">
                    {scheme.department}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy-First Commitment */}
        <section id="privacy" className="py-16 lg:py-20 bg-[#0F5132] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4A261]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Privacy-First Design</span>
                </div>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance">
                  Your citizen profile and documents never leave your browser.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-emerald-100 leading-relaxed">
                  YojnaSetu runs entirely client-side with zero mandatory accounts, zero paid cloud
                  databases, and zero transmission of personal files to external servers or AI
                  services.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="border border-white/15 rounded-xl p-5 bg-white/5">
                  <h3 className="text-base font-bold text-white">Local Browser Storage Only</h3>
                  <p className="mt-2 text-sm text-emerald-100/90 leading-relaxed">
                    Profiles, bookmarks, and demo applications are saved in LocalStorage; uploaded
                    documents are saved in your browser's IndexedDB.
                  </p>
                </div>
                <div className="border border-white/15 rounded-xl p-5 bg-white/5">
                  <h3 className="text-base font-bold text-white">No Aadhaar Numbers Collected</h3>
                  <p className="mt-2 text-sm text-emerald-100/90 leading-relaxed">
                    The profile and application forms never ask for raw Aadhaar numbers, PAN
                    numbers, or bank account credentials.
                  </p>
                </div>
                <div className="border border-white/15 rounded-xl p-5 bg-white/5">
                  <h3 className="text-base font-bold text-white">No Cloud AI Document Scanning</h3>
                  <p className="mt-2 text-sm text-emerald-100/90 leading-relaxed">
                    All eligibility rules are deterministic TypeScript checks and image resizing runs
                    through native browser Canvas APIs.
                  </p>
                </div>
                <div className="border border-white/15 rounded-xl p-5 bg-white/5">
                  <h3 className="text-base font-bold text-white">Honest Storage & Instant Wipe</h3>
                  <p className="mt-2 text-sm text-emerald-100/90 leading-relaxed">
                    We do not make false encryption claims. You can inspect storage usage and erase
                    all locally saved data anytime in Settings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-stone-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 font-bold text-stone-900">
              <BrandMark className="w-6 h-6" />
              <span>YojnaSetu</span>
            </div>
            <p className="mt-2 text-xs text-stone-500 max-w-xl leading-relaxed">
              Bridging Citizens to Government Benefits. Independent GovTech hackathon MVP built for
              educational and citizen-assistance demonstration. Not affiliated with any government
              ministry; always verify final eligibility and submit applications on official
              government portals.
            </p>
          </div>
          <div className="flex items-center gap-6 text-sm text-stone-600 shrink-0">
            <a href="#how-it-works" className="hover:text-[#0F5132] transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-[#0F5132] transition-colors">
              Features
            </a>
            <a href="#privacy" className="hover:text-[#0F5132] transition-colors">
              Privacy
            </a>
            <button
              type="button"
              onClick={existingProfile ? onGoToDashboard : onGetStarted}
              className="font-semibold text-[#0F5132] hover:text-[#0B3D26] cursor-pointer"
            >
              {existingProfile ? 'Dashboard' : 'Get Started'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
