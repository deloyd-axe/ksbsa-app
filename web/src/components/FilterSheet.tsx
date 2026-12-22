import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { CATEGORY_FILTERS, LEVELS } from '../lib/constants';
import type { AcademicLevel, ResourceCategory, SemesterCode } from '../lib/types';
import { Sheet } from './Sheet';

export interface LibraryFilters {
  query: string;
  level: 'all' | AcademicLevel;
  semester: 'all' | SemesterCode;
  category: 'all' | ResourceCategory;
  ext: string;
}

export const DEFAULT_FILTERS: LibraryFilters = {
  query: '',
  level: 'all',
  semester: 'all',
  category: 'all',
  ext: 'all',
};

interface Option<T extends string> {
  value: T;
  label: string;
}

function OptionGrid<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-bold text-ink">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`flex h-12 items-center justify-between gap-2 rounded-[16px] border px-3.5 text-left text-[13px] font-semibold transition-colors ${
                selected
                  ? 'border-blue bg-blue-tint text-blue-ink'
                  : 'border-transparent bg-field text-ink-2'
              }`}
            >
              <span className="truncate">{option.label}</span>
              {selected && <Check size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  filters: LibraryFilters;
  onApply: (filters: LibraryFilters) => void;
  countFor: (filters: LibraryFilters) => number;
}

export function FilterSheet({ open, onClose, filters, onApply, countFor }: FilterSheetProps) {
  const [draft, setDraft] = useState<LibraryFilters>(filters);

  useEffect(() => {
    if (open) setDraft(filters);
  }, [open, filters]);

  const count = countFor(draft);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              setDraft({
                query: filters.query,
                level: 'all',
                semester: 'all',
                category: 'all',
                ext: 'all',
              })
            }
          >
            Reset
          </button>
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            {count === 1 ? 'Show 1 file' : `Show ${count} files`}
          </button>
        </>
      }
    >
      <div className="space-y-6 pb-2">
        <OptionGrid
          label="Level"
          value={draft.level}
          onChange={(level) => setDraft((prev) => ({ ...prev, level }))}
          options={[
            { value: 'all', label: 'All levels' },
            ...LEVELS.map((l) => ({ value: l.id as 'all' | AcademicLevel, label: l.label })),
          ]}
        />

        <OptionGrid
          label="Semester"
          value={draft.semester}
          onChange={(semester) => setDraft((prev) => ({ ...prev, semester }))}
          options={[
            { value: 'all', label: 'Both semesters' },
            { value: 'sem-1', label: 'Semester 1' },
            { value: 'sem-2', label: 'Semester 2' },
          ]}
        />

        <OptionGrid
          label="Category"
          value={draft.category}
          onChange={(category) => setDraft((prev) => ({ ...prev, category }))}
          options={CATEGORY_FILTERS.map((c) => ({
            value: c.id as 'all' | ResourceCategory,
            label: c.label,
          }))}
        />

        <OptionGrid
          label="File type"
          value={draft.ext}
          onChange={(ext) => setDraft((prev) => ({ ...prev, ext }))}
          options={[
            { value: 'all', label: 'All types' },
            { value: 'pdf', label: 'PDF' },
            { value: 'pptx', label: 'PPTX' },
            { value: 'ppt', label: 'PPT' },
            { value: 'docx', label: 'DOCX' },
            { value: 'doc', label: 'DOC' },
          ]}
        />
      </div>
    </Sheet>
  );
}
