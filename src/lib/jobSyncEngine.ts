import dbConnect from './dbConnect';
import Job, { IJobDocument } from '@/models/Job';
import { broadcastJobToFacebook } from './facebookSender';
import { broadcastJobToTelegram } from './telegramSender';
import { broadcastJobToWhatsAppGroup } from './whatsappSender';
import {
  fetchLiveEgyptJobs,
  fetchLiveRemoteJobs,
  fetchLiveAbroadJobs,
  fetchMinistryOfLaborJobs,
  fetchMinistryOfLaborAbroadJobs,
  IFetchedVacancy,
} from './liveJobFetcher';
import { ABROAD_CITIES, getCountryFlag } from './jobHelpers';

export interface ISyncResult {
  timestamp: string;
  slot: 'morning_9am' | 'evening_5pm' | 'manual' | 'drip';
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

  // ==========================================
  // 🎓 TRACK 1: المدارس الخاصة والدولية واللغات (Private & International Schools)
  // ==========================================
  {
    title: 'معلم لغة إنجليزية لغات ومناهج دولية (English Teacher)',
    company: 'مدارس النيل المصرية الدولية (Nile Egyptian Schools)',
    companySlug: 'nile-egyptian-schools',
    category: 'مدارس وتعليم وتدريس',
    city: 'السويس',
    district: 'حي السلام - السويس',
    type: 'دوام كامل',
    experienceLevel: 'متوسط إلى خبير',
    salaryMin: 12000,
    salaryMax: 18000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'مطلوب معلمي لغة إنجليزية لتدريس المناهج الدولية والشهادة البريطانية مع إجادة أساليب التدريس التفاعلية والتحضير وفق خطة وزارة التربية والتعليم ووحدة شهادة النيل الدولية.',
    requirements: [
      'ليسانس ألسن أو آداب أو تربية (لغة إنجليزية)',
      'إجادة تامة للغة الإنجليزية بنطق سليم وطلاقة (يفضل شهادة TEFL / CELTA)',
      'خبرة سابقة بمدارس اللغات أو المدارس التجريبية والدولية لا تقل عن 3 سنوات',
    ],
    benefits: ['تأمين صحي واجتماعي شامل', 'حوافز أداء وامتحانات مجزية', 'دورات تدريبية معتمدة من كامبريدج'],
    emailContact: 'recruitment@nile-schools.edu.eg',
  },
  {
    title: 'معلم رياضيات باللغة الإنجليزية (Math Teacher - IGCSE & American)',
    company: 'مدارس الشويفات الدولية (SABIS / Choueifat International)',
    companySlug: 'choueifat-international',
    category: 'مدارس وتعليم وتدريس',
    city: 'الجيزة',
    district: 'مدينة السادس من أكتوبر',
    type: 'دوام كامل',
    experienceLevel: 'خبير',
    salaryMin: 16000,
    salaryMax: 26000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'تدريس مادة الرياضيات (Math) لطلاب المراحل الإعدادية والثانوية وفق نظام سابيس العالمي وأنظمة الـ IGCSE والـ SAT، ومتابعة مستوى الطلاب الدوري وإعداد التقييمات التراكمية.',
    requirements: [
      'بكالوريوس علوم أو تربية (تخصص رياضيات باللغة الإنجليزية) أو هندسة',
      'إتقان تدريس Math بالإنجليزية بطلاقة تامة',
      'خبرة لا تقل عن 4 سنوات بالمدارس الدولية المعتمدة',
    ],
    benefits: ['رواتب تنافسية ممتازة وبدلات انتقال', 'تأمين طبي خاص شامل', 'خصومات على مصاريف أبناء العاملين'],
    emailContact: 'careers@choueifat-egypt.com',
  },
  {
    title: 'معلمة رياض أطفال وحضانة لغات (KG & Early Childhood Teacher)',
    company: 'مدارس بدر تايجرز للغات (Badr Tigers Language School)',
    companySlug: 'badr-tigers-schools',
    category: 'مدارس وتعليم وتدريس',
    city: 'السويس',
    district: 'بورتوفيق - السويس',
    type: 'دوام كامل',
    experienceLevel: 'مبتدئ إلى متوسط',
    salaryMin: 7500,
    salaryMax: 11500,
    currency: 'ج.م',
    hideSalary: false,
    description: 'التعامل مع الأطفال في مرحلة رياض الأطفال (KG1 & KG2) وتنمية المهارات السلوكية والحركية وتأسيس Phonics والأرقام بطرق التعليم النشط والألعاب التفاعلية.',
    requirements: [
      'بكالوريوس تربية طفولة مبكرة أو رياض أطفال أو آداب لغات',
      'الصبر وحب العمل مع الأطفال والابتكار في وسائل الإيضاح',
      'إجادة اللغة الإنجليزية بدرجة جيدة جداً',
    ],
    benefits: ['بيئة عمل تربوية راقية وداعمة', 'تأمين اجتماعي وصحي', 'مكافآت شهرية للأداء المتميز'],
    emailContact: 'hr@badrtigers-schools.com',
  },
  {
    title: 'مسؤول شؤون طلاب وإدارة مدرسية (Student Affairs Specialist)',
    company: 'مدارس كابيتال الدولية (Capital International Schools)',
    companySlug: 'capital-international-schools',
    category: 'مدارس وتعليم وتدريس',
    city: 'القاهرة',
    district: 'القاهرة الجديدة - التجمع الخامس',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 10000,
    salaryMax: 15000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'استلام ومراجعة ملفات الطلاب الجدد والتحويلات المدرسية، التنسيق مع الإدارة التعليمية، وإدارة السجلات الرقمية للغياب والشهادات على نظام إدارة المدارس ERP.',
    requirements: [
      'مؤهل عال مناسب وإجادة تامة لقوانين الإدارات التعليمية المصرية',
      'خبرة لا تقل عن سنتين في شؤون الطلاب بمدارس اللغات أو الدولية',
      'إجادة ممتازة لحزمة مايكروسوفت أوفيس والتواصل باللغة الإنجليزية',
    ],
    benefits: ['مواصلات مؤمنة للتجمع ومناطق القاهرة', 'تأمين طبي واجتماعي', 'فرص تدريب إداري وترقية'],
    emailContact: 'careers@cis-egypt.edu.eg',
  },
  {
    title: 'معلم علوم وساينس لغات (Science Teacher - Prep & Secondary)',
    company: 'مدارس رويال الدولية للغات (Royal Language Schools)',
    companySlug: 'royal-language-schools',
    category: 'مدارس وتعليم وتدريس',
    city: 'الإسكندرية',
    district: 'سموحة - الإسكندرية',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 11000,
    salaryMax: 17000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'تدريس مادة الساينس (Science/Biology/Chemistry) لطلاب المرحلة الإعدادية والثانوية في المعامل التفاعلية واستخدام الشاشات الذكية وفق خطط المنهج المعتمد.',
    requirements: [
      'بكالوريوس علوم أو تربية (شعبة بيولوجي أو كيمياء أو علوم إنجليزي)',
      'مهارات عرض وشرح متميزة باللغة الإنجليزية',
      'خبرة سابقة لا تقل عن عامين بمدارس اللغات',
    ],
    benefits: ['عقد سنوي وتأمينات كاملة', 'بيئة معامل مجهزة بأحدث الوسائل', 'حوافز تفوق وتكريم سنوي'],
    emailContact: 'recruitment@royalschools-alex.com',
  },

  // ==========================================
  // 💼 TRACK 2: كبرى الشركات ولينكد إن والتكنولوجيا (LinkedIn & Corporate & Tech)
  // ==========================================
  {
    title: 'مهندس دعم شبكات وبنية تحتية سحابية (Cloud & Network Engineer)',
    company: 'فودافون للحلول الذكية (_VOIS / Vodafone Egypt)',
    companySlug: 'vodafone-vois-egypt',
    category: 'برمجة وتكنولوجيا المعلومات',
    city: 'الجيزة',
    district: 'القرية الذكية - 6 أكتوبر',
    type: 'دوام كامل',
    experienceLevel: 'متوسط إلى خبير',
    salaryMin: 22000,
    salaryMax: 35000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'إدارة ومراقبة خوادم الشركات السحابية (AWS / Azure)، حل مشكلات الشبكات المعقدة والبروتوكولات وتقديم الدعم الفني لعملاء فودافون العالمية والمحلية بنظام العمل الهجين.',
    requirements: [
      'بكالوريوس هندسة اتصالات أو حاسبات أو علوم حاسب',
      'حاصل على شهادات شبكات (CCNA / CCNP) أو سحابية (AWS / Azure Solutions)',
      'إتقان تام للغة الإنجليزية تحدثاً وكتابة بطلاقة',
    ],
    benefits: ['نظام عمل هجين (يومين من المنزل)', 'تأمين صحي عائلي وتأمين على الحياة', 'خط هاتف مع باقة إنترنت ومكالمات مفتوحة'],
    emailContact: 'vois.careers.egypt@vodafone.com',
  },
  {
    title: 'مسؤول خدمات مصرفية وخزينة (Customer Service & Bank Teller)',
    company: 'البنك التجاري الدولي (CIB Egypt)',
    companySlug: 'cib-bank-egypt',
    category: 'بنوك وقطاع مصرفي واستثمار',
    city: 'السويس',
    district: 'فرع السويس - شارع الجيش',
    type: 'دوام كامل',
    experienceLevel: 'حديث تخرج إلى متوسط',
    salaryMin: 13000,
    salaryMax: 19000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'تنفيذ العمليات المصرفية النقدية والإيداعات والسحوبات وتحويلات العملات، وتقديم الاستشارات البنكية للعملاء حول حسابات التوفير والشهادات والبطاقات الائتمانية.',
    requirements: [
      'بكالوريوس تجارة أو اقتصاد أو إدارة أعمال أو علوم مالية ومصرفية',
      'تقدير عام جيد على الأقل، وإجادة مهارات التواصل وحسابات الدقة',
      'إجادة اللغة الإنجليزية والتعامل مع برامج البنوك Core Banking',
    ],
    benefits: ['رواتب مجزية وأرباح سنوية منتظمة', 'تأمين طبي مصرفي شامل', 'مسار تدريب وتطوير مهني معتمد من المعهد المصرفي'],
    emailContact: 'cib.recruitment@cibeg.com',
  },
  {
    title: 'مندوب دعاية طبية ومبيعات دوائية (Medical Representative)',
    company: 'شركة إيفا فارما للأدوية (EVA Pharma)',
    companySlug: 'eva-pharma',
    category: 'رعاية صحية ومستشفيات',
    city: 'السويس',
    district: 'منطقة القناة والبحر الأحمر',
    type: 'دوام كامل',
    experienceLevel: 'حديث تخرج إلى متوسط',
    salaryMin: 11000,
    salaryMax: 17000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'زيارة الأطباء والصيدليات والمستشفيات في قطاع السويس والإسماعيلية لشرح الخصائص العلمية للأدوية الحديثة وتحقيق المستهدف البيعي للمنتجات الدوائية.',
    requirements: [
      'بكالوريوس صيدلة أو طب بيطري أو علوم',
      'شخصية طموحة، مهارات إقناع وتفاوض قوية، ومظهر لائق',
      'امتلاك سيارة خاصة أو رخصة قيادة سارية',
    ],
    benefits: ['بدل سيارة وبنزين واستهلاك', 'عمولات بيعية شهرية مجزية', 'تغطية طبية وتأمينية راقية'],
    emailContact: 'careers@evapharma.com',
  },
  {
    title: 'مهندس كهرباء وصيانة خطوط إنتاج الكابلات والمحولات',
    company: 'مجموعة السويدي إليكتريك (Elsewedy Electric)',
    companySlug: 'elsewedy-electric',
    category: 'هندسة وصناعات ثقيلة',
    city: 'الشرقية',
    district: 'المنطقة الصناعية - العاشر من رمضان',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 14000,
    salaryMax: 21000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'الصيانة الوقائية والدورية للوحات التوزيع والمحركات الكهربائية وأنظمة التحكم PLC في مصانع الكابلات والمحولات الكهربائية العملاقة بالعاشر من رمضان.',
    requirements: [
      'بكالوريوس هندسة قوى كهربائية أو تحكم آلي',
      'خبرة لا تقل عن سنتين بمصانع الكابلات أو الصناعات الثقيلة',
      'إجادة قراءة وتتبع المخططات الكهربائية والتعامل مع الأعطال المعقدة',
    ],
    benefits: ['مواصلات مغطاة لمدن الشرقية والقاهرة والقناة', 'أرباح سنوية ووجبة يومية', 'تأمين صحي واجتماعي خاص'],
    emailContact: 'careers@elsewedy.com',
  },
  {
    title: 'مشرف خطوط تعبئة وتغليف وجودة أغذية (Production Supervisor)',
    company: 'شركة جهينة للصناعات الغذائية (Juhayna)',
    companySlug: 'juhayna-food-industries',
    category: 'هندسة وصناعات ثقيلة',
    city: 'الجيزة',
    district: 'المنطقة الصناعية الأولى - السادس من أكتوبر',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: 12500,
    salaryMax: 18000,
    currency: 'ج.م',
    hideSalary: false,
    description: 'الإشراف على ورديات خطوط تعبئة الألبان والعصائر الحديثة (Tetra Pak)، ومتابعة الالتزام بمعايير سلامة الغذاء ISO 22000 وتحقيق معدلات الإنتاج المستهدفة.',
    requirements: [
      'بكالوريوس زراعة (علوم أغذية) أو هندسة إنتاج أو علوم',
      'خبرة 3 سنوات في مصانع الأغذية والمشروبات',
      'مهارات قيادة الفريق وحل المشكلات التشغيلية السريعة',
    ],
    benefits: ['حوافز إنتاج شهرية وبدلات', 'تأمين طبي عائلي وبدل وجبة', 'شبكة أتوبيسات نقل للعاملين'],
    emailContact: 'recruitment@juhayna.com',
  },
];

/**
 * Runs the Automated Job Sourcing and Cross-channel Broadcasting Pipeline.
 * Dedicated to Suez & Ain Sokhna recruitment.
 */
export async function runJobSyncPipeline(
  slot: 'morning_9am' | 'evening_5pm' | 'manual' | 'drip' = 'manual'
): Promise<ISyncResult> {
  await dbConnect();

  // Auto-archive stale jobs older than 30 days and legacy jobs lacking any apply contact/link
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const archived = await Job.updateMany(
    {
      status: 'active',
      $or: [
        { createdAt: { $lt: thirtyDaysAgo } },
        {
          source: 'auto_scraper',
          applicationLink: { $in: ['', null] },
          emailContact: { $in: ['', null] },
          whatsappContact: { $in: ['', null] },
        },
      ],
    },
    { $set: { status: 'closed' } }
  );
  if (archived.modifiedCount > 0) {
    console.log(`[JobSyncEngine] 🧹 Auto-archived ${archived.modifiedCount} expired or linkless jobs.`);
  }

  // Ensure existing Ministry of Labor Cyprus bulletins are tagged with city='قبرص' for /abroad filtering
  await Job.updateMany(
    { status: 'active', title: { $regex: 'قبرص', $options: 'i' }, city: { $ne: 'قبرص' } },
    { $set: { city: 'قبرص', district: 'فرص سفر رسمية - وزارة العمل المصرية' } }
  );

  console.log(`[JobSyncEngine] 🚀 Starting live job sync pipeline for slot: ${slot}`);

  // Gather live daily vacancies from Ministry of Labor Egypt (Domestic & Abroad), Wuzzuf (Egypt & GCC), and Global Remote/Europe APIs
  const [ministryJobs, ministryAbroad, liveEgypt, liveRemote, liveAbroad] = await Promise.all([
    fetchMinistryOfLaborJobs(3),
    fetchMinistryOfLaborAbroadJobs(5),
    fetchLiveEgyptJobs(35),
    fetchLiveRemoteJobs(4),
    fetchLiveAbroadJobs(8),
  ]);

  const combinedFeed: IFetchedVacancy[] = [
    ...ministryAbroad,
    ...ministryJobs,
    ...liveEgypt,
    ...liveRemote,
    ...liveAbroad,
    ...(SUEZ_VACANCY_FEED as IFetchedVacancy[]),
  ];

  const result: ISyncResult = {
    timestamp: new Date().toISOString(),
    slot,
    jobsScanned: combinedFeed.length,
    newJobsAdded: 0,
    broadcastsSucceeded: 0,
    jobs: [],
    errors: [],
  };

  for (const item of combinedFeed) {
    try {
      // 1. Generate consistent, safe slug
      const baseSlug = (item.title + '-' + item.company)
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 90);

      // 2. Deduplication check: check if already exists in DB (escaped regex)
      const escapedSlug = baseSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const existing = await Job.findOne({
        $or: [
          ...(escapedSlug ? [{ slug: { $regex: new RegExp(`^${escapedSlug}`, 'i') } }] : []),
          { title: item.title, company: item.company },
        ],
      });

      if (existing) {
        continue;
      }

      // 3. Generate unique job code & appropriate logo
      const isAbroadCountry =
        (ABROAD_CITIES as readonly string[]).includes(item.city) && item.city !== 'عن بُعد / Remote';

      const prefix = item.company.includes('وزارة العمل')
        ? 'MOL'
        : isAbroadCountry
        ? 'TRV'
        : item.category.includes('مدارس')
        ? 'EDU'
        : item.category.includes('بنوك') || item.category.includes('برمجة')
        ? 'CORP'
        : item.city === 'السويس'
        ? 'SUEZ'
        : item.city.includes('Remote')
        ? 'REM'
        : 'JOB';
      const code = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
      const slug = `${baseSlug || 'job'}-${Date.now().toString().slice(-4)}`;

      const companyLogo = item.company.includes('وزارة العمل')
        ? isAbroadCountry
          ? getCountryFlag(item.city)
          : '🇪🇬'
        : isAbroadCountry
        ? getCountryFlag(item.city)
        : item.category.includes('مدارس')
        ? '🎓'
        : item.category.includes('بنوك')
        ? '🏦'
        : item.category.includes('برمجة')
        ? '💻'
        : item.category.includes('رعاية صحية')
        ? '🏥'
        : item.category.includes('فنادق')
        ? '🏨'
        : '🏢';

      // 4. Save immediately to website DB & queue for 20-minute Drip Publishing
      const createdJob: IJobDocument = await Job.create({
        code,
        title: item.title,
        slug,
        company: item.company,
        companySlug: item.companySlug || '',
        companyLogo,
        category: item.category,
        city: item.city,
        district: item.district || '',
        type: item.type || 'دوام كامل',
        experienceLevel: item.experienceLevel || 'متوسط',
        salaryMin: item.salaryMin || 0,
        salaryMax: item.salaryMax || 0,
        currency: item.currency || 'ج.م',
        hideSalary: Boolean(item.hideSalary),
        description: item.description,
        requirements: item.requirements || [],
        benefits: item.benefits || [],
        whatsappContact: '',
        emailContact: item.emailContact || '',
        applicationLink: item.applicationLink || '',
        source: 'auto_scraper',
        status: 'active',
        featured: false,
        urgent: item.city === 'السويس',
        socialBroadcasted: false, // Queued for 20-minute drip publisher
      });

      result.newJobsAdded++;
      result.jobs.push({
        code: createdJob.code,
        title: createdJob.title,
        company: createdJob.company,
        city: createdJob.city,
      });

      console.log(`[JobSyncEngine] 📝 Added & queued #${createdJob.code}: ${createdJob.title}`);

      // During manual runs only, publish max 1 immediately so the admin sees instant proof; the rest drip every 20 mins
      if (slot === 'manual' && result.broadcastsSucceeded === 0) {
        let publishedAny = false;
        try {
          const tgRes = await broadcastJobToTelegram(createdJob);
          if (tgRes.success) publishedAny = true;
        } catch {}
        try {
          const fbRes = await broadcastJobToFacebook(createdJob);
          if (fbRes.success) {
            result.broadcastsSucceeded++;
            publishedAny = true;
          }
        } catch {}
        try {
          await broadcastJobToWhatsAppGroup(createdJob);
        } catch {}

        if (publishedAny) {
          createdJob.socialBroadcasted = true;
          createdJob.socialBroadcastedAt = new Date();
          await createdJob.save();
        }
      }
    } catch (err: any) {
      console.error('[JobSyncEngine Item Error]:', err.message);
      result.errors?.push(err.message);
    }
  }

  console.log(`[JobSyncEngine] 🏁 Pipeline finished. New jobs added: ${result.newJobsAdded}, Immediate broadcasts: ${result.broadcastsSucceeded}`);
  return result;
}

/**
 * Publishes strictly ONE queued job to Facebook, Telegram & WhatsApp.
 * Designed to be triggered every 20 minutes to grow organic reach safely without spam penalties.
 */
export async function publishNextQueuedJob(): Promise<{
  success: boolean;
  publishedJob?: { code: string; title: string; company: string; city: string };
  facebookSuccess?: boolean;
  telegramSuccess?: boolean;
  remainingInQueue: number;
  syncedNewJobs: number;
  message: string;
}> {
  await dbConnect();

  let nextJob = await Job.findOne({
    status: 'active',
    socialBroadcasted: { $ne: true },
  }).sort({ createdAt: -1 });

  let syncedNewJobs = 0;

  // If broadcast queue is empty, automatically fetch today's latest live jobs first!
  if (!nextJob) {
    const syncRes = await runJobSyncPipeline('drip');
    syncedNewJobs = syncRes.newJobsAdded;
    nextJob = await Job.findOne({
      status: 'active',
      socialBroadcasted: { $ne: true },
    }).sort({ createdAt: -1 });
  }

  if (!nextJob) {
    return {
      success: false,
      remainingInQueue: 0,
      syncedNewJobs,
      message: 'لا توجد وظائف جديدة في قائمة الانتظار حالياً.',
    };
  }

  let facebookSuccess = false;
  let telegramSuccess = false;

  try {
    const tgRes = await broadcastJobToTelegram(nextJob);
    telegramSuccess = tgRes.success;
  } catch (err: any) {
    console.error('[Drip Telegram Error]:', err.message);
  }

  try {
    const fbRes = await broadcastJobToFacebook(nextJob);
    facebookSuccess = fbRes.success;
  } catch (err: any) {
    console.error('[Drip Facebook Error]:', err.message);
  }

  try {
    await broadcastJobToWhatsAppGroup(nextJob);
  } catch {}

  const anySuccess = facebookSuccess || telegramSuccess;
  if (anySuccess) {
    nextJob.socialBroadcasted = true;
    nextJob.socialBroadcastedAt = new Date();
    await nextJob.save();
  }

  const remainingInQueue = await Job.countDocuments({
    status: 'active',
    socialBroadcasted: { $ne: true },
  });

  return {
    success: anySuccess,
    publishedJob: {
      code: nextJob.code,
      title: nextJob.title,
      company: nextJob.company,
      city: nextJob.city,
    },
    facebookSuccess,
    telegramSuccess,
    remainingInQueue,
    syncedNewJobs,
    message: anySuccess
      ? `تم نشر الوظيفة #${nextJob.code} (${nextJob.title}) بنجاح. المتبقي في طابور الـ 20 دقيقة: ${remainingInQueue}.`
      : `تعذر بث الوظيفة #${nextJob.code} لفيسبوك وتليجرام. يرجى التأكد من إضافة مفاتيح FACEBOOK_* و TELEGRAM_* في إعدادات البيئة على Vercel.`,
  };
}
