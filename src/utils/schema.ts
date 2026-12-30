import { canonicalUrl, SITE_NAME, SITE_URL } from './seo';

/**
 * JSON-LD builders. Every function here only emits properties that are
 * demonstrably true of this build (no invented ratings, reviews, prices,
 * authors, or publisher facts). Callers are responsible for only invoking
 * SoftwareApplication-style schema for apps with status "published".
 */

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description:
      'Plain-language rules for 13-card Indian Rummy and Teen Patti, Android install help and app-safety checks, plus an independent reference list of Yono-style apps.',
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    description: 'Independent publisher of card game rules and Android app-safety guides. Not affiliated with, and not the developer of, the third-party apps it lists.',
  };
}

export function breadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function collectionPageSchema(options: { name: string; description: string; url: string; items: Array<{ name: string; url: string }> }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: options.name,
    description: options.description,
    url: options.url,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: options.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  };
}

export function itemListSchema(options: { name: string; items: Array<{ name: string; url: string }> }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: options.name,
    numberOfItems: options.items.length,
    itemListElement: options.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function blogPostingSchema(options: {
  headline: string;
  description: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  authorName: string;
  image?: string;
  section?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${options.url}#article`,
    mainEntityOfPage: options.url,
    inLanguage: 'en-IN',
    ...(options.image ? { image: options.image } : {}),
    ...(options.section ? { articleSection: options.section } : {}),
    headline: options.headline,
    description: options.description,
    url: options.url,
    ...(options.datePublished ? { datePublished: options.datePublished } : {}),
    ...(options.dateModified ? { dateModified: options.dateModified } : {}),
    author: {
      '@type': 'Organization',
      name: options.authorName,
      url: canonicalUrl('/'),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: canonicalUrl('/'),
    },
  };
}

export function faqPageSchema(faqs: Array<{ question: string; answer: string }>) {
  if (faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
