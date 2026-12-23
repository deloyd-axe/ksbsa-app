import type { Course, LecturerProfile, ResourceItem } from './types';

const API_BASE = ((import.meta.env.VITE_API_BASE as string | undefined) ?? '').replace(/\/$/, '');

function absoluteUrl(url: string): string {
  if (!url) return url;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

const cache = new Map<string, Promise<unknown>>();

export function clearApiCache(): void {
  cache.clear();
}

const CACHE_PREFIX = 'ksbsa-cache:';

function readCached<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: T };
    return parsed && parsed.data !== undefined ? parsed.data : null;
  } catch {
    return null;
  }
}

function writeCached<T>(key: string, data: T): void {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    // Storage full or unavailable — the in-memory cache still applies.
  }
}

function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit) return hit as Promise<T>;
  const promise = loader().catch((err) => {
    cache.delete(key);
    throw err;
  });
  cache.set(key, promise);
  return promise;
}

function normalizeResource(item: ResourceItem): ResourceItem {
  return { ...item, downloadUrl: absoluteUrl(item.downloadUrl) };
}

function normalizeLecturer(profile: LecturerProfile): LecturerProfile {
  return { ...profile, photoUrl: absoluteUrl(profile.photoUrl) };
}

export function fetchCourses(): Promise<Course[]> {
  return cached('courses', async () => {
    try {
      const data = await getJson<{ courses: Course[] }>('/api/courses');
      writeCached('courses', data.courses);
      return data.courses;
    } catch (error) {
      const fallback = readCached<Course[]>('courses');
      if (fallback && fallback.length > 0) return fallback;
      throw error;
    }
  });
}

export function fetchResources(): Promise<ResourceItem[]> {
  return cached('resources', async () => {
    try {
      const data = await getJson<{ resources: ResourceItem[] }>('/api/resources');
      const resources = data.resources.map(normalizeResource);
      writeCached('resources', resources);
      return resources;
    } catch (error) {
      const fallback = readCached<ResourceItem[]>('resources');
      if (fallback && fallback.length > 0) return fallback;
      throw error;
    }
  });
}

export function fetchCourseDetail(slug: string): Promise<{
  course: Course;
  lecturerProfile: LecturerProfile | null;
  resources: ResourceItem[];
}> {
  return cached(`course:${slug}`, async () => {
    const data = await getJson<{
      course: Course;
      lecturerProfile: LecturerProfile | null;
      resources: ResourceItem[];
    }>(`/api/courses/${encodeURIComponent(slug)}`);
    return {
      course: data.course,
      lecturerProfile: data.lecturerProfile ? normalizeLecturer(data.lecturerProfile) : null,
      resources: data.resources.map(normalizeResource),
    };
  });
}

export function fetchLecturerDetail(id: string): Promise<{
  lecturer: LecturerProfile;
  courses: Course[];
}> {
  return cached(`lecturer:${id}`, async () => {
    const data = await getJson<{ lecturer: LecturerProfile; courses: Course[] }>(
      `/api/lecturers/${encodeURIComponent(id)}`,
    );
    return { lecturer: normalizeLecturer(data.lecturer), courses: data.courses };
  });
}
