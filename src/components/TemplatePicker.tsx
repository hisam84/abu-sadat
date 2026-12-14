import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { createInitialState, TEMPLATES } from '../data/templates';
import { TemplateCategory, TemplateId } from '../types/photocard';
import { PhotocardSvg } from './PhotocardSvg';

interface TemplatePickerProps {
  selectedId: TemplateId;
  onSelect: (id: TemplateId) => void;
}

const CATEGORIES: { id: TemplateCategory; label: string }[] = [
  { id: 'all', label: 'All (11)' },
  { id: 'breaking', label: 'Breaking' },
  { id: 'sports', label: 'Sports' },
  { id: 'photo', label: 'Photo & City' },
];

export const TemplatePicker: React.FC<TemplatePickerProps> = ({ selectedId, onSelect }) => {
  const [cat, setCat] = useState<TemplateCategory>('all');
  const filtered = cat === 'all' ? TEMPLATES : TEMPLATES.filter((t) => t.category === cat);

  const previewStates = useMemo(
    () =>
      Object.fromEntries(
        TEMPLATES.map((t) => [t.id, createInitialState(t.id)])
      ) as Record<TemplateId, ReturnType<typeof createInitialState>>,
    []
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              cat === c.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {filtered.map((tpl) => {
          const active = tpl.id === selectedId;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelect(tpl.id)}
              className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition ${
                active
                  ? 'border-blue-600 ring-2 ring-blue-600/20 dark:border-sky-400 dark:ring-sky-400/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              {/* Real miniature card preview */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <PhotocardSvg
                  state={previewStates[tpl.id]}
                  className="pointer-events-none h-full w-full transition-transform duration-200 group-hover:scale-[1.03]"
                />
                {active && (
                  <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white shadow-md ring-2 ring-white dark:ring-slate-900">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {tpl.name}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {tpl.hasPhoto ? 'Photo + Text' : 'Vector Card'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
