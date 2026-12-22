import type { CourseQuiz } from '../types/exam';
import { businessInGhanaQuestions } from './businessInGhanaQuestions';
import { businessMathPart1Questions, businessMathPart2Questions } from './businessMathQuestions';
import { hrmPart1Questions, hrmPart2Questions } from './hrmQuestions';
import { ictPart1Questions, ictPart2Questions } from './ictInBusinessQuestions';
import {
  internationalBusinessPart1Questions,
  internationalBusinessPart2Questions,
} from './internationalBusinessQuestions';
import {
  microeconomicsPart1Questions,
  microeconomicsPart2Questions,
} from './microeconomicsQuestions';

// Semester matches the resource portal course records (the six subject areas
// are Level 100/200 Semester 1 courses). Update here if a quiz moves term.
export const COURSES: CourseQuiz[] = [
  // YEAR 1 (Level 100) · Semester 1
  {
    slug: 'business-in-ghana',
    title: 'BSBA 151: BUSINESS IN GHANA',
    code: 'BSBA 151',
    year: 'year-1',
    semester: 'sem-1',
    durationMinutes: 120,
    questionsPerPage: 5,
    sourceLabel: 'Comprehensive (Legal, Tax & Labour)',
    questions: businessInGhanaQuestions,
  },
  {
    slug: 'business-math-part-1',
    title: 'BUSINESS MATHEMATICS — PART 1',
    year: 'year-1',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Unit 1: Business Applications',
    questions: businessMathPart1Questions,
  },
  {
    slug: 'business-math-part-2',
    title: 'BUSINESS MATHEMATICS — PART 2',
    year: 'year-1',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Unit 2b: Trade & Cash Discounts',
    questions: businessMathPart2Questions,
  },
  {
    slug: 'ict-in-business-part-1',
    title: 'ISD 155: ICT IN BUSINESS — PART 1',
    code: 'ISD 155',
    year: 'year-1',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Unit 1',
    questions: ictPart1Questions,
  },
  {
    slug: 'ict-in-business-part-2',
    title: 'ISD 155: ICT IN BUSINESS — PART 2',
    code: 'ISD 155',
    year: 'year-1',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Unit 2',
    questions: ictPart2Questions,
  },

  // YEAR 2 (Level 200) · Semester 1
  {
    slug: 'acf-265-part-1',
    title: 'ACF 265: MICROECONOMICS FOR BUSINESSES — PART 1',
    code: 'ACF 265',
    year: 'year-2',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Lectures 1 & 2',
    questions: microeconomicsPart1Questions,
  },
  {
    slug: 'acf-265-part-2',
    title: 'ACF 265: MICROECONOMICS FOR BUSINESSES — PART 2',
    code: 'ACF 265',
    year: 'year-2',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Lectures 3 & 4',
    questions: microeconomicsPart2Questions,
  },
  {
    slug: 'intro-hrm-part-1',
    title: 'MAS 263: INTRODUCTION TO HUMAN RESOURCE MANAGEMENT — PART 1',
    code: 'MAS 263',
    year: 'year-2',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Lessons 1 & 2',
    questions: hrmPart1Questions,
  },
  {
    slug: 'intro-hrm-part-2',
    title: 'MAS 263: INTRODUCTION TO HUMAN RESOURCE MANAGEMENT — PART 2',
    code: 'MAS 263',
    year: 'year-2',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Lessons 4 & 5',
    questions: hrmPart2Questions,
  },
  {
    slug: 'intro-international-business-part-1',
    title: 'INTRODUCTION TO INTERNATIONAL BUSINESS — PART 1',
    year: 'year-2',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Lectures 1 & 2',
    questions: internationalBusinessPart1Questions,
  },
  {
    slug: 'intro-international-business-part-2',
    title: 'INTRODUCTION TO INTERNATIONAL BUSINESS — PART 2',
    year: 'year-2',
    semester: 'sem-1',
    durationMinutes: 30,
    questionsPerPage: 5,
    sourceLabel: 'Lectures 3 & 4',
    questions: internationalBusinessPart2Questions,
  },
];

export function getCourseBySlug(slug: string | undefined): CourseQuiz | undefined {
  if (!slug) return undefined;
  return COURSES.find((course) => course.slug === slug);
}

export const EXAM_RULES: string[] = [
  'Do not use AI tools, search engines, or external notes.',
  'Each student has up to 2 attempts per quiz; the timer begins once you start.',
  'Answers are not marked until you submit.',
  'Submissions close at 00:00.',
];
