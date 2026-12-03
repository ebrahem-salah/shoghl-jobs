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

function mapCategory(titleAndRoles: string): string {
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
 * Fetches latest live Egyptian vacancies sorted by most recent posting date.
 */
export async function fetchLiveEgyptJobs(limit = 10): Promise<IFetchedVacancy[]> {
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

      const rawCity = a.location?.city?.name || 'Cairo';
      const city =
        a.workplaceArrangement === 'remote'
          ? 'عن بُعد / Remote'
          : CITY_MAP[rawCity] || a.location?.city?.translations?.name?.ar || 'القاهرة';
      const district = a.location?.area?.translations?.name?.ar || a.location?.area?.name || '';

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
        currency: 'ج.م',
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
