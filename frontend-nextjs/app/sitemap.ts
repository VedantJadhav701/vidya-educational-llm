import type { MetadataRoute } from 'next';

const BASE = 'https://vidya-edu.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE}/playground`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE}/focus`, changeFrequency: 'monthly', priority: 0.6 },
  ];
}
