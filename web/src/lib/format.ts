import type { AcademicLevel, ResourceCategory, SemesterCode } from './types';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const decimals = unit === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(decimals)} ${units[unit]}`;
}

export function formatDate(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function levelLabel(level: AcademicLevel | string): string {
  switch (level) {
    case 'level-100':
      return 'Level 100';
    case 'level-200':
      return 'Level 200';
    case 'level-300':
      return 'Level 300';
    default:
      return level;
  }
}

export function semesterLabel(semester: SemesterCode | string): string {
  switch (semester) {
    case 'sem-1':
      return 'Semester 1';
    case 'sem-2':
      return 'Semester 2';
    default:
      return semester;
  }
}

export function categoryLabel(category: ResourceCategory | string): string {
  switch (category) {
    case 'slides':
      return 'Lecture slides';
    case 'outline':
      return 'Course outline';
    case 'handout':
      return 'Handout';
    case 'past-question':
      return 'Past question';
    case 'other':
      return 'Other material';
    default:
      return category;
  }
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
