export const RESERVED_ROUTES = [
  '',
  'blog',
  'guides',
  'faq',
  'support',
  'about',
  'privacy-policy',
  'terms',
  'disclaimer',
  'games',
  'preview',
] as const;

export function isReservedRoute(slug: string): boolean {
  return (RESERVED_ROUTES as readonly string[]).includes(slug);
}

export function appUrl(slug: string): string {
  return `/${slug}/`;
}

export function blogUrl(slug: string): string {
  return `/blog/${slug}/`;
}
