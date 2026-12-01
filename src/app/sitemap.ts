import type { MetadataRoute } from 'next';
import { dbConnect } from '@/lib/dbConnect';
import Job from '@/models/Job';
import Company from '@/models/Company';
import { ABROAD_JOBS } from '@/lib/seedAbroadJobs';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const now = new Date();

  // Static routes with high SEO priorities
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/abroad`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/employers`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/companies`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  // Dynamic job URLs
  let jobRoutes: MetadataRoute.Sitemap = [];
  try {
    await dbConnect();
    const jobs = await Job.find({ status: 'active' })
      .select('slug updatedAt')
      .lean()
      .limit(500);

    jobRoutes = jobs.map((j: any) => ({
      url: `${baseUrl}/jobs/${j.slug}`,
      lastModified: j.updatedAt ? new Date(j.updatedAt) : now,
      changeFrequency: 'daily' as const,
      priority: 0.9,
    }));
  } catch (err) {
    console.warn('[Sitemap] Could not fetch dynamic jobs from DB, using fallback', err);
  }

  // Dynamic company URLs
  let companyRoutes: MetadataRoute.Sitemap = [];
  try {
    const companies = await Company.find()
      .select('slug updatedAt')
      .lean()
      .limit(100);

    companyRoutes = companies.map((c: any) => ({
      url: `${baseUrl}/companies/${c.slug}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }));
  } catch (err) {
    console.warn('[Sitemap] Could not fetch companies from DB, using fallback', err);
  }

  return [...staticRoutes, ...jobRoutes, ...companyRoutes];
}
