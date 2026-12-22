
import type { Course, LecturerProfile, ResourceItem } from './types';

const API_BASE = (process.env.EXPO_PUBLIC_API_BASE ?? 'https://ksbsamaterials.vercel.app').replace(/\/$/, '');

function absoluteUrl(url: string): string {
  if (!url) return url;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const cache = new Map<string, Promise<unknown>>();
function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit) return hit as Promise<T>;
  const promise = loader().catch((err) => { cache.delete(key); throw err; });
  cache.set(key, promise);
  return promise;
}

export function fetchCourses(): Promise<Course[]> {
  return cached('courses', async () => (await getJson<{ courses: Course[] }>('/api/courses')).courses);
}

export function fetchResources(): Promise<ResourceItem[]> {
  return cached('resources', async () =>
    (await getJson<{ resources: ResourceItem[] }>('/api/resources')).resources.map((r) => ({ ...r, downloadUrl: absoluteUrl(r.downloadUrl) })),
  );
}

export function fetchCourseDetail(slug: string): Promise<{ course: Course; lecturerProfile: LecturerProfile | null; resources: ResourceItem[] }> {
  return cached(`course:${slug}`, async () => {
    const data = await getJson<{ course: Course; lecturerProfile: LecturerProfile | null; resources: ResourceItem[] }>(`/api/courses/${encodeURIComponent(slug)}`);
    return {
      course: data.course,
      lecturerProfile: data.lecturerProfile ? { ...data.lecturerProfile, photoUrl: absoluteUrl(data.lecturerProfile.photoUrl) } : null,
      resources: data.resources.map((r) => ({ ...r, downloadUrl: absoluteUrl(r.downloadUrl) })),
    };
  });
}

export function fetchLecturerDetail(id: string): Promise<{ lecturer: LecturerProfile; courses: Course[] }> {
  return cached(`lecturer:${id}`, async () => {
    const data = await getJson<{ lecturer: LecturerProfile; courses: Course[] }>(`/api/lecturers/${encodeURIComponent(id)}`);
    return { lecturer: { ...data.lecturer, photoUrl: absoluteUrl(data.lecturer.photoUrl) }, courses: data.courses };
  });
}
