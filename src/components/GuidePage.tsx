import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Download,
  Image as ImageIcon,
  LayoutTemplate,
  LogOut,
  Maximize2,
  Monitor,
  Moon,
  Smartphone,
  Sun,
  Type,
  X,
} from 'lucide-react';

interface GuidePageProps {
  darkMode: boolean;
  onToggleDark: () => void;
  onBackToStudio: () => void;
  onLogout: () => void;
  username?: string;
}

type ViewMode = 'both' | 'desktop' | 'mobile';

interface GuideStep {
  id: string;
  stepNumber: string;
  title: string;
  tabName: string;
  icon: React.ReactNode;
  summary: string;
  bullets: string[];
  tip: string;
  desktopImg: string;
  mobileImg: string;
}

const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'step-1',
    stepNumber: 'Step 01',
    title: 'Choose a Template & Aspect Ratio',
    tabName: 'Templates Tab',
    icon: <LayoutTemplate className="h-5 w-5" />,
    summary:
      'Start by selecting a news or sports template and setting the output dimensions for your target platform.',
    bullets: [
      'Open the Templates tab (left/right inspector on desktop, bottom bar on mobile).',
      'Pick from Breaking News, Live Scoreboard, Quote, or Photo-focused layouts.',
      'Select your Aspect Ratio: 4:5 Facebook (1080×1350 px), 1:1 Square (1080×1080 px), or 16:9 Wide (1280×720 px).',
      'On desktop, switch aspect ratios anytime from the top header bar; on mobile, switch directly inside the Templates tab.',
    ],
    tip: 'Use 4:5 Facebook for maximum feed height on Facebook & Instagram, and 16:9 Wide for YouTube thumbnails or web banners.',
    desktopImg: '/guide/desktop-templates.png',
    mobileImg: '/guide/mobile-templates.png',
  },
  {
    id: 'step-2',
    stepNumber: 'Step 02',
    title: 'Edit Headlines, Badges & Details',
    tabName: 'Text Tab',
    icon: <Type className="h-5 w-5" />,
    summary:
      'Customize your Bangla or English headline, highlighted accent line, category badge, timestamp, and social handles.',
    bullets: [
      'Category Label: Set the top badge text (e.g., ব্রেকিং নিউজ, স্পোর্টস, বা আপনার কাস্টম লেবেল).',
      'Headline & Highlight Line: Split your main headline into standard text and a bold accent-colored highlight line for visual impact.',
      'Date, Time, CTA & Source: Update the publish date/time, call-to-action (e.g., বিস্তারিত কমেন্টে), and photo credit.',
      'Scoreboard Fields: When using the Live Scoreboard template, fill in team names, scores, overs/status, and match summary.',
    ],
    tip: 'Keep headlines concise (2–3 lines) so they remain crisp and readable on mobile feeds.',
    desktopImg: '/guide/desktop-text.png',
    mobileImg: '/guide/mobile-text.png',
  },
  {
    id: 'step-3',
    stepNumber: 'Step 03',
    title: 'Customize Photo, Logo & Colors',
    tabName: 'Photo & Color Tab',
    icon: <ImageIcon className="h-5 w-5" />,
    summary:
      'Upload your own photo and brand logo, fine-tune framing, and apply curated color themes or custom brand colors.',
    bullets: [
      'Upload Photo: Choose any image from your device. Use Photo Zoom and Vertical Position sliders to frame the subject cleanly.',
      'Brand Logo: Toggle logo visibility on or off, or upload a custom PNG/JPG logo.',
      'Color Presets: Apply one-click palettes like Royal Blue, Emerald Teal, Breaking Red, Indigo Purple, Ocean Cyan, or Deep Green.',
      'Custom Colors: Fine-tune Primary, Secondary, and Accent hex colors individually to match your brand.',
    ],
    tip: 'High-contrast accent colors (yellow, cyan, or white on dark backgrounds) make highlighted headline lines stand out immediately.',
    desktopImg: '/guide/desktop-media.png',
    mobileImg: '/guide/mobile-media.png',
  },
  {
    id: 'step-4',
    stepNumber: 'Step 04',
    title: 'Export Your Photocard',
    tabName: 'Export Tab',
    icon: <Download className="h-5 w-5" />,
    summary:
      'Download your finished photocard at full native resolution in PNG, JPG, or SVG format.',
    bullets: [
      'Download PNG (Recommended): Lossless quality at full pixel resolution (1080×1350, 1080×1080, or 1280×720).',
      'Download JPG: Compressed file size for faster sharing on messaging apps.',
      'Download SVG: Scalable vector format for further editing in Illustrator or Figma.',
      'Quick Export: You can also click the blue Download PNG button in the top header bar from any tab.',
    ],
    tip: 'Your current card text, colors, and settings are automatically saved in your browser so you will not lose work on refresh.',
    desktopImg: '/guide/desktop-export.png',
    mobileImg: '/guide/mobile-export.png',
  },
];

export const GuidePage: React.FC<GuidePageProps> = ({
  darkMode,
  onToggleDark,
  onBackToStudio,
  onLogout,
  username,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('both');
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/site-logo.jpg"
              alt="ABU SADAT"
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-sm ring-2 ring-blue-600/20 dark:ring-sky-400/25"
            />
            <div className="truncate">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
                  Photocard Studio Guide
                </h1>
              </div>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                Step-by-step documentation for Desktop &amp; Mobile
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDark}
              title={darkMode ? 'Light Mode' : 'Dark Mode'}
              aria-label={darkMode ? 'Light Mode' : 'Dark Mode'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onBackToStudio}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Studio</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              title={username ? `Sign out (${username})` : 'Sign out'}
              aria-label="Sign out"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero / Intro */}
        <section className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-sky-300">
                <BookOpen className="h-3.5 w-3.5" />
                <span>User Documentation</span>
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                How to Generate a Photocard
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                Follow this 4-step workflow to create and export high-resolution news and sports photocards on
                both <strong>Desktop</strong> and <strong>Mobile</strong>. Click any screenshot below to zoom in.
              </p>
            </div>

            {/* Screenshot View Mode Switcher */}
            <div className="shrink-0">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Screenshot View
              </p>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setViewMode('both')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    viewMode === 'both'
                      ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  Side by Side
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('desktop')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    viewMode === 'desktop'
                      ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('mobile')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    viewMode === 'mobile'
                      ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Mobile
                </button>
              </div>
            </div>
          </div>

          {/* Quick Jump Pills & Output Sizes */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5 dark:border-slate-800">
            {GUIDE_STEPS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500/40 dark:hover:bg-slate-700"
              >
                <span className="text-blue-600 dark:text-sky-400">{s.stepNumber}:</span>
                <span>{s.tabName}</span>
              </a>
            ))}
          </div>
        </section>

        {/* Supported Aspect Ratios */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
              4:5 Facebook
            </p>
            <p className="mt-1 text-lg font-bold">1080 × 1350 px</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Recommended for Facebook &amp; Instagram vertical feed posts.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
              1:1 Square
            </p>
            <p className="mt-1 text-lg font-bold">1080 × 1080 px</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Balanced square format for all social media timelines.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
              16:9 Wide
            </p>
            <p className="mt-1 text-lg font-bold">1280 × 720 px</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ideal for YouTube thumbnails, X/Twitter, and website headers.
            </p>
          </div>
        </section>

        {/* Steps */}
        <div className="space-y-8">
          {GUIDE_STEPS.map((step) => (
            <section
              key={step.id}
              id={step.id}
              className="scroll-mt-20 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                  {step.icon}
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                    {step.stepNumber} · {step.tabName}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{step.title}</h3>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {step.summary}
              </p>

              <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {step.bullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-sky-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 rounded-xl border border-blue-200/70 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-sky-200">
                <strong>Pro Tip:</strong> {step.tip}
              </div>

              {/* Screenshots Grid */}
              <div
                className={`mt-6 grid gap-5 ${
                  viewMode === 'both' ? 'lg:grid-cols-[1.45fr_0.75fr]' : 'grid-cols-1'
                }`}
              >
                {(viewMode === 'both' || viewMode === 'desktop') && (
                  <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60">
                    <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Monitor className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                        Desktop View (1440×900)
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Maximize2 className="h-3 w-3" />
                        Click to zoom
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          src: step.desktopImg,
                          alt: `${step.title} — Desktop View`,
                        })
                      }
                      className="group relative block w-full cursor-zoom-in overflow-hidden bg-white dark:bg-slate-900"
                    >
                      <img
                        src={step.desktopImg}
                        alt={`${step.title} — Desktop View`}
                        loading="lazy"
                        className="h-auto w-full object-contain transition duration-200 group-hover:scale-[1.01]"
                      />
                    </button>
                  </div>
                )}

                {(viewMode === 'both' || viewMode === 'mobile') && (
                  <div className="mx-auto flex w-full max-w-[300px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 lg:max-w-none">
                    <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Smartphone className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                        Mobile View (390×844)
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Maximize2 className="h-3 w-3" />
                        Zoom
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          src: step.mobileImg,
                          alt: `${step.title} — Mobile View`,
                        })
                      }
                      className="group relative flex w-full cursor-zoom-in items-center justify-center overflow-hidden bg-slate-100 p-2 dark:bg-slate-900"
                    >
                      <img
                        src={step.mobileImg}
                        alt={`${step.title} — Mobile View`}
                        loading="lazy"
                        className="max-h-[420px] w-auto rounded-lg object-contain shadow-sm transition duration-200 group-hover:scale-[1.01]"
                      />
                    </button>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Additional Tips */}
        <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Helpful Controls &amp; Tips
          </h3>
          <div className="mt-4 grid gap-4 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white">Reset Template</p>
              <p className="mt-1 text-xs leading-relaxed">
                Click the Reset icon in the header bar at any time to restore the current template’s default text, photo, and colors.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white">Light &amp; Dark Mode</p>
              <p className="mt-1 text-xs leading-relaxed">
                Toggle the Sun/Moon icon in the header bar to switch the studio interface between light and dark themes.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white/80 px-4 py-3 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
        <button
          type="button"
          onClick={onBackToStudio}
          className="font-semibold text-blue-600 transition hover:underline dark:text-sky-400"
        >
          Back to Studio
        </button>
        <span className="mx-2 text-slate-300 dark:text-slate-700">·</span>
        <span>
          Developed by:{' '}
          <a
            href="https://hisam.beepsystems.com.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 transition hover:underline dark:text-sky-400"
          >
            Hisam Uddin
          </a>
        </span>
      </footer>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.alt}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] max-w-6xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200">
              <span>{lightbox.alt}</span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close preview"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[84dvh] overflow-auto p-3">
              <img src={lightbox.src} alt={lightbox.alt} className="mx-auto max-h-[80dvh] w-auto rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
