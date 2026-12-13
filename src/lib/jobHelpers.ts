// Client-safe job utility functions

export interface IJob {
  _id?: string;
  code: string;
  title: string;
  slug: string;
  company: string;
  companySlug?: string;
  companyLogo?: string;
  category: string;
  city: string;
  district?: string;
  type: string; // دوام كامل, دوام جزئي, عن بعد, تدريب, عمل حر
  experienceLevel: string; // حديث تخرج, متوسط, خبير
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  hideSalary?: boolean;
  description: string;
  requirements: string[];
  benefits: string[];
  whatsappContact?: string;
  emailContact?: string;
  applicationLink?: string;
  source: 'web' | 'whatsapp_bot' | 'auto_scraper' | 'cron_sync';
  status: 'active' | 'closed' | 'pending';
  viewsCount: number;
  applicationsCount: number;
  featured?: boolean;
  urgent?: boolean;
  socialBroadcasted?: boolean;
  createdAt?: string;
}

// Normalize phone numbers (especially Egyptian mobile numbers) for wa.me links
export function normalizeWhatsAppNumber(phone?: string): string {
  if (!phone) return '';
  let clean = phone.replace(/[^0-9]/g, '');
  if (!clean) return '';
  if (clean.startsWith('00')) {
    clean = clean.slice(2);
  }
  if (/^01[0125][0-9]{8}$/.test(clean)) {
    clean = '2' + clean;
  }
  return clean;
}

// Generate prefilled WhatsApp job application link
export function getWhatsAppJobApplyLink(
  whatsappPhone: string,
  job: {
    code: string;
    title: string;
    company: string;
    city: string;
  }
): string {
  const cleanPhone = normalizeWhatsAppNumber(whatsappPhone);
  if (!cleanPhone) return '#';
  const text = encodeURIComponent(
    `*طلب تقديم على وظيفة* 💼\n` +
    `*كود الوظيفة:* #${job.code}\n` +
    `*المسمى الوظيفي:* ${job.title}\n` +
    `*الشركة / جهة العمل:* ${job.company}\n` +
    `*الموقع:* ${job.city}\n\n` +
    `مرحباً، أود التقديم على هذه الوظيفة المعلنة على منصة شغل (Shoghl). مرفق نبذة عن خبراتي ومستعد لإرسال السيرة الذاتية.`
  );

  return `https://wa.me/${cleanPhone}?text=${text}`;
}

// Generate prefilled Email job application mailto link
export function getEmailJobApplyLink(
  email: string,
  job: {
    code: string;
    title: string;
    company: string;
  }
): string {
  if (!email) return '';
  const subject = encodeURIComponent(`طلب توظيف: ${job.title} (كود #${job.code}) - منصة شغل`);
  const body = encodeURIComponent(
    `السادة إدارة الموارد البشرية والتوظيف في ${job.company}،\n\n` +
    `تحية طيبة وبعد،\n\n` +
    `أود التقدم لشغل وظيفة "${job.title}" المعلنة عبر منصة شغل (الرمز المرجعي: #${job.code}).\n\n` +
    `مرفق مع هذا البريد سيرتي الذاتية (CV) ومستعد لإجراء المقابلة الشخصية.\n\n` +
    `شاكراً لكم حسن تعاونكم، وتفضلوا بقبول فائق الاحترام.`
  );
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

// Generate WhatsApp bot submission link
export function getWhatsAppBotSubmitLink(botPhone: string = ''): string {
  const phone = botPhone || process.env.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER || '';
  if (!phone) return '#';
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const text = encodeURIComponent(
    `مرحباً بوت منصة شغل 🤖\nأود نشر إعلان وظيفة جديدة على الموقع تلقائياً.`
  );
  return `https://wa.me/${cleanPhone}?text=${text}`;
}

/**
 * Formats a job publication timestamp into an Arabic relative age badge.
 */
export function formatJobTimeAgo(dateStr?: string | Date): {
  label: string;
  isFresh: boolean;
} {
  if (!dateStr) return { label: 'محدثة', isFresh: true };
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return { label: 'محدثة', isFresh: true };

  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 24) {
    return { label: 'نُشرت اليوم', isFresh: true };
  }
  if (diffDays === 1) {
    return { label: 'منذ يوم واحد', isFresh: true };
  }
  if (diffDays === 2) {
    return { label: 'منذ يومين', isFresh: true };
  }
  if (diffDays <= 10) {
    return { label: `منذ ${diffDays} أيام`, isFresh: false };
  }
  if (diffDays < 30) {
    return { label: `منذ ${diffDays} يوماً`, isFresh: false };
  }
  const months = Math.floor(diffDays / 30);
  return {
    label: months === 1 ? 'منذ شهر' : `منذ ${months} أشهر`,
    isFresh: false,
  };
}

/**
 * Formats a job publication date in localized Arabic calendar format (e.g., "1 ديسمبر 2026").
 */
export function formatJobDateAr(dateStr?: string | Date): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Generates clean, high-reach Arabic hashtags tailored to the job city, category, and source.
 */
export function buildJobHashtags(job: {
  title?: string;
  company?: string;
  city?: string;
  category?: string;
}): string {
  const city = (job.city || 'مصر').trim();
  const category = (job.category || '').trim();
  const titleAndCompany = `${job.title || ''} ${job.company || ''}`;

  const cleanCitySlug = city.includes('Remote') || city.includes('عن بُعد')
    ? 'عن_بعد'
    : city
        .replace(/[^a-zA-Z0-9\u0600-\u06FF]+/g, '_')
        .replace(/^_+|_+$/g, '');

  const tags = new Set<string>();
  if (cleanCitySlug) {
    tags.add(`#وظائف_${cleanCitySlug}`);
  }

  if (titleAndCompany.includes('وزارة العمل')) {
    tags.add('#وظائف_وزارة_العمل');
    tags.add('#نشرة_التوظيف');
  }

  if (category.includes('مدارس') || category.includes('تعليم')) {
    tags.add('#وظائف_مدارس');
    tags.add('#وظائف_مدرسين');
    tags.add('#وظائف_تعليم');
  } else if (category.includes('بنوك') || category.includes('مصرف')) {
    tags.add('#وظائف_بنوك');
    tags.add('#وظائف_مالية');
  } else if (category.includes('محاسبة')) {
    tags.add('#وظائف_محاسبة');
    tags.add('#وظائف_محاسبين');
  } else if (category.includes('برمجة') || category.includes('تكنولوجيا')) {
    tags.add('#وظائف_تكنولوجيا');
    tags.add('#وظائف_برمجة');
  } else if (category.includes('هندسة') || category.includes('صناع')) {
    tags.add('#وظائف_هندسة');
    tags.add('#وظائف_مصانع');
  } else if (category.includes('موانئ') || category.includes('نقل') || category.includes('لوجست')) {
    tags.add('#وظائف_شحن');
    tags.add('#وظائف_لوجستيات');
  } else if (category.includes('بترول') || category.includes('طاقة')) {
    tags.add('#وظائف_بترول');
    tags.add('#وظائف_طاقة');
  } else if (category.includes('صحي') || category.includes('مستشف')) {
    tags.add('#وظائف_طب_وتمريض');
    tags.add('#وظائف_صيدلة');
  } else if (category.includes('سياحة') || category.includes('فنادق')) {
    tags.add('#وظائف_فنادق');
    tags.add('#وظائف_سياحة');
  } else if (category.includes('مبيعات') || category.includes('تسويق')) {
    tags.add('#وظائف_مبيعات');
    tags.add('#وظائف_تسويق');
  } else if (category.includes('عملاء') || category.includes('كول')) {
    tags.add('#وظائف_خدمة_عملاء');
    tags.add('#كول_سنتر');
  } else if (category.includes('إدارة') || category.includes('بشرية')) {
    tags.add('#وظائف_إدارية');
    tags.add('#وظائف_HR');
  } else if (category.includes('أمن') || category.includes('سلامة')) {
    tags.add('#وظائف_أمن');
    tags.add('#سلامة_مهنية');
  } else if (category.includes('حرف') || category.includes('صيانة')) {
    tags.add('#وظائف_فنيين');
    tags.add('#وظائف_صيانة');
  }

  tags.add('#وظائف_اليوم');
  tags.add('#فرص_عمل');
  tags.add('#وظائف_مصر');
  tags.add('#توظيف');
  tags.add('#شغل');

  return Array.from(tags).join(' ');
}

export const ABROAD_CITIES = [
  'السعودية',
  'الإمارات',
  'قطر',
  'الكويت',
  'سلطنة عمان',
  'البحرين',
  'الأردن',
  'ليبيا',
  'قبرص',
  'اليونان',
  'ألمانيا',
  'إيطاليا',
  'أوروبا',
  'الصين',
  'عن بُعد / Remote',
] as const;

export const COUNTRY_FLAGS: Record<string, string> = {
  السعودية: '🇸🇦',
  الإمارات: '🇦🇪',
  قطر: '🇶🇦',
  الكويت: '🇰🇼',
  'سلطنة عمان': '🇴🇲',
  البحرين: '🇧🇭',
  الأردن: '🇯🇴',
  ليبيا: '🇱🇾',
  قبرص: '🇨🇾',
  اليونان: '🇬🇷',
  ألمانيا: '🇩🇪',
  إيطاليا: '🇮🇹',
  أوروبا: '🇪🇺',
  الصين: '🇨🇳',
  'عن بُعد / Remote': '🌍',
};

export function getCountryFlag(destination?: string): string {
  if (!destination) return '✈️';
  return COUNTRY_FLAGS[destination] || '✈️';
}

export function getAbroadDestination(job: {
  city?: string;
  type?: string;
  title?: string;
}): { destination: string; flag: string } {
  const combined = `${job.city || ''} ${job.title || ''}`;
  for (const country of ABROAD_CITIES) {
    if (country !== 'عن بُعد / Remote' && (job.city === country || combined.includes(country))) {
      return { destination: country, flag: getCountryFlag(country) };
    }
  }
  if (job.city === 'عن بُعد / Remote' || job.type === 'عن بُعد / Remote') {
    return { destination: 'عن بُعد / Remote', flag: '🌍' };
  }
  return { destination: job.city || 'بالخارج', flag: '✈️' };
}
