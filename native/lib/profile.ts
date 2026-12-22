
export type StudentLevel = 'level-100' | 'level-200' | 'level-300';

export function initialsFor(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0] ?? '';
  const second = words.length > 1 ? words[words.length - 1][0] ?? '' : '';
  return `${first}${second}`.toUpperCase();
}
