import type { MetadataRoute } from 'next';
import { projects, siteUrl } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }, ...projects.map(({ slug }) => ({ url: `${siteUrl}/work/${slug}` }))];
}
