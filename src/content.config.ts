import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const researchRefSchema = z.object({
  label: z.string(),
  url: z.string().url().optional(),
  checkedAt: z.string().optional(),
});

const relatedArticleSchema = z.object({
  title: z.string(),
  url: z.string(),
});

const factSchema = z.object({
  label: z.string(),
  value: z.string(),
});

const apps = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/apps' }),
  schema: z.object({
    slug: z.string(),
    appName: z.string(),
    aliases: z.array(z.string()).default([]),
    category: z.string(),
    /**
     * Publication gate (see reports/indexability-sitemap-readiness.md):
     *  - draft: insufficient unique evidence yet -> never indexable
     *  - review: unique writing done, pending editorial promotion -> noindex
     *  - published: original, evidence-based, non-misleading content that
     *    meets the editorial bar -> indexable. This is independent of
     *    whether the app's identity/download source is itself confirmed —
     *    that status is tracked separately per app (safetyNotes,
     *    additionalFacts) and shown on the page, not a precondition for
     *    publishing an honest informational page.
     */
    status: z.enum(['draft', 'review', 'published']),
    /**
     * Hide a published page from search only: adds robots noindex and drops it
     * from the sitemap, llms.txt, the homepage directory and related-app
     * blocks. The URL still loads (no "preview" banner) but nothing links to
     * it. For listings with nothing verifiable.
     */
    noindex: z.boolean().default(false),
    leadAnswer: z.string(),
    features: z.array(z.string()).default([]),
    platformNotes: z.string().optional(),
    safetyNotes: z.string(),
    /** "Download & Installation" right-column prose. Omit the section when absent. */
    installationNotes: z.string().optional(),
    /** "Account or Registration" right-column section — only when independently verified. */
    accountNotes: z.string().optional(),
    /** "Latest Updates" right-column section — only when a real, documented update exists. */
    updatesNotes: z.string().optional(),
    /** Extra evidence-based facts appended to the auto-generated quick-facts box. */
    additionalFacts: z.array(factSchema).default([]),
    faqs: z.array(faqSchema).default([]),
    relatedApps: z.array(z.string()).default([]),
    relatedArticles: z.array(relatedArticleSchema).default([]),
    researchRefs: z.array(researchRefSchema).default([]),
    reviewerNote: z.string(),
    verifiedAt: z.string().optional(),
    seoTitle: z.string(),
    seoDescription: z.string(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    status: z.enum(['draft', 'review', 'published']),
    category: z.string(),
    publishDate: z.date().optional(),
    updatedDate: z.date().optional(),
    author: z.string().default('YONO JEETO editorial team'),
    relatedApps: z.array(z.string()).default([]),
    /** Path under /images/blog/, e.g. "/images/blog/<slug>-1200x675.webp". 1200x675 WebP master. */
    coverImage: z.string().optional(),
    coverImageAlt: z.string().optional(),
    seoTitle: z.string(),
    seoDescription: z.string(),
    /** Guides that list several games: emits ItemList schema pointing at on-page headings. */
    itemListName: z.string().optional(),
    itemList: z.array(z.object({ name: z.string(), anchor: z.string() })).default([]),
  }),
});

export const collections = { apps, blog };
