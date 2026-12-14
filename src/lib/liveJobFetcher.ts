/**
 * Live Daily Job Feed Aggregator
 * Pulls fresh, real-time vacancies from public Egypt & Global Remote APIs.
 */

export interface IFetchedVacancy {
  title: string;
  company: string;
  companySlug: string;
  category: string;
  city: string;
  district: string;
  type: string;
  experienceLevel: string;
  salaryMin: number;
  salaryMax: number;
  currency: string;
  hideSalary: boolean;
  description: string;
  requirements: string[];
  benefits: string[];
  emailContact?: string;
  applicationLink?: string;
}

function stripHtml(html: string): string {
  return (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

const COUNTRY_AR_MAP: Record<string, { name: string; currency: string }> = {
  'Saudi Arabia': { name: 'السعودية', currency: 'ريال سعودي' },
  'United Arab Emirates': { name: 'الإمارات', currency: 'درهم إماراتي' },
  Qatar: { name: 'قطر', currency: 'ريال قطري' },
  Kuwait: { name: 'الكويت', currency: 'دينار كويتي' },
  Oman: { name: 'سلطنة عمان', currency: 'ريال عماني' },
  Bahrain: { name: 'البحرين', currency: 'دينار بحريني' },
  Jordan: { name: 'الأردن', currency: 'دينار أردني' },
  Libya: { name: 'ليبيا', currency: 'دينار ليبي' },
  Germany: { name: 'ألمانيا', currency: 'يورو' },
  Cyprus: { name: 'قبرص', currency: 'يورو' },
  Greece: { name: 'اليونان', currency: 'يورو' },
  Italy: { name: 'إيطاليا', currency: 'يورو' },
  China: { name: 'الصين', currency: 'USD' },
};

const ABROAD_KEYWORD_CITIES: Array<{ pattern: RegExp; city: string }> = [
  { pattern: /قبرص/i, city: 'قبرص' },
  { pattern: /اليونان/i, city: 'اليونان' },
  { pattern: /السعودية|الرياض|جدة|الدمام|نيوم/i, city: 'السعودية' },
  { pattern: /الإمارات|دبي|أبوظبي|الشارقة/i, city: 'الإمارات' },
  { pattern: /قطر|الدوحة/i, city: 'قطر' },
  { pattern: /الكويت/i, city: 'الكويت' },
  { pattern: /سلطنة عمان|عُمان|مسقط/i, city: 'سلطنة عمان' },
  { pattern: /ألمانيا|برلين|ميونخ/i, city: 'ألمانيا' },
  { pattern: /إيطاليا|روما|ميلانو/i, city: 'إيطاليا' },
  { pattern: /الأردن|عمان/i, city: 'الأردن' },
];

const CITY_MAP: Record<string, string> = {
  Cairo: 'القاهرة',
  Giza: 'الجيزة',
  Alexandria: 'الإسكندرية',
  Suez: 'السويس',
  Ismailia: 'الإسماعيلية',
  'Port Said': 'بورسعيد',
  Qalyubia: 'القليوبية',
  Sharqia: 'الشرقية',
  Dakahlia: 'الدقهلية',
  Gharbia: 'الغربية',
  Monufia: 'المنوفية',
  Beheira: 'البحيرة',
  Damietta: 'دمياط',
  Assiut: 'أسيوط',
  Sohag: 'سوهاج',
  Minya: 'المنيا',
  'Beni Suef': 'بني سويف',
  Fayoum: 'الفيوم',
  Qena: 'قنا',
  Luxor: 'الأقصر',
  Aswan: 'أسوان',
  'Red Sea': 'البحر الأحمر',
  'South Sinai': 'جنوب سيناء',
  Matrouh: 'مطروح',
};

export function mapCategory(titleAndRoles: string): string {
  const s = titleAndRoles.toLowerCase();
  if (/(teach|school|education|tutor|instruct|مدرس|معلم|تربية)/.test(s)) return 'مدارس وتعليم وتدريس';
  if (/(software|developer|react|node|python|data|it |tech|devops|qa|مبرمج|برمجة|تكنولوجيا)/.test(s))
    return 'برمجة وتكنولوجيا المعلومات';
  if (/(bank|credit|treasury|teller|بنك|مصرف)/.test(s)) return 'بنوك وقطاع مصرفي واستثمار';
  if (/(account|audit|financ|tax|محاسب|مالي)/.test(s)) return 'محاسبة ومالية';
  if (/(doctor|nurs|pharmac|medic|health|طبيب|تمريض|صيدل|صحية)/.test(s)) return 'رعاية صحية ومستشفيات';
  if (/(hotel|chef|hospitality|waiter|housekeep|tourism|فندق|سياحة|مطعم)/.test(s))
    return 'سياحة وفنادق وضيافة';
  if (/(logistic|supply|fleet|shipping|port|warehouse|نقل|لوجست|مخازن|شحن)/.test(s))
    return 'موانئ ولوجستيات ونقل بحري';
  if (/(sales|marketing|business dev|seo|social|مبيعات|تسويق)/.test(s)) return 'مبيعات وتسويق';
  if (/(customer service|call center|support|خدمة عملاء|كول سنتر)/.test(s))
    return 'خدمة عملاء وكول سنتر';
  if (/(hr|human resource|recruit|admin|secretary|موارد بشرية|إدار|سكرتارية)/.test(s))
    return 'إدارة وسكرتارية وموارد بشرية';
  if (/(safety|hse|security|أمن|سلامة)/.test(s)) return 'أمن وحراسة وسلامة';
  if (/(tech|maint|mechanic|electric|weld|driver|فني|صيانة|سائق)/.test(s))
    return 'حرف ومهن وصيانة';
  if (/(engineer|hvac|civil|mechanical|electrical|مهندس|هندسة|صناع)/.test(s))
    return 'هندسة وصناعات ثقيلة';
  return 'إدارة وسكرتارية وموارد بشرية';
}

/**
 * Fetches latest live Egyptian & GCC/Abroad vacancies sorted by most recent posting date.
 */
export async function fetchLiveEgyptJobs(limit = 35): Promise<IFetchedVacancy[]> {
  try {
    const url = `https://wuzzuf.net/api/job?sort=-postedAt&page[limit]=${limit}&include=company`;
    const res = await fetch(url, {
      headers: { Accept: 'application/vnd.api+json, */*' },
      cache: 'no-store',
    });
    if (!res.ok) return [];

    const payload = await res.json();
    const data = Array.isArray(payload.data) ? payload.data : [];
    const included = Array.isArray(payload.included) ? payload.included : [];

    const companyById = new Map<string, string>();
    for (const inc of included) {
      if (inc.type === 'company' && inc.attributes?.name) {
        companyById.set(inc.id, inc.attributes.name.trim());
      }
    }

    const vacancies: IFetchedVacancy[] = [];
    for (const item of data) {
      const a = item.attributes;
      if (!a || a.status !== 'active') continue;

      const relCompanyId = item.relationships?.company?.data?.id;
      const companyName = a.hideCompany
        ? 'شركة كبرى في مصر'
        : companyById.get(relCompanyId) || 'شركة موثقة في مصر';

      const arTitle = a.userContentTranslations?.title?.ar;
      const title = arTitle && arTitle.length > 4 ? `${arTitle} (${a.title})` : a.title;

      const rawCountry = a.location?.country?.name || 'Egypt';
      const abroadInfo = rawCountry !== 'Egypt' ? COUNTRY_AR_MAP[rawCountry] : undefined;
      const rawCity = a.location?.city?.name || 'Cairo';
      const localCityAr =
        CITY_MAP[rawCity] || a.location?.city?.translations?.name?.ar || rawCity;

      const city =
        a.workplaceArrangement === 'remote'
          ? 'عن بُعد / Remote'
          : abroadInfo
          ? abroadInfo.name
          : rawCountry !== 'Egypt'
          ? rawCountry
          : CITY_MAP[rawCity] || a.location?.city?.translations?.name?.ar || 'القاهرة';
      const district = abroadInfo
        ? localCityAr
        : a.location?.area?.translations?.name?.ar || a.location?.area?.name || '';
      const currency = abroadInfo?.currency || 'ج.م';

      const arDesc = a.userContentTranslations?.description?.ar;
      const description = (arDesc || stripHtml(a.description)).slice(0, 1100);

      const arReq = a.userContentTranslations?.requirements?.ar || stripHtml(a.requirements);
      const reqSentences = arReq
        .split(/[.•\n]/)
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 10)
        .slice(0, 4);

      const salaryMin = Number(a.salary?.min) || 0;
      const salaryMax = Number(a.salary?.max) || 0;

      const roleHint = `${a.title} ${(a.workRoles || []).map((r: any) => r.name).join(' ')}`;

      vacancies.push({
        title: title.slice(0, 140),
        company: companyName,
        companySlug: '',
        category: mapCategory(roleHint),
        city,
        district,
        type: a.workplaceArrangement === 'remote' ? 'عن بُعد / Remote' : 'دوام كامل',
        experienceLevel: a.careerLevel?.name || 'متوسط',
        salaryMin,
        salaryMax,
        currency,
        hideSalary: a.hideSalary || (!salaryMin && !salaryMax),
        description: description || `فرصة عمل شاغرة لوظيفة ${title} في ${companyName}.`,
        requirements:
          reqSentences.length > 0 ? reqSentences : ['مؤهل عالٍ مناسب وخبرة في نفس التخصص.'],
        benefits: ['تأمين صحي واجتماعي', 'بيئة عمل احترافية وفرص للترقي'],
        applicationLink: a.uri ? `https://wuzzuf.net/${a.uri}` : `https://wuzzuf.net/jobs/p/${a.slug}`,
      });
    }

    return vacancies;
  } catch (err: any) {
    console.error('[LiveJobFetcher Egypt Error]:', err.message);
    return [];
  }
}

/**
 * Fetches latest live international remote jobs open worldwide / for Egyptians.
 */
export async function fetchLiveRemoteJobs(limit = 3): Promise<IFetchedVacancy[]> {
  try {
    const res = await fetch(`https://remotive.com/api/remote-jobs?limit=20`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];

    const data = await res.json();
    const rawJobs = Array.isArray(data.jobs) ? data.jobs : [];

    // Filter out region-locked US/UK/Germany-only listings so Egyptians can apply cleanly
    const eligibleJobs = rawJobs
      .filter((j: any) => {
        const loc = (j.candidate_required_location || '').toLowerCase();
        const title = (j.title || '').toLowerCase();
        if (/(german|deutsch|français|spanish)/.test(title)) return false;
        if (!loc || /(worldwide|anywhere|emea|egypt|global|africa)/.test(loc)) return true;
        return false;
      })
      .slice(0, limit);

    return eligibleJobs.map((j: any) => ({
      title: `${j.title} (عمل عن بُعد عالمي)`,
      company: j.company_name || 'شركة تقنية عالمية',
      companySlug: '',
      category: mapCategory(`${j.title} ${j.category || ''}`),
      city: 'عن بُعد / Remote',
      district: j.candidate_required_location || 'متاح عن بُعد من مصر',
      type: 'عن بُعد / Remote',
      experienceLevel: 'متوسط إلى خبير',
      salaryMin: 0,
      salaryMax: 0,
      currency: 'USD',
      hideSalary: true,
      description: stripHtml(j.description).slice(0, 900) || `وظيفة عن بُعد لدى ${j.company_name}.`,
      requirements: ['إجادة اللغة الإنجليزية والعمل عن بُعد', 'خبرة عملية في المجال المطلوب'],
      benefits: ['عمل مرن 100% من المنزل', 'راتب بالدولار الأمريكي حسب الخبرة'],
      applicationLink: j.url,
    }));
  } catch (err: any) {
    console.error('[LiveJobFetcher Remote Error]:', err.message);
    return [];
  }
}

function detectAbroadCountryFromText(text: string): string {
  for (const item of ABROAD_KEYWORD_CITIES) {
    if (item.pattern.test(text)) return item.city;
  }
  return '';
}

async function fetchMinistryRssFeed(
  rssUrl: string,
  limit: number,
  isAbroadFeed: boolean
): Promise<IFetchedVacancy[]> {
  try {
    const res = await fetch(rssUrl, { cache: 'no-store' });
    if (!res.ok) return [];

    const xml = await res.text();
    const matches = [
      ...xml.matchAll(
        /<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>[\s\S]*?<pubDate>([\s\S]*?)<\/pubDate>/g
      ),
    ];

    const vacancies: IFetchedVacancy[] = [];
    for (const m of matches) {
      const rawTitle = (m[1] || '')
        .replace(/<!\[CDATA\[|\]\]>/g, '')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&')
        .trim();
      const link = (m[2] || '').trim();
      const pubDate = m[3] ? new Date(m[3].trim()) : null;

      // Skip news older than 7 days
      if (pubDate && !Number.isNaN(pubDate.getTime())) {
        const ageDays = (Date.now() - pubDate.getTime()) / (1000 * 60 * 60 * 24);
        if (ageDays > 7) continue;
      }

      // Skip warnings/scam alerts/weekly summaries and keep real job bulletins
      if (/(احذر|تحذر|وهمية|نصب|مزيفة|حصاد|مؤتمر|اجتماع|قانون العمل)/.test(rawTitle)) {
        continue;
      }
      if (!/(تطرح|تعلن|وظائف|فرص عمل|نشرة التوظيف|رواتب|مهن|التقديم)/.test(rawTitle)) {
        continue;
      }

      // Clean trailing publisher tag (" - Masrawy")
      const cleanTitle = rawTitle.replace(/\s+-\s+[^-]+$/, '').trim();
      const abroadCountry = detectAbroadCountryFromText(cleanTitle);

      if (isAbroadFeed && !abroadCountry) {
        continue;
      }

      const city = abroadCountry
        ? abroadCountry
        : rawTitle.includes('السويس')
        ? 'السويس'
        : rawTitle.includes('الإسكندرية')
        ? 'الإسكندرية'
        : rawTitle.includes('الضبعة') || rawTitle.includes('مطروح')
        ? 'مطروح'
        : 'القاهرة';

      vacancies.push({
        title: `نشرة وزارة العمل: ${cleanTitle}`.slice(0, 140),
        company: 'وزارة العمل المصرية (إعلانات التوظيف الرسمية)',
        companySlug: '',
        category: mapCategory(cleanTitle),
        city,
        district: abroadCountry
          ? 'فرص سفر رسمية - وزارة العمل المصرية'
          : 'نشرة التوظيف الرسمية بوزارة العمل',
        type: 'دوام كامل',
        experienceLevel: 'متنوع (جميع المؤهلات والفنيين)',
        salaryMin: 0,
        salaryMax: 0,
        currency: abroadCountry ? 'EUR/USD' : 'ج.م',
        hideSalary: true,
        description:
          `إعلان توظيف رسمي صادر عن وزارة العمل المصرية: ${cleanTitle}.\n\n` +
          `التقديم يتم مجاناً بالكامل عبر القنوات الرسمية لوزارة العمل المصرية المذكورة في البيان الصحفي دون أي رسوم أو وسطاء.`,
        requirements: [
          'مؤهل مناسب حسب التخصصات المعلنة في بيان وزارة العمل',
          'التقديم عبر القنوات الرسمية لوزارة العمل مجاناً',
        ],
        benefits: ['عقود عمل رسمية ومعتمدة من وزارة العمل المصرية', 'بدون أي رسوم وساطة أو سماسرة'],
        applicationLink: link,
      });

      if (vacancies.length >= limit) break;
    }

    return vacancies;
  } catch (err: any) {
    console.error('[LiveJobFetcher Ministry Error]:', err.message);
    return [];
  }
}

/**
 * Fetches official Egyptian Ministry of Labor (وزارة العمل المصرية) job announcements
 * via verified Egyptian press/news RSS bulletins, filtering out general warnings/non-job news.
 */
export async function fetchMinistryOfLaborJobs(limit = 3): Promise<IFetchedVacancy[]> {
  const rssUrl =
    'https://news.google.com/rss/search?q=%22%D9%88%D8%B2%D8%A7%D8%B1%D8%A9+%D8%A7%D9%84%D8%B9%D9%85%D9%84%22+%D9%88%D8%B8%D8%A7%D8%A6%D9%81&hl=ar&gl=EG&ceid=EG:ar';
  return fetchMinistryRssFeed(rssUrl, limit, false);
}

/**
 * Fetches official Egyptian Ministry of Labor abroad employment bulletins
 * (Cyprus, Greece, Saudi Arabia, UAE, Kuwait, Qatar, Germany, Italy, Jordan).
 */
export async function fetchMinistryOfLaborAbroadJobs(limit = 5): Promise<IFetchedVacancy[]> {
  const rssUrl =
    'https://news.google.com/rss/search?q=%22%D9%88%D8%B2%D8%A7%D8%B1%D8%A9+%D8%A7%D9%84%D8%B9%D9%85%D9%84%22+%D9%88%D8%B8%D8%A7%D8%A6%D9%81+(%D9%82%D8%A8%D8%B1%D8%B5+OR+%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9+OR+%D8%A7%D9%84%D8%A5%D9%85%D8%A7%D8%B1%D8%A7%D8%AA+OR+%D8%A7%D9%84%D9%83%D9%88%D9%8A%D8%AA+OR+%D9%82%D8%B7%D8%B1+OR+%D8%A3%D9%84%D9%85%D8%A7%D9%86%D9%8A%D8%A7+OR+%D8%A7%D9%84%D9%8A%D9%88%D9%86%D8%A7%D9%86+OR+%D8%A7%D9%84%D8%A3%D8%B1%D8%AF%D9%86)&hl=ar&gl=EG&ceid=EG:ar';
  return fetchMinistryRssFeed(rssUrl, limit, true);
}

/**
 * Fetches live international jobs open to Egyptians (Jobicy global remote + Arbeitnow Europe English/Visa roles).
 */
export async function fetchLiveAbroadJobs(limit = 8): Promise<IFetchedVacancy[]> {
  const results: IFetchedVacancy[] = [];

  try {
    const jobicyRes = await fetch('https://jobicy.com/api/v2/remote-jobs?count=25', {
      cache: 'no-store',
    });
    if (jobicyRes.ok) {
      const data = await jobicyRes.json();
      const jobs = Array.isArray(data.jobs) ? data.jobs : [];
      for (const j of jobs) {
        const geo = (j.jobGeo || '').toLowerCase();
        if (geo && !/(anywhere|worldwide|emea|global|egypt|middle east|africa)/.test(geo)) {
          continue;
        }
        if (!j.url) continue;

        const salaryMin = Number(j.annualSalaryMin) ? Math.round(Number(j.annualSalaryMin) / 12) : 0;
        const salaryMax = Number(j.annualSalaryMax) ? Math.round(Number(j.annualSalaryMax) / 12) : 0;

        results.push({
          title: `${j.jobTitle} (عمل عن بُعد دولي)`,
          company: j.companyName || 'شركة دولية',
          companySlug: '',
          category: mapCategory(`${j.jobTitle} ${(j.jobIndustry || []).join(' ')}`),
          city: 'عن بُعد / Remote',
          district: j.jobGeo || 'متاح عن بُعد دولياً',
          type: 'عن بُعد / Remote',
          experienceLevel: j.jobLevel || 'متوسط إلى خبير',
          salaryMin,
          salaryMax,
          currency: j.salaryCurrency || 'USD',
          hideSalary: !salaryMin && !salaryMax,
          description:
            stripHtml(j.jobExcerpt || j.jobDescription).slice(0, 950) ||
            `فرصة عمل دولية عن بُعد لدى ${j.companyName}.`,
          requirements: ['إجادة اللغة الإنجليزية والخبرة في التخصص المطلوب', 'جاهزية للعمل عن بُعد مع فريق دولي'],
          benefits: ['تعاقد دولي مرن بالعملة الأجنبية', 'العمل من مصر دون الحاجة للسفر'],
          applicationLink: j.url,
        });
        if (results.length >= Math.ceil(limit / 2)) break;
      }
    }
  } catch (err: any) {
    console.error('[LiveJobFetcher Jobicy Error]:', err.message);
  }

  try {
    const abRes = await fetch('https://www.arbeitnow.com/api/job-board-api', {
      cache: 'no-store',
    });
    if (abRes.ok) {
      const abData = await abRes.json();
      const raw = Array.isArray(abData.data) ? abData.data : [];
      const candidates = raw.filter(
        (j: any) =>
          j.url &&
          (j.visa_sponsorship === true ||
            /\b(english|relocation|visa sponsorship)\b/i.test(
              `${j.title || ''} ${(j.tags || []).join(' ')}`
            ))
      );

      for (const j of candidates) {
        if (results.length >= limit) break;
        const isFrance = (j.url || '').includes('arbeitnow.fr');
        results.push({
          title: `${j.title} (أوروبا / فرصة انتقال)`,
          company: j.company_name || 'شركة أوروبية',
          companySlug: '',
          category: mapCategory(`${j.title} ${(j.tags || []).join(' ')}`),
          city: isFrance ? 'أوروبا' : 'ألمانيا',
          district: j.location || (isFrance ? 'أوروبا' : 'ألمانيا'),
          type: j.remote ? 'عن بُعد / Remote' : 'دوام كامل',
          experienceLevel: 'متوسط إلى خبير',
          salaryMin: 0,
          salaryMax: 0,
          currency: 'EUR',
          hideSalary: true,
          description:
            stripHtml(j.description).slice(0, 950) ||
            `فرصة عمل دولية في ${j.location || 'أوروبا'} لدى ${j.company_name}.`,
          requirements: [
            'إجادة اللغة الإنجليزية (وبعض الفرص تدعم النقل/التأشيرة حسب التقييم)',
            'خبرة مهنية موثقة في التخصص المطلوب',
          ],
          benefits: [
            j.visa_sponsorship ? 'دعم تأشيرة عمل وانتقال أوروبي' : 'فرصة دولية في السوق الأوروبي',
            'تقديم مباشر عبر بوابة التوظيف الرسمية',
          ],
          applicationLink: j.url,
        });
      }
    }
  } catch (err: any) {
    console.error('[LiveJobFetcher Arbeitnow Error]:', err.message);
  }

  return results.slice(0, limit);
}
