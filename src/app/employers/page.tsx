'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Sparkles,
  Send,
  Globe,
  Megaphone,
  ShieldCheck,
  Mail,
  MessageSquare,
  ArrowRight,
  Gift,
  Users,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function EmployersPage() {
  const [formData, setFormData] = useState({
    company: '',
    title: '',
    category: 'مدارس وتعليم وتدريس',
    city: 'السويس',
    district: '',
    type: 'دوام كامل',
    experienceLevel: 'متوسط',
    salaryMin: '',
    salaryMax: '',
    currency: 'ج.م',
    hideSalary: false,
    description: '',
    requirementsText: '',
    benefitsText: '',
    emailContact: '',
    whatsappContact: '',
    urgent: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    jobCode?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch('/api/employers/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.success) {
        setResult({
          success: true,
          message: data.message,
          jobCode: data.job?.code,
        });
        setFormData({
          company: '',
          title: '',
          category: 'مدارس وتعليم وتدريس',
          city: 'السويس',
          district: '',
          type: 'دوام كامل',
          experienceLevel: 'متوسط',
          salaryMin: '',
          salaryMax: '',
          currency: 'ج.م',
          hideSalary: false,
          description: '',
          requirementsText: '',
          benefitsText: '',
          emailContact: '',
          whatsappContact: '',
          urgent: false,
        });
      } else {
        setResult({
          success: false,
          message: data.message || 'تعذر إرسال الوظيفة. يرجى التحقق من البيانات.',
        });
      }
    } catch (err: any) {
      setResult({
        success: false,
        message: 'حدث خطأ في الاتصال بالخادم، يرجى المحاولة مرة أخرى.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] text-[#222B26] dark:text-[#E4EBE7] font-sans selection:bg-[#3A604D] selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 dark:bg-[#131916]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-[#26332C] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#3A604D] via-[#4A725D] to-[#608B74] flex items-center justify-center text-white shadow-sm shadow-[#3A604D]/20 group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black tracking-tight text-stone-900 dark:text-[#E4EBE7]">شُغل</span>
                  <span className="text-[10px] font-bold text-[#2E5E44] dark:text-[#82C3A3] bg-[#EEF5F1] dark:bg-[#1A2820] px-2.5 py-0.5 rounded-full border border-[#D0E2D6] dark:border-[#2C4234]">
                    بوابة الشركات مجاناً
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 font-medium">Free Employer Recruitment Portal</p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-300">
              <Link href="/" className="px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-[#1B2520] transition-colors">
                🇪🇬 تصفح الوظائف
              </Link>
              <Link
                href="/employers"
                className="px-3 py-2 rounded-xl bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E5E44] dark:text-[#82C3A3] border border-[#CCE0D5] dark:border-[#2C4234]"
              >
                📢 للشركات (انشر مجاناً)
              </Link>
              <Link
                href="/abroad"
                className="px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-[#1B2520] transition-colors"
              >
                ✈️ وظائف الخارج
              </Link>
              <Link
                href="/companies"
                className="px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-[#1B2520] transition-colors"
              >
                🏢 دليل الشركات
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-stone-100 dark:bg-[#1D2721] hover:bg-stone-200 text-stone-700 dark:text-stone-200 text-xs font-bold transition-all"
            >
              <ArrowRight className="w-4 h-4" />
              <span className="hidden sm:inline">العودة للرئيسية</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 md:py-16 bg-gradient-to-b from-[#EBF2ED]/60 via-[#FAF8F5] to-[#FAF8F5] dark:from-[#1A2520]/60 dark:via-[#131916] dark:to-[#131916] border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-black border border-emerald-300 dark:border-emerald-800 mb-6 shadow-xs">
            <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>خدمة مجانية 100% للشركات والمصانع والمدارس بدون أي عمولات</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 dark:text-[#E4EBE7] tracking-tight leading-tight mb-4">
            للشركات والمدارس: <span className="text-[#2E5E44] dark:text-[#82C3A3]">أعلن عن وظائفك مجاناً معنا</span>
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 dark:text-stone-300 font-medium mb-10 leading-relaxed">
            انشر شواغرك الوظيفية الآن لتصل مجاناً لآلاف الكوادر المؤهلة في السويس وجميع محافظات مصر عبر موقعنا، محرك <strong>Google Jobs</strong>، وقنواتنا التفاعلية على فيسبوك وتليجرام.
          </p>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-right max-w-4xl mx-auto">
            <div className="bg-white dark:bg-[#19231E] p-5 rounded-3xl border border-stone-200/90 dark:border-[#26332C] shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-[#EEF5F1] dark:bg-[#1C2C23] flex items-center justify-center text-[#2E5E44] dark:text-[#82C3A3] mb-3">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black text-stone-900 dark:text-white mb-1">أرشفة فورية في جوجل</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                إعلانك يُجهز تلقائياً بكود Google for Jobs ليظهر في قمة نتائج البحث للمرشحين الباحثين عن نفس تخصصك.
              </p>
            </div>

            <div className="bg-white dark:bg-[#19231E] p-5 rounded-3xl border border-stone-200/90 dark:border-[#26332C] shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
                <Megaphone className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black text-stone-900 dark:text-white mb-1">بث مجاني على السوشيال ميديا</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                نشر وظائفكم المعتمدة على صفحتنا في فيسبوك وجروبات التليجرام المستهدفة لزيادة سرعة استقطاب الكفاءات.
              </p>
            </div>

            <div className="bg-white dark:bg-[#19231E] p-5 rounded-3xl border border-stone-200/90 dark:border-[#26332C] shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-3">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black text-stone-900 dark:text-white mb-1">استلام مباشر للـ CV</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                يتقدم المرشحون مباشرة عبر بريدكم الرسمي أو واتساب التوظيف الخاص بشركتكم بدون أي وسطاء أو رسوم.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Submission Form */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white dark:bg-[#19231E] rounded-3xl p-6 sm:p-10 border border-stone-200 dark:border-[#2C4234] shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-stone-100 dark:border-[#26332C]">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-[#E4EBE7] flex items-center gap-2">
                <Building2 className="w-6 h-6 text-[#3A604D] dark:text-[#82C3A3]" />
                <span>نموذج إضافة وظيفة جديدة (مجاناً)</span>
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                املأ تفاصيل الوظيفة أدناه وسيتم مراجعتها ونشرها فورياً خلال دقائق بدون أي تكلفة.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-black border border-emerald-200 dark:border-emerald-800 shrink-0 self-start sm:self-auto">
              <Sparkles className="w-4 h-4" />
              <span>0 ج.م — مجاني بالكامل</span>
            </span>
          </div>

          {/* Feedback Alert */}
          {result && (
            <div
              className={`mb-8 p-5 rounded-2xl border flex items-start gap-3 ${
                result.success
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              }`}
            >
              {result.success ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="text-sm font-bold leading-relaxed">
                <p>{result.message}</p>
                {result.jobCode && (
                  <p className="text-xs mt-1 opacity-85">
                    كود المراجعة الخاص بإعلانك: <span className="font-mono font-black">#{result.jobCode}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Company & Job Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                  اسم الشركة / المدرسة / المصنع <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="مثال: مدارس الشويفات الدولية / شركة السويس للصلب"
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                  المسمى الوظيفي المطلوب <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="مثال: معلم لغة إنجليزية / مهندس كهرباء / محاسب تكاليف"
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
                />
              </div>
            </div>

            {/* Category, Governorate, District */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                  التخصص الوظيفي <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
                >
                  <option value="مدارس وتعليم وتدريس">🎓 مدارس وتعليم وتدريس</option>
                  <option value="هندسة وصناعات ثقيلة">⚙️ هندسة ومصانع</option>
                  <option value="برمجة وتكنولوجيا المعلومات">💻 برمجة وتكنولوجيا</option>
                  <option value="بنوك وقطاع مصرفي واستثمار">🏦 بنوك ومؤسسات مالية</option>
                  <option value="محاسبة ومالية">📊 محاسبة ومالية</option>
                  <option value="رعاية صحية ومستشفيات">🏥 رعاية صحية وصيدلة</option>
                  <option value="موانئ ولوجستيات ونقل بحري">🚢 موانئ ولوجستيات ونقل</option>
                  <option value="بترول وطاقة وتخزين نفط">⛽ بترول وطاقة</option>
                  <option value="مبيعات وتسويق">📢 مبيعات وتسويق</option>
                  <option value="خدمة عملاء وكول سنتر">🎧 خدمة عملاء وكول سنتر</option>
                  <option value="إدارة وسكرتارية وموارد بشرية">💼 إدارة و HR وسكرتارية</option>
                  <option value="سياحة وفنادق وضيافة">🏨 سياحة وفنادق</option>
                  <option value="أمن وحراسة وسلامة">🛡️ أمن وسلامة مهنية</option>
                  <option value="حرف ومهن وصيانة">🔧 حرف ومهن وفنيين</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                  المحافظة / مكان العمل <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
                >
                  <option value="السويس">السويس (ومصانع عتاقة والسخنة)</option>
                  <option value="القاهرة">القاهرة (التجمع، مدينة نصر، المعادي)</option>
                  <option value="الجيزة">الجيزة (6 أكتوبر، الشيخ زايد)</option>
                  <option value="الإسكندرية">الإسكندرية</option>
                  <option value="الشرقية">الشرقية (العاشر من رمضان)</option>
                  <option value="الإسماعيلية">الإسماعيلية</option>
                  <option value="بورسعيد">بورسعيد</option>
                  <option value="القليوبية">القليوبية (العبور)</option>
                  <option value="الدقهلية">الدقهلية (المنصورة)</option>
                  <option value="الغربية">الغربية (طنطا)</option>
                  <option value="المنوفية">المنوفية (مدينة السادات)</option>
                  <option value="البحر الأحمر">البحر الأحمر (الغردقة)</option>
                  <option value="جنوب سيناء">جنوب سيناء (شرم الشيخ)</option>
                  <option value="أسيوط">أسيوط / الصعيد</option>
                  <option value="عن بُعد / Remote">عن بُعد / Remote</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                  المنطقة / الحي (اختياري)
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="مثال: عتاقة / التجمع الخامس"
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
                />
              </div>
            </div>

            {/* Type, Experience & Salary */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">نوع الدوام</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3.5 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none"
                >
                  <option value="دوام كامل">دوام كامل</option>
                  <option value="دوام جزئي">دوام جزئي</option>
                  <option value="عن بُعد / Remote">عن بُعد / Remote</option>
                  <option value="تدريب">تدريب</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">مستوى الخبرة</label>
                <select
                  value={formData.experienceLevel}
                  onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                  className="w-full px-3.5 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none"
                >
                  <option value="حديث تخرج">حديث تخرج</option>
                  <option value="متوسط">متوسط (1-5 سنوات)</option>
                  <option value="خبير">خبير (+5 سنوات)</option>
                  <option value="بدون اشتراط خبرة">بدون اشتراط خبرة</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">الحد الأدنى للراتب</label>
                <input
                  type="number"
                  disabled={formData.hideSalary}
                  value={formData.salaryMin}
                  onChange={(e) => setFormData({ ...formData, salaryMin: e.target.value })}
                  placeholder="مثال: 8000"
                  className="w-full px-3.5 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">الحد الأقصى للراتب</label>
                <input
                  type="number"
                  disabled={formData.hideSalary}
                  value={formData.salaryMax}
                  onChange={(e) => setFormData({ ...formData, salaryMax: e.target.value })}
                  placeholder="مثال: 15000"
                  className="w-full px-3.5 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 dark:text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.hideSalary}
                  onChange={(e) => setFormData({ ...formData, hideSalary: e.target.checked })}
                  className="rounded border-stone-300 text-[#3A604D] focus:ring-[#3A604D]"
                />
                <span>الراتب يُحدد في المقابلة الشخصية</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.urgent}
                  onChange={(e) => setFormData({ ...formData, urgent: e.target.checked })}
                  className="rounded border-stone-300 text-amber-600 focus:ring-amber-600"
                />
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> تعيين عاجل ومطلوب فوراً
                </span>
              </label>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                وصف الوظيفة والمهام المطلوبة <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="اشرح باختصار طبيعة العمل والمهام اليومية وساعات العمل..."
                className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
              />
            </div>

            {/* Requirements & Benefits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                  الشروط والمؤهلات (اكتب كل شرط في سطر)
                </label>
                <textarea
                  rows={3}
                  value={formData.requirementsText}
                  onChange={(e) => setFormData({ ...formData, requirementsText: e.target.value })}
                  placeholder={"بكالوريوس في التخصص\nخبرة لا تقل عن سنتين\nإجادة اللغة الإنجليزية"}
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
                  المميزات المقدمة للموظف (كل ميزة في سطر)
                </label>
                <textarea
                  rows={3}
                  value={formData.benefitsText}
                  onChange={(e) => setFormData({ ...formData, benefitsText: e.target.value })}
                  placeholder={"تأمين صحي واجتماعي\nمواصلات مؤمنة\nحوافز شهرية وبدل وجبة"}
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C4234] bg-[#FAF8F5] dark:bg-[#131916] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]"
                />
              </div>
            </div>

            {/* Contact Info */}
            <div className="p-5 rounded-2xl bg-[#F4F1EA] dark:bg-[#141B18] border border-stone-200 dark:border-[#26332C] space-y-4">
              <div className="flex items-center gap-2 text-xs font-black text-stone-800 dark:text-stone-200">
                <ShieldCheck className="w-4 h-4 text-[#3A604D]" />
                <span>بيانات استلام السير الذاتية (CV) مباشرة للمتقدمين:</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1.5 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> البريد الإلكتروني لإدارة التوظيف (HR Email)
                  </label>
                  <input
                    type="email"
                    value={formData.emailContact}
                    onChange={(e) => setFormData({ ...formData, emailContact: e.target.value })}
                    placeholder="hr@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C4234] bg-white dark:bg-[#19231E] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1.5 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" /> رقم واتساب الشركة لاستلام الطلبات
                  </label>
                  <input
                    type="text"
                    value={formData.whatsappContact}
                    onChange={(e) => setFormData({ ...formData, whatsappContact: e.target.value })}
                    placeholder="01xxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C4234] bg-white dark:bg-[#19231E] text-sm"
                  />
                </div>
              </div>
              <p className="text-[11px] text-stone-500">
                * يجب إدخال الإيميل أو رقم الواتساب الخاص بجهة العمل على الأقل لتسهيل تقديم المرشحين إليكم مباشرة.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-[#3A604D] hover:bg-[#2E5E44] active:scale-[0.99] text-white font-black text-sm shadow-lg shadow-[#3A604D]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'جاري إرسال الوظيفة للمراجعة...' : 'إرسال ونشر الوظيفة مجاناً الآن'}</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
