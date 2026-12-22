export type AcademicLevel = 'level-100' | 'level-200' | 'level-300';
export type SemesterCode = 'sem-1' | 'sem-2';
export type CourseScope = 'core' | 'shared' | 'elective';
export type ResourceSection = 'material' | 'past-question';
export type ResourceCategory = 'slides' | 'outline' | 'handout' | 'other' | 'past-question';
export type AllowedExtension = 'pdf' | 'doc' | 'docx' | 'ppt' | 'pptx';

export interface Course {
  id: string;
  slug: string;
  code: string;
  title: string;
  lecturer: string;
  level: AcademicLevel;
  semester: SemesterCode;
  courseScope: CourseScope;
  specializations: string[];
  description: string;
  sortOrder: number;
  isPublished: boolean;
  materialCount: number;
  pastQuestionCount: number;
  totalDownloads: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceItem {
  id: string;
  slug: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  courseSlug: string;
  level: AcademicLevel;
  semester: SemesterCode;
  section: ResourceSection;
  category: ResourceCategory;
  title: string;
  description: string;
  originalFilename: string;
  downloadFilename: string;
  extension: AllowedExtension;
  mimeType: string;
  originalSizeBytes: number;
  sizeBytes: number;
  optimizationMode: string;
  academicYear: string;
  downloadCount: number;
  isPublished: boolean;
  uploadedBy: string;
  downloadUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface LecturerProfile {
  id: string;
  name: string;
  title: string;
  department: string;
  bio: string;
  researchAreas: string;
  photoUrl: string;
  profileUrl: string;
}
