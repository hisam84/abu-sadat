import { useEffect, useRef, useState } from 'react';
import { EditorPanel, EditorTab } from './components/EditorPanel';
import { GuidePage } from './components/GuidePage';
import { HeaderBar } from './components/HeaderBar';
import { LoginGate } from './components/LoginGate';
import { PhotocardSvg } from './components/PhotocardSvg';
import { ASPECT_RATIOS, createInitialState, getTemplateMeta } from './data/templates';
import { AspectRatio, PhotocardState, TemplateId } from './types/photocard';
import { AuthUser, fetchCurrentUser, logoutSession } from './utils/auth';
import { exportPhotocard } from './utils/exportCard';

const STORAGE_KEY = 'photocard_studio_v3';

export function App() {
  const [state, setState] = useState<PhotocardState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PhotocardState>;
        return { ...createInitialState(parsed.templateId ?? 'ct_breaking'), ...parsed };
      }
    } catch {
      // Ignore storage errors
    }
    return createInitialState('ct_breaking');
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('photocard_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<EditorTab>('templates');
  const [exporting, setExporting] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
  };

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((user) => {
      if (active) {
        setAuthUser(user);
        setAuthChecking(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('photocard_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on large custom photos
    }
  }, [state]);

  const handleUpdate = (patch: Partial<PhotocardState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectTemplate = (id: TemplateId) => {
    const meta = getTemplateMeta(id);
    setState((prev) => ({
      ...prev,
      templateId: id,
      categoryLabel: meta.defaultCategoryLabel,
      primaryColor: meta.defaultPrimary,
      secondaryColor: meta.defaultSecondary,
      accentColor: meta.defaultAccent,
      photoUrl: meta.hasPhoto ? meta.defaultPhoto ?? prev.photoUrl : '',
      photoScale: 1,
      photoOffsetY: 0,
    }));
  };

  const handleReset = () => {
    setState(createInitialState(state.templateId));
  };

  const handleExport = async (format: 'png' | 'jpg' | 'svg') => {
    setExporting(true);
    try {
      await exportPhotocard(svgRef.current, format, state.aspectRatio, `photocard-${state.templateId}`);
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    await logoutSession();
    setAuthUser(null);
  };

  if (authChecking) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600/25 border-t-blue-600 dark:border-sky-400/25 dark:border-t-sky-400" />
        <p className="mt-3 text-xs font-medium">Checking session...</p>
      </div>
    );
  }

  if (!authUser) {
    return (
      <LoginGate
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onLoginSuccess={(user) => setAuthUser(user)}
      />
    );
  }

  if (currentPath.replace(/\/+$/, '') === '/guide') {
    return (
      <GuidePage
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onBackToStudio={() => navigateTo('/')}
        onLogout={handleLogout}
        username={authUser.username}
      />
    );
  }

  const ratioDims = ASPECT_RATIOS[state.aspectRatio];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <HeaderBar
        aspectRatio={state.aspectRatio}
        onAspectChange={(ratio: AspectRatio) => handleUpdate({ aspectRatio: ratio })}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onReset={handleReset}
        onQuickDownload={() => handleExport('png')}
        exporting={exporting}
        username={authUser.username}
        onLogout={handleLogout}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:grid lg:grid-cols-[1fr_420px]">
        {/* Live Preview Stage */}
        <section className="studio-stage sticky top-16 z-20 flex flex-col items-center justify-center border-b border-slate-200 bg-slate-100/90 px-4 py-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/90 lg:static lg:min-h-[calc(100dvh-64px)] lg:border-b-0 lg:border-r lg:p-8">
          <div className="mb-2 flex w-full max-w-[460px] items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Live Preview ({ratioDims.label})</span>
            <span>{ratioDims.hint} px</span>
          </div>

          <div
            className="max-h-[38dvh] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl dark:border-slate-800 lg:max-h-[78dvh]"
            style={{
              maxWidth: state.aspectRatio === '16:9' ? '640px' : '420px',
              aspectRatio: `${ratioDims.width} / ${ratioDims.height}`,
            }}
          >
            <PhotocardSvg state={state} svgRef={svgRef} className="h-full w-full" />
          </div>
        </section>

        {/* Responsive Inspector / Editor */}
        <aside className="safe-bottom flex-1 lg:h-[calc(100dvh-64px)] lg:overflow-hidden">
          <EditorPanel
            state={state}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onSelectTemplate={handleSelectTemplate}
            onUpdate={handleUpdate}
            onExport={handleExport}
            exporting={exporting}
          />
        </aside>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 px-4 pt-3 pb-[84px] text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400 lg:py-2.5">
        <a
          href="/guide"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/guide');
          }}
          className="font-semibold text-blue-600 transition hover:underline dark:text-sky-400"
        >
          Guide
        </a>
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
    </div>
  );
}

export default App;
