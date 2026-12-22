import type { AcademicLevel, ResourceCategory, SemesterCode } from './types';

export const CONTACT_INFO = {
  email: 'garailabs@gmail.com',
  emailHref: 'mailto:garailabs@gmail.com',
  whatsapp: '0509343214',
  whatsappHref: 'https://wa.me/233509343214',
} as const;

export const LEVELS: { id: AcademicLevel; label: string; shortLabel: string }[] = [
  { id: 'level-100', label: 'Level 100', shortLabel: '100' },
  { id: 'level-200', label: 'Level 200', shortLabel: '200' },
  { id: 'level-300', label: 'Level 300', shortLabel: '300' },
];

export const SEMESTERS: { id: SemesterCode; label: string; shortLabel: string }[] = [
  { id: 'sem-1', label: 'Semester 1', shortLabel: 'Sem 1' },
  { id: 'sem-2', label: 'Semester 2', shortLabel: 'Sem 2' },
];

export const SPECIALIZATIONS: { id: string; label: string }[] = [
  { id: 'accounting', label: 'Accounting' },
  { id: 'banking-finance', label: 'Banking & Finance' },
  { id: 'hrm-mgt', label: 'HRM & Mgt' },
  { id: 'logistics-bit', label: 'Logistics & BIT' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'ibm', label: 'IBM' },
];

export const COURSE_SCOPES: { id: 'core' | 'shared' | 'elective'; label: string }[] = [
  { id: 'core', label: 'Core (all tracks)' },
  { id: 'shared', label: 'Shared (inter-departmental)' },
  { id: 'elective', label: 'Specialization electives' },
];

export const MATERIAL_CATEGORIES: {
  id: Exclude<ResourceCategory, 'past-question'>;
  label: string;
  plural: string;
}[] = [
  { id: 'slides', label: 'Lecture slide', plural: 'Lecture slides' },
  { id: 'outline', label: 'Course outline', plural: 'Course outlines' },
  { id: 'handout', label: 'Handout', plural: 'Handouts' },
  { id: 'other', label: 'Other material', plural: 'Other materials' },
];

export const CATEGORY_FILTERS: { id: 'all' | ResourceCategory; label: string }[] = [
  { id: 'all', label: 'All categories' },
  { id: 'slides', label: 'Lecture slides' },
  { id: 'outline', label: 'Course outlines' },
  { id: 'handout', label: 'Handouts' },
  { id: 'other', label: 'Other materials' },
  { id: 'past-question', label: 'Past questions' },
];

export function formatSpecializationList(ids: string[]): string {
  return ids
    .map((id) => SPECIALIZATIONS.find((s) => s.id === id)?.label ?? id)
    .join(' · ');
}
