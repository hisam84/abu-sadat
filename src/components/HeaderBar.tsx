import React from 'react';
import { Download, LogOut, Moon, RotateCcw, Sun } from 'lucide-react';
import { ASPECT_RATIOS } from '../data/templates';
import { AspectRatio } from '../types/photocard';

interface HeaderBarProps {
  aspectRatio: AspectRatio;
  onAspectChange: (ratio: AspectRatio) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onReset: () => void;
  onQuickDownload: () => void;
  exporting: boolean;
  username?: string;
  onLogout?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  aspectRatio,
  onAspectChange,
  darkMode,
  onToggleDark,
  onReset,
  onQuickDownload,
  exporting,
  username,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/site-logo.jpg"
            alt="ABU SADAT"
            className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-sm ring-2 ring-blue-600/20 dark:ring-sky-400/25"
          />
          <div className="truncate">
            <h1 className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
              ABU SADAT
            </h1>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              News &amp; Sports Photocard Studio
            </p>
          </div>
        </div>

        {/* Aspect Ratio Switcher (Desktop/Tablet) */}
        <div className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 md:flex">
          {(Object.keys(ASPECT_RATIOS) as AspectRatio[]).map((ratio) => {
            const active = aspectRatio === ratio;
            return (
              <button
                key={ratio}
                type="button"
                onClick={() => onAspectChange(ratio)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {ASPECT_RATIOS[ratio].label}
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            title="Reset"
            aria-label="Reset"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            title={darkMode ? 'Light Mode' : 'Dark Mode'}
            aria-label={darkMode ? 'Light Mode' : 'Dark Mode'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onQuickDownload}
            disabled={exporting}
            className="flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">{exporting ? 'Exporting...' : 'Download PNG'}</span>
            <span className="sm:hidden">{exporting ? '...' : 'PNG'}</span>
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={username ? `Sign out (${username})` : 'Sign out'}
              aria-label="Sign out"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
