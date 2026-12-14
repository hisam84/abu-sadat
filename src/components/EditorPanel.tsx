import React, { useRef } from 'react';
import { Download, ImagePlus, LayoutGrid, Palette, Type, Upload } from 'lucide-react';
import { ASPECT_RATIOS, COLOR_PRESETS, getTemplateMeta } from '../data/templates';
import { AspectRatio, PhotocardState, TemplateId } from '../types/photocard';
import { TemplatePicker } from './TemplatePicker';

export type EditorTab = 'templates' | 'text' | 'style' | 'export';

interface EditorPanelProps {
  state: PhotocardState;
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  onSelectTemplate: (id: TemplateId) => void;
  onUpdate: (patch: Partial<PhotocardState>) => void;
  onExport: (format: 'png' | 'jpg' | 'svg') => void;
  exporting: boolean;
}

const TABS: { id: EditorTab; label: string; icon: React.ReactNode }[] = [
  { id: 'templates', label: 'Templates', icon: <LayoutGrid className="h-4 w-4" /> },
  { id: 'text', label: 'Text', icon: <Type className="h-4 w-4" /> },
  { id: 'style', label: 'Photo & Color', icon: <Palette className="h-4 w-4" /> },
  { id: 'export', label: 'Export', icon: <Download className="h-4 w-4" /> },
];

export const EditorPanel: React.FC<EditorPanelProps> = ({
  state,
  activeTab,
  onTabChange,
  onSelectTemplate,
  onUpdate,
  onExport,
  exporting,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const logoRef = useRef<HTMLInputElement | null>(null);
  const meta = getTemplateMeta(state.templateId);

  const handlePhotoFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdate({ photoUrl: reader.result, photoScale: 1, photoOffsetY: 0 });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdate({ logoUrl: reader.result, showLogo: true });
      }
    };
    reader.readAsDataURL(file);
  };

  const inputCls =
    'min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
  const labelCls = 'mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300';

  return (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900">
      {/* Tab Bar: sticky bottom on mobile, top of inspector on desktop */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200/90 bg-white/95 p-1.5 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)] lg:static lg:inset-auto lg:z-auto lg:border-b lg:border-t-0 lg:bg-slate-50/70 lg:pb-1.5 lg:shadow-none lg:backdrop-blur-none lg:dark:bg-slate-900">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:text-xs ${
                active
                  ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-sky-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 pb-24 sm:p-5 lg:pb-5">
        {activeTab === 'templates' && (
          <TemplatePicker selectedId={state.templateId} onSelect={onSelectTemplate} />
        )}

        {activeTab === 'text' && (
          <div className="space-y-4">
            {/* Brand Logo Toggle & Upload */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Card Logo
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Show or hide brand logo on card
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.showLogo}
                  aria-label="Toggle Card Logo"
                  onClick={() => onUpdate({ showLogo: !state.showLogo })}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    state.showLogo ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      state.showLogo ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {state.showLogo && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleLogoFile(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => logoRef.current?.click()}
                    className="min-h-[38px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    Change Logo
                  </button>
                  {state.logoUrl !== '/defaults/logo.png' && (
                    <button
                      type="button"
                      onClick={() => onUpdate({ logoUrl: '/defaults/logo.png' })}
                      className="min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-sky-400"
                    >
                      Reset
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className={labelCls}>Headline</label>
              <textarea
                rows={2}
                value={state.headline}
                onChange={(e) => onUpdate({ headline: e.target.value })}
                className={inputCls}
                placeholder="Enter news headline..."
              />
            </div>

            <div>
              <label className={labelCls}>Highlighted Text (Accent)</label>
              <input
                type="text"
                value={state.highlightText}
                onChange={(e) => onUpdate({ highlightText: e.target.value })}
                className={inputCls}
                placeholder="Text to highlight..."
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Brand / Channel Name</label>
                <input
                  type="text"
                  value={state.brandName}
                  onChange={(e) => onUpdate({ brandName: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Category Badge</label>
                <input
                  type="text"
                  value={state.categoryLabel}
                  onChange={(e) => onUpdate({ categoryLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            {meta.hasScoreboard && (
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                <div>
                  <label className={labelCls}>Team A</label>
                  <input
                    type="text"
                    value={state.teamA}
                    onChange={(e) => onUpdate({ teamA: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Score</label>
                  <input
                    type="text"
                    value={state.scoreText}
                    onChange={(e) => onUpdate({ scoreText: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Team B</label>
                  <input
                    type="text"
                    value={state.teamB}
                    onChange={(e) => onUpdate({ teamB: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Date</label>
                <input
                  type="text"
                  value={state.dateText}
                  onChange={(e) => onUpdate({ dateText: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Time / Tag</label>
                <input
                  type="text"
                  value={state.timeText}
                  onChange={(e) => onUpdate({ timeText: e.target.value })}
                  className={inputCls}
                  placeholder="রাত ১০:০১"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>CTA Text</label>
                <input
                  type="text"
                  value={state.ctaText}
                  onChange={(e) => onUpdate({ ctaText: e.target.value })}
                  className={inputCls}
                  placeholder="Details in comments"
                />
              </div>
              <div>
                <label className={labelCls}>Photo Credit (Optional)</label>
                <input
                  type="text"
                  value={state.sourceText}
                  onChange={(e) => onUpdate({ sourceText: e.target.value })}
                  className={inputCls}
                  placeholder="Photo: Collected"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div>
                <label className={labelCls}>Facebook Handle</label>
                <input
                  type="text"
                  value={state.fbHandle}
                  onChange={(e) => onUpdate({ fbHandle: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>YouTube Handle</label>
                <input
                  type="text"
                  value={state.ytHandle}
                  onChange={(e) => onUpdate({ ytHandle: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'style' && (
          <div className="space-y-6">
            {meta.hasPhoto && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Background Photo
                  </span>
                  {meta.defaultPhoto && (
                    <button
                      type="button"
                      onClick={() => onUpdate({ photoUrl: meta.defaultPhoto ?? '', photoScale: 1, photoOffsetY: 0 })}
                      className="text-xs font-semibold text-blue-600 hover:underline dark:text-sky-400"
                    >
                      Restore Default
                    </button>
                  )}
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhotoFile(e.target.files?.[0])}
                />

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex min-h-[76px] w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-slate-600 transition hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-sky-400 dark:hover:bg-slate-800"
                >
                  <ImagePlus className="h-5 w-5 text-blue-600 dark:text-sky-400" />
                  <span className="text-xs font-semibold">Upload Photo (JPG / PNG / WebP)</span>
                </button>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Zoom ({state.photoScale.toFixed(2)}x)</label>
                    <input
                      type="range"
                      min="1"
                      max="1.8"
                      step="0.05"
                      value={state.photoScale}
                      onChange={(e) => onUpdate({ photoScale: parseFloat(e.target.value) })}
                      className="h-10 w-full accent-blue-600"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Vertical Position</label>
                    <input
                      type="range"
                      min="-60"
                      max="60"
                      step="2"
                      value={state.photoOffsetY}
                      onChange={(e) => onUpdate({ photoOffsetY: parseInt(e.target.value, 10) })}
                      className="h-10 w-full accent-blue-600"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Color Theme Presets
              </span>
              <div className="grid grid-cols-3 gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        primaryColor: preset.primary,
                        secondaryColor: preset.secondary,
                        accentColor: preset.accent,
                      })
                    }
                    className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-2 text-left text-xs font-semibold text-slate-700 transition hover:border-blue-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-sky-400 dark:hover:bg-slate-800"
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-black/10"
                      style={{
                        background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.accent} 50%)`,
                      }}
                    />
                    <span className="truncate">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Primary</label>
                <input
                  type="color"
                  value={state.primaryColor}
                  onChange={(e) => onUpdate({ primaryColor: e.target.value })}
                  className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className={labelCls}>Secondary</label>
                <input
                  type="color"
                  value={state.secondaryColor}
                  onChange={(e) => onUpdate({ secondaryColor: e.target.value })}
                  className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className={labelCls}>Highlight</label>
                <input
                  type="color"
                  value={state.accentColor}
                  onChange={(e) => onUpdate({ accentColor: e.target.value })}
                  className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'export' && (
          <div className="space-y-6">
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Aspect Ratio
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(ASPECT_RATIOS) as AspectRatio[]).map((ratio) => {
                  const active = state.aspectRatio === ratio;
                  return (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => onUpdate({ aspectRatio: ratio })}
                      className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-sky-400 dark:bg-sky-950/40 dark:text-sky-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-bold">{ASPECT_RATIOS[ratio].label}</span>
                      <span className="text-[11px] opacity-75">{ASPECT_RATIOS[ratio].hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Download Format
              </span>

              <button
                type="button"
                disabled={exporting}
                onClick={() => onExport('png')}
                className="flex min-h-[48px] w-full items-center justify-between rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
              >
                <span className="flex items-center gap-2.5">
                  <Download className="h-4 w-4" />
                  High-Resolution PNG
                </span>
                <span className="text-xs opacity-85">{ASPECT_RATIOS[state.aspectRatio].hint}</span>
              </button>

              <button
                type="button"
                disabled={exporting}
                onClick={() => onExport('jpg')}
                className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                <span className="flex items-center gap-2.5">
                  <Upload className="h-4 w-4 rotate-180" />
                  Compact JPG
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Social media ready</span>
              </button>

              <button
                type="button"
                disabled={exporting}
                onClick={() => onExport('svg')}
                className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                <span className="flex items-center gap-2.5">
                  <LayoutGrid className="h-4 w-4" />
                  Editable Vector SVG
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Figma / Illustrator</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
