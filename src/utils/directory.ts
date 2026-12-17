import { getCollection, type CollectionEntry } from 'astro:content';
import registryData from '../data/app-registry.json';
import imageManifest from '../data/image-manifest.json';
import type { DownloadStatus } from '../components/DownloadCTA.astro';

export interface AppRegistryEntry {
  id: string;
  slug: string;
  appName: string;
  rawAppName: string;
  category: string;
  url: string;
  logo: { sourceFile: string; width: number | null; height: number | null } | null;
  logoAltArt: { sourceFile: string } | null;
  sharedArtworkWith: string[];
  identity: { status: string; rawStatus: string };
  /** Shown first in the homepage directory under the default A-Z sort. */
  pinned?: boolean;
  keyword: Record<string, unknown>;
  download: {
    status: DownloadStatus;
    url: string | null;
    sourceType: 'official-site' | 'official-store' | 'authorized-source' | 'unknown';
    verifiedAt: string | null;
    sourceEvidenceUrl: string | null;
    notes: string;
  };
}

const registry = registryData as AppRegistryEntry[];
const manifest = imageManifest as Record<string, { sizes: number[] }>;

export function getRegistry(): AppRegistryEntry[] {
  return registry;
}

export function getRegistryEntry(slug: string): AppRegistryEntry | undefined {
  return registry.find((entry) => entry.slug === slug);
}

export function logoSrcFor(slug: string, preferredSize = 192): { src: string; srcset: string } | null {
  const entry = manifest[slug];
  if (!entry || entry.sizes.length === 0) return null;
  const best = entry.sizes.reduce((closest, size) =>
    Math.abs(size - preferredSize) < Math.abs(closest - preferredSize) ? size : closest
  );
  const srcset = entry.sizes.map((size) => `/images/apps/${slug}-${size}.webp ${size}w`).join(', ');
  return { src: `/images/apps/${slug}-${best}.webp`, srcset };
}

export interface MergedApp {
  slug: string;
  appName: string;
  category: string;
  status: 'draft' | 'review' | 'published';
  logoSrc: string | null;
  logoSrcset: string | null;
  downloadStatus: DownloadStatus;
  downloadUrl: string | null;
  downloadSourceType: AppRegistryEntry['download']['sourceType'];
  downloadNotes: string;
  identityStatus: string;
  pinned: boolean;
  /** True when the page carries `noindex: true`: it stays reachable by URL but is never linked. */
  hidden: boolean;
  content: CollectionEntry<'apps'>;
}

export async function getMergedApps(): Promise<MergedApp[]> {
  const contentEntries = await getCollection('apps');
  const bySlug = new Map(contentEntries.map((entry) => [entry.data.slug, entry]));

  return registry
    .map((regEntry) => {
      const content = bySlug.get(regEntry.slug);
      if (!content) return null;
      const logo = logoSrcFor(regEntry.slug);
      const merged: MergedApp = {
        slug: regEntry.slug,
        appName: regEntry.appName,
        category: regEntry.category,
        status: content.data.status,
        logoSrc: logo?.src ?? null,
        logoSrcset: logo?.srcset ?? null,
        downloadStatus: regEntry.download.status,
        downloadUrl: regEntry.download.url,
        downloadSourceType: regEntry.download.sourceType,
        downloadNotes: regEntry.download.notes,
        identityStatus: regEntry.identity.rawStatus,
        pinned: regEntry.pinned === true,
        hidden: content.data.noindex === true,
        content,
      };
      return merged;
    })
    .filter((app): app is MergedApp => app !== null);
}

/** Apps that may be linked from listings (homepage grid, related apps): hidden pages are left out. */
export async function getListedApps(): Promise<MergedApp[]> {
  const all = await getMergedApps();
  return all.filter((app) => !app.hidden);
}

export async function getPublishedApps(): Promise<MergedApp[]> {
  const all = await getMergedApps();
  return all.filter((app) => app.status === 'published');
}
