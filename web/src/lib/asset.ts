/** Resolves a public path under the app's base URL (e.g. /ksbsa-app/ on GitHub Pages). */
export function asset(path: string): string {
  const base = (import.meta.env.BASE_URL ?? '/').replace(/\/?$/, '/');
  return `${base}${path.replace(/^\//, '')}`;
}
