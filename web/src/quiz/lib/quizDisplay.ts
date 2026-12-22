import type { CourseQuiz, QuizSemester, YearLevel } from '../types/exam';

export interface QuizLevel {
  id: 'level-100' | 'level-200' | 'level-300';
  year: YearLevel;
  label: string;
}

export const QUIZ_LEVELS: QuizLevel[] = [
  { id: 'level-100', year: 'year-1', label: 'Level 100' },
  { id: 'level-200', year: 'year-2', label: 'Level 200' },
  { id: 'level-300', year: 'year-3', label: 'Level 300' },
];

export function levelLabelForYear(year: YearLevel): string {
  return QUIZ_LEVELS.find((level) => level.year === year)?.label ?? 'Level 100';
}

export const QUIZ_SEMESTERS: { id: QuizSemester; label: string }[] = [
  { id: 'sem-1', label: 'Semester 1' },
  { id: 'sem-2', label: 'Semester 2' },
];

export function getQuizLevel(id: string | undefined): QuizLevel | undefined {
  return QUIZ_LEVELS.find((level) => level.id === id);
}

export function getQuizSemester(
  id: string | undefined,
): { id: QuizSemester; label: string } | undefined {
  return QUIZ_SEMESTERS.find((semester) => semester.id === id);
}

export function semesterLabel(semester: QuizSemester): string {
  return semester === 'sem-1' ? 'Semester 1' : 'Semester 2';
}

const SMALL_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'from',
  'in',
  'into',
  'nor',
  'of',
  'on',
  'onto',
  'or',
  'over',
  'per',
  'the',
  'to',
  'up',
  'via',
  'with',
  'vs',
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function smartWord(word: string): string {
  const letters = word.replace(/[^A-Za-z]/g, '');
  if (!letters) return word;
  // Keep short all-caps acronyms (ICT, HRM, ACF…) exactly as written.
  if (letters.length <= 4 && letters === letters.toUpperCase()) return word;
  const lower = word.toLowerCase();
  return lower.replace(/^[a-z]/, (char) => char.toUpperCase());
}

function titleCase(value: string): string {
  const words = value.split(/\s+/).filter(Boolean);
  return words
    .map((word, index) => {
      if (word === '—' || word === '&' || word === '-') return word;
      const bare = word.replace(/[^A-Za-z]/g, '').toLowerCase();
      const isFirstOrLast = index === 0 || index === words.length - 1;
      if (!isFirstOrLast && SMALL_WORDS.has(bare)) return word.toLowerCase();
      return smartWord(word);
    })
    .join(' ');
}

export interface QuizDisplay {
  /** Short pill label: course code, or "Part 1" for untitled parts. */
  code: string;
  /** Title-cased name with the code prefix and duplicate part suffix removed. */
  title: string;
  /** Level label, e.g. "Level 100". */
  levelLabel: string;
}

export function quizDisplay(course: CourseQuiz): QuizDisplay {
  let title = course.title.trim();
  let code = (course.code ?? '').trim();

  if (code) {
    const prefix = new RegExp(`^${escapeRegExp(code)}\\s*[:·-]\\s*`, 'i');
    title = title.replace(prefix, '');
  } else {
    title = title.replace(/^[A-Z]{2,5}\s?\d{3}\s*:\s*/i, '');
  }

  const partMatch = title.match(/\s*—\s*PART\s*(\d+)\s*$/i);
  const part = partMatch ? Number(partMatch[1]) : null;

  if (part && !code) {
    title = title.replace(/\s*—\s*PART\s*\d+\s*$/i, '');
    code = `Part ${part}`;
  }

  return {
    code: code || 'Quiz',
    title: titleCase(title),
    levelLabel: levelLabelForYear(course.year),
  };
}
