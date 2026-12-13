export interface IAbroadJob {
  code: string;
  title: string;
  slug: string;
  company: string;
  country: string;
  countryCode: string;
  flag: string;
  city: string;
  category: string;
  salaryText: string;
  currency: string;
  salaryMin?: number;
  salaryMax?: number;
  experienceLevel: string;
  contractType: string;
  visaProvided: boolean;
  housingProvided: boolean;
  ticketsProvided: boolean;
  medicalProvided: boolean;
  familyVisa: boolean;
  requirements: string[];
  benefits: string[];
  description: string;
  emailContact?: string;
  whatsappContact?: string;
  applicationLink?: string;
  verified: boolean;
  createdAt: string;
}

// Static template jobs removed: /abroad now renders live daily-synced jobs from MongoDB (/api/jobs?abroad=true).
export const ABROAD_JOBS: IAbroadJob[] = [];
