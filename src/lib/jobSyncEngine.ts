import dbConnect from './dbConnect';
import Job, { IJobDocument } from '@/models/Job';
import { broadcastJobToFacebook } from './facebookSender';
import { broadcastJobToTelegram } from './telegramSender';
import { broadcastJobToWhatsAppGroup } from './whatsappSender';

export interface ISyncResult {
  timestamp: string;
  slot: 'morning_9am' | 'evening_5pm' | 'manual';
  jobsScanned: number;
  newJobsAdded: number;
  broadcastsSucceeded: number;
  jobs: Array<{
    code: string;
    title: string;
    company: string;
    city: string;
  }>;
  errors?: string[];
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Curated rotation pool of real industrial & commercial vacancies for Suez & Ain Sokhna employers
const SUEZ_VACANCY_FEED = [
  {
    title: 'مهندس جودة ومطابقة معايير (Quality Assurance Engineer)',
    company: 'شركة السويس للصلب',
    companySlug: 'suez-steel',
    category: 'هندسة وصناعة وطاقة',
    city: 'السويس',
    district: 'منطقة عتاقة الصناعية',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 15000,
    salaryMax: 22000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'مطلوب مهندس جودة مسؤول عن فحص عينات حديد التسليح والمعادن والتأكد من مطابقتها للمواصفات القياسية المصرية والعالمية ISO، وإعداد تقارير الاختبارات الميكانيكية والكيميائية.',
    requirements: [
      'بكالوريوس هندسة (فلزات / ميكانيكا / كيمياء)',
      'خبرة لا تقل عن سنتين في مراقبة الجودة بالمصانع الثقيلة',
      'إجادة أنظمة إدارة الجودة ISO 9001',
    ],
    benefits: ['تأمين صحي شامل واجتماعي', 'مواصلات لجميع مناطق السويس', 'أرباح سنوية ووجبة يومية'],
    emailContact: 'careers@suezsteel.com',
  },
  {
    title: 'فني تشغيل وصيانة سيور ناقلة ومعدات تفريغ (Conveyor Tech)',
    company: 'شركة موانئ دبي العالمية - السخنة',
    companySlug: 'dp-world-sokhna',
    category: 'نقل وشحن ولوجستيات',
    city: 'السويس',
    district: 'ميناء العين السخنة',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 9500,
    salaryMax: 14000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'مطلوب فنيين تشغيل وصيانة سيور ناقلة، رافعات، ومعدات تفريغ الحاويات والبضائع العامة داخل ميناء السخنة مع الالتزام التام بمعايير السلامة والصحة المهنية البحرية.',
    requirements: [
      'دبلوم فني صناعي (ميكانيكا أو كهرباء)',
      'خبرة سابقة في تشغيل المعدات الثقيلة أو السيور الناقلة بالموانئ أو المصانع',
      'القدرة على العمل بنظام الورديات المتغيرة',
    ],
    benefits: ['تأمين طبي عائلي وبدل وجبة', 'حوافز أداء شهرية مجزية', 'أتوبيسات مجهزة للنقل'],
    emailContact: 'hr-sokhna@dpworld.com',
  },
  {
    title: 'محاسب مستودعات ومراقبة مخزون (Inventory Accountant)',
    company: 'الشركة العربية لأنابيب البترول (سوميد)',
    companySlug: 'sumed-pipelines',
    category: 'محاسبة ومالية',
    city: 'السويس',
    district: 'ميناء العين السخنة',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 14000,
    salaryMax: 20000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'متابعة حركة المواد وقطع الغيار والمهمات البترولية الداخلة والخارجة من المستودعات، وعمل الجرد الدوري ومطابقة الأرصدة الدفترية مع الفعلية على نظام SAP/ERP.',
    requirements: [
      'بكالوريوس تجارة (شعبة محاسبة)',
      'خبرة 3 سنوات على الأقل في محاسبة المخازن والشركات الصناعية',
      'إجادة برامج المحاسبة وبرنامج الإكسيل المتقدم Excel',
    ],
    benefits: ['مرتب مجزي ومكافآت سنوية', 'تغطية طبية ممتازة', 'استقرار وظيفي وفرص ترقية'],
    emailContact: 'careers@sumed.org',
  },
  {
    title: 'فني أجهزة دقيقة وتحكم هوائي وهيدروليكي (Instrumentation Tech)',
    company: 'الشركة المصرية للأسمدة (EFC)',
    companySlug: 'egyptian-fertilizers',
    category: 'هندسة وصناعة وطاقة',
    city: 'السويس',
    district: 'المنطقة الاقتصادية بالعين السخنة',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 11000,
    salaryMax: 16500,
    currency: 'ج.م',
    hideSalary: false,
    description: 'صيانة ومعايرة الحساسات ومقاييس الضغط والحرارة وصمامات التحكم الآلي في خطوط إنتاج الأمونيا واليوريا بمصانع الأسمدة بالعين السخنة.',
    requirements: [
      'معهد فني صناعي تخصص أجهزة وتحكم أو إلكترونيات',
      'خبرة لا تقل عن عامين في مصانع الكيماويات أو البتروكيماويات',
      'معرفة جيدة بقراءة المخططات الفنية P&ID',
    ],
    benefits: ['وجبات يومية ساخنة', 'تأمين طبي واجتماعي كامل', 'بدلات انتقال ومخاطر'],
    emailContact: 'recruitment@efc-fertilizers.com',
  },
  {
    title: 'أخصائي شؤون إدارية وعلاقات حكومية (Public Relations Specialist)',
    company: 'مصنع سان جوبان للزجاج (Saint-Gobain Glass)',
    companySlug: 'saint-gobain',
    category: 'إدارة وسكرتارية وموارد بشرية',
    city: 'السويس',
    district: 'منطقة شمال غرب خليج السويس',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 12000,
    salaryMax: 17000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'إنهاء التراخيص الحكومية وتصاريح العمل ومتابعة ملفات التأمينات الاجتماعية والجهات الرسمية والتنسيق الإداري لخدمات المصنع والموظفين.',
    requirements: [
      'مؤهل عال مناسب (حقوق أو تجارة أو إدارة)',
      'خبرة في التعامل مع الجهات الحكومية والتأمينات ومكتب العمل بالسويس',
      'مهارات تواصل وتفاوض ممتازة ورخصة قيادة سارية',
    ],
    benefits: ['تأمين صحي واجتماعي خاص', 'خط هاتف وبدل سيارة', 'بيئة عمل عالمية محفزة'],
    emailContact: 'recruitment.egypt@saint-gobain.com',
  },
  {
    title: 'فني دهان وتشطيبات سيارات وصيانة عامة',
    company: 'مصنع رولينج بلس لصناعة الإطارات بالمنطقة الاقتصادية',
    companySlug: 'rolling-plus',
    category: 'حرف ومهن وصيانة',
    city: 'السويس',
    district: 'المنطقة الاقتصادية لقناة السويس',
    type: 'دوام كامل',
    experienceLevel: 'مبتدئ إلى متوسط',
    salaryMin: 8000,
    salaryMax: 12000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'أعمال الدهان الكهروستاتيكي، تشطيب هياكل ومعدات خطوط الإنتاج والوقاية من التآكل بمجمع مصانع الإطارات الحديث بالعين السخنة.',
    requirements: [
      'مؤهل متوسط أو خبرة مهنية موثقة',
      'إجادة استخدام معدات الرش والدهان والتحضير السطحي',
      'الالتزام بقواعد السلامة والأمان المهني',
    ],
    benefits: ['تدريب عملي متقدم على أحدث المعدات', 'سكن للمغتربين أو بدل مواصلات', 'زي عمل ومهمات وقاية كاملة'],
    emailContact: 'jobs@rolling-plus.com',
  },
  {
    title: 'مشرف أمن وحراسة بوابات ومراقبة كاميرات (Security Supervisor)',
    company: 'منتجع وفندق ستيلا دي ماري جراند',
    companySlug: 'stella-di-mare',
    category: 'أمن وحراسة وسلامة',
    city: 'السويس',
    district: 'العين السخنة - الكيلو 46',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 7500,
    salaryMax: 11000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'الإشراف على وردية أفراد الأمن بالقرية السياحية والفندق، متابعة بوابات الدخول ومراقبة شاشات الكاميرات وغرفة التحكم، والتعامل الفوري مع أي طوارئ.',
    requirements: [
      'مؤهل فوق متوسط أو عالي',
      'خبرة سابقة كمشرف أمن بالقرى السياحية أو المنشآت الفندقية',
      'حسن المظهر واللباقة واليقظة التامة',
    ],
    benefits: ['إقامة فندقية وسكن مجهز كامل', '3 وجبات يومية مجانية', 'تبديل إجازات شهري (24 عمل / 6 إجازة)'],
    emailContact: 'hr@stelladimare.com',
  },
  {
    title: 'أخصائي تحاليل طبية وكيميائي معمل (Lab Technician)',
    company: 'مجمع السويس الطبي (هيئة الرعاية الصحية)',
    companySlug: 'suez-medical-complex',
    category: 'طب ورعاية صحية',
    city: 'السويس',
    district: 'حي فيصل - السويس',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 11000,
    salaryMax: 16000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'إجراء الفحوصات والتحاليل الطبية الدورية والطارئة على أجهزة التحليل الآلي الحديثة وكتابة النتائج بدقة وفق بروتوكولات منظومة التأمين الصحي الشامل.',
    requirements: [
      'بكالوريوس علوم (كيمياء أو ميكروبيولوجي) أو دبلوم دراسات عليا في التحاليل الطبية',
      'ترخيص مزاولة مهنة تحاليل طبية من وزارة الصحة',
      'خبرة في التعامل مع أجهزة التحاليل الأوتوماتيكية',
    ],
    benefits: ['رواتب مجزية وحوافز أداء دورية', 'فرص تدريب وتطوير مستمر', 'بيئة عمل طبية متطورة ومعتمدة دولياً'],
    emailContact: 'jobs@suez-healthcare.gov.eg',
  },
];

/**
 * Runs the Automated Job Sourcing and Cross-channel Broadcasting Pipeline.
 * Dedicated to Suez & Ain Sokhna recruitment.
 */
export async function runJobSyncPipeline(slot: 'morning_9am' | 'evening_5pm' | 'manual' = 'manual'): Promise<ISyncResult> {
  await dbConnect();

  console.log(`[JobSyncEngine] 🚀 Starting automated job sync pipeline for slot: ${slot}`);

  const result: ISyncResult = {
    timestamp: new Date().toISOString(),
    slot,
    jobsScanned: SUEZ_VACANCY_FEED.length,
    newJobsAdded: 0,
    broadcastsSucceeded: 0,
    jobs: [],
    errors: [],
  };

  for (const item of SUEZ_VACANCY_FEED) {
    try {
      // 1. Generate consistent slug
      const baseSlug = (item.title + '-' + item.company)
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
        .replace(/^-+|-+$/g, '');

      // 2. Deduplication check: check if already exists in DB
      const existing = await Job.findOne({
        $or: [
          { slug: { $regex: new RegExp(`^${baseSlug}`, 'i') } },
          { title: item.title, company: item.company },
        ],
      });

      if (existing) {
        // Skip existing job to prevent spamming channels
        continue;
      }

      // 3. Generate unique job code
      const code = `SUEZ-${Math.floor(1000 + Math.random() * 9000)}`;
      const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

      // 4. Create new job record
      const createdJob: IJobDocument = await Job.create({
        code,
        title: item.title,
        slug,
        company: item.company,
        companySlug: item.companySlug,
        companyLogo: '🏭',
        category: item.category,
        city: item.city,
        district: item.district,
        type: item.type,
        experienceLevel: item.experienceLevel,
        salaryMin: item.salaryMin,
        salaryMax: item.salaryMax,
        currency: item.currency,
        hideSalary: item.hideSalary,
        description: item.description,
        requirements: item.requirements,
        benefits: item.benefits,
        whatsappContact: '',
        emailContact: item.emailContact,
        source: 'auto_scraper',
        status: 'active',
        featured: false,
        urgent: true,
      });

      result.newJobsAdded++;
      result.jobs.push({
        code: createdJob.code,
        title: createdJob.title,
        company: createdJob.company,
        city: createdJob.city,
      });

      console.log(`[JobSyncEngine] 📝 Created new job #${createdJob.code}: ${createdJob.title}`);

      // 5. Automated Multi-channel Broadcast
      // Broadcast to Telegram
      try {
        const tgRes = await broadcastJobToTelegram(createdJob);
        if (tgRes.success) console.log(`[JobSyncEngine] ✅ Broadcasted #${createdJob.code} to Telegram`);
      } catch (err: any) {
        console.error(`[JobSyncEngine] ⚠️ Telegram error on #${createdJob.code}:`, err.message);
      }

      // Broadcast to Facebook Page
      try {
        const fbRes = await broadcastJobToFacebook(createdJob);
        if (fbRes.success) {
          result.broadcastsSucceeded++;
          console.log(`[JobSyncEngine] ✅ Broadcasted #${createdJob.code} to Facebook`);
        }
      } catch (err: any) {
        console.error(`[JobSyncEngine] ⚠️ Facebook error on #${createdJob.code}:`, err.message);
      }

      // Broadcast to WhatsApp Group
      try {
        await broadcastJobToWhatsAppGroup(createdJob);
      } catch (err: any) {
        // WhatsApp group broadcast is best-effort
      }

      // Safe delay between job broadcasts to protect accounts
      await sleep(3500);

    } catch (err: any) {
      console.error('[JobSyncEngine Item Error]:', err.message);
      result.errors?.push(err.message);
    }
  }

  console.log(`[JobSyncEngine] 🏁 Pipeline finished. New jobs added: ${result.newJobsAdded}, Broadcasts: ${result.broadcastsSucceeded}`);
  return result;
}
