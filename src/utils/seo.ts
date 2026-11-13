export const SITE_NAME = 'YONO JEETO';
export const SITE_URL = 'https://yonojeetogame.com';
export const SITE_DESCRIPTION =
  'An independent, informational directory of Yono-style rummy, slots, Teen Patti, bingo and arcade Android apps — with verified facts only where research has been completed.';

export interface SeoProps {
  title: string;
  description: string;
  path: string;
  /** Pages that are drafts/previews must set this true so robots get noindex. */
  noindex?: boolean;
  ogImage?: string;
  type?: 'website' | 'article';
}

export function canonicalUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function pageTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}
